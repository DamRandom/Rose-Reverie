"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { useBooking } from "@/context/BookingContext";
import { SERVICE_CATALOG } from "@/data/services";
import { Calendar, Scissors, CheckCircle, ChevronRight } from "lucide-react";

const TIME_SLOTS = ["10:00", "11:30", "14:00", "15:30", "17:00"] as const;

const BookingSection = () => {
  const { t } = useLanguage();
  const { selectedServiceId, selectService, step, setStep } = useBooking();

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [minDate] = useState(() => new Date().toISOString().split("T")[0]);

  const selectedServiceName = selectedServiceId
    ? t.services.catalog[selectedServiceId].name
    : "";

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(4);
  };

  const reset = () => {
    setStep(1);
    selectService(null);
    setDate("");
    setTime("");
    setName("");
    setEmail("");
  };

  const stepsMeta = [
    { id: 1, label: t.booking.step1, active: step === 1, done: step > 1 },
    { id: 2, label: t.booking.step2, active: step === 2, done: step > 2 },
    { id: 3, label: t.booking.step3, active: step === 3, done: step > 3 },
  ];

  return (
    <section id="booking" className="relative py-32 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="absolute right-0 bottom-0 w-full max-w-3xl h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(166,101,101,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Left: Titles & Info */}
          <div className="flex flex-col gap-6">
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

            {/* Desktop Steps indicator */}
            <ol
              className="hidden lg:flex flex-col gap-8 mt-12 pl-4"
              style={{ borderLeft: "1px solid var(--color-border)" }}
            >
              {stepsMeta.map((s) => (
                <li
                  key={s.id}
                  aria-current={s.active ? "step" : undefined}
                  className="relative flex items-center gap-4"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -left-[21px] w-[9px] h-[9px] rounded-full transition-colors duration-500"
                    style={{
                      background:
                        s.active || s.done
                          ? "var(--color-primary)"
                          : "var(--color-border)",
                    }}
                  />
                  <p
                    className="font-sans text-xs uppercase tracking-widest transition-colors duration-500"
                    style={{
                      color: s.active ? "var(--color-fg)" : "var(--color-muted)",
                    }}
                  >
                    {s.label}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Booking Interface */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="glass-panel rounded-3xl p-8 lg:p-12 min-h-[450px] flex flex-col relative overflow-hidden"
          >
            {/* Mobile step counter */}
            {step <= 3 && (
              <p
                className="lg:hidden font-sans text-[0.65rem] uppercase tracking-[0.25em] mb-4"
                style={{ color: "var(--color-primary-text)" }}
              >
                {t.booking.stepCounter} {step} / 3
              </p>
            )}

            <AnimatePresence mode="wait">
              {/* STEP 1: Services */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col h-full flex-1"
                >
                  <h3 className="font-serif text-2xl mb-8 flex items-center gap-3">
                    <Scissors
                      size={20}
                      aria-hidden="true"
                      style={{ color: "var(--color-primary-text)" }}
                    />
                    {t.booking.selectService}
                  </h3>
                  <div
                    role="group"
                    aria-label={t.booking.selectService}
                    className="flex flex-col gap-3 flex-1 overflow-y-auto pr-2"
                  >
                    {SERVICE_CATALOG.map((srv) => {
                      const isSelected = selectedServiceId === srv.id;
                      const label = t.services.catalog[srv.id].name;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => selectService(srv.id)}
                          aria-pressed={isSelected}
                          className="flex items-center justify-between p-4 min-h-[52px] rounded-xl border text-left transition-all"
                          style={{
                            borderColor: isSelected
                              ? "var(--color-primary)"
                              : "var(--color-border)",
                            background: isSelected
                              ? "rgba(166,101,101,0.08)"
                              : "transparent",
                          }}
                        >
                          <span
                            className="font-sans text-sm"
                            style={{
                              color: isSelected
                                ? "var(--color-fg)"
                                : "var(--color-muted)",
                            }}
                          >
                            {label}
                          </span>
                          {isSelected && (
                            <CheckCircle
                              size={16}
                              aria-hidden="true"
                              style={{ color: "var(--color-primary-text)" }}
                            />
                          )}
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
                      onClick={handleNext}
                      disabled={!selectedServiceId}
                      className="btn-ghost disabled:opacity-30 disabled:pointer-events-none"
                    >
                      {t.booking.next} <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Date & Time */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col h-full flex-1"
                >
                  <h3 className="font-serif text-2xl mb-8 flex items-center gap-3">
                    <Calendar
                      size={20}
                      aria-hidden="true"
                      style={{ color: "var(--color-primary-text)" }}
                    />
                    {t.booking.selectDate}
                  </h3>

                  <div className="flex flex-col gap-8 flex-1">
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-date"
                        className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.dateInputLabel}
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={minDate}
                        className="input-underline"
                        style={{ colorScheme: "dark" }}
                      />
                    </div>

                    {date && (
                      <div>
                        <p
                          className="font-sans text-xs uppercase tracking-widest mb-4"
                          style={{ color: "var(--color-muted)" }}
                        >
                          {t.booking.selectTime}
                        </p>
                        <div
                          role="group"
                          aria-label={t.booking.selectTime}
                          className="flex flex-wrap gap-3"
                        >
                          {TIME_SLOTS.map((ts) => {
                            const isSelected = time === ts;
                            return (
                              <button
                                key={ts}
                                type="button"
                                onClick={() => setTime(ts)}
                                aria-pressed={isSelected}
                                className="px-5 py-2.5 min-h-[44px] rounded-full border text-sm transition-all"
                                style={{
                                  borderColor: isSelected
                                    ? "var(--color-primary)"
                                    : "var(--color-border)",
                                  background: isSelected
                                    ? "rgba(166,101,101,0.08)"
                                    : "transparent",
                                  color: isSelected
                                    ? "var(--color-fg)"
                                    : "var(--color-muted)",
                                }}
                              >
                                {ts}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className="mt-8 pt-6 border-t flex justify-between items-center"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-sans text-xs uppercase tracking-widest py-2 px-1 transition-colors hover:text-accent"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.booking.back}
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={!date || !time}
                      className="btn-ghost disabled:opacity-30 disabled:pointer-events-none"
                    >
                      {t.booking.next} <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Details */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col h-full flex-1"
                >
                  <h3 className="font-serif text-2xl mb-8">{t.booking.step3}</h3>

                  <form
                    onSubmit={handleConfirm}
                    className="flex flex-col gap-6 flex-1"
                  >
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-name"
                        className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.name}
                      </label>
                      <input
                        id="booking-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder={t.booking.namePlaceholder}
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="input-underline"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="booking-email"
                        className="font-sans text-[0.65rem] uppercase tracking-[0.22em]"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.email}
                      </label>
                      <input
                        id="booking-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={t.booking.emailPlaceholder}
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-underline"
                      />
                    </div>

                    {/* Summary Box */}
                    <div
                      className="mt-4 p-4 rounded-xl"
                      style={{
                        background: "rgba(24,37,38,0.5)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      <p
                        className="font-sans text-xs mb-2"
                        style={{ color: "var(--color-fg)" }}
                      >
                        <strong>{t.booking.serviceLabel}</strong>{" "}
                        {selectedServiceName}
                      </p>
                      <p
                        className="font-sans text-xs"
                        style={{ color: "var(--color-fg)" }}
                      >
                        <strong>{t.booking.dateLabel}</strong> {date}{" "}
                        {t.booking.at} {time}
                      </p>
                    </div>

                    <div
                      className="mt-auto pt-6 border-t flex justify-between items-center gap-4"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="font-sans text-xs uppercase tracking-widest py-2 px-1 transition-colors hover:text-accent"
                        style={{ color: "var(--color-muted)" }}
                      >
                        {t.booking.back}
                      </button>
                      <button type="submit" className="btn-primary">
                        {t.booking.confirm}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* STEP 4: Preview Confirmation */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-full flex-1 text-center gap-5"
                >
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-2"
                    style={{
                      background: "rgba(166,101,101,0.1)",
                      border: "1px solid var(--color-primary)",
                    }}
                  >
                    <CheckCircle
                      size={30}
                      style={{ color: "var(--color-primary-text)" }}
                    />
                  </div>
                  <h3
                    className="font-serif text-3xl font-light italic"
                    style={{ color: "var(--color-fg)" }}
                  >
                    {t.booking.successTitle}
                  </h3>
                  <p
                    className="font-sans text-sm max-w-xs leading-relaxed"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.booking.successDesc}
                  </p>
                  <p
                    className="font-sans text-xs max-w-xs"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    {selectedServiceName} · {date} {t.booking.at} {time}
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-4 py-2 px-4 font-sans text-xs uppercase tracking-widest transition-colors hover:text-accent"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.booking.newBooking}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Subtle demo preview note */}
            {step <= 3 && (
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
