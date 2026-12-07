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
} from "../domain/models";

export interface SalonSettingsRepository {
  getSettings(): Promise<SalonSettings>;
  updateSettings(patch: Partial<SalonSettings>): Promise<SalonSettings>;
}

export interface ProfessionalRepository {
  list(options?: { activeOnly?: boolean }): Promise<Professional[]>;
  getById(id: string): Promise<Professional | null>;
}

export interface ServiceRepository {
  list(options?: { activeOnly?: boolean }): Promise<Service[]>;
  getById(id: string): Promise<Service | null>;
  listProfessionalServices(options?: {
    professionalId?: string;
    serviceId?: string;
    activeOnly?: boolean;
  }): Promise<ProfessionalService[]>;
  getProfessionalService(
    professionalId: string,
    serviceId: string
  ): Promise<ProfessionalService | null>;
}

export interface ScheduleRepository {
  listBusinessHours(options?: {
    professionalId?: string;
    weekday?: Weekday;
    activeOnly?: boolean;
  }): Promise<BusinessHours[]>;
  listExceptionsForDate(
    date: LocalDateString,
    professionalId?: string
  ): Promise<ScheduleException[]>;
  addException(exception: Omit<ScheduleException, "id">): Promise<ScheduleException>;
}

export interface CustomerRepository {
  list(): Promise<Customer[]>;
  getById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  findByPhone(phone: string): Promise<Customer | null>;
  create(
    input: Omit<Customer, "id" | "createdAt" | "updatedAt">
  ): Promise<Customer>;
  update(
    id: string,
    patch: Partial<Omit<Customer, "id" | "createdAt" | "updatedAt">>
  ): Promise<Customer>;
}

export interface AppointmentRepository {
  list(filter?: AppointmentFilter): Promise<Appointment[]>;
  getById(id: string): Promise<Appointment | null>;
  create(appointment: Appointment): Promise<Appointment>;
  update(
    id: string,
    patch: Partial<Omit<Appointment, "id" | "createdAt">>
  ): Promise<Appointment>;
}

/**
 * Storage-agnostic data adapter contract.
 * Implement this interface to plug in Supabase, PostgreSQL, Prisma, or a REST API
 * without modifying the BookingEngine or UI layers.
 */
export interface BookingDataAdapter {
  readonly adapterName: string;
  readonly salonSettings: SalonSettingsRepository;
  readonly professionals: ProfessionalRepository;
  readonly services: ServiceRepository;
  readonly schedules: ScheduleRepository;
  readonly customers: CustomerRepository;
  readonly appointments: AppointmentRepository;
}
