import {
  ACTIVE_OCCUPYING_STATUSES,
  type Appointment,
  type BusinessHours,
  type LocalDateString,
  type ProfessionalService,
  type SalonSettings,
  type ScheduleException,
  type Service,
  type TimeSlot,
} from "../domain/models";
import {
  addDaysToDate,
  formatMinutesToTime,
  getSalonLocalNow,
  getWeekdayForDate,
  isValidDateString,
  localDateTimeToIso,
  parseTimeToMinutes,
  rangesOverlap,
} from "./timeUtils";

export interface EffectiveServiceSpec {
  durationMinutes: number;
  bufferMinutes: number;
  totalMinutes: number;
  price: number;
}

export function resolveEffectiveServiceSpec(
  service: Service,
  capability: ProfessionalService,
  settings: SalonSettings
): EffectiveServiceSpec {
  const durationMinutes = capability.customDurationMinutes ?? service.durationMinutes;
  const serviceBuffer = capability.customBufferMinutes ?? service.bufferMinutes;
  const bufferMinutes = Math.max(serviceBuffer, settings.defaultBufferMinutes);
  const price = capability.customPrice ?? service.price;

  return {
    durationMinutes,
    bufferMinutes,
    totalMinutes: durationMinutes + bufferMinutes,
    price,
  };
}

export interface AvailabilityCalculationInput {
  date: LocalDateString;
  professionalId: string;
  settings: SalonSettings;
  serviceSpec: EffectiveServiceSpec;
  businessHours: BusinessHours[];
  exceptions: ScheduleException[];
  appointments: Appointment[];
  enforceAdvanceWindow: boolean;
  ignoreAppointmentId?: string;
  now: Date;
}

interface MinuteWindow {
  start: number;
  end: number;
}

/**
 * Pure, deterministic availability calculator.
 * Independent of any database or storage backend.
 */
export function calculateAvailableSlots(
  input: AvailabilityCalculationInput
): TimeSlot[] {
  const {
    date,
    professionalId,
    settings,
    serviceSpec,
    businessHours,
    exceptions,
    appointments,
    enforceAdvanceWindow,
    ignoreAppointmentId,
    now,
  } = input;

  if (!isValidDateString(date)) {
    return [];
  }

  const localNow = getSalonLocalNow(now, settings.timezone);

  if (enforceAdvanceWindow) {
    const maxDate = addDaysToDate(localNow.date, settings.maxAdvanceBookingDays);
    if (date < localNow.date || date > maxDate) {
      return [];
    }
  }

  // Filter exceptions relevant to this date & professional (or salon-wide)
  const dateExceptions = exceptions.filter(
    (ex) =>
      ex.date === date &&
      (ex.professionalId === null || ex.professionalId === professionalId)
  );

  // 1. Any full-day closure (salon-wide or professional-specific) yields 0 slots
  const hasFullDayClosure = dateExceptions.some(
    (ex) => !ex.isWorkingOverride && ex.startTime === null && ex.endTime === null
  );
  if (hasFullDayClosure) {
    return [];
  }

  // 2. Determine working windows (SPECIAL_HOURS override regular weekly schedule)
  const proSpecialHours = dateExceptions.filter(
    (ex) =>
      ex.isWorkingOverride &&
      ex.professionalId === professionalId &&
      ex.startTime !== null &&
      ex.endTime !== null
  );
  const salonSpecialHours = dateExceptions.filter(
    (ex) =>
      ex.isWorkingOverride &&
      ex.professionalId === null &&
      ex.startTime !== null &&
      ex.endTime !== null
  );

  let workingWindows: MinuteWindow[] = [];

  if (proSpecialHours.length > 0) {
    workingWindows = proSpecialHours.map((ex) => ({
      start: parseTimeToMinutes(ex.startTime!),
      end: parseTimeToMinutes(ex.endTime!),
    }));
  } else if (salonSpecialHours.length > 0) {
    workingWindows = salonSpecialHours.map((ex) => ({
      start: parseTimeToMinutes(ex.startTime!),
      end: parseTimeToMinutes(ex.endTime!),
    }));
  } else {
    const weekday = getWeekdayForDate(date);
    workingWindows = businessHours
      .filter(
        (bh) =>
          bh.isActive &&
          bh.professionalId === professionalId &&
          bh.weekday === weekday
      )
      .map((bh) => ({
        start: parseTimeToMinutes(bh.startTime),
        end: parseTimeToMinutes(bh.endTime),
      }));
  }

  workingWindows = workingWindows
    .filter((w) => w.end > w.start)
    .sort((a, b) => a.start - b.start);

  if (workingWindows.length === 0) {
    return [];
  }

  // 3. Collect partial-day blocked ranges
  const blockedWindows: MinuteWindow[] = dateExceptions
    .filter(
      (ex) =>
        !ex.isWorkingOverride && ex.startTime !== null && ex.endTime !== null
    )
    .map((ex) => ({
      start: parseTimeToMinutes(ex.startTime!),
      end: parseTimeToMinutes(ex.endTime!),
    }))
    .filter((w) => w.end > w.start);

  // 4. Collect active occupying appointments for this professional on this date
  const occupyingWindows: MinuteWindow[] = appointments
    .filter(
      (appt) =>
        appt.professionalId === professionalId &&
        appt.date === date &&
        appt.id !== ignoreAppointmentId &&
        ACTIVE_OCCUPYING_STATUSES.includes(appt.status)
    )
    .map((appt) => ({
      start: parseTimeToMinutes(appt.startTime),
      end: parseTimeToMinutes(appt.occupiedUntilTime),
    }));

  // 5. Compute minimum allowed start minute for today when enforcing advance notice
  const minAllowedMinuteToday =
    enforceAdvanceWindow && date === localNow.date
      ? localNow.minutes + settings.minAdvanceBookingMinutes
      : -1;

  // 6. Generate stepped candidate slots and filter out conflicts
  const slots: TimeSlot[] = [];
  const step = settings.slotIntervalMinutes;
  const { durationMinutes, totalMinutes } = serviceSpec;

  for (const win of workingWindows) {
    for (
      let cursor = win.start;
      cursor + totalMinutes <= win.end;
      cursor += step
    ) {
      if (minAllowedMinuteToday >= 0 && cursor < minAllowedMinuteToday) {
        continue;
      }

      const slotEndMinute = cursor + durationMinutes;
      const occupiedUntilMinute = cursor + totalMinutes;

      const hitsBlocked = blockedWindows.some((blk) =>
        rangesOverlap(cursor, occupiedUntilMinute, blk.start, blk.end)
      );
      if (hitsBlocked) continue;

      const hitsAppointment = occupyingWindows.some((occ) =>
        rangesOverlap(cursor, occupiedUntilMinute, occ.start, occ.end)
      );
      if (hitsAppointment) continue;

      const startTime = formatMinutesToTime(cursor);
      const endTime = formatMinutesToTime(slotEndMinute);
      const occupiedUntilTime = formatMinutesToTime(occupiedUntilMinute);

      slots.push({
        date,
        startTime,
        endTime,
        occupiedUntilTime,
        startsAt: localDateTimeToIso(date, startTime, settings.timezone),
        endsAt: localDateTimeToIso(date, endTime, settings.timezone),
        occupiedUntil: localDateTimeToIso(
          date,
          occupiedUntilTime,
          settings.timezone
        ),
      });
    }
  }

  return slots;
}
