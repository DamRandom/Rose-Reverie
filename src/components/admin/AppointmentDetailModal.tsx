"use client";

import React, { useState, useEffect } from "react";
import { X, AlertCircle, CalendarClock, Edit3, Ban } from "lucide-react";
import {
  ALLOWED_STATUS_TRANSITIONS,
  BookingError,
  type Appointment,
  type AppointmentStatus,
  type BookingEngine,
  type Customer,
  type LocalDateString,
  type Professional,
  type ProfessionalService,
  type Service,
  type TimeSlot,
} from "@/booking";

interface AppointmentDetailModalProps {
  engine: BookingEngine;
  appointment: Appointment;
  customer: Customer | null;
  services: Service[];
  professionals: Professional[];
  onClose: () => void;
  onUpdated: () => void;
}

type ModalTab = "overview" | "edit" | "reschedule" | "cancel";

export default function AppointmentDetailModal({
  engine,
  appointment,
  customer,
  services,
  professionals,
  onClose,
  onUpdated,
}: AppointmentDetailModalProps) {
  const [tab, setTab] = useState<ModalTab>("overview");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState(customer?.fullName ?? "");
  const [editPhone, setEditPhone] = useState(customer?.phone ?? "");
  const [editEmail, setEditEmail] = useState(customer?.email ?? "");
  const [editServiceId, setEditServiceId] = useState(appointment.serviceId);
  const [editProId, setEditProId] = useState(appointment.professionalId);
  const [editCustomerNotes, setEditCustomerNotes] = useState(
    appointment.customerNotes ?? ""
  );
  const [editInternalNotes, setEditInternalNotes] = useState(
    appointment.internalNotes ?? ""
  );
  const [editEligiblePros, setEditEligiblePros] = useState<
    Array<{ professional: Professional; capability: ProfessionalService }>
  >([]);

  // Reschedule form state
  const [newDate, setNewDate] = useState<LocalDateString>(appointment.date);
  const [newProId, setNewProId] = useState(appointment.professionalId);
  const [rescheduleSlots, setRescheduleSlots] = useState<TimeSlot[]>([]);
  const [newStartTime, setNewStartTime] = useState(appointment.startTime);
  const [rescheduleEligiblePros, setRescheduleEligiblePros] = useState<
    Array<{ professional: Professional; capability: ProfessionalService }>
  >([]);

  // Cancel confirmation state
  const [cancelReason, setCancelReason] = useState("");
  const [confirmCancelChecked, setConfirmCancelChecked] = useState(false);

  const validTransitions = ALLOWED_STATUS_TRANSITIONS[appointment.status];
  const isTerminal = validTransitions.length === 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    engine.listEligibleProfessionalsForService(editServiceId).then((list) => {
      if (!active) return;
      setEditEligiblePros(list);
      setEditProId((prev) =>
        list.some((item) => item.professional.id === prev)
          ? prev
          : list[0]?.professional.id ?? prev
      );
    });
    return () => {
      active = false;
    };
  }, [engine, editServiceId]);

  useEffect(() => {
    let active = true;
    engine
      .listEligibleProfessionalsForService(appointment.serviceId)
      .then((list) => {
        if (!active) return;
        setRescheduleEligiblePros(list);
      });
    return () => {
      active = false;
    };
  }, [engine, appointment.serviceId]);

  useEffect(() => {
    if (tab !== "reschedule") return;
    let active = true;
    engine
      .getAvailableSlots({
        professionalId: newProId,
        serviceId: appointment.serviceId,
        date: newDate,
        enforceAdvanceWindow: false,
        ignoreAppointmentId: appointment.id,
      })
      .then((slots) => {
        if (!active) return;
        setRescheduleSlots(slots);
        setNewStartTime((prev) =>
          slots.some((s) => s.startTime === prev)
            ? prev
            : slots[0]?.startTime ?? ""
        );
      });
    return () => {
      active = false;
    };
  }, [tab, engine, newProId, appointment.serviceId, appointment.id, newDate]);

  const serviceName =
    services.find((s) => s.id === appointment.serviceId)?.name ??
    appointment.serviceId;
  const professionalName =
    professionals.find((p) => p.id === appointment.professionalId)?.name ??
    appointment.professionalId;

  const handleStatusChange = async (nextStatus: AppointmentStatus) => {
    if (nextStatus === "CANCELLED") {
      setTab("cancel");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await engine.updateAppointmentStatus(appointment.id, nextStatus);
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof BookingError ? err.message : "Status update failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await engine.editAppointment({
        appointmentId: appointment.id,
        serviceId: editServiceId,
        professionalId: editProId,
        customer: {
          fullName: editName,
          phone: editPhone || null,
          email: editEmail || null,
        },
        customerNotes: editCustomerNotes || null,
        internalNotes: editInternalNotes || null,
      });
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof BookingError ? err.message : "Edit failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStartTime) return;
    setBusy(true);
    setError(null);
    try {
      await engine.rescheduleAppointment({
        appointmentId: appointment.id,
        newDate,
        newStartTime,
        newProfessionalId: newProId,
        enforceAdvanceWindow: false,
      });
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof BookingError ? err.message : "Reschedule failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmCancelChecked) return;
    setBusy(true);
    setError(null);
    try {
      await engine.cancelAppointment(appointment.id, cancelReason || undefined);
      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof BookingError ? err.message : "Cancellation failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Appointment ${appointment.referenceCode}`}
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
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p
              className="font-sans text-[0.65rem] uppercase tracking-[0.25em]"
              style={{ color: "var(--color-primary-text)" }}
            >
              {appointment.referenceCode} · {appointment.source}
            </p>
            <h2 className="font-serif text-2xl font-light mt-1">
              {customer?.fullName ?? "Guest Client"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment details"
            className="min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center hover:border-primary"
            style={{ borderColor: "var(--color-border)" }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Action Tabs */}
        <div
          className="flex flex-wrap gap-2 pb-4 mb-5 border-b"
          style={{ borderColor: "var(--color-border)" }}
        >
          {(
            [
              { id: "overview", label: "Details" },
              { id: "edit", label: "Edit", icon: Edit3 },
              ...(!isTerminal
                ? [
                    { id: "reschedule", label: "Reschedule", icon: CalendarClock },
                    { id: "cancel", label: "Cancel", icon: Ban },
                  ]
                : []),
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as ModalTab);
                  setError(null);
                }}
                className="px-3.5 py-2 rounded-full font-sans text-xs uppercase tracking-[0.15em] border transition-colors"
                style={{
                  borderColor: active
                    ? "var(--color-primary)"
                    : "var(--color-border)",
                  background: active ? "rgba(166,101,101,0.16)" : "transparent",
                  color: active ? "var(--color-fg)" : "var(--color-muted)",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 flex items-center gap-2 text-xs px-3 py-2 rounded-xl"
            style={{ background: "rgba(166,101,101,0.2)" }}
          >
            <AlertCircle size={14} aria-hidden="true" />
            {error}
          </p>
        )}

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="flex flex-col gap-5">
            <div
              className="rounded-2xl p-4 text-xs flex flex-col gap-2.5"
              style={{
                background: "rgba(24,37,38,0.55)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--color-muted)" }}>Status</span>
                <span
                  className="font-medium uppercase tracking-widest"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  {appointment.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-muted)" }}>Service</span>
                <span>{serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-muted)" }}>Specialist</span>
                <span>{professionalName}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0" style={{ color: "var(--color-muted)" }}>Schedule</span>
                <span className="text-right">
                  {appointment.date} · {appointment.startTime} –{" "}
                  {appointment.endTime} (buffer until{" "}
                  {appointment.occupiedUntilTime})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0" style={{ color: "var(--color-muted)" }}>Price</span>
                <span>
                  {appointment.servicePriceSnapshot}{" "}
                  {appointment.currencySnapshot}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0" style={{ color: "var(--color-muted)" }}>Contact</span>
                <span className="text-right break-all sm:break-normal">
                  {[customer?.phone, customer?.email].filter(Boolean).join(" · ") ||
                    "—"}
                </span>
              </div>
              {appointment.customerNotes && (
                <div className="pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
                  <span className="block mb-1" style={{ color: "var(--color-muted)" }}>
                    Customer Notes
                  </span>
                  <p>{appointment.customerNotes}</p>
                </div>
              )}
              {appointment.internalNotes && (
                <div className="pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
                  <span
                    className="block mb-1"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    Internal Notes
                  </span>
                  <p>{appointment.internalNotes}</p>
                </div>
              )}
              {appointment.cancellationReason && (
                <div className="pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
                  <span className="block mb-1" style={{ color: "var(--color-muted)" }}>
                    Cancellation Reason
                  </span>
                  <p>{appointment.cancellationReason}</p>
                </div>
              )}
            </div>

            {/* Status Transitions */}
            {validTransitions.length > 0 ? (
              <div>
                <p
                  className="font-sans text-[0.65rem] uppercase tracking-[0.22em] mb-3"
                  style={{ color: "var(--color-muted)" }}
                >
                  Update Status
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {validTransitions.map((next) => (
                    <button
                      key={next}
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusChange(next)}
                      className={
                        next === "CONFIRMED" || next === "COMPLETED"
                          ? "btn-primary !py-2.5 !px-5"
                          : "btn-ghost !py-2.5 !px-5"
                      }
                    >
                      Mark {next}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="font-sans text-xs" style={{ color: "var(--color-muted)" }}>
                This appointment is in a terminal state ({appointment.status})
                and does not occupy active availability.
              </p>
            )}
          </div>
        )}

        {/* EDIT TAB */}
        {tab === "edit" && (
          <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="edit-name"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Customer Full Name
              </label>
              <input
                id="edit-name"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="input-underline"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-phone"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  Phone
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  inputMode="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="input-underline"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-email"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  Email
                </label>
                <input
                  id="edit-email"
                  type="email"
                  inputMode="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="input-underline"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-service"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  Service
                </label>
                <select
                  id="edit-service"
                  value={editServiceId}
                  onChange={(e) => setEditServiceId(e.target.value)}
                  className="input-underline bg-background"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#182526]">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-pro"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  Specialist
                </label>
                <select
                  id="edit-pro"
                  value={editProId}
                  onChange={(e) => setEditProId(e.target.value)}
                  className="input-underline bg-background"
                >
                  {editEligiblePros.map(({ professional }) => (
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

            <div className="flex flex-col gap-1">
              <label
                htmlFor="edit-customer-notes"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Customer Notes
              </label>
              <textarea
                id="edit-customer-notes"
                rows={2}
                value={editCustomerNotes}
                onChange={(e) => setEditCustomerNotes(e.target.value)}
                className="input-underline resize-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="edit-internal-notes"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Internal Notes
              </label>
              <textarea
                id="edit-internal-notes"
                rows={2}
                value={editInternalNotes}
                onChange={(e) => setEditInternalNotes(e.target.value)}
                className="input-underline resize-none"
              />
            </div>

            <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3">
              <button type="button" onClick={() => setTab("overview")} className="btn-ghost">
                Back
              </button>
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {/* RESCHEDULE TAB */}
        {tab === "reschedule" && (
          <form onSubmit={handleSaveReschedule} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="resched-pro"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  Eligible Specialist
                </label>
                <select
                  id="resched-pro"
                  value={newProId}
                  onChange={(e) => setNewProId(e.target.value)}
                  className="input-underline bg-background"
                >
                  {rescheduleEligiblePros.map(({ professional }) => (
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

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="resched-date"
                  className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  New Date
                </label>
                <input
                  id="resched-date"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  className="input-underline"
                  style={{ colorScheme: "dark" }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="resched-time"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Recalculated Available Slots
              </label>
              <select
                id="resched-time"
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
                disabled={rescheduleSlots.length === 0}
                className="input-underline bg-background disabled:opacity-40"
              >
                {rescheduleSlots.length === 0 ? (
                  <option value="" className="bg-[#182526]">
                    No available slots on {newDate}
                  </option>
                ) : (
                  rescheduleSlots.map((slot) => (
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

            <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3">
              <button type="button" onClick={() => setTab("overview")} className="btn-ghost">
                Back
              </button>
              <button
                type="submit"
                disabled={busy || rescheduleSlots.length === 0}
                className="btn-primary disabled:opacity-40"
              >
                {busy ? "Updating…" : "Confirm Reschedule"}
              </button>
            </div>
          </form>
        )}

        {/* CANCEL TAB */}
        {tab === "cancel" && (
          <form onSubmit={handleConfirmCancel} className="flex flex-col gap-5">
            <p className="font-sans text-sm" style={{ color: "var(--color-muted)" }}>
              Cancelling this appointment will immediately release{" "}
              <strong style={{ color: "var(--color-fg)" }}>
                {appointment.date} at {appointment.startTime}
              </strong>{" "}
              back to public availability.
            </p>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="cancel-reason"
                className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                Cancellation Reason
              </label>
              <input
                id="cancel-reason"
                type="text"
                placeholder="Client requested cancellation, schedule conflict..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="input-underline"
              />
            </div>

            <label className="flex items-center gap-3 font-sans text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={confirmCancelChecked}
                onChange={(e) => setConfirmCancelChecked(e.target.checked)}
                className="w-4 h-4 accent-[#A66565]"
              />
              <span>I confirm cancelling appointment {appointment.referenceCode}.</span>
            </label>

            <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3">
              <button type="button" onClick={() => setTab("overview")} className="btn-ghost">
                Keep Appointment
              </button>
              <button
                type="submit"
                disabled={busy || !confirmCancelChecked}
                className="btn-primary disabled:opacity-35"
              >
                {busy ? "Cancelling…" : "Confirm Cancellation"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
