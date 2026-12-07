import type {
  Appointment,
  Customer,
  SalonSettings,
  ScheduleException,
} from "../../domain/models";

export const DEMO_STORAGE_KEY = "rose-reverie:booking-demo:v1";
export const DEMO_STORAGE_VERSION = 1;

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Persisted delta layer kept strictly separate from immutable seed data.
 * Resetting the demo simply clears this delta layer.
 */
export interface DemoPersistedDelta {
  schemaVersion: number;
  settingsOverride: Partial<SalonSettings> | null;
  userCustomers: Customer[];
  customerOverrides: Record<string, Partial<Customer>>;
  userAppointments: Appointment[];
  appointmentOverrides: Record<string, Partial<Appointment>>;
  userExceptions: ScheduleException[];
}

export function createEmptyDelta(): DemoPersistedDelta {
  return {
    schemaVersion: DEMO_STORAGE_VERSION,
    settingsOverride: null,
    userCustomers: [],
    customerOverrides: {},
    userAppointments: [],
    appointmentOverrides: {},
    userExceptions: [],
  };
}

export class MemoryStorage implements KeyValueStorage {
  private readonly store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }
}

export function getBrowserLocalStorage(): KeyValueStorage {
  if (typeof window !== "undefined") {
    try {
      const testKey = "__rr_storage_probe__";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    } catch {
      // Fall through to in-memory storage when localStorage is blocked
    }
  }
  return new MemoryStorage();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely reads and validates persisted demo delta from storage.
 * Any malformed JSON, mismatched schemaVersion, or invalid shape is discarded
 * and replaced with a clean empty delta so the app never crashes on stale data.
 */
export function loadPersistedDelta(
  storage: KeyValueStorage,
  storageKey = DEMO_STORAGE_KEY
): DemoPersistedDelta {
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return createEmptyDelta();

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      storage.removeItem(storageKey);
      return createEmptyDelta();
    }

    if (parsed.schemaVersion !== DEMO_STORAGE_VERSION) {
      storage.removeItem(storageKey);
      return createEmptyDelta();
    }

    if (
      !Array.isArray(parsed.userCustomers) ||
      !Array.isArray(parsed.userAppointments) ||
      !Array.isArray(parsed.userExceptions) ||
      !isPlainObject(parsed.customerOverrides) ||
      !isPlainObject(parsed.appointmentOverrides)
    ) {
      storage.removeItem(storageKey);
      return createEmptyDelta();
    }

    return {
      schemaVersion: DEMO_STORAGE_VERSION,
      settingsOverride: isPlainObject(parsed.settingsOverride)
        ? (parsed.settingsOverride as Partial<SalonSettings>)
        : null,
      userCustomers: parsed.userCustomers as Customer[],
      customerOverrides: parsed.customerOverrides as Record<
        string,
        Partial<Customer>
      >,
      userAppointments: parsed.userAppointments as Appointment[],
      appointmentOverrides: parsed.appointmentOverrides as Record<
        string,
        Partial<Appointment>
      >,
      userExceptions: parsed.userExceptions as ScheduleException[],
    };
  } catch {
    try {
      storage.removeItem(storageKey);
    } catch {
      // Ignore cleanup errors
    }
    return createEmptyDelta();
  }
}

export function savePersistedDelta(
  storage: KeyValueStorage,
  delta: DemoPersistedDelta,
  storageKey = DEMO_STORAGE_KEY
): void {
  try {
    storage.setItem(storageKey, JSON.stringify(delta));
  } catch {
    // Ignore quota or privacy-mode storage errors; in-memory state stays consistent
  }
}

export function clearPersistedDelta(
  storage: KeyValueStorage,
  storageKey = DEMO_STORAGE_KEY
): void {
  try {
    storage.removeItem(storageKey);
  } catch {
    // Ignore cleanup errors
  }
}
