"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ChevronRight,
  Clock,
  AlertCircle,
} from "lucide-react";
import SectionLabel from "@/components/ui/SectionLabel";
import BookingCalendar from "@/components/booking/BookingCalendar";
import { useLanguage } from "@/context/LanguageContext";
import { useBooking } from "@/context/BookingContext";
import type { ServiceId } from "@/data/services";
import {
  ANY_PROFESSIONAL_ID,
  BookingError,
  getSharedBookingRuntime,
  type Appointment,
  type LocalDateString,
  type Professional,
  type ProfessionalService,
  type SalonSettings,
  type Service,
  type TimeSlot,
} from "@/booking";
import { addDaysToDate, getSalonLocalNow } from "@/booking/engine/timeUtils";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatPrice(amount: number, currency: string): string {
  return currency === "EUR" ? `${amount} €` : `${amount} ${currency}`;
}

const BookingSection = () => {
  const { t, locale } = useLanguage();
  const { selectedServiceId, selectService, step, setStep } = useBooking();

  // Shared booking engine & demo adapter (DEMO_ONLY persistence via localStorage)
  const runtime = useMemo(() => getSharedBookingRuntime(), []);

  // Catalog & settings state loaded from BookingEngine
  const [settings, setSettings] = useState<SalonSettings | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [eligiblePros, setEligiblePros] = useState<
    Array<{ professional: Professional; capability: ProfessionalService }>
  >([]);
  const [refreshTick, setRefreshTick] = useState(0);

  // Selections across steps 1..5
  const [selectedProId, setSelectedProId] = useState<string>(ANY_PROFESSIONAL_ID);
  const [selectedDate, setSelectedDate] = useState<LocalDateString>("");
  const [selectedTime, setSelectedTime] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");

  // Calendar view state
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [monthAvailability, setMonthAvailability] = useState<Record<string, number>>({});
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [daySlots, setDaySlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Submission & confirmation state
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  // Subscribe to shared runtime updates (keeps public availability synced with /admin)
  useEffect(() => {
    return runtime.subscribe(() => {
      setRefreshTick((tick) => tick + 1);
    });
  }, [runtime]);

  // Load salon settings, services, and professionals
  useEffect(() => {
    let active = true;
    Promise.all([
      runtime.engine.getSalonSettings(),
      runtime.engine.listServices(true),
      runtime.engine.listProfessionals(true),
    ]).then(([s, svcs, pros]) => {
      if (!active) return;
      setSettings(s);
      setServices(svcs);
      setProfessionals(pros);
    });
    return () => {
      active = false;
    };
  }, [runtime, refreshTick]);

  // Load eligible professionals whenever service changes
  useEffect(() => {
    if (!selectedServiceId) return;
    let active = true;
    runtime.engine
      .listEligibleProfessionalsForService(selectedServiceId)
      .then((list) => {
        if (!active) return;
        setEligiblePros(list);
        setSelectedProId((current) => {
          if (current === ANY_PROFESSIONAL_ID) return current;
          return list.some((e) => e.professional.id === current)
            ? current
            : ANY_PROFESSIONAL_ID;
        });
      });
    return () => {
      active = false;
    };
  }, [runtime, selectedServiceId, refreshTick]);

  const minDate = useMemo(() => {
    const tz = settings?.timezone ?? "Europe/Paris";
    return getSalonLocalNow(new Date(), tz).date;
  }, [settings]);

  const maxDate = useMemo(() => {
    const maxDays = settings?.maxAdvanceBookingDays ?? 60;
    return addDaysToDate(minDate, maxDays);
  }, [minDate, settings]);

  // Pre-compute availability count for each visible day in the calendar month
  useEffect(() => {
    if (step !== 3 || !selectedServiceId || !settings) return;
    let active = true;

    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const datesToCheck: LocalDateString[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      if (iso >= minDate && iso <= maxDate) {
        datesToCheck.push(iso);
      }
    }

    Promise.resolve()
      .then(() => {
        if (active) setLoadingMonth(true);
        return Promise.all(
          datesToCheck.map(async (dateStr) => {
            const slots = await runtime.engine.getAvailableSlots({
              professionalId: selectedProId,
              serviceId: selectedServiceId,
              date: dateStr,
              enforceAdvanceWindow: true,
            });
            return [dateStr, slots.length] as const;
          })
        );
      })
      .then((entries) => {
        if (!active) return;
        const map: Record<string, number> = {};
        for (const [d, count] of entries) {
          map[d] = count;
        }
        setMonthAvailability(map);

        // Auto-select first available date if none is selected yet
        setSelectedDate((current) => {
          if (current && (map[current] ?? 0) > 0) return current;
          const firstAvailable = entries.find(([, count]) => count > 0)?.[0];
          return firstAvailable ?? current;
        });
      })
      .finally(() => {
        if (active) setLoadingMonth(false);
      });

    return () => {
      active = false;
    };
  }, [
    step,
    selectedServiceId,
    selectedProId,
    viewYear,
    viewMonth,
    minDate,
    maxDate,
    settings,
    runtime,
    refreshTick,
  ]);

  // Load time slots for selected date
  useEffect(() => {
    if (step !== 3 || !selectedServiceId || !selectedDate) return;
    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) setLoadingSlots(true);
        return runtime.engine.getAvailableSlots({
          professionalId: selectedProId,
          serviceId: selectedServiceId,
          date: selectedDate,
          enforceAdvanceWindow: true,
        });
      })
      .then((slots) => {
        if (!active) return;
        setDaySlots(slots);
        setSelectedTime((current) =>
          slots.some((s) => s.startTime === current) ? current : ""
        );
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [step, selectedServiceId, selectedProId, selectedDate, runtime, refreshTick]);

  const activeEligiblePros = useMemo(
    () => (selectedServiceId ? eligiblePros : []),
    [selectedServiceId, eligiblePros]
  );

  const activeDaySlots = useMemo(
    () => (step === 3 && selectedServiceId && selectedDate ? daySlots : []),
    [step, selectedServiceId, selectedDate, daySlots]
  );

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId]
  );

  const selectedProEntry = useMemo(
    () =>
      activeEligiblePros.find((e) => e.professional.id === selectedProId) ??
      null,
    [activeEligiblePros, selectedProId]
  );

  const getLocalizedServiceCopy = useCallback(
    (srv: Service) => {
      const dictEntry = t.services.catalog[srv.id as ServiceId];
      return {
        name: dictEntry?.name ?? srv.name,
        desc: dictEntry?.desc ?? srv.description,
      };
    },
    [t]
  );

  const effectiveSummarySpec = useMemo(() => {
    if (!selectedService) return null;
    if (selectedProEntry) {
      return {
        duration:
          selectedProEntry.capability.customDurationMinutes ??
          selectedService.durationMinutes,
        price: selectedProEntry.capability.customPrice ?? selectedService.price,
      };
    }
    return {
      duration: selectedService.durationMinutes,
      price: selectedService.price,
    };
  }, [selectedService, selectedProEntry]);

  const handleCustomerStepNext = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (fullName.trim().length < 2) {
      setFormError(t.booking.validationNameRequired);
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 5) {
      setFormError(t.booking.validationPhoneRequired);
      return;
    }
    setStep(5);
  };

  const handleConfirmBooking = async () => {
    if (isSubmitting || !selectedServiceId || !selectedDate || !selectedTime) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const created = await runtime.engine.createBooking({
        professionalId: selectedProId,
        serviceId: selectedServiceId,
        date: selectedDate,
        startTime: selectedTime,
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          preferredLocale: locale,
        },
        customerNotes: customerNotes.trim() || null,
        source: "WEBSITE",
      });

      setConfirmedAppointment(created);
      runtime.notify();
      setStep(6);
    } catch (err) {
      if (err instanceof BookingError) {
        setSubmitError(err.message);
      } else {
        setSubmitError(t.booking.submitFallbackError);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetBooking = () => {
    setStep(1);
    selectService(null);
    setSelectedProId(ANY_PROFESSIONAL_ID);
    setSelectedDate("");
    setSelectedTime("");
    setFullName("");
    setPhone("");
    setEmail("");
    setCustomerNotes("");
    setFormError(null);
    setSubmitError(null);
    setConfirmedAppointment(null);
  };

  const assignedProName = useMemo(() => {
    if (!confirmedAppointment) return "";
    return (
      professionals.find((p) => p.id === confirmedAppointment.professionalId)
        ?.name ?? confirmedAppointment.professionalId
    );
  }, [confirmedAppointment, professionals]);

  const stepsMeta = [
    { id: 1, label: t.booking.step1 },
    { id: 2, label: t.booking.step2 },
    { id: 3, label: t.booking.step3 },
    { id: 4, label: t.booking.step4 },
    { id: 5, label: t.booking.step5 },
  ];

  const currency = settings?.currency ?? "EUR";

  return (
    <section id="booking" className="relative py-16 sm:py-24 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-full max-w-3xl h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(166,101,101,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-4 sm:px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16">
          {/* Left: Titles & Vertical Step Rail */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <SectionLabel label={t.booking.label} />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                color: "var(--color-fg)",
              }}
            >
              {t.booking.title1}
              <em className="text-gradient not-italic">{t.booking.title2}</em>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="font-sans text-sm leading-loose max-w-md"
              style={{ color: "var(--color-muted)" }}
            >
              {t.booking.desc}
            </motion.p>

            {/* Desktop Vertical Step Indicator */}
            <ol
              className="hidden lg:flex flex-col gap-7 mt-10 pl-4"
              style={{ borderLeft: "1px solid var(--color-border)" }}
            >
              {stepsMeta.map((s) => {
                const active = step === s.id;
                const done = step > s.id;
                return (
                  <li
                    key={s.id}
                    aria-current={active ? "step" : undefined}
                    className="relative flex items-center gap-4"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -left-[21px] w-[9px] h-[9px] rounded-full transition-colors duration-500"
                      style={{
                        background:
                          active || done
                            ? "var(--color-primary)"
                            : "var(--color-border)",
                      }}
                    />
                    <p
                      className="font-sans text-xs uppercase tracking-widest transition-colors duration-500"
                      style={{
                        color: active ? "var(--color-fg)" : "var(--color-muted)",
                      }}
                    >
                      {s.label}
                    </p>
                  </li>
                );
              })}
            </ol>

            {settings && (
              <p
                className="hidden lg:block mt-auto pt-8 font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                {t.booking.timezoneLabel}: {settings.timezone}
              </p>
            )}
          </div>

          {/* Right: 6-Step Booking Wizard Glass Panel */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="lg:col-span-7 glass-panel rounded-3xl p-4 sm:p-8 lg:p-10 min-h-[460px] sm:min-h-[520px] flex flex-col relative overflow-hidden"
          >
            {/* Mobile step progress header */}
            {step <= 5 && (
              <div className="lg:hidden mb-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p
                    className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    {t.booking.stepCounter} {step} / 5
                  </p>
                  <p
                    className="font-sans text-[0.65rem] uppercase tracking-[0.16em] truncate"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {stepsMeta[step - 1]?.label}
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full rounded-full overflow-hidden"
                  style={{ background: "rgba(166,101,101,0.18)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${(step / 5) * 100}%`,
                      background: "linear-gradient(90deg, #A66565, #BFAAB2)",
                    }}
                  />
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* ── STEP 1: SERVICE SELECTION ── */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col flex-1"
                >
                  <h3 className="font-serif text-2xl mb-6">
                    {t.booking.selectService}
                  </h3>

                  <div
                    role="group"
                    aria-label={t.booking.selectService}
                    className="flex overflow-x-auto gap-3 pb-2 snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:flex-col md:overflow-visible flex-1"
                    style={{
                      scrollbarWidth: "none",
                      msOverflowStyle: "none",
                    }}
                  >
                    {services.map((srv) => {
                      const isSelected = selectedServiceId === srv.id;
                      const copy = getLocalizedServiceCopy(srv);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            selectService(srv.id as ServiceId);
                            setSelectedTime("");
                          }}
                          aria-pressed={isSelected}
                          className="snap-start flex-none w-[min(78vw,290px)] md:w-full flex flex-col gap-2 p-4 rounded-2xl border text-left transition-all"
                          style={{
                            borderColor: isSelected
                              ? "var(--color-primary)"
                              : "var(--color-border)",
                            background: isSelected
                              ? "rgba(166,101,101,0.1)"
                              : "transparent",
                          }}
                        >
                          {/* Row 1: Title left + Price right */}
                          <div className="flex items-baseline justify-between gap-3 w-full">
                            <span
                              className="font-serif text-lg font-light leading-snug"
                              style={{ color: "var(--color-fg)" }}
                            >
                              {copy.name}
                            </span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <span
                                className="font-serif text-lg font-light"
                                style={{ color: "var(--color-fg)" }}
                              >
                                {formatPrice(srv.price, currency)}
                              </span>
                              {isSelected && (
                                <CheckCircle
                                  size={15}
                                  aria-hidden="true"
                                  style={{ color: "var(--color-primary-text)" }}
                                />
                              )}
                            </span>
                          </div>

                          {/* Row 2: Full-width description */}
                          <span
                            className="font-sans text-xs leading-relaxed w-full"
                            style={{ color: "var(--color-muted)" }}
                          >
                            {copy.desc}
                          </span>

                          {/* Row 3: Compact duration */}
                          <span
                            className="inline-flex items-center gap-1.5 font-sans text-[0.65rem] uppercase tracking-[0.18em] mt-auto pt-0.5"
                            style={{ color: "var(--color-primary-text)" }}
                          >
                            <Clock size={12} aria-hidden="true" />
                            {srv.durationMinutes} {t.booking.minutesUnit}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="mt-8 pt-6 border-t flex justify-end"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      disabled={!selectedServiceId}
                      className="btn-ghost disabled:opacity-30 disabled:pointer-events-none"
                    >
                      {t.booking.next} <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 2: PROFESSIONAL SELECTION ── */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col flex-1"
                >
                  <h3 className="font-serif text-2xl mb-6">
                    {t.booking.selectProfessional}
                  </h3>

                  <div
                    role="group"
                    aria-label={t.booking.selectProfessional}
                    className="flex flex-col gap-3 flex-1"
                  >
                    {/* Any available specialist option */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProId(ANY_PROFESSIONAL_ID);
                        setSelectedTime("");
                      }}
                      aria-pressed={selectedProId === ANY_PROFESSIONAL_ID}
                      className="flex items-center justify-between gap-4 p-4 rounded-2xl border text-left transition-all"
                      style={{
                        borderColor:
                          selectedProId === ANY_PROFESSIONAL_ID
                            ? "var(--color-primary)"
                            : "var(--color-border)",
                        background:
                          selectedProId === ANY_PROFESSIONAL_ID
                            ? "rgba(166,101,101,0.1)"
                            : "transparent",
                      }}
                    >
                      <div className="flex flex-col gap-0.5">
                        <p
                          className="font-serif text-lg font-light"
                          style={{ color: "var(--color-fg)" }}
                        >
                          {t.booking.anyProfessionalTitle}
                        </p>
                        <p
                          className="font-sans text-xs"
                          style={{ color: "var(--color-muted)" }}
                        >
                          {t.booking.anyProfessionalDesc}
                        </p>
                      </div>
                      {selectedProId === ANY_PROFESSIONAL_ID && (
                        <CheckCircle
                          size={16}
                          aria-hidden="true"
                          className="shrink-0"
                          style={{ color: "var(--color-primary-text)" }}
                        />
                      )}
                    </button>

                    {/* Eligible specialists only */}
                    {activeEligiblePros.map(({ professional, capability }) => {
                      const isSelected = selectedProId === professional.id;
                      const effectivePrice =
                        capability.customPrice ?? selectedService?.price ?? 0;
                      const effectiveDuration =
                        capability.customDurationMinutes ??
                        selectedService?.durationMinutes ??
                        0;

                      return (
                        <button
                          key={professional.id}
                          type="button"
                          onClick={() => {
                            setSelectedProId(professional.id);
                            setSelectedTime("");
                          }}
                          aria-pressed={isSelected}
                          className="flex items-center justify-between gap-4 p-4 rounded-2xl border text-left transition-all"
                          style={{
                            borderColor: isSelected
                              ? "var(--color-primary)"
                              : "var(--color-border)",
                            background: isSelected
                              ? "rgba(166,101,101,0.1)"
                              : "transparent",
                          }}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              aria-hidden="true"
                              className="w-12 h-12 flex items-center justify-center shrink-0 font-serif text-base text-gradient"
                              style={{
                                borderRadius: "24px 24px 8px 8px",
                                background: "rgba(166,101,101,0.12)",
                                border: "1px solid rgba(166,101,101,0.28)",
                              }}
                            >
                              {getInitials(professional.name)}
                            </div>
                            <div>
                              <p
                                className="font-serif text-lg font-light"
                                style={{ color: "var(--color-fg)" }}
                              >
                                {professional.name}
                              </p>
                              <p
                                className="font-sans text-xs"
                                style={{ color: "var(--color-muted)" }}
                              >
                                {professional.roleTitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span
                              className="font-serif text-base font-light"
                              style={{ color: "var(--color-fg)" }}
                            >
                              {formatPrice(effectivePrice, currency)}
                            </span>
                            <span
                              className="font-sans text-[0.6rem] uppercase tracking-[0.18em]"
                              style={{ color: "var(--color-muted)" }}
                            >
                              {effectiveDuration} {t.booking.minutesUnit}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="mt-8 pt-6 border-t flex justify-between items-center"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-sans text-xs uppercase tracking-widest min-h-[44px] inline-flex items-center px-2 transition-colors hover:text-accent"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.booking.back}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="btn-ghost"
                    >
                      {t.booking.next} <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 3: DATE & TIME ── */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col flex-1"
                >
                  <h3 className="font-serif text-2xl mb-6">
                    {t.booking.selectDate}
                  </h3>

                  <div className="flex flex-col gap-6 flex-1">
                    <BookingCalendar
                      selectedDate={selectedDate}
                      onSelectDate={(d) => {
                        setSelectedDate(d);
                        setSelectedTime("");
                      }}
                      minDate={minDate}
                      maxDate={maxDate}
                      viewYear={viewYear}
                      viewMonth={viewMonth}
                      onChangeMonth={(y, m) => {
                        setViewYear(y);
                        setViewMonth(m);
                      }}
                      availabilityByDate={monthAvailability}
                      weekdaysShort={t.booking.weekdaysShort}
                      locale={locale}
                      prevLabel={t.booking.calendarPrevMonth}
                      nextLabel={t.booking.calendarNextMonth}
                    />

                    <div>
                      <p
                        className="font-sans text-xs uppercase tracking-widest mb-3"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.selectTime}
                        {selectedDate ? ` · ${selectedDate}` : ""}
                      </p>

                      {loadingSlots || loadingMonth ? (
                        <p
                          className="font-sans text-xs py-4"
                          style={{ color: "var(--color-muted)" }}
                        >
                          {t.booking.loadingSlots}
                        </p>
                      ) : activeDaySlots.length === 0 ? (
                        <p
                          className="font-sans text-xs py-4 px-4 rounded-xl border"
                          style={{
                            color: "var(--color-muted)",
                            borderColor: "var(--color-border)",
                          }}
                        >
                          {t.booking.noSlotsForDate}
                        </p>
                      ) : (
                        <div
                          role="group"
                          aria-label={t.booking.selectTime}
                          className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5 md:max-h-[220px] md:overflow-y-auto md:pr-1"
                        >
                          {activeDaySlots.map((slot) => {
                            const isSelected = selectedTime === slot.startTime;
                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                onClick={() => setSelectedTime(slot.startTime)}
                                aria-pressed={isSelected}
                                className="py-2.5 px-3 min-h-[44px] rounded-full border font-sans text-xs tracking-wider transition-all"
                                style={{
                                  borderColor: isSelected
                                    ? "var(--color-primary)"
                                    : "var(--color-border)",
                                  background: isSelected
                                    ? "rgba(166,101,101,0.16)"
                                    : "transparent",
                                  color: isSelected
                                    ? "var(--color-fg)"
                                    : "var(--color-muted)",
                                }}
                              >
                                {slot.startTime}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="mt-8 pt-6 border-t flex justify-between items-center"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="font-sans text-xs uppercase tracking-widest min-h-[44px] inline-flex items-center px-2 transition-colors hover:text-accent"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.booking.back}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      disabled={!selectedDate || !selectedTime}
                      className="btn-ghost disabled:opacity-30 disabled:pointer-events-none"
                    >
                      {t.booking.next} <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 4: CUSTOMER INFORMATION ── */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col flex-1"
                >
                  <h3 className="font-serif text-2xl mb-6">
                    {t.booking.customerTitle}
                  </h3>

                  <form
                    onSubmit={handleCustomerStepNext}
                    noValidate
                    className="flex flex-col gap-5 flex-1"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="booking-name"
                        className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.name} *
                      </label>
                      <input
                        id="booking-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        placeholder={t.booking.namePlaceholder}
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setFormError(null);
                        }}
                        className="input-underline"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="booking-phone"
                          className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                          style={{ color: "var(--color-muted)" }}
                        >
                          {t.booking.phone} *
                        </label>
                        <input
                          id="booking-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          required
                          placeholder={t.booking.phonePlaceholder}
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            setFormError(null);
                          }}
                          className="input-underline"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="booking-email"
                          className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                          style={{ color: "var(--color-muted)" }}
                        >
                          {t.booking.emailOptional}
                        </label>
                        <input
                          id="booking-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder={t.booking.emailPlaceholder}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="input-underline"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="booking-notes"
                        className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.notesOptional}
                      </label>
                      <textarea
                        id="booking-notes"
                        name="notes"
                        rows={2}
                        placeholder={t.booking.notesPlaceholder}
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        className="input-underline resize-none"
                      />
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="flex items-center gap-2 font-sans text-xs px-3 py-2 rounded-xl"
                        style={{
                          background: "rgba(166,101,101,0.16)",
                          color: "var(--color-fg)",
                        }}
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        {formError}
                      </p>
                    )}

                    <div
                      className="mt-auto pt-6 border-t flex justify-between items-center"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="font-sans text-xs uppercase tracking-widest min-h-[44px] inline-flex items-center px-2 transition-colors hover:text-accent"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.back}
                      </button>
                      <button type="submit" className="btn-ghost">
                        {t.booking.next}{" "}
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* ── STEP 5: BOOKING SUMMARY ── */}
              {step === 5 && selectedService && effectiveSummarySpec && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col flex-1"
                >
                  <h3 className="font-serif text-2xl mb-6">
                    {t.booking.summaryTitle}
                  </h3>

                  <div
                    className="rounded-2xl p-5 flex flex-col gap-3.5 text-sm"
                    style={{
                      background: "rgba(24,37,38,0.5)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <div className="flex justify-between gap-4">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.serviceLabel}
                      </span>
                      <span className="text-right font-medium">
                        {getLocalizedServiceCopy(selectedService).name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.professionalLabel}
                      </span>
                      <span className="text-right">
                        {selectedProEntry
                          ? selectedProEntry.professional.name
                          : t.booking.anyProfessionalTitle}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.dateLabel}
                      </span>
                      <span className="text-right">
                        {selectedDate} {t.booking.at} {selectedTime}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.durationLabel}
                      </span>
                      <span>
                        {effectiveSummarySpec.duration} {t.booking.minutesUnit}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.priceLabel}
                      </span>
                      <span className="font-serif text-lg text-gradient">
                        {formatPrice(effectiveSummarySpec.price, currency)}
                      </span>
                    </div>
                    <div
                      className="pt-3 mt-1 border-t flex justify-between gap-4"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <span className="shrink-0" style={{ color: "var(--color-muted)" }}>
                        {t.booking.customerLabel}
                      </span>
                      <span className="text-right break-all sm:break-normal">
                        {fullName} · {phone}
                        {email ? ` · ${email}` : ""}
                      </span>
                    </div>
                  </div>

                  {settings?.cancellationPolicy && (
                    <div
                      className="mt-4 p-3.5 rounded-xl text-xs leading-relaxed"
                      style={{
                        border: "1px solid var(--color-border)",
                        color: "var(--color-muted)",
                      }}
                    >
                      <strong
                        className="block uppercase tracking-[0.18em] text-[0.6rem] mb-1"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        {t.booking.conditionsTitle}
                      </strong>
                      {settings.cancellationPolicy}
                    </div>
                  )}

                  {submitError && (
                    <p
                      role="alert"
                      className="mt-4 flex items-center gap-2 font-sans text-xs px-3 py-2 rounded-xl"
                      style={{
                        background: "rgba(166,101,101,0.18)",
                        color: "var(--color-fg)",
                      }}
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      {submitError}
                    </p>
                  )}

                  <div
                    className="mt-auto pt-6 border-t flex justify-between items-center gap-4"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      disabled={isSubmitting}
                      className="font-sans text-xs uppercase tracking-widest min-h-[44px] inline-flex items-center px-2 transition-colors hover:text-accent"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.booking.back}
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmBooking}
                      disabled={isSubmitting}
                      className="btn-primary disabled:opacity-50 disabled:pointer-events-none"
                    >
                      {isSubmitting ? t.booking.submitting : t.booking.confirm}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── STEP 6: CONFIRMATION ── */}
              {step === 6 && confirmedAppointment && (
                <motion.div
                  key="step6"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center flex-1 text-center gap-5 py-4"
                >
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                      background: "rgba(166,101,101,0.12)",
                      border: "1px solid var(--color-primary)",
                    }}
                  >
                    <CheckCircle
                      size={30}
                      style={{ color: "var(--color-primary-text)" }}
                    />
                  </div>

                  <div>
                    <p
                      className="font-sans text-[0.65rem] uppercase tracking-[0.25em] mb-1"
                      style={{ color: "var(--color-primary-text)" }}
                    >
                      {t.booking.referenceLabel}: {confirmedAppointment.referenceCode}
                    </p>
                    <h3
                      className="font-serif text-3xl font-light italic"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {confirmedAppointment.status === "CONFIRMED"
                        ? t.booking.confirmedHeading
                        : t.booking.pendingHeading}
                    </h3>
                  </div>

                  <p
                    className="font-sans text-xs max-w-md leading-relaxed"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {confirmedAppointment.status === "CONFIRMED"
                      ? t.booking.confirmedExplanation
                      : t.booking.pendingExplanation}
                  </p>

                  <div
                    className="w-full max-w-md rounded-2xl p-4 text-left text-xs flex flex-col gap-2.5"
                    style={{
                      background: "rgba(24,37,38,0.5)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.serviceLabel}
                      </span>
                      <span>
                        {selectedService
                          ? getLocalizedServiceCopy(selectedService).name
                          : confirmedAppointment.serviceId}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.professionalLabel}
                      </span>
                      <span>{assignedProName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.dateLabel}
                      </span>
                      <span>
                        {confirmedAppointment.date} {t.booking.at}{" "}
                        {confirmedAppointment.startTime} –{" "}
                        {confirmedAppointment.endTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.priceLabel}
                      </span>
                      <span>
                        {formatPrice(
                          confirmedAppointment.servicePriceSnapshot,
                          confirmedAppointment.currencySnapshot
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--color-muted)" }}>
                        {t.booking.statusLabel}
                      </span>
                      <span
                        className="uppercase tracking-widest font-medium"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        {confirmedAppointment.status === "CONFIRMED"
                          ? t.booking.statusConfirmed
                          : t.booking.statusPending}
                      </span>
                    </div>
                  </div>

                  <p
                    className="font-sans text-[0.7rem] max-w-md"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.booking.noExternalMessageNotice}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
                    <button
                      type="button"
                      onClick={resetBooking}
                      className="btn-ghost"
                    >
                      {t.booking.newBooking}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      className="font-sans text-xs uppercase tracking-widest py-2 px-3 transition-colors hover:text-accent"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.booking.returnToSite}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {step <= 5 && (
              <p
                className="mt-4 text-[0.65rem] font-sans text-center"
                style={{ color: "var(--color-muted)" }}
              >
                {t.booking.demoNote}
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BookingSection;
