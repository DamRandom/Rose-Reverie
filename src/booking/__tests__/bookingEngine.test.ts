import test from "node:test";
import assert from "node:assert/strict";
import {
  BookingError,
  createDemoBookingSystem,
  DEMO_STORAGE_KEY,
  MemoryStorage,
} from "../index";

// Fixed Tuesday anchor & clock so all tests are 100% deterministic
const ANCHOR_DATE = "2026-12-08"; // Tuesday
const TEST_DATE = "2026-12-15"; // Next Tuesday (both Sophie & Camille & Isabelle work)
const FIXED_NOW = new Date("2026-12-08T08:00:00.000Z");

function setupSystem(storage = new MemoryStorage()) {
  const { adapter, engine } = createDemoBookingSystem({
    storage,
    anchorDate: ANCHOR_DATE,
  });
  return { storage, adapter, engine };
}

test("1. Availability respects split shifts, service duration, and buffer time", async () => {
  const { engine } = setupSystem();

  // Sophie works Tue 09:30-13:00 and 14:00-18:30.
  // Haircut = 60m duration + 15m buffer = 75m occupied.
  const slots = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });

  const startTimes = slots.map((s) => s.startTime);

  assert.ok(startTimes.includes("09:30"), "Should start at morning shift open 09:30");
  assert.ok(startTimes.includes("11:45"), "11:45 + 75m = 13:00 should fit morning shift");
  assert.ok(!startTimes.includes("12:00"), "12:00 + 75m = 13:15 exceeds morning shift 13:00");
  assert.ok(!startTimes.includes("13:00"), "Lunch break 13:00-14:00 must be excluded");
  assert.ok(startTimes.includes("14:00"), "Afternoon shift should resume at 14:00");
  assert.ok(startTimes.includes("17:15"), "17:15 + 75m = 18:30 should fit afternoon shift");
  assert.ok(!startTimes.includes("17:30"), "17:30 + 75m = 18:45 exceeds afternoon shift 18:30");
});

test("2. Valid booking applies professional price override and enforces buffer on next slot", async () => {
  const { engine } = setupSystem();

  const appt = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut", // Sophie has customPrice: 85 (base is 75), 60m + 15m buffer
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

  // 11:00 must be blocked by 15m buffer, while 11:15 must remain available
  const slotsAfter = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  const times = slotsAfter.map((s) => s.startTime);
  assert.ok(!times.includes("10:00"));
  assert.ok(!times.includes("10:30"));
  assert.ok(!times.includes("11:00"), "Buffer until 11:15 must block 11:00");
  assert.ok(times.includes("11:15"), "Adjacent slot 11:15 should be available");
});

test("3. Overlapping and simultaneous bookings for same professional are rejected", async () => {
  const { engine } = setupSystem();

  // Fire two simultaneous booking calls for the exact same professional & time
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

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");

  assert.equal(fulfilled.length, 1, "Exactly one simultaneous booking must succeed");
  assert.equal(rejected.length, 1, "Second simultaneous booking must be rejected");
  assert.ok(rejected[0].reason instanceof BookingError);
  assert.equal(rejected[0].reason.code, "SLOT_UNAVAILABLE");
});

test("4. Different professionals can accept simultaneous appointments at the same time", async () => {
  const { engine } = setupSystem();

  const [sophieAppt, camilleAppt] = await Promise.all([
    engine.createBooking({
      professionalId: "pro_sophie",
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Client A", email: "a@example.com" },
      now: FIXED_NOW,
    }),
    engine.createBooking({
      professionalId: "pro_camille",
      serviceId: "haircut",
      date: TEST_DATE,
      startTime: "10:00",
      customer: { fullName: "Client B", email: "b@example.com" },
      now: FIXED_NOW,
    }),
  ]);

  assert.equal(sophieAppt.professionalId, "pro_sophie");
  assert.equal(camilleAppt.professionalId, "pro_camille");
  assert.equal(sophieAppt.startTime, "10:00");
  assert.equal(camilleAppt.startTime, "10:00");
});

test("5. Manual booking (WHATSAPP) blocks website availability and records source", async () => {
  const { engine } = setupSystem();

  const manual = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "styling",
    date: TEST_DATE,
    startTime: "14:00",
    customer: { fullName: "Nadia Desk", phone: "+33699887766" },
    source: "WHATSAPP",
    internalNotes: "Confirmed via WhatsApp message",
    now: FIXED_NOW,
  });

  assert.equal(manual.source, "WHATSAPP");
  assert.equal(manual.status, "CONFIRMED");
  assert.equal(manual.internalNotes, "Confirmed via WhatsApp message");

  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "styling",
        date: TEST_DATE,
        startTime: "14:00",
        customer: { fullName: "Online Guest", email: "online@example.com" },
        source: "WEBSITE",
        now: FIXED_NOW,
      }),
    (err: unknown) =>
      err instanceof BookingError && err.code === "SLOT_UNAVAILABLE"
  );
});

test("6. Cancellation immediately frees slot and rescheduling validates target availability", async () => {
  const { engine } = setupSystem();

  const created = await engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Claire Test", email: "claire.resched@example.com" },
    now: FIXED_NOW,
  });

  // Reschedule to 14:00 with Camille
  const moved = await engine.rescheduleAppointment({
    appointmentId: created.id,
    newDate: TEST_DATE,
    newStartTime: "14:00",
    newProfessionalId: "pro_camille",
    now: FIXED_NOW,
  });

  assert.equal(moved.professionalId, "pro_camille");
  assert.equal(moved.startTime, "14:00");

  // Original Sophie 10:00 slot is now free again
  const sophieSlots = await engine.getAvailableSlots({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(sophieSlots.some((s) => s.startTime === "10:00"));

  // Cancel moved appointment -> Camille 14:00 becomes available again
  const cancelled = await engine.cancelAppointment(moved.id, "Client request", FIXED_NOW);
  assert.equal(cancelled.status, "CANCELLED");

  const camilleSlots = await engine.getAvailableSlots({
    professionalId: "pro_camille",
    serviceId: "haircut",
    date: TEST_DATE,
    now: FIXED_NOW,
  });
  assert.ok(camilleSlots.some((s) => s.startTime === "14:00"));
});

test("7. Schedule exceptions (BLOCKED_PERIOD, DAY_OFF, SPECIAL_HOURS) control availability", async () => {
  const { adapter, engine } = setupSystem();

  // Partial blocked period on TEST_DATE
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

  // Full DAY_OFF on next day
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
  const dayOffSlots = await engine.getAvailableSlots({
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    date: dayOffDate,
    now: FIXED_NOW,
  });
  assert.equal(dayOffSlots.length, 0);

  // SPECIAL_HOURS on Sunday 2026-12-20 (normally closed)
  const specialSunday = "2026-12-20";
  await adapter.schedules.addException({
    professionalId: "pro_isabelle",
    type: "SPECIAL_HOURS",
    date: specialSunday,
    startTime: "11:00",
    endTime: "13:00",
    isWorkingOverride: true,
    reason: "Holiday pop-up opening",
  });
  const specialSlots = await engine.getAvailableSlots({
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    date: specialSunday,
    now: FIXED_NOW,
  });
  assert.ok(specialSlots.length > 0);
  assert.equal(specialSlots[0].startTime, "11:00");
});

test("8. Invalid professional/service combination is rejected", async () => {
  const { engine } = setupSystem();

  // Sophie does not perform manicure
  await assert.rejects(
    () =>
      engine.createBooking({
        professionalId: "pro_sophie",
        serviceId: "manicure",
        date: TEST_DATE,
        startTime: "10:00",
        customer: { fullName: "Invalid Test", email: "invalid@example.com" },
        now: FIXED_NOW,
      }),
    (err: unknown) =>
      err instanceof BookingError && err.code === "INVALID_PROFESSIONAL_SERVICE"
  );
});

test("9. Persistence, corrupted storage recovery, and controlled demo reset work safely", async () => {
  const sharedStorage = new MemoryStorage();
  const sys1 = setupSystem(sharedStorage);

  const initialSummary = sys1.adapter.getDemoStateSummary();
  assert.equal(initialSummary.userAppointments, 0);
  assert.ok(initialSummary.seededAppointments >= 2);

  await sys1.engine.createBooking({
    professionalId: "pro_sophie",
    serviceId: "haircut",
    date: TEST_DATE,
    startTime: "10:00",
    customer: { fullName: "Persisted Guest", email: "persist@example.com" },
    now: FIXED_NOW,
  });

  // New adapter instance reading the same storage sees the persisted user booking
  const sys2 = setupSystem(sharedStorage);
  assert.equal(sys2.adapter.getDemoStateSummary().userAppointments, 1);

  // Reset restores clean seed snapshot
  sys2.adapter.resetDemoData();
  assert.equal(sys2.adapter.getDemoStateSummary().userAppointments, 0);
  assert.equal(sharedStorage.getItem(DEMO_STORAGE_KEY), null);

  // Corrupted or outdated localStorage JSON recovers gracefully without throwing
  sharedStorage.setItem(DEMO_STORAGE_KEY, "{not valid json!!!");
  const sys3 = setupSystem(sharedStorage);
  assert.equal(sys3.adapter.getDemoStateSummary().userAppointments, 0);
  assert.equal(sys3.adapter.getDemoStateSummary().seededAppointments, initialSummary.seededAppointments);

  sharedStorage.setItem(
    DEMO_STORAGE_KEY,
    JSON.stringify({ schemaVersion: 999, broken: true })
  );
  const sys4 = setupSystem(sharedStorage);
  assert.equal(sys4.adapter.getDemoStateSummary().userAppointments, 0);
});
