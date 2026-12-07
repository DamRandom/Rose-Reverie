import test from "node:test";
import assert from "node:assert/strict";
import {
  ANY_PROFESSIONAL_ID,
  BookingError,
  createDemoBookingSystem,
  DEMO_STORAGE_KEY,
  MemoryStorage,
} from "../index";

// Fixed Tuesday anchor & clock so all tests are 100% deterministic
const ANCHOR_DATE = "2026-12-08"; // Tuesday
const TEST_DATE = "2026-12-15"; // Next Tuesday (Sophie, Camille, Isabelle all work)
const FIXED_NOW = new Date("2026-12-08T08:00:00.000Z");

function setupSystem(storage = new MemoryStorage()) {
  const { adapter, engine } = createDemoBookingSystem({
    storage,
    anchorDate: ANCHOR_DATE,
  });
  return { storage, adapter, engine };
}

// ============================================================================
// PUBLIC BOOKING TESTS
// ============================================================================

test("PUBLIC 1: Availability respects split shifts, service duration, and buffer time", async () => {
  const { engine } = setupSystem();

  // Sophie works Tue 09:30-13:00 and 14:00-18:30. Haircut = 60m + 15m buffer = 75m.
  const slots = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  const startTimes = slots.map((s) => s.startTime);

  assert.ok(startTimes.includes("09:30"));
  assert.ok(startTimes.includes("11:45"));
  assert.ok(!startTimes.includes("12:00"));
  assert.ok(!startTimes.includes("13:00"));
  assert.ok(startTimes.includes("14:00"));
  assert.ok(startTimes.includes("17:15"));
  assert.ok(!startTimes.includes("17:30"));
});

test("PUBLIC 2: Complete valid booking applies price override and blocks buffer window", async () => {
  const { engine } = setupSystem();

  const appt = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: {
      fullName: "Alice Martin",
      email: "alice.martin@example.com",
      phone: "+33 6 12 34 56 78",
    },
    source: "WEBSITE",
    now: FIXED_NOW,
  });

  assert.equal(appt.status, "PENDING");
  assert.equal(appt.servicePriceSnapshot, 85);
  assert.equal(appt.endTime, "11:00");
  assert.equal(appt.occupiedUntilTime, "11:15");
  assert.ok(appt.referenceCode.startsWith("RR-"));

  const slotsAfter = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  const times = slotsAfter.map((s) => s.startTime);
  assert.ok(!times.includes("10:00"));
  assert.ok(!times.includes("11:00"));
  assert.ok(times.includes("11:15"));
});

test("PUBLIC 3: Missing customer information is rejected", async () => {
  const { engine } = setupSystem();

  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "haircut",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "A", phone: "+33600000001" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "INVALID_INPUT"
  );

  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "haircut",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Valid Name", phone: "", email: "" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "INVALID_INPUT"
  );
});

test("PUBLIC 4: Invalid service and incompatible professional/service are rejected", async () => {
  const { engine } = setupSystem();

  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "nonexistent-service",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Test User", phone: "+33600000002" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "SERVICE_NOT_FOUND"
  );

  // Sophie does not perform manicure
  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "manicure",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Test User", phone: "+33600000002" },
        now: FIXED_NOW,
      }),
    (err: unknown) =>
      err instanceof BookingError && err.code === "INVALID_PROFESSIONAL_SERVICE"
  );
});

test("PUBLIC 5: Unavailable time slot and simultaneous duplicate submissions are rejected", async () => {
  const { engine } = setupSystem();

  // Outside working hours (lunch break 13:00)
  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "haircut",
        date: TEST_DATE,
        startTime: "13:00",
        customer: { fullName: "Lunch Guest", phone: "+33600000003" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "SLOT_UNAVAILABLE"
  );

  // Simultaneous duplicate submission protection
  const results = await Promise.allSettled([
    engine.createBooking({
      professionalId: "pro_sophie",
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Guest One", email: "guest1@example.com" },
      now: FIXED_NOW,
    }),
    engine.createBooking({
      professionalId: "pro_sophie",
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Guest Two", email: "guest2@example.com" },
      now: FIXED_NOW,
    }),
  ]);

  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(rejected.length, 1);
  assert.ok(rejected[0].reason instanceof BookingError);
  assert.equal(rejected[0].reason.code, "SLOT_UNAVAILABLE");
});

test("PUBLIC 6: 'Any available professional' assigns eligible specialists without overlap", async () => {
  const { engine } = setupSystem();

  // Both Sophie and Camille perform haircut; two simultaneous ANY bookings at 10:00
  // must succeed by assigning one to each specialist, and a 3rd must fail.
  const [first, second] = await Promise.all([
    engine.createBooking({
      professionalId: ANY_PROFESSIONAL_ID,
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Any Guest 1", phone: "+33611111111" },
      now: FIXED_NOW,
    }),
    engine.createBooking({
      professionalId: ANY_PROFESSIONAL_ID,
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Any Guest 2", phone: "+33622222222" },
      now: FIXED_NOW,
    }),
  ]);

  assert.notEqual(first.professionalId, second.professionalId);

  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: ANY_PROFESSIONAL_ID,
        serviceId: "haircut",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Any Guest 3", phone: "+33633333333" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "SLOT_UNAVAILABLE"
  );
});

// ============================================================================
// ADMIN MANAGEMENT TESTS
// ============================================================================

test("ADMIN 1: Manual booking, editing, rescheduling, and status transition rules", async () => {
  const { engine } = setupSystem();

  const created = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "styling",
    date: TEST_DATE,
    startTime: "14:00",
    customer: { fullName: "Nadia Desk", phone: "+33699887766" },
    source: "WHATSAPP",
    status: "PENDING",
    internalNotes: "Booked via WhatsApp",
    now: FIXED_NOW,
  });
  assert.equal(created.source, "WHATSAPP");
  assert.equal(created.status, "PENDING");

  // Edit customer info, service, and notes
  const edited = await engine.editAppointment({
    appointmentId: created.id,
    serviceId: "haircut",
    customer: { fullName: "Nadia Updated", email: "nadia@example.com" },
    internalNotes: "Upgraded to haircut",
    now: FIXED_NOW,
  });
  assert.equal(edited.serviceId, "haircut");
  assert.equal(edited.servicePriceSnapshot, 85);
  assert.equal(edited.internalNotes, "Upgraded to haircut");

  // Confirm -> Complete transition
  const confirmed = await engine.updateAppointmentStatus(
    edited.id,
    "CONFIRMED",
    FIXED_NOW
  );
  assert.equal(confirmed.status, "CONFIRMED");

  const completed = await engine.updateAppointmentStatus(
    edited.id,
    "COMPLETED",
    FIXED_NOW
  );
  assert.equal(completed.status, "COMPLETED");

  // Terminal state cannot be reopened or cancelled
  await assert.rejects(
    () => engine.updateAppointmentStatus(edited.id, "CONFIRMED", FIXED_NOW),
    (err: unknown) =>
      err instanceof BookingError && err.code === "INVALID_STATUS_TRANSITION"
  );
  await assert.rejects(
    () => engine.cancelAppointment(edited.id, "Too late", FIXED_NOW),
    (err: unknown) =>
      err instanceof BookingError && err.code === "INVALID_STATUS_TRANSITION"
  );
});

test("ADMIN 2: Schedule exceptions (BLOCKED_PERIOD, DAY_OFF, SPECIAL_HOURS) & list filters", async () => {
  const { adapter, engine } = setupSystem();

  await adapter.schedules.addException({
    professionalId: "pro_isabelle",
    type: "BLOCKED_PERIOD",
    date: TEST_DATE,
    startTime: "15:00",
    endTime: "17:00",
    isWorkingOverride: false,
    reason: "Inventory restock",
  });
  const blockedDaySlots = await engine.getAvailableSlots({
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(!blockedDaySlots.some((s) => s.startTime === "15:00"));
  assert.ok(blockedDaySlots.some((s) => s.startTime === "17:00"));

  const dayOffDate = "2026-12-16";
  await adapter.schedules.addException({
    professionalId: "pro_isabelle",
    type: "DAY_OFF",
    date: dayOffDate,
    startTime: null,
    endTime: null,
    isWorkingOverride: false,
    reason: "Personal day",
  });
  assert.equal(
    (
      await engine.getAvailableSlots({
        professionalId: "pro_isabelle",
        serviceId: "manicure",
        date: dayOffDate,
        now: FIXED_NOW,
      })
    ).length,
    0
  );

  // SPECIAL_HOURS on Sunday 2026-12-20
  const specialSunday = "2026-12-20";
  await adapter.schedules.addException({
    professionalId: "pro_isabelle",
    type: "SPECIAL_HOURS",
    date: specialSunday,
    startTime: "11:00",
    endTime: "13:00",
    isWorkingOverride: true,
    reason: "Holiday pop-up",
  });
  const specialSlots = await engine.getAvailableSlots({
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    date: specialSunday,
    now: FIXED_NOW,
  });
  assert.ok(specialSlots.length > 0 && specialSlots[0].startTime === "11:00");

  // Filters by source & professional
  await engine.createBooking({
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Phone Client", phone: "+33677777777" },
    source: "PHONE",
    now: FIXED_NOW,
  });
  const phoneList = await engine.listAppointments({
    professionalId: "pro_isabelle",
    source: "PHONE",
  });
  assert.equal(phoneList.length, 1);
  assert.equal(phoneList[0].source, "PHONE");
});

// ============================================================================
// PUBLIC <-> ADMIN INTEGRATION & PERSISTENCE TESTS
// ============================================================================

test("INTEGRATION 1: Public booking appears in admin; manual booking blocks public; cancel & reschedule sync both", async () => {
  const { engine } = setupSystem();

  // 1. Public booking appears in admin list
  const webAppt = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Website Client", phone: "+33644444444" },
    source: "WEBSITE",
    now: FIXED_NOW,
  });
  const adminAll = await engine.listAppointments({ date: TEST_DATE });
  assert.ok(adminAll.some((a) => a.id === webAppt.id));

  // 2. Manual booking blocks public availability
  const adminAppt = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "styling",
    date: TEST_DATE,
    startTime: "14:00",
    customer: { fullName: "Desk Client", phone: "+33655555555" },
    source: "ADMIN",
    now: FIXED_NOW,
  });
  const publicSlots = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "styling",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(!publicSlots.some((s) => s.startTime === "14:00"));

  // 3. Admin rescheduling frees old slot and occupies new slot across both views
  await engine.rescheduleAppointment({
    appointmentId: adminAppt.id,
    newDate: TEST_DATE,
    newStartTime: "16:00",
    newProfessionalId: "pro_camille",
    enforceAdvanceWindow: false,
    now: FIXED_NOW,
  });
  const sophieSlotsAfterMove = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "styling",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(sophieSlotsAfterMove.some((s) => s.startTime === "14:00"));

  const camilleSlotsAfterMove = await engine.getAvailableSlots({
    professionalId: "pro_camille",
    serviceId: "styling",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(!camilleSlotsAfterMove.some((s) => s.startTime === "16:00"));

  // 4. Admin cancellation immediately releases public availability
  await engine.cancelAppointment(webAppt.id, "Client cancelled", FIXED_NOW);
  const sophieSlotsAfterCancel = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(sophieSlotsAfterCancel.some((s) => s.startTime === "10:00"));
});

test("INTEGRATION 2: Persistence survives reload, recovers from corrupted storage, and reset restores seed", async () => {
  const sharedStorage = new MemoryStorage();
  const sys1 = setupSystem(sharedStorage);
  const initialCount = sys1.adapter.getDemoStateSummary().seededAppointments;

  await sys1.engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Persisted Guest", phone: "+33666666666" },
    now: FIXED_NOW,
  });

  // Simulate browser page reload with a fresh adapter reading the same storage
  const sys2 = setupSystem(sharedStorage);
  assert.equal(sys2.adapter.getDemoStateSummary().userAppointments, 1);

  // Controlled demo reset restores original seed data
  sys2.adapter.resetDemoData();
  assert.equal(sys2.adapter.getDemoStateSummary().userAppointments, 0);
  assert.equal(sys2.adapter.getDemoStateSummary().seededAppointments, initialCount);
  assert.equal(sharedStorage.getItem(DEMO_STORAGE_KEY), null);

  // Corrupted storage recovers cleanly
  sharedStorage.setItem(DEMO_STORAGE_KEY, "{broken json");
  const sys3 = setupSystem(sharedStorage);
  assert.equal(sys3.adapter.getDemoStateSummary().userAppointments, 0);
});

test("INTEGRATION 3: Separate tabs sharing localStorage detect cross-tab bookings without stale reads", async () => {
  const sharedStorage = new MemoryStorage();
  const tabA = setupSystem(sharedStorage);
  const tabB = setupSystem(sharedStorage);

  // Tab A books 10:00 for Sophie
  await tabA.engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Tab A Client", phone: "+33688888881" },
    now: FIXED_NOW,
  });

  // Tab B (without manually firing a storage event) attempts to book the same slot -> must reject!
  await assert.rejects(
    () =>
      tabB.engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "haircut",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Tab B Client", phone: "+33688888882" },
        now: FIXED_NOW,
      }),
    (err: unknown) => err instanceof BookingError && err.code === "SLOT_UNAVAILABLE"
  );

  // Tab B sees Tab A's booking in its appointment list
  const tabBList = await tabB.engine.listAppointments({ date: TEST_DATE });
  assert.equal(tabBList.length, 1);
  assert.equal(tabBList[0].startTime, "10:00");
});
