import {
  ACTIVE_OCCUPYING_STATUSES,
  BookingError,
  type Appointment,
  type AppointmentFilter,
  type AppointmentStatus,
  type AvailabilityQuery,
  type BookingSource,
  type CreateBookingRequest,
  type Customer,
  type PaymentSummary,
  type Professional,
  type ProfessionalService,
  type RescheduleAppointmentRequest,
  type SalonSettings,
  type Service,
  type TimeSlot,
} from "../domain/models";
import type { BookingDataAdapter } from "../repositories/interfaces";
import {
  calculateAvailableSlots,
  resolveEffectiveServiceSpec,
} from "./availability";
import {
  isValidDateString,
  isValidTimeString,
  normalizeEmail,
  normalizePhone,
  parseTimeToMinutes,
  rangesOverlap,
} from "./timeUtils";

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function generateReferenceCode(): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `RR-${randomPart}`;
}

/**
 * Storage-independent salon booking engine.
 *
 * Concurrency note:
 * Uses an in-process per-professional async mutex queue so simultaneous booking
 * or rescheduling calls within the running application serialize atomically and
 * never double-book the same professional while allowing parallel bookings
 * across different professionals.
 *
 * Production databases (e.g. PostgreSQL/Supabase) should additionally enforce
 * concurrency via database transactions and exclusion constraints inside their
 * corresponding BookingDataAdapter implementation.
 */
export class BookingEngine {
  private readonly adapter: BookingDataAdapter;
  private readonly professionalLocks = new Map<string, Promise<void>>();

  constructor(adapter: BookingDataAdapter) {
    this.adapter = adapter;
  }

  get adapterName(): string {
    return this.adapter.adapterName;
  }

  private async withProfessionalLocks<T>(
    professionalIds: string[],
    task: () => Promise<T>
  ): Promise<T> {
    // Acquire locks in deterministic sorted order to avoid deadlocks when
    // rescheduling across two professionals.
    const uniqueSorted = [...new Set(professionalIds)].sort();
    const releases: Array<() => void> = [];

    for (const id of uniqueSorted) {
      const previous = this.professionalLocks.get(id) ?? Promise.resolve();
      let releaseCurrent!: () => void;
      const current = new Promise<void>((resolve) => {
        releaseCurrent = resolve;
      });
      const chain = previous.then(() => current);
      this.professionalLocks.set(id, chain);
      await previous;
      releases.push(() => {
        releaseCurrent();
        if (this.professionalLocks.get(id) === chain) {
          this.professionalLocks.delete(id);
        }
      });
    }

    try {
      return await task();
    } finally {
      for (const release of releases.reverse()) {
        release();
      }
    }
  }

  async getSalonSettings(): Promise<SalonSettings> {
    return this.adapter.salonSettings.getSettings();
  }

  async listProfessionals(activeOnly = true): Promise<Professional[]> {
    return this.adapter.professionals.list({ activeOnly });
  }

  async listServices(activeOnly = true): Promise<Service[]> {
    return this.adapter.services.list({ activeOnly });
  }

  async listProfessionalServices(options?: {
    professionalId?: string;
    serviceId?: string;
    activeOnly?: boolean;
  }): Promise<ProfessionalService[]> {
    return this.adapter.services.listProfessionalServices({
      activeOnly: true,
      ...options,
    });
  }

  async listAppointments(filter?: AppointmentFilter): Promise<Appointment[]> {
    return this.adapter.appointments.list(filter);
  }

  async listCustomers(): Promise<Customer[]> {
    return this.adapter.customers.list();
  }

  async getAvailableSlots(query: AvailabilityQuery): Promise<TimeSlot[]> {
    if (!isValidDateString(query.date)) {
      throw new BookingError(
        "INVALID_INPUT",
        `Invalid date "${query.date}". Expected YYYY-MM-DD.`
      );
    }

    const [settings, professional, service, capability] = await Promise.all([
      this.adapter.salonSettings.getSettings(),
      this.adapter.professionals.getById(query.professionalId),
      this.adapter.services.getById(query.serviceId),
      this.adapter.services.getProfessionalService(
        query.professionalId,
        query.serviceId
      ),
    ]);

    if (!professional || !professional.isActive) return [];
    if (!service || !service.isActive) return [];
    if (!capability || !capability.isActive) return [];

    const serviceSpec = resolveEffectiveServiceSpec(
      service,
      capability,
      settings
    );

    const [businessHours, exceptions, appointments] = await Promise.all([
      this.adapter.schedules.listBusinessHours({
        professionalId: query.professionalId,
        activeOnly: true,
      }),
      this.adapter.schedules.listExceptionsForDate(
        query.date,
        query.professionalId
      ),
      this.adapter.appointments.list({
        professionalId: query.professionalId,
        date: query.date,
      }),
    ]);

    return calculateAvailableSlots({
      date: query.date,
      professionalId: query.professionalId,
      settings,
      serviceSpec,
      businessHours,
      exceptions,
      appointments,
      enforceAdvanceWindow: query.enforceAdvanceWindow ?? true,
      ignoreAppointmentId: query.ignoreAppointmentId,
      now: query.now ?? new Date(),
    });
  }

  async createBooking(request: CreateBookingRequest): Promise<Appointment> {
    if (!isValidDateString(request.date)) {
      throw new BookingError(
        "INVALID_INPUT",
        `Invalid booking date "${request.date}".`
      );
    }
    if (!isValidTimeString(request.startTime)) {
      throw new BookingError(
        "INVALID_INPUT",
        `Invalid start time "${request.startTime}". Expected HH:mm.`
      );
    }

    const fullName = request.customer.fullName.trim();
    const normalizedEmail = normalizeEmail(request.customer.email);
    const normalizedPhone = normalizePhone(request.customer.phone);

    if (fullName.length < 2) {
      throw new BookingError(
        "INVALID_INPUT",
        "Customer full name must be at least 2 characters."
      );
    }
    if (!normalizedEmail && !normalizedPhone) {
      throw new BookingError(
        "INVALID_INPUT",
        "At least an email address or phone number is required."
      );
    }

    const source: BookingSource = request.source ?? "WEBSITE";
    const isWebsite = source === "WEBSITE";

    return this.withProfessionalLocks([request.professionalId], async () => {
      const [settings, professional, service, capability] = await Promise.all([
        this.adapter.salonSettings.getSettings(),
        this.adapter.professionals.getById(request.professionalId),
        this.adapter.services.getById(request.serviceId),
        this.adapter.services.getProfessionalService(
          request.professionalId,
          request.serviceId
        ),
      ]);

      if (!professional || !professional.isActive) {
        throw new BookingError(
          "PROFESSIONAL_NOT_FOUND",
          "Selected professional does not exist or is inactive."
        );
      }
      if (!service || !service.isActive) {
        throw new BookingError(
          "SERVICE_NOT_FOUND",
          "Selected service does not exist or is inactive."
        );
      }
      if (!capability || !capability.isActive) {
        throw new BookingError(
          "INVALID_PROFESSIONAL_SERVICE",
          "Selected professional does not offer the requested service."
        );
      }

      const serviceSpec = resolveEffectiveServiceSpec(
        service,
        capability,
        settings
      );

      const slots = await this.getAvailableSlots({
        professionalId: request.professionalId,
        serviceId: request.serviceId,
        date: request.date,
        enforceAdvanceWindow: isWebsite,
        now: request.now,
      });

      const matchedSlot = slots.find((s) => s.startTime === request.startTime);
      if (!matchedSlot) {
        throw new BookingError(
          "SLOT_UNAVAILABLE",
          `The requested slot (${request.date} ${request.startTime}) is unavailable or outside working hours.`
        );
      }

      // Secondary overlap guard inside the lock
      const existing = await this.adapter.appointments.list({
        professionalId: request.professionalId,
        date: request.date,
      });
      const candidateStart = parseTimeToMinutes(matchedSlot.startTime);
      const candidateEnd = parseTimeToMinutes(matchedSlot.occupiedUntilTime);
      const hasConflict = existing.some(
        (appt) =>
          ACTIVE_OCCUPYING_STATUSES.includes(appt.status) &&
          rangesOverlap(
            candidateStart,
            candidateEnd,
            parseTimeToMinutes(appt.startTime),
            parseTimeToMinutes(appt.occupiedUntilTime)
          )
      );
      if (hasConflict) {
        throw new BookingError(
          "SLOT_UNAVAILABLE",
          "An overlapping appointment already exists for this professional."
        );
      }

      // Resolve or create customer safely (never overwrite existing CRM fields on website bookings)
      const customer = await this.resolveOrCreateCustomer({
        fullName,
        email: normalizedEmail,
        phone: normalizedPhone,
        preferredLocale: request.customer.preferredLocale ?? "fr",
        whatsappOptIn: request.customer.whatsappOptIn ?? false,
        allowOverwriteExisting: !isWebsite,
      });

      const payment = this.computeInitialPaymentSummary(
        service,
        serviceSpec.price,
        settings
      );

      const status: AppointmentStatus =
        request.status ??
        (isWebsite
          ? settings.autoConfirmWebsiteBookings
            ? "CONFIRMED"
            : "PENDING"
          : "CONFIRMED");

      const nowIso = (request.now ?? new Date()).toISOString();
      const appointment: Appointment = {
        id: generateId("appt"),
        referenceCode: generateReferenceCode(),
        customerId: customer.id,
        professionalId: request.professionalId,
        serviceId: request.serviceId,
        date: matchedSlot.date,
        startTime: matchedSlot.startTime,
        endTime: matchedSlot.endTime,
        occupiedUntilTime: matchedSlot.occupiedUntilTime,
        startsAt: matchedSlot.startsAt,
        endsAt: matchedSlot.endsAt,
        occupiedUntil: matchedSlot.occupiedUntil,
        status,
        source,
        servicePriceSnapshot: serviceSpec.price,
        currencySnapshot: settings.currency,
        durationMinutesSnapshot: serviceSpec.durationMinutes,
        bufferMinutesSnapshot: serviceSpec.bufferMinutes,
        payment,
        customerNotes: request.customerNotes?.trim() || null,
        internalNotes: isWebsite ? null : request.internalNotes?.trim() || null,
        cancelledAt: null,
        cancellationReason: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      return this.adapter.appointments.create(appointment);
    });
  }

  async cancelAppointment(
    appointmentId: string,
    reason?: string,
    now?: Date
  ): Promise<Appointment> {
    const existing = await this.adapter.appointments.getById(appointmentId);
    if (!existing) {
      throw new BookingError(
        "APPOINTMENT_NOT_FOUND",
        `Appointment "${appointmentId}" was not found.`
      );
    }

    if (existing.status === "COMPLETED") {
      throw new BookingError(
        "INVALID_STATUS_TRANSITION",
        "Completed appointments cannot be cancelled."
      );
    }

    const nowIso = (now ?? new Date()).toISOString();
    return this.adapter.appointments.update(appointmentId, {
      status: "CANCELLED",
      cancelledAt: nowIso,
      cancellationReason: reason?.trim() || null,
      updatedAt: nowIso,
    });
  }

  async rescheduleAppointment(
    request: RescheduleAppointmentRequest
  ): Promise<Appointment> {
    if (!isValidDateString(request.newDate)) {
      throw new BookingError(
        "INVALID_INPUT",
        `Invalid reschedule date "${request.newDate}".`
      );
    }
    if (!isValidTimeString(request.newStartTime)) {
      throw new BookingError(
        "INVALID_INPUT",
        `Invalid reschedule start time "${request.newStartTime}".`
      );
    }

    const existing = await this.adapter.appointments.getById(
      request.appointmentId
    );
    if (!existing) {
      throw new BookingError(
        "APPOINTMENT_NOT_FOUND",
        `Appointment "${request.appointmentId}" was not found.`
      );
    }

    if (
      existing.status === "CANCELLED" ||
      existing.status === "COMPLETED" ||
      existing.status === "NO_SHOW"
    ) {
      throw new BookingError(
        "INVALID_STATUS_TRANSITION",
        `Cannot reschedule an appointment with status "${existing.status}".`
      );
    }

    const targetProfessionalId =
      request.newProfessionalId ?? existing.professionalId;

    return this.withProfessionalLocks(
      [existing.professionalId, targetProfessionalId],
      async () => {
        const capability = await this.adapter.services.getProfessionalService(
          targetProfessionalId,
          existing.serviceId
        );
        if (!capability || !capability.isActive) {
          throw new BookingError(
            "INVALID_PROFESSIONAL_SERVICE",
            "Target professional does not offer this appointment's service."
          );
        }

        const slots = await this.getAvailableSlots({
          professionalId: targetProfessionalId,
          serviceId: existing.serviceId,
          date: request.newDate,
          enforceAdvanceWindow: request.enforceAdvanceWindow ?? true,
          ignoreAppointmentId: existing.id,
          now: request.now,
        });

        const matchedSlot = slots.find(
          (s) => s.startTime === request.newStartTime
        );
        if (!matchedSlot) {
          throw new BookingError(
            "SLOT_UNAVAILABLE",
            `The requested reschedule slot (${request.newDate} ${request.newStartTime}) is unavailable.`
          );
        }

        const nowIso = (request.now ?? new Date()).toISOString();
        return this.adapter.appointments.update(existing.id, {
          professionalId: targetProfessionalId,
          date: matchedSlot.date,
          startTime: matchedSlot.startTime,
          endTime: matchedSlot.endTime,
          occupiedUntilTime: matchedSlot.occupiedUntilTime,
          startsAt: matchedSlot.startsAt,
          endsAt: matchedSlot.endsAt,
          occupiedUntil: matchedSlot.occupiedUntil,
          updatedAt: nowIso,
        });
      }
    );
  }

  async updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus,
    now?: Date
  ): Promise<Appointment> {
    const existing = await this.adapter.appointments.getById(appointmentId);
    if (!existing) {
      throw new BookingError(
        "APPOINTMENT_NOT_FOUND",
        `Appointment "${appointmentId}" was not found.`
      );
    }

    const nowIso = (now ?? new Date()).toISOString();
    return this.adapter.appointments.update(appointmentId, {
      status,
      cancelledAt: status === "CANCELLED" ? nowIso : existing.cancelledAt,
      updatedAt: nowIso,
    });
  }

  private async resolveOrCreateCustomer(input: {
    fullName: string;
    email: string | null;
    phone: string | null;
    preferredLocale: "fr" | "en" | "es";
    whatsappOptIn: boolean;
    allowOverwriteExisting: boolean;
  }): Promise<Customer> {
    let existing: Customer | null = null;

    if (input.email) {
      existing = await this.adapter.customers.findByEmail(input.email);
    }
    if (!existing && input.phone) {
      existing = await this.adapter.customers.findByPhone(input.phone);
    }

    if (!existing) {
      return this.adapter.customers.create({
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        preferredLocale: input.preferredLocale,
        whatsappOptIn: input.whatsappOptIn,
        notes: null,
      });
    }

    // For unauthenticated website guests, never overwrite existing CRM fields;
    // only backfill missing (null) contact details safely.
    const patch: Partial<Omit<Customer, "id" | "createdAt" | "updatedAt">> = {};
    if (input.allowOverwriteExisting) {
      patch.fullName = input.fullName;
      if (input.phone) patch.phone = input.phone;
      if (input.email) patch.email = input.email;
      patch.preferredLocale = input.preferredLocale;
    } else {
      if (!existing.phone && input.phone) {
        patch.phone = input.phone;
      }
      if (!existing.email && input.email) {
        const emailOwner = await this.adapter.customers.findByEmail(input.email);
        if (!emailOwner) {
          patch.email = input.email;
        }
      }
    }

    if (Object.keys(patch).length === 0) {
      return existing;
    }

    return this.adapter.customers.update(existing.id, patch);
  }

  private computeInitialPaymentSummary(
    service: Service,
    effectivePrice: number,
    settings: SalonSettings
  ): PaymentSummary {
    let depositRequiredAmount = 0;

    if (settings.depositsEnabled || service.depositRequired) {
      if (service.depositAmount !== null) {
        depositRequiredAmount = Math.min(service.depositAmount, effectivePrice);
      } else if (settings.defaultDepositType === "PERCENTAGE") {
        const pct = Math.max(0, Math.min(100, settings.defaultDepositValue));
        depositRequiredAmount = Math.round(effectivePrice * pct) / 100;
      } else {
        depositRequiredAmount = Math.min(
          settings.defaultDepositValue,
          effectivePrice
        );
      }
    }

    return {
      status: depositRequiredAmount > 0 ? "UNPAID" : "NOT_REQUIRED",
      depositRequiredAmount,
      paidAmount: 0,
      refundedAmount: 0,
      providerReference: null,
    };
  }
}
