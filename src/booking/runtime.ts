import { DemoBookingAdapter } from "./adapters/demo/demoAdapter";
import { DEMO_STORAGE_KEY } from "./adapters/demo/storage";
import { BookingEngine } from "./engine/bookingEngine";

/**
 * Shared client-side singleton connecting both the Public Booking Experience (/)
 * and the Administrative Dashboard (/admin) to the exact same BookingEngine and
 * DemoBookingAdapter instance (DEMO_ONLY).
 *
 * FUTURE_INTEGRATION: Replace this singleton with server-side Route Handlers /
 * Server Actions backed by a real database BookingDataAdapter.
 */
interface SharedBookingRuntime {
  adapter: DemoBookingAdapter;
  engine: BookingEngine;
  subscribe: (listener: () => void) => () => void;
  notify: () => void;
}

let sharedRuntime: SharedBookingRuntime | null = null;

export function getSharedBookingRuntime(): SharedBookingRuntime {
  if (sharedRuntime) return sharedRuntime;

  const adapter = new DemoBookingAdapter();
  const engine = new BookingEngine(adapter);
  const listeners = new Set<() => void>();

  const notify = () => {
    listeners.forEach((listener) => listener());
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key === DEMO_STORAGE_KEY) {
        // Reload delta from localStorage when another browser tab updates demo state
        adapter.reloadFromStorage();
        notify();
      }
    });
  }

  sharedRuntime = {
    adapter,
    engine,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notify,
  };

  return sharedRuntime;
}
