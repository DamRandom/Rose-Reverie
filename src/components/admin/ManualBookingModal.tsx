"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, AlertCircle, Calendar, Clock } from "lucide-react";
import {
  BookingError,
  type BookingEngine,
  type BookingSource,
  type LocalDateString,
  type Professional,
  type ProfessionalService,
  type Service,
  type TimeSlot,
} from "@/booking";

interface ManualBookingModalProps {
  engine: BookingEngine;
  services: Service[];
  defaultDate: LocalDateString;
  onClose: () => void;
  onCreated: () => void;
}

const MANUAL_SOURCES: readonly BookingSource[] = [
  "ADMIN",
  "WHATSAPP",
  "PHONE",
  "OTHER",
];

export default function ManualBookingModal({
  engine,
  services,
  defaultDate,
  onClose,
  onCreated,
}: ManualBookingModalProps) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [eligiblePros, setEligiblePros] = useState<
    Array<{ professional: Professional; capability: ProfessionalService }>
  >([]);
  const [professionalId, setProfessionalId] = useState("");
  const [date, setDate] = useState<LocalDateString>(defaultDate);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [startTime, setStartTime] = useState("");
  const [source, setSource] = useState<BookingSource>("ADMIN");
  const [status, setStatus] = useState<"CONFIRMED" | "PENDING">("CONFIRMED");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!serviceId) return;
    let active = true;
    engine.listEligibleProfessionalsForService(serviceId).then((list) => {
      if (!active) return;
      setEligiblePros(list);
      setProfessionalId((prev) =>
        list.some((item) => item.professional.id === prev)
          ? prev
          : list[0]?.professional.id ?? ""
      );
    });
    return () => {
      active = false;
    };
  }, [engine, serviceId]);

  useEffect(() => {
    if (!serviceId || !professionalId || !date) return;
    let active = true;
    engine
      .getAvailableSlots({
        professionalId,
        serviceId,
        date,
        enforceAdvanceWindow: false,
      })
      .then((available) => {
        if (!active) return;
        setSlots(available);
        setStartTime((prev) =>
          available.some((s) => s.startTime === prev)
            ? prev
            : available[0]?.startTime ?? ""
        );
      });
    return () => {
      active = false;
    };
  }, [engine, serviceId, professionalId, date]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!serviceId || !professionalId || !date || !startTime) {
      setError("Please select a service, specialist, date, and available time.");
      return;
    }

    setSubmitting(true);
    try {
      await engine.createBooking({
        professionalId,
        serviceId,
        date,
        startTime,
        source,
        status,
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
        },
        internalNotes: internalNotes.trim() || null,
      });
      onCreated();
      onClose();
    } catch (err) {
      if (err instanceof BookingError) {
        setError(err.message);
      } else {
        setError("Failed to create manual appointment.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create Manual Appointment"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      style={{ background: "rgba(12, 20, 21, 0.82)", backdropFilter: "blur(6px)" }}
    >
      <div
        className="glass-panel-dark rounded-t-3xl sm:rounded-3xl px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8 max-w-xl w-full sm:my-auto max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto"
        style={{ borderColor: "rgba(166,101,101,0.28)" }}
      >
        <div
          aria-hidden="true"
          className="sm:hidden mx-auto mb-3 h-1 w-10 rounded-full"
          style={{ background: "rgba(166,101,101,0.35)" }}
        />
        <div className="flex items-center justify-between mb-6">
          <div>
            <p
              className="font-sans text-[0.65rem] uppercase tracking-[0.25em]"
              style={{ color: "var(--color-primary-text)" }}
            >
              Manual Booking
            </p>
            <h2 className="font-serif text-2xl font-light mt-1">
              New Appointment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center hover:border-primary"
            style={{ borderColor: "var(--color-border)" }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Service & Professional */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-service"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Service *
              </label>
              <select
                id="manual-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="input-underline bg-background"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#182526]">
                    {s.name} ({s.durationMinutes}m · {s.price} €)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-pro"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Specialist *
              </label>
              <select
                id="manual-pro"
                value={professionalId}
                onChange={(e) => setProfessionalId(e.target.value)}
                className="input-underline bg-background"
              >
                {eligiblePros.map(({ professional }) => (
                  <option
                    key={professional.id}
                    value={professional.id}
                    className="bg-[#182526]"
                  >
                    {professional.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-date"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em] flex items-center gap-1.5"
                style={{ color: "var(--color-muted)" }}
              >
                <Calendar size={12} aria-hidden="true" />
                Date *
              </label>
              <input
                id="manual-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="input-underline"
                style={{ colorScheme: "dark" }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-time"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em] flex items-center gap-1.5"
                style={{ color: "var(--color-muted)" }}
              >
                <Clock size={12} aria-hidden="true" />
                Available Slot *
              </label>
              <select
                id="manual-time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                disabled={slots.length === 0}
                className="input-underline bg-background disabled:opacity-40"
              >
                {slots.length === 0 ? (
                  <option value="" className="bg-[#182526]">
                    No available slots on this date
                  </option>
                ) : (
                  slots.map((slot) => (
                    <option
                      key={slot.startTime}
                      value={slot.startTime}
                      className="bg-[#182526]"
                    >
                      {slot.startTime} – {slot.endTime}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Source & Initial Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-source"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Booking Source
              </label>
              <select
                id="manual-source"
                value={source}
                onChange={(e) => setSource(e.target.value as BookingSource)}
                className="input-underline bg-background"
              >
                {MANUAL_SOURCES.map((src) => (
                  <option key={src} value={src} className="bg-[#182526]">
                    {src}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-status"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Initial Status
              </label>
              <select
                id="manual-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "CONFIRMED" | "PENDING")
                }
                className="input-underline bg-background"
              >
                <option value="CONFIRMED" className="bg-[#182526]">
                  CONFIRMED
                </option>
                <option value="PENDING" className="bg-[#182526]">
                  PENDING
                </option>
              </select>
            </div>
          </div>

          {/* Customer Info */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="manual-name"
              className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
              style={{ color: "var(--color-muted)" }}
            >
              Customer Full Name *
            </label>
            <input
              id="manual-name"
              type="text"
              required
              placeholder="Client name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-underline"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-phone"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Phone *
              </label>
              <input
                id="manual-phone"
                type="tel"
                inputMode="tel"
                required
                placeholder="+33 6 00 00 00 00"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-underline"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="manual-email"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Email (optional)
              </label>
              <input
                id="manual-email"
                type="email"
                inputMode="email"
                placeholder="client@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-underline"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="manual-notes"
              className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
              style={{ color: "var(--color-muted)" }}
            >
              Internal Notes
            </label>
            <textarea
              id="manual-notes"
              rows={2}
              placeholder="Color formula, VIP note, WhatsApp reference..."
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              className="input-underline resize-none"
            />
          </div>

          {selectedService && (
            <p className="font-sans text-xs" style={{ color: "var(--color-muted)" }}>
              Occupies {selectedService.durationMinutes}m +{" "}
              {selectedService.bufferMinutes}m buffer on the shared salon calendar.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl"
              style={{ background: "rgba(166,101,101,0.18)" }}
            >
              <AlertCircle size={14} aria-hidden="true" />
              {error}
            </p>
          )}

          <div
            className="pt-4 border-t flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3"
            style={{ borderColor: "var(--color-border)" }}
          >
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || slots.length === 0}
              className="btn-primary disabled:opacity-40"
            >
              {submitting ? "Saving…" : "Create Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
