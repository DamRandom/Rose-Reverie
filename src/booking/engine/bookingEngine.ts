import {
  ACTIVE_OCCUPYING_STATUSES,
  ANY_PROFESSIONAL_ID,
  BookingError,
  type AggregatedTimeSlot,
  type Appointment,
  type AppointmentFilter,
  type AppointmentStatus,
  type AvailabilityQuery,
  type BookingSource,
  type CreateBookingRequest,
  type Customer,
  type EditAppointmentRequest,
  type LocalDateString,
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
  formatMinutesToTime,
  isValidDateString,
  isValidTimeString,
  localDateTimeToIso,
  normalizeEmail,
  normalizePhone,
  parseTimeToMinutes,
  rangesOverlap,
} from "./timeUtils";

/**
 * Valid status transition table (READY_FOR_INTEGRATION).
 * Terminal states (COMPLETED, CANCELLED, NO_SHOW) cannot be reopened as active bookings.
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<
  AppointmentStatus,
  readonly AppointmentStatus[]
> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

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
 * Storage-independent salon booking engine (READY_FOR_INTEGRATION).
 *
 * Concurrency note (DEMO_ONLY):
 * Uses an in-process per-professional async mutex queue so simultaneous booking
 * or rescheduling calls within the running application serialize atomically.
 * Production database adapters (FUTURE_INTEGRATION) must additionally enforce
 * concurrency via database transactions and exclusion constraints.
 */
export class BookingEngine {
  private readonly adapter: BookingDataAdapter;
  // DEMO_ONLY: in-memory lock coordinates concurrency within a single runtime only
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

  async listEligibleProfessionalsForService(
    serviceId: string
  ): Promise<Array<{ professional: Professional; capability: ProfessionalService }>> {
    const [professionals, capabilities] = await Promise.all([
      this.adapter.professionals.list({ activeOnly: true }),
      this.adapter.services.listProfessionalServices({
        serviceId,
        activeOnly: true,
      }),
    ]);

    const capByPro = new Map(capabilities.map((c) => [c.professionalId, c]));
    return professionals
      .filter((p) => capByPro.has(p.id))
      .map((professional) => ({
        professional,
        capability: capByPro.get(professional.id)!,
      }));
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

    if (query.professionalId === ANY_PROFESSIONAL_ID) {
      return this.getAggregatedAvailableSlots({
        serviceId: query.serviceId,
        date: query.date,
        enforceAdvanceWindow: query.enforceAdvanceWindow,
        ignoreAppointmentId: query.ignoreAppointmentId,
        now: query.now,
      });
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

  /**
   * Calculates combined availability across all active professionals capable of
   * performing `serviceId` (used when the customer chooses "Any available professional").
   */
  async getAggregatedAvailableSlots(query: {
    serviceId: string;
    date: LocalDateString;
    enforceAdvanceWindow?: boolean;
    ignoreAppointmentId?: string;
    now?: Date;
  }): Promise<AggregatedTimeSlot[]> {
    const eligible = await this.listEligibleProfessionalsForService(
      query.serviceId
    );
    if (eligible.length === 0) return [];

    const slotMap = new Map<string, AggregatedTimeSlot>();

    for (const { professional } of eligible) {
      const proSlots = await this.getAvailableSlots({
        professionalId: professional.id,
        serviceId: query.serviceId,
        date: query.date,
        enforceAdvanceWindow: query.enforceAdvanceWindow,
        ignoreAppointmentId: query.ignoreAppointmentId,
        now: query.now,
      });

      for (const slot of proSlots) {
        const existing = slotMap.get(slot.startTime);
        if (!existing) {
          slotMap.set(slot.startTime, {
            ...slot,
            availableProfessionalIds: [professional.id],
            recommendedProfessionalId: professional.id,
          });
        } else {
          existing.availableProfessionalIds.push(professional.id);
        }
      }
    }

    return [...slotMap.values()].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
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

    // Determine lock scope: single professional, or all eligible professionals when "ANY"
    let lockIds: string[];
    if (request.professionalId === ANY_PROFESSIONAL_ID) {
      const eligible = await this.listEligibleProfessionalsForService(
        request.serviceId
      );
      if (eligible.length === 0) {
        throw new BookingError(
          "INVALID_PROFESSIONAL_SERVICE",
          "No active professionals can perform the requested service."
        );
      }
      lockIds = eligible.map((e) => e.professional.id);
    } else {
      lockIds = [request.professionalId];
    }

    return this.withProfessionalLocks(lockIds, async () => {
      let resolvedProfessionalId = request.professionalId;

      if (request.professionalId === ANY_PROFESSIONAL_ID) {
        const aggregated = await this.getAggregatedAvailableSlots({
          serviceId: request.serviceId,
          date: request.date,
          enforceAdvanceWindow: isWebsite,
          now: request.now,
        });
        const match = aggregated.find((s) => s.startTime === request.startTime);
        if (!match) {
          throw new BookingError(
            "SLOT_UNAVAILABLE",
            `No professional is available for ${request.date} ${request.startTime}.`
          );
        }
        resolvedProfessionalId = match.recommendedProfessionalId;
      }

      const [settings, professional, service, capability] = await Promise.all([
        this.adapter.salonSettings.getSettings(),
        this.adapter.professionals.getById(resolvedProfessionalId),
        this.adapter.services.getById(request.serviceId),
        this.adapter.services.getProfessionalService(
          resolvedProfessionalId,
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
        professionalId: resolvedProfessionalId,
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
        professionalId: resolvedProfessionalId,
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
        professionalId: resolvedProfessionalId,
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

      // FUTURE_INTEGRATION: Trigger email/SMS/WhatsApp notification hook here
      return this.adapter.appointments.create(appointment);
    });
  }

  /**
   * Administrative appointment editing (READY_FOR_INTEGRATION).
   * Validates service/professional compatibility and recalculates duration/price
   * and slot conflict checks if service or professional changes.
   */
  async editAppointment(request: EditAppointmentRequest): Promise<Appointment> {
    const existing = await this.adapter.appointments.getById(
      request.appointmentId
    );
    if (!existing) {
      throw new BookingError(
        "APPOINTMENT_NOT_FOUND",
        `Appointment "${request.appointmentId}" was not found.`
      );
    }

    const targetProfessionalId =
      request.professionalId ?? existing.professionalId;
    const targetServiceId = request.serviceId ?? existing.serviceId;
    const scheduleImpacted =
      targetProfessionalId !== existing.professionalId ||
      targetServiceId !== existing.serviceId;

    return this.withProfessionalLocks(
      [existing.professionalId, targetProfessionalId],
      async () => {
        if (request.customer) {
          const customer = await this.adapter.customers.getById(
            existing.customerId
          );
          if (customer) {
            const nextName =
              request.customer.fullName !== undefined
                ? request.customer.fullName.trim()
                : customer.fullName;
            const nextPhone =
              request.customer.phone !== undefined
                ? normalizePhone(request.customer.phone)
                : customer.phone;
            const nextEmail =
              request.customer.email !== undefined
                ? normalizeEmail(request.customer.email)
                : customer.email;

            if (nextName.length < 2) {
              throw new BookingError(
                "INVALID_INPUT",
                "Customer full name must be at least 2 characters."
              );
            }
            if (!nextPhone && !nextEmail) {
              throw new BookingError(
                "INVALID_INPUT",
                "Customer must keep at least a phone number or email."
              );
            }

            await this.adapter.customers.update(customer.id, {
              fullName: nextName,
              phone: nextPhone,
              email: nextEmail,
            });
          }
        }

        const nowIso = (request.now ?? new Date()).toISOString();
        const patch: Partial<Omit<Appointment, "id" | "createdAt">> = {
          updatedAt: nowIso,
        };

        if (request.customerNotes !== undefined) {
          patch.customerNotes = request.customerNotes?.trim() || null;
        }
        if (request.internalNotes !== undefined) {
          patch.internalNotes = request.internalNotes?.trim() || null;
        }

        if (scheduleImpacted) {
          const [settings, service, capability] = await Promise.all([
            this.adapter.salonSettings.getSettings(),
            this.adapter.services.getById(targetServiceId),
            this.adapter.services.getProfessionalService(
              targetProfessionalId,
              targetServiceId
            ),
          ]);

          if (!service || !service.isActive) {
            throw new BookingError(
              "SERVICE_NOT_FOUND",
              "Target service does not exist or is inactive."
            );
          }
          if (!capability || !capability.isActive) {
            throw new BookingError(
              "INVALID_PROFESSIONAL_SERVICE",
              "Target professional cannot perform the selected service."
            );
          }

          const spec = resolveEffectiveServiceSpec(
            service,
            capability,
            settings
          );

          if (ACTIVE_OCCUPYING_STATUSES.includes(existing.status)) {
            const slots = await this.getAvailableSlots({
              professionalId: targetProfessionalId,
              serviceId: targetServiceId,
              date: existing.date,
              enforceAdvanceWindow: false,
              ignoreAppointmentId: existing.id,
              now: request.now,
            });

            const validSlot = slots.find(
              (s) => s.startTime === existing.startTime
            );
            if (!validSlot) {
              throw new BookingError(
                "SLOT_UNAVAILABLE",
                "The new professional or service duration conflicts with availability."
              );
            }

            patch.endTime = validSlot.endTime;
            patch.occupiedUntilTime = validSlot.occupiedUntilTime;
            patch.endsAt = validSlot.endsAt;
            patch.occupiedUntil = validSlot.occupiedUntil;
          } else {
            const startMin = parseTimeToMinutes(existing.startTime);
            const endTime = formatMinutesToTime(startMin + spec.durationMinutes);
            const occTime = formatMinutesToTime(startMin + spec.totalMinutes);
            patch.endTime = endTime;
            patch.occupiedUntilTime = occTime;
            patch.endsAt = localDateTimeToIso(
              existing.date,
              endTime,
              settings.timezone
            );
            patch.occupiedUntil = localDateTimeToIso(
              existing.date,
              occTime,
              settings.timezone
            );
          }

          patch.professionalId = targetProfessionalId;
          patch.serviceId = targetServiceId;
          patch.servicePriceSnapshot = spec.price;
          patch.durationMinutesSnapshot = spec.durationMinutes;
          patch.bufferMinutesSnapshot = spec.bufferMinutes;
        }

        return this.adapter.appointments.update(existing.id, patch);
      }
    );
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

    if (!ALLOWED_STATUS_TRANSITIONS[existing.status].includes("CANCELLED")) {
      throw new BookingError(
        "INVALID_STATUS_TRANSITION",
        `Cannot cancel an appointment with status "${existing.status}".`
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
        const [settings, service, capability] = await Promise.all([
          this.adapter.salonSettings.getSettings(),
          this.adapter.services.getById(existing.serviceId),
          this.adapter.services.getProfessionalService(
            targetProfessionalId,
            existing.serviceId
          ),
        ]);

        if (!service || !service.isActive) {
          throw new BookingError(
            "SERVICE_NOT_FOUND",
            "Appointment service is no longer active."
          );
        }
        if (!capability || !capability.isActive) {
          throw new BookingError(
            "INVALID_PROFESSIONAL_SERVICE",
            "Target professional does not offer this appointment's service."
          );
        }

        const spec = resolveEffectiveServiceSpec(service, capability, settings);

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
          servicePriceSnapshot: spec.price,
          durationMinutesSnapshot: spec.durationMinutes,
          bufferMinutesSnapshot: spec.bufferMinutes,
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

    if (existing.status === status) {
      return existing;
    }

    if (!ALLOWED_STATUS_TRANSITIONS[existing.status].includes(status)) {
      throw new BookingError(
        "INVALID_STATUS_TRANSITION",
        `Transition from "${existing.status}" to "${status}" is not permitted.`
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
