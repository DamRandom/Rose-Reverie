import type {
  Appointment,
  AppointmentFilter,
  BusinessHours,
  Customer,
  LocalDateString,
  Professional,
  ProfessionalService,
  SalonSettings,
  ScheduleException,
  Service,
  Weekday,
} from "../../domain/models";
import type {
  AppointmentRepository,
  BookingDataAdapter,
  CustomerRepository,
  ProfessionalRepository,
  SalonSettingsRepository,
  ScheduleRepository,
  ServiceRepository,
} from "../../repositories/interfaces";
import { normalizeEmail, normalizePhone } from "../../engine/timeUtils";
import { createDemoSeedSnapshot, type DemoSeedSnapshot } from "./seedData";
import {
  clearPersistedDelta,
  createEmptyDelta,
  DEMO_STORAGE_KEY,
  getBrowserLocalStorage,
  loadPersistedDelta,
  savePersistedDelta,
  type DemoPersistedDelta,
  type KeyValueStorage,
} from "./storage";

function generateRecordId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getTodayIsoDate(): LocalDateString {
  return new Date().toISOString().slice(0, 10);
}

export interface DemoBookingAdapterOptions {
  storage?: KeyValueStorage;
  storageKey?: string;
  anchorDate?: LocalDateString;
}

/**
 * Local, browser-ready BookingDataAdapter backed by:
 * - Immutable seeded Rosé Reverie demo data
 * - Persisted user-created delta records in localStorage (with safe fallback)
 *
 * Limitations:
 * Browser localStorage is per-device/per-browser and does not provide
 * cross-device synchronization or production multi-server concurrency guarantees.
 */
export class DemoBookingAdapter implements BookingDataAdapter {
  readonly adapterName = "demo-local-storage";

  private readonly storage: KeyValueStorage;
  private readonly storageKey: string;
  private readonly anchorDate: LocalDateString;
  private seed: DemoSeedSnapshot;
  private delta: DemoPersistedDelta;

  readonly salonSettings: SalonSettingsRepository;
  readonly professionals: ProfessionalRepository;
  readonly services: ServiceRepository;
  readonly schedules: ScheduleRepository;
  readonly customers: CustomerRepository;
  readonly appointments: AppointmentRepository;

  constructor(options: DemoBookingAdapterOptions = {}) {
    this.storage = options.storage ?? getBrowserLocalStorage();
    this.storageKey = options.storageKey ?? DEMO_STORAGE_KEY;
    this.anchorDate = options.anchorDate ?? getTodayIsoDate();
    this.seed = createDemoSeedSnapshot(this.anchorDate);
    this.delta = loadPersistedDelta(this.storage, this.storageKey);

    this.salonSettings = {
      getSettings: async (): Promise<SalonSettings> => ({
        ...this.seed.salonSettings,
        ...(this.delta.settingsOverride ?? {}),
      }),
      updateSettings: async (
        patch: Partial<SalonSettings>
      ): Promise<SalonSettings> => {
        this.delta.settingsOverride = {
          ...(this.delta.settingsOverride ?? {}),
          ...patch,
        };
        this.persist();
        return {
          ...this.seed.salonSettings,
          ...this.delta.settingsOverride,
        };
      },
    };

    this.professionals = {
      list: async (opts): Promise<Professional[]> => {
        const list = this.seed.professionals.map((p) => ({ ...p }));
        const filtered = opts?.activeOnly ? list.filter((p) => p.isActive) : list;
        return filtered.sort((a, b) => a.displayOrder - b.displayOrder);
      },
      getById: async (id: string): Promise<Professional | null> => {
        const found = this.seed.professionals.find((p) => p.id === id);
        return found ? { ...found } : null;
      },
    };

    this.services = {
      list: async (opts): Promise<Service[]> => {
        const list = this.seed.services.map((s) => ({ ...s }));
        const filtered = opts?.activeOnly ? list.filter((s) => s.isActive) : list;
        return filtered.sort((a, b) => a.displayOrder - b.displayOrder);
      },
      getById: async (id: string): Promise<Service | null> => {
        const found = this.seed.services.find((s) => s.id === id);
        return found ? { ...found } : null;
      },
      listProfessionalServices: async (opts): Promise<ProfessionalService[]> => {
        return this.seed.professionalServices
          .filter((ps) => {
            if (opts?.professionalId && ps.professionalId !== opts.professionalId)
              return false;
            if (opts?.serviceId && ps.serviceId !== opts.serviceId) return false;
            if (opts?.activeOnly && !ps.isActive) return false;
            return true;
          })
          .map((ps) => ({ ...ps }));
      },
      getProfessionalService: async (
        professionalId: string,
        serviceId: string
      ): Promise<ProfessionalService | null> => {
        const found = this.seed.professionalServices.find(
          (ps) =>
            ps.professionalId === professionalId && ps.serviceId === serviceId
        );
        return found ? { ...found } : null;
      },
    };

    this.schedules = {
      listBusinessHours: async (opts): Promise<BusinessHours[]> => {
        return this.seed.businessHours
          .filter((bh) => {
            if (opts?.professionalId && bh.professionalId !== opts.professionalId)
              return false;
            if (
              opts?.weekday !== undefined &&
              bh.weekday !== (opts.weekday as Weekday)
            )
              return false;
            if (opts?.activeOnly && !bh.isActive) return false;
            return true;
          })
          .map((bh) => ({ ...bh }));
      },
      listExceptionsForDate: async (
        date: LocalDateString,
        professionalId?: string
      ): Promise<ScheduleException[]> => {
        const all = [
          ...this.seed.scheduleExceptions,
          ...this.delta.userExceptions,
        ];
        return all
          .filter((ex) => {
            if (ex.date !== date) return false;
            if (
              professionalId !== undefined &&
              ex.professionalId !== null &&
              ex.professionalId !== professionalId
            ) {
              return false;
            }
            return true;
          })
          .map((ex) => ({ ...ex }));
      },
      addException: async (
        exception: Omit<ScheduleException, "id">
      ): Promise<ScheduleException> => {
        const created: ScheduleException = {
          ...exception,
          id: generateRecordId("exc"),
        };
        this.delta.userExceptions.push(created);
        this.persist();
        return { ...created };
      },
    };

    this.customers = {
      list: async (): Promise<Customer[]> => this.mergedCustomers(),
      getById: async (id: string): Promise<Customer | null> => {
        return this.mergedCustomers().find((c) => c.id === id) ?? null;
      },
      findByEmail: async (email: string): Promise<Customer | null> => {
        const normalized = normalizeEmail(email);
        if (!normalized) return null;
        return (
          this.mergedCustomers().find(
            (c) => normalizeEmail(c.email) === normalized
          ) ?? null
        );
      },
      findByPhone: async (phone: string): Promise<Customer | null> => {
        const normalized = normalizePhone(phone);
        if (!normalized) return null;
        return (
          this.mergedCustomers().find(
            (c) => normalizePhone(c.phone) === normalized
          ) ?? null
        );
      },
      create: async (input): Promise<Customer> => {
        const nowIso = new Date().toISOString();
        const created: Customer = {
          ...input,
          id: generateRecordId("cust"),
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        this.delta.userCustomers.push(created);
        this.persist();
        return { ...created };
      },
      update: async (id, patch): Promise<Customer> => {
        const nowIso = new Date().toISOString();
        const userIdx = this.delta.userCustomers.findIndex((c) => c.id === id);
        if (userIdx >= 0) {
          this.delta.userCustomers[userIdx] = {
            ...this.delta.userCustomers[userIdx],
            ...patch,
            updatedAt: nowIso,
          };
          this.persist();
          return { ...this.delta.userCustomers[userIdx] };
        }

        const seedCustomer = this.seed.customers.find((c) => c.id === id);
        if (!seedCustomer) {
          throw new Error(`Customer "${id}" not found.`);
        }

        this.delta.customerOverrides[id] = {
          ...(this.delta.customerOverrides[id] ?? {}),
          ...patch,
          updatedAt: nowIso,
        };
        this.persist();
        return { ...seedCustomer, ...this.delta.customerOverrides[id] };
      },
    };

    this.appointments = {
      list: async (filter?: AppointmentFilter): Promise<Appointment[]> => {
        this.reloadFromStorage();
        return this.mergedAppointments().filter((appt) => {
          if (
            filter?.professionalId &&
            appt.professionalId !== filter.professionalId
          )
            return false;
          if (filter?.customerId && appt.customerId !== filter.customerId)
            return false;
          if (filter?.date && appt.date !== filter.date) return false;
          if (filter?.source && appt.source !== filter.source) return false;
          if (
            filter?.statuses &&
            filter.statuses.length > 0 &&
            !filter.statuses.includes(appt.status)
          ) {
            return false;
          }
          return true;
        });
      },
      getById: async (id: string): Promise<Appointment | null> => {
        this.reloadFromStorage();
        return this.mergedAppointments().find((a) => a.id === id) ?? null;
      },
      create: async (appointment: Appointment): Promise<Appointment> => {
        this.reloadFromStorage();
        const copy: Appointment = {
          ...appointment,
          payment: { ...appointment.payment },
        };
        this.delta.userAppointments.push(copy);
        this.persist();
        return { ...copy, payment: { ...copy.payment } };
      },
      update: async (id, patch): Promise<Appointment> => {
        this.reloadFromStorage();
        const userIdx = this.delta.userAppointments.findIndex(
          (a) => a.id === id
        );
        if (userIdx >= 0) {
          this.delta.userAppointments[userIdx] = {
            ...this.delta.userAppointments[userIdx],
            ...patch,
          };
          this.persist();
          const updated = this.delta.userAppointments[userIdx];
          return { ...updated, payment: { ...updated.payment } };
        }

        const seedAppt = this.seed.appointments.find((a) => a.id === id);
        if (!seedAppt) {
          throw new Error(`Appointment "${id}" not found.`);
        }

        this.delta.appointmentOverrides[id] = {
          ...(this.delta.appointmentOverrides[id] ?? {}),
          ...patch,
        };
        this.persist();
        const merged = { ...seedAppt, ...this.delta.appointmentOverrides[id] };
        return { ...merged, payment: { ...merged.payment } };
      },
    };
  }

  /**
   * Reloads persisted delta from storage (e.g., when another tab modifies localStorage).
   * DEMO_ONLY.
   */
  reloadFromStorage(): void {
    this.delta = loadPersistedDelta(this.storage, this.storageKey);
  }

  /**
   * Controlled demo reset: clears all user-created records and overrides from
   * localStorage and restores the clean initial seed snapshot.
   * Intended for administrative/demo controls, not customer booking flows.
   */
  resetDemoData(): void {
    clearPersistedDelta(this.storage, this.storageKey);
    this.delta = createEmptyDelta();
    this.seed = createDemoSeedSnapshot(this.anchorDate);
  }

  /** Inspects counts of user-created vs seeded records (useful for demo/admin diagnostics). */
  getDemoStateSummary(): {
    seededAppointments: number;
    userAppointments: number;
    seededCustomers: number;
    userCustomers: number;
  } {
    return {
      seededAppointments: this.seed.appointments.length,
      userAppointments: this.delta.userAppointments.length,
      seededCustomers: this.seed.customers.length,
      userCustomers: this.delta.userCustomers.length,
    };
  }

  private persist(): void {
    savePersistedDelta(this.storage, this.delta, this.storageKey);
  }

  private mergedCustomers(): Customer[] {
    const seeded = this.seed.customers.map((c) => ({
      ...c,
      ...(this.delta.customerOverrides[c.id] ?? {}),
    }));
    const userCreated = this.delta.userCustomers.map((c) => ({ ...c }));
    return [...seeded, ...userCreated];
  }

  private mergedAppointments(): Appointment[] {
    const seeded = this.seed.appointments.map((a) => {
      const merged = {
        ...a,
        ...(this.delta.appointmentOverrides[a.id] ?? {}),
      };
      return { ...merged, payment: { ...merged.payment } };
    });
    const userCreated = this.delta.userAppointments.map((a) => ({
      ...a,
      payment: { ...a.payment },
    }));
    return [...seeded, ...userCreated];
  }
}
