export * from "./domain/models";
export * from "./repositories/interfaces";
export {
  BookingEngine,
  ALLOWED_STATUS_TRANSITIONS,
} from "./engine/bookingEngine";
export {
  calculateAvailableSlots,
  resolveEffectiveServiceSpec,
} from "./engine/availability";
export {
  DemoBookingAdapter,
  type DemoBookingAdapterOptions,
} from "./adapters/demo/demoAdapter";
export {
  MemoryStorage,
  DEMO_STORAGE_KEY,
  DEMO_STORAGE_VERSION,
  type KeyValueStorage,
} from "./adapters/demo/storage";
export { getSharedBookingRuntime } from "./runtime";

import {
  DemoBookingAdapter,
  type DemoBookingAdapterOptions,
} from "./adapters/demo/demoAdapter";
import { BookingEngine } from "./engine/bookingEngine";

export function createDemoBookingSystem(
  options?: DemoBookingAdapterOptions
): {
  adapter: DemoBookingAdapter;
  engine: BookingEngine;
} {
  const adapter = new DemoBookingAdapter(options);
  const engine = new BookingEngine(adapter);
  return { adapter, engine };
}
