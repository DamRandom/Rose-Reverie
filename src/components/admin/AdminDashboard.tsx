"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  Calendar,
  List,
  Scissors,
  Plus,
  RotateCcw,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getSharedBookingRuntime,
  type Appointment,
  type AppointmentStatus,
  type BookingSource,
  type Customer,
  type LocalDateString,
  type Professional,
  type ProfessionalService,
  type SalonSettings,
  type Service,
} from "@/booking";
import { addDaysToDate, getSalonLocalNow } from "@/booking/engine/timeUtils";
import AdminDemoGate from "./AdminDemoGate";
import ManualBookingModal from "./ManualBookingModal";
import AppointmentDetailModal from "./AppointmentDetailModal";

const ADMIN_SESSION_KEY = "rose-reverie:admin-demo-session";

type DashboardTab = "calendar" | "list" | "catalog";
type CalendarMode = "day" | "week";

function statusPillStyle(status: AppointmentStatus): React.CSSProperties {
  switch (status) {
    case "CONFIRMED":
      return {
        background: "rgba(104, 168, 134, 0.16)",
        borderColor: "rgba(104, 168, 134, 0.4)",
        color: "#A7E0BE",
      };
    case "PENDING":
      return {
        background: "rgba(166, 101, 101, 0.2)",
        borderColor: "rgba(166, 101, 101, 0.45)",
        color: "#E8B7B7",
      };
    case "COMPLETED":
      return {
        background: "rgba(191, 170, 178, 0.14)",
        borderColor: "rgba(191, 170, 178, 0.35)",
        color: "#E2D5DA",
      };
    case "CANCELLED":
    case "NO_SHOW":
      return {
        background: "rgba(120, 60, 72, 0.18)",
        borderColor: "rgba(120, 60, 72, 0.4)",
        color: "#C49AA3",
      };
  }
}

function getWeekDates(anchorDate: LocalDateString): LocalDateString[] {
  const [y, m, d] = anchorDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay(); // 0=Sun..6=Sat
  const offsetToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = addDaysToDate(anchorDate, offsetToMonday);
  return Array.from({ length: 7 }, (_, i) => addDaysToDate(monday, i));
}

export default function AdminDashboard() {
  const runtime = useMemo(() => getSharedBookingRuntime(), []);

  // DEMO_ONLY session flag (not production authentication)
  const [enteredDemo, setEnteredDemo] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [settings, setSettings] = useState<SalonSettings | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [capabilities, setCapabilities] = useState<ProfessionalService[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<DashboardTab>("calendar");
  const [calendarMode, setCalendarMode] = useState<CalendarMode>("week");
  const [selectedDate, setSelectedDate] = useState<LocalDateString>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [filterProId, setFilterProId] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [filterSource, setFilterSource] = useState<string>("ALL");
  const [filterListDate, setFilterListDate] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [showManualModal, setShowManualModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(
    null
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setEnteredDemo(window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1");
      } catch {
        setEnteredDemo(false);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return runtime.subscribe(() => {
      setRefreshTick((t) => t + 1);
    });
  }, [runtime]);

  const reloadAll = useCallback(async () => {
    const [s, appts, custs, pros, svcs, caps] = await Promise.all([
      runtime.engine.getSalonSettings(),
      runtime.engine.listAppointments(),
      runtime.engine.listCustomers(),
      runtime.engine.listProfessionals(false),
      runtime.engine.listServices(false),
      runtime.engine.listProfessionalServices({ activeOnly: false }),
    ]);
    setSettings(s);
    setAppointments(appts);
    setCustomers(custs);
    setProfessionals(pros);
    setServices(svcs);
    setCapabilities(caps);
  }, [runtime]);

  useEffect(() => {
    if (!enteredDemo) return;
    let active = true;
    Promise.all([
      runtime.engine.getSalonSettings(),
      runtime.engine.listAppointments(),
      runtime.engine.listCustomers(),
      runtime.engine.listProfessionals(false),
      runtime.engine.listServices(false),
      runtime.engine.listProfessionalServices({ activeOnly: false }),
    ]).then(([s, appts, custs, pros, svcs, caps]) => {
      if (!active) return;
      setSettings(s);
      setAppointments(appts);
      setCustomers(custs);
      setProfessionals(pros);
      setServices(svcs);
      setCapabilities(caps);
    });
    return () => {
      active = false;
    };
  }, [enteredDemo, runtime, refreshTick]);

  const handleEnterDemo = () => {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setEnteredDemo(true);
  };

  const handleExitDemo = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setEnteredDemo(false);
  };

  const handleConfirmReset = async () => {
    runtime.adapter.resetDemoData();
    runtime.notify();
    await reloadAll();
    setShowResetConfirm(false);
  };

  const todayDate = useMemo(() => {
    const tz = settings?.timezone ?? "Europe/Paris";
    return getSalonLocalNow(new Date(), tz).date;
  }, [settings]);

  const customerById = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers]
  );
  const serviceById = useMemo(
    () => new Map(services.map((s) => [s.id, s])),
    [services]
  );
  const proById = useMemo(
    () => new Map(professionals.map((p) => [p.id, p])),
    [professionals]
  );

  // Real overview metrics computed directly from DemoBookingAdapter records
  const metrics = useMemo(() => {
    const today = appointments.filter(
      (a) => a.date === todayDate && a.status !== "CANCELLED"
    ).length;
    const upcoming = appointments.filter(
      (a) =>
        a.date >= todayDate &&
        (a.status === "PENDING" || a.status === "CONFIRMED")
    ).length;
    const pending = appointments.filter((a) => a.status === "PENDING").length;
    const confirmed = appointments.filter((a) => a.status === "CONFIRMED").length;
    const completed = appointments.filter((a) => a.status === "COMPLETED").length;
    const cancelled = appointments.filter((a) => a.status === "CANCELLED").length;
    return { today, upcoming, pending, confirmed, completed, cancelled };
  }, [appointments, todayDate]);

  const baseFiltered = useMemo(() => {
    return appointments
      .filter((a) => {
        if (filterProId !== "ALL" && a.professionalId !== filterProId)
          return false;
        if (filterStatus !== "ALL" && a.status !== filterStatus) return false;
        if (filterSource !== "ALL" && a.source !== filterSource) return false;
        return true;
      })
      .sort((a, b) =>
        `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)
      );
  }, [appointments, filterProId, filterStatus, filterSource]);

  const listFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseFiltered.filter((a) => {
      if (filterListDate && a.date !== filterListDate) return false;
      if (!q) return true;
      const cust = customerById.get(a.customerId);
      const srv = serviceById.get(a.serviceId);
      const pro = proById.get(a.professionalId);
      const haystack = [
        a.referenceCode,
        cust?.fullName,
        cust?.phone,
        cust?.email,
        srv?.name,
        pro?.name,
        a.status,
        a.source,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [baseFiltered, filterListDate, searchQuery, customerById, serviceById, proById]);

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const selectedAppointment = useMemo(
    () => appointments.find((a) => a.id === selectedAppointmentId) ?? null,
    [appointments, selectedAppointmentId]
  );

  if (!hydrated) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!enteredDemo) {
    return <AdminDemoGate onEnter={handleEnterDemo} />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 md:pb-20">
      {/* ── Top Operational Bar ── */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          background: "rgba(24, 37, 38, 0.92)",
          borderBottom: "1px solid var(--color-border)",
          paddingTop: "env(safe-area-inset-top)",
        }}
      >
        <div className="container mx-auto px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="relative w-32 h-8 sm:w-48 sm:h-12 shrink-0">
              <span className="sr-only">{siteConfig.name}</span>
              <Image
                src={siteConfig.logo.horizontal}
                alt={siteConfig.name}
                fill
                sizes="(max-width: 640px) 128px, 192px"
                className="object-contain object-left"
                priority
              />
            </div>
            <span
              className="hidden lg:inline-flex px-2.5 py-1 rounded-full font-sans text-[0.6rem] uppercase tracking-[0.2em] whitespace-nowrap"
              style={{
                background: "rgba(166,101,101,0.15)",
                border: "1px solid rgba(166,101,101,0.3)",
                color: "var(--color-primary-text)",
              }}
            >
              Demo Mode · Local Storage
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowManualModal(true)}
              className="btn-primary !py-2 !px-3.5 sm:!py-2.5 sm:!px-5 !min-h-[40px]"
            >
              <Plus size={14} aria-hidden="true" />
              <span className="sm:hidden">New</span>
              <span className="hidden sm:inline">New Booking</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              aria-label="Reset Demo"
              className="btn-ghost !py-2 !px-2.5 sm:!py-2.5 sm:!px-4 !min-h-[40px] !min-w-[40px]"
              title="Restore initial demo seed data"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            <button
              type="button"
              onClick={handleExitDemo}
              aria-label="Exit Admin Demo"
              className="min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center text-muted hover:text-accent hover:border-primary transition-colors"
              style={{ borderColor: "var(--color-border)" }}
            >
              <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-8 pt-5 sm:pt-8 flex flex-col gap-5 sm:gap-8">
        {/* Mobile & tablet demo indicator (< lg) */}
        <div className="lg:hidden flex items-center justify-between">
          <span
            className="inline-flex px-2.5 py-1 rounded-full font-sans text-[0.58rem] uppercase tracking-[0.18em]"
            style={{
              background: "rgba(166,101,101,0.14)",
              border: "1px solid rgba(166,101,101,0.3)",
              color: "var(--color-primary-text)",
            }}
          >
            Demo Mode · Local Storage
          </span>
        </div>

        {/* ── 4.1 Overview KPI Strip ── */}
        <section aria-label="Salon Overview">
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
            {[
              { label: "Today", value: metrics.today },
              { label: "Upcoming", value: metrics.upcoming },
              { label: "Pending", value: metrics.pending },
              { label: "Confirmed", value: metrics.confirmed },
              { label: "Completed", value: metrics.completed },
              { label: "Cancelled", value: metrics.cancelled },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-panel rounded-2xl p-3 sm:p-4 flex flex-col gap-0.5 sm:gap-1"
              >
                <span
                  className="font-sans text-[0.55rem] sm:text-[0.6rem] uppercase tracking-[0.14em] sm:tracking-[0.22em] truncate"
                  style={{ color: "var(--color-muted)" }}
                >
                  {stat.label}
                </span>
                <span className="font-serif text-2xl sm:text-3xl font-light text-gradient leading-tight">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Navigation Tabs (Desktop) & Shared Filters ── */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="hidden md:flex flex-wrap items-center gap-2">
            {(
              [
                { id: "calendar", label: "Calendar", icon: Calendar },
                { id: "list", label: "Appointments", icon: List },
                { id: "catalog", label: "Services & Team", icon: Scissors },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-sans text-xs uppercase tracking-[0.16em] transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--color-primary)"
                      : "var(--color-border)",
                    background: active ? "rgba(166,101,101,0.16)" : "transparent",
                    color: active ? "var(--color-fg)" : "var(--color-muted)",
                  }}
                >
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>

          {activeTab !== "catalog" && (
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
              <select
                aria-label="Filter by specialist"
                value={filterProId}
                onChange={(e) => setFilterProId(e.target.value)}
                className="w-full sm:w-auto px-2.5 sm:px-3.5 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-full border bg-[#182526] font-sans text-[0.7rem] sm:text-xs truncate"
                style={{ borderColor: "var(--color-border)" }}
              >
                <option value="ALL">All Specialists</option>
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full sm:w-auto px-2.5 sm:px-3.5 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-full border bg-[#182526] font-sans text-[0.7rem] sm:text-xs truncate"
                style={{ borderColor: "var(--color-border)" }}
              >
                <option value="ALL">All Statuses</option>
                {(
                  ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"] as AppointmentStatus[]
                ).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by booking source"
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="w-full sm:w-auto px-2.5 sm:px-3.5 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-full border bg-[#182526] font-sans text-[0.7rem] sm:text-xs truncate"
                style={{ borderColor: "var(--color-border)" }}
              >
                <option value="ALL">All Sources</option>
                {(["WEBSITE", "ADMIN", "WHATSAPP", "PHONE", "OTHER"] as BookingSource[]).map(
                  (src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  )
                )}
              </select>
            </div>
          )}
        </div>

        {/* ── TAB 1: CALENDAR VIEW ── */}
        {activeTab === "calendar" && (
          <section className="glass-panel rounded-3xl p-5 sm:p-7 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {/* Mobile/Tablet single-day navigation (< xl) */}
                <button
                  type="button"
                  onClick={() => setSelectedDate(addDaysToDate(selectedDate, -1))}
                  aria-label="Previous day"
                  className="xl:hidden min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center hover:border-primary"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                {/* Desktop day/week navigation (xl+) */}
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDate(
                      addDaysToDate(selectedDate, calendarMode === "week" ? -7 : -1)
                    )
                  }
                  aria-label="Previous date range"
                  className="hidden xl:flex min-w-[40px] min-h-[40px] rounded-full border items-center justify-center hover:border-primary"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayDate)}
                  className="px-4 py-2 rounded-full border font-sans text-xs uppercase tracking-widest hover:border-primary"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(addDaysToDate(selectedDate, 1))}
                  aria-label="Next day"
                  className="xl:hidden min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center hover:border-primary"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDate(
                      addDaysToDate(selectedDate, calendarMode === "week" ? 7 : 1)
                    )
                  }
                  aria-label="Next date range"
                  className="hidden xl:flex min-w-[40px] min-h-[40px] rounded-full border items-center justify-center hover:border-primary"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
                <span className="xl:hidden font-serif text-lg sm:text-xl font-light ml-2">
                  {selectedDate}
                </span>
                <span className="hidden xl:inline font-serif text-xl font-light ml-2">
                  {calendarMode === "week"
                    ? `${weekDates[0]} — ${weekDates[6]}`
                    : selectedDate}
                </span>
              </div>

              <div className="hidden xl:flex items-center gap-2">
                {(["day", "week"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCalendarMode(mode)}
                    className="px-4 py-1.5 rounded-full border font-sans text-xs uppercase tracking-widest"
                    style={{
                      borderColor:
                        calendarMode === mode
                          ? "var(--color-primary)"
                          : "var(--color-border)",
                      background:
                        calendarMode === mode
                          ? "rgba(166,101,101,0.16)"
                          : "transparent",
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop Week View (xl+ prevents 768px tablet cramping) */}
            {calendarMode === "week" && (
              <div className="hidden xl:grid xl:grid-cols-7 gap-3">
                {weekDates.map((dateStr) => {
                  const dayItems = baseFiltered.filter((a) => a.date === dateStr);
                  const isToday = dateStr === todayDate;
                  return (
                    <div
                      key={dateStr}
                      className="rounded-2xl p-3 flex flex-col gap-2.5 min-h-[260px]"
                      style={{
                        background: isToday
                          ? "rgba(166,101,101,0.08)"
                          : "rgba(24,37,38,0.45)",
                        border: isToday
                          ? "1px solid rgba(166,101,101,0.35)"
                          : "1px solid var(--color-border)",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(dateStr);
                          setCalendarMode("day");
                        }}
                        className="text-left pb-2 border-b"
                        style={{ borderColor: "var(--color-border)" }}
                      >
                        <p
                          className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                          style={{
                            color: isToday
                              ? "var(--color-primary-text)"
                              : "var(--color-muted)",
                          }}
                        >
                          {dateStr}
                        </p>
                      </button>

                      {dayItems.length === 0 ? (
                        <p
                          className="font-sans text-[0.7rem] mt-2"
                          style={{ color: "var(--color-muted)", opacity: 0.6 }}
                        >
                          No bookings
                        </p>
                      ) : (
                        dayItems.map((appt) => {
                          const cust = customerById.get(appt.customerId);
                          const srv = serviceById.get(appt.serviceId);
                          const pro = proById.get(appt.professionalId);
                          return (
                            <button
                              key={appt.id}
                              type="button"
                              onClick={() => setSelectedAppointmentId(appt.id)}
                              className="text-left rounded-xl p-2.5 border transition-all hover:border-primary flex flex-col gap-1"
                              style={{
                                background: "rgba(24,37,38,0.75)",
                                borderColor: "var(--color-border)",
                              }}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-sans text-xs font-medium">
                                  {appt.startTime}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded text-[0.55rem] uppercase border"
                                  style={statusPillStyle(appt.status)}
                                >
                                  {appt.status}
                                </span>
                              </div>
                              <p className="font-sans text-xs truncate">
                                {cust?.fullName ?? "Guest"}
                              </p>
                              <p
                                className="font-sans text-[0.65rem] truncate"
                                style={{ color: "var(--color-muted)" }}
                              >
                                {srv?.name} · {pro?.name.split(" ")[0]}
                              </p>
                            </button>
                          );
                        })
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Day View (xl when Day selected, and compact mobile/tablet agenda below xl) */}
            <div className={calendarMode === "week" ? "xl:hidden" : "block"}>
              {(() => {
                const dayItems = baseFiltered.filter(
                  (a) => a.date === selectedDate
                );
                if (dayItems.length === 0) {
                  return (
                    <p
                      className="font-sans text-sm py-8 text-center"
                      style={{ color: "var(--color-muted)" }}
                    >
                      No appointments scheduled for {selectedDate}.
                    </p>
                  );
                }
                return (
                  <div className="flex flex-col gap-3">
                    {dayItems.map((appt) => {
                      const cust = customerById.get(appt.customerId);
                      const srv = serviceById.get(appt.serviceId);
                      const pro = proById.get(appt.professionalId);
                      return (
                        <button
                          key={appt.id}
                          type="button"
                          onClick={() => setSelectedAppointmentId(appt.id)}
                          className="w-full text-left rounded-2xl p-4 border transition-all hover:border-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          style={{
                            background: "rgba(24,37,38,0.5)",
                            borderColor: "var(--color-border)",
                          }}
                        >
                          <div className="flex items-center gap-4">
                            <div className="min-w-[82px]">
                              <p className="font-serif text-xl font-light">
                                {appt.startTime}
                              </p>
                              <p
                                className="font-sans text-[0.65rem]"
                                style={{ color: "var(--color-muted)" }}
                              >
                                to {appt.endTime}
                              </p>
                            </div>
                            <div>
                              <p className="font-sans text-sm font-medium">
                                {cust?.fullName ?? "Guest"}
                              </p>
                              <p
                                className="font-sans text-xs"
                                style={{ color: "var(--color-muted)" }}
                              >
                                {srv?.name} · {pro?.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className="px-2.5 py-1 rounded-full font-sans text-[0.6rem] uppercase tracking-wider border"
                              style={statusPillStyle(appt.status)}
                            >
                              {appt.status}
                            </span>
                            <span
                              className="font-sans text-[0.6rem] uppercase tracking-widest"
                              style={{ color: "var(--color-muted)" }}
                            >
                              {appt.source}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </section>
        )}

        {/* ── TAB 2: SEARCHABLE APPOINTMENT LIST ── */}
        {activeTab === "list" && (
          <section className="glass-panel rounded-3xl p-5 sm:p-7 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--color-muted)" }}
                />
                  <input
                    type="search"
                    aria-label="Search appointments"
                    placeholder="Search client, reference, phone, service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-full border bg-transparent font-sans text-sm sm:text-xs"
                    style={{ borderColor: "var(--color-border)" }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    aria-label="Filter list by date"
                    value={filterListDate}
                    onChange={(e) => setFilterListDate(e.target.value)}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-full border bg-transparent font-sans text-sm sm:text-xs"
                    style={{
                      borderColor: "var(--color-border)",
                      colorScheme: "dark",
                    }}
                  />
                  {filterListDate && (
                    <button
                      type="button"
                      onClick={() => setFilterListDate("")}
                      className="font-sans text-xs underline px-2 min-h-[44px]"
                      style={{ color: "var(--color-muted)" }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {listFiltered.length === 0 ? (
                <p
                  className="font-sans text-sm py-10 text-center"
                  style={{ color: "var(--color-muted)" }}
                >
                  No appointments match the current filters.
                </p>
              ) : (
                <>
                  {/* Mobile Card List (< md) */}
                  <div className="flex flex-col gap-3 md:hidden">
                    {listFiltered.map((appt) => {
                      const cust = customerById.get(appt.customerId);
                      const srv = serviceById.get(appt.serviceId);
                      const pro = proById.get(appt.professionalId);
                      return (
                        <button
                          key={appt.id}
                          type="button"
                          onClick={() => setSelectedAppointmentId(appt.id)}
                          className="w-full text-left rounded-2xl p-4 border transition-all active:scale-[0.99] hover:border-primary flex flex-col gap-2.5"
                          style={{
                            background: "rgba(24,37,38,0.5)",
                            borderColor: "var(--color-border)",
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-sans text-xs font-medium">
                              {appt.date} · {appt.startTime}–{appt.endTime}
                            </span>
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[0.58rem] uppercase tracking-wider border shrink-0"
                              style={statusPillStyle(appt.status)}
                            >
                              {appt.status}
                            </span>
                          </div>
                          <div>
                            <p className="font-serif text-lg font-light leading-snug">
                              {cust?.fullName ?? "Guest"}
                            </p>
                            <p
                              className="font-sans text-xs mt-0.5"
                              style={{ color: "var(--color-muted)" }}
                            >
                              {srv?.name ?? appt.serviceId} · {pro?.name ?? appt.professionalId}
                            </p>
                          </div>
                          <div
                            className="flex items-center justify-between pt-2 border-t font-sans text-[0.62rem] uppercase tracking-[0.16em]"
                            style={{
                              borderColor: "var(--color-border)",
                              color: "var(--color-muted)",
                            }}
                          >
                            <span>{appt.referenceCode}</span>
                            <span>{appt.source}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Desktop Table (md+) */}
                  <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr
                      className="border-b font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-muted)",
                      }}
                    >
                      <th className="py-3 pr-4">Date & Time</th>
                      <th className="py-3 pr-4">Client</th>
                      <th className="py-3 pr-4">Service</th>
                      <th className="py-3 pr-4">Specialist</th>
                      <th className="py-3 pr-4">Source</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listFiltered.map((appt) => {
                      const cust = customerById.get(appt.customerId);
                      const srv = serviceById.get(appt.serviceId);
                      const pro = proById.get(appt.professionalId);
                      return (
                        <tr
                          key={appt.id}
                          tabIndex={0}
                          role="button"
                          onClick={() => setSelectedAppointmentId(appt.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedAppointmentId(appt.id);
                            }
                          }}
                          className="border-b cursor-pointer hover:bg-primary/5 transition-colors font-sans text-xs"
                          style={{ borderColor: "var(--color-border)" }}
                        >
                          <td className="py-3.5 pr-4 whitespace-nowrap">
                            <span className="font-medium">{appt.date}</span>{" "}
                            <span style={{ color: "var(--color-muted)" }}>
                              {appt.startTime}–{appt.endTime}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium">
                              {cust?.fullName ?? "Guest"}
                            </p>
                            <p
                              className="text-[0.65rem]"
                              style={{ color: "var(--color-muted)" }}
                            >
                              {appt.referenceCode}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4">{srv?.name ?? appt.serviceId}</td>
                          <td className="py-3.5 pr-4">{pro?.name ?? appt.professionalId}</td>
                          <td
                            className="py-3.5 pr-4 uppercase text-[0.65rem] tracking-wider"
                            style={{ color: "var(--color-muted)" }}
                          >
                            {appt.source}
                          </td>
                          <td className="py-3.5">
                            <span
                              className="px-2.5 py-1 rounded-full text-[0.6rem] uppercase tracking-wider border"
                              style={statusPillStyle(appt.status)}
                            >
                              {appt.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {/* ── TAB 3: SEEDED SERVICES & PROFESSIONALS MATRIX ── */}
        {activeTab === "catalog" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-3xl p-6 flex flex-col gap-4">
              <h2 className="font-serif text-2xl font-light">
                Services Catalog
              </h2>
              <div className="flex flex-col gap-3">
                {services.map((srv) => {
                  const assignedPros = capabilities
                    .filter((c) => c.serviceId === srv.id && c.isActive)
                    .map((c) => proById.get(c.professionalId)?.name)
                    .filter(Boolean);
                  return (
                    <div
                      key={srv.id}
                      className="rounded-2xl p-4 border flex flex-col gap-1.5"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-lg">{srv.name}</span>
                        <span className="font-serif text-base text-gradient">
                          {srv.price} €
                        </span>
                      </div>
                      <p
                        className="font-sans text-xs"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {srv.durationMinutes} min · +{srv.bufferMinutes} min
                        buffer · {srv.category}
                      </p>
                      <p
                        className="font-sans text-[0.7rem] mt-1"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        Specialists: {assignedPros.join(", ") || "None"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-6 flex flex-col gap-4">
              <h2 className="font-serif text-2xl font-light">
                Specialists & Capabilities
              </h2>
              <div className="flex flex-col gap-3">
                {professionals.map((pro) => {
                  const assignedServices = capabilities
                    .filter((c) => c.professionalId === pro.id && c.isActive)
                    .map((c) => {
                      const s = serviceById.get(c.serviceId);
                      if (!s) return null;
                      return c.customPrice
                        ? `${s.name} (${c.customPrice} €)`
                        : s.name;
                    })
                    .filter(Boolean);
                  return (
                    <div
                      key={pro.id}
                      className="rounded-2xl p-4 border flex flex-col gap-1.5"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <p className="font-serif text-lg">{pro.name}</p>
                      <p
                        className="font-sans text-xs"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {pro.roleTitle}
                      </p>
                      <p
                        className="font-sans text-[0.7rem] mt-1"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        Services: {assignedServices.join(" · ")}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ── Mobile Bottom Tab Navigation (< md) ── */}
      <nav
        aria-label="Admin sections"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t backdrop-blur-xl"
        style={{
          background: "rgba(24, 37, 38, 0.94)",
          borderColor: "var(--color-border)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="grid grid-cols-3">
          {(
            [
              { id: "calendar", label: "Calendar", icon: Calendar },
              { id: "list", label: "Appointments", icon: List },
              { id: "catalog", label: "Catalog", icon: Scissors },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={active ? "page" : undefined}
                className="flex flex-col items-center justify-center gap-1 py-2.5 min-h-[56px] font-sans text-[0.6rem] uppercase tracking-[0.14em] transition-colors"
                style={{
                  color: active ? "var(--color-primary-text)" : "var(--color-muted)",
                }}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Manual Booking Modal */}
      {showManualModal && (
        <ManualBookingModal
          engine={runtime.engine}
          services={services.filter((s) => s.isActive)}
          defaultDate={selectedDate}
          onClose={() => setShowManualModal(false)}
          onCreated={() => {
            runtime.notify();
            reloadAll();
          }}
        />
      )}

      {/* Appointment Details / Edit / Reschedule / Cancel Modal */}
      {selectedAppointment && (
        <AppointmentDetailModal
          engine={runtime.engine}
          appointment={selectedAppointment}
          customer={customerById.get(selectedAppointment.customerId) ?? null}
          services={services}
          professionals={professionals}
          onClose={() => setSelectedAppointmentId(null)}
          onUpdated={() => {
            runtime.notify();
            reloadAll();
          }}
        />
      )}

      {/* Controlled Reset Demo Confirmation */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reset Demo Data"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowResetConfirm(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{
            background: "rgba(12, 20, 21, 0.82)",
            backdropFilter: "blur(6px)",
          }}
        >
          <div className="glass-panel-dark rounded-t-3xl sm:rounded-3xl px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8 max-w-md w-full flex flex-col gap-5">
            <div
              aria-hidden="true"
              className="sm:hidden mx-auto h-1 w-10 rounded-full"
              style={{ background: "rgba(166,101,101,0.35)" }}
            />
            <h2 className="font-serif text-2xl font-light">
              Restore Initial Demo Data?
            </h2>
            <p
              className="font-sans text-xs leading-relaxed"
              style={{ color: "var(--color-muted)" }}
            >
              This will clear all locally created bookings, edits, and overrides
              from your browser and restore the original fictional Rosé Reverie
              seed schedule.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="btn-primary"
              >
                Restore Seed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
