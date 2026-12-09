"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { useBooking } from "@/context/BookingContext";
import { useSnapCarousel } from "@/hooks/useSnapCarousel";
import { FEATURED_SERVICES } from "@/data/services";

const ServicesSection = () => {
  const { t } = useLanguage();
  const { startBookingWithService } = useBooking();
  const { scrollRef, activeIndex, scrollTo } = useSnapCarousel(
    FEATURED_SERVICES.length
  );

  const [primaryService, ...secondaryServices] = FEATURED_SERVICES;
  const primaryCopy = t.services.catalog[primaryService.id];

  return (
    <section id="services" className="relative py-16 sm:py-24 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(166,101,101,0.05) 0%, transparent 70%)",
        }}
      />

      {/* Big decorative number */}
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        02
      </div>

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8 mb-10 sm:mb-14 lg:mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label={t.services.label} />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{
                fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
                color: "var(--color-fg)",
              }}
            >
              {t.services.title1}
              <em className="text-gradient not-italic">{t.services.title2}</em>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-sans text-sm leading-loose max-w-xs"
            style={{ color: "var(--color-muted)" }}
          >
            {t.services.desc}
          </motion.p>
        </div>

        {/* Mobile Horizontal Snap Carousel (< md) */}
        <div className="md:hidden">
          <div
            ref={scrollRef}
            className="flex overflow-x-auto gap-4 pb-3 snap-x snap-mandatory -mx-5 px-5"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {FEATURED_SERVICES.map((service) => {
              const copy = t.services.catalog[service.id];
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => startBookingWithService(service.id)}
                  aria-label={`${t.services.bookAriaPrefix}: ${copy.name}`}
                  className="snap-center flex-none w-[min(82vw,310px)] h-[380px] group relative rounded-3xl overflow-hidden cursor-pointer text-left active:scale-[0.99] transition-transform"
                >
                  <Image
                    src={service.image}
                    alt={copy.name}
                    fill
                    sizes="82vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(24,37,38,0.95) 0%, rgba(24,37,38,0.45) 52%, transparent 100%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-5 right-5 font-serif text-4xl font-light leading-none select-none"
                    style={{ color: "rgba(166,101,101,0.24)" }}
                  >
                    {service.numeral}
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p
                      className="font-sans text-[0.65rem] uppercase tracking-[0.24em] mb-2"
                      style={{ color: "var(--color-primary-text)" }}
                    >
                      {copy.subtitle}
                    </p>
                    <h3
                      className="font-serif text-2xl font-light mb-2.5"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {copy.name}
                    </h3>
                    <p
                      className="font-sans text-xs leading-relaxed"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {copy.desc}
                    </p>
                    <div className="mt-4">
                      <span
                        className="inline-flex items-center gap-3 font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        {t.services.btn}
                        <span
                          aria-hidden="true"
                          className="block w-5 h-px"
                          style={{ background: "currentColor" }}
                        />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle horizontal scroll pagination indicator */}
          <div className="flex justify-center gap-1 mt-3">
            {FEATURED_SERVICES.map((service, i) => (
              <button
                key={service.id}
                type="button"
                onClick={() => scrollTo(i)}
                aria-label={`${t.services.catalog[service.id].name} (${i + 1}/${FEATURED_SERVICES.length})`}
                aria-current={activeIndex === i ? "true" : undefined}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className="block transition-all duration-300 rounded-full"
                  style={{
                    width: activeIndex === i ? "2rem" : "0.5rem",
                    height: "0.5rem",
                    background:
                      activeIndex === i
                        ? "var(--color-primary)"
                        : "rgba(166,101,101,0.25)",
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Magazine Grid (md+, unchanged) */}
        <div className="hidden md:grid md:grid-cols-12 gap-4 md:gap-5">
          {/* Large card — col 1–7 */}
          <motion.button
            type="button"
            onClick={() => startBookingWithService(primaryService.id)}
            aria-label={`${t.services.bookAriaPrefix}: ${primaryCopy.name}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="md:col-span-7 group relative rounded-3xl overflow-hidden cursor-pointer text-left w-full h-[360px] sm:h-[440px] md:h-[min(70vh,580px)]"
          >
            <Image
              src={primaryService.image}
              alt={primaryCopy.name}
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 group-focus-visible:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(24,37,38,0.95) 0%, rgba(24,37,38,0.35) 55%, transparent 100%)",
              }}
            />

            {/* Numeral */}
            <div
              aria-hidden="true"
              className="absolute top-6 right-6 md:top-8 md:right-8 font-serif text-5xl md:text-6xl font-light leading-none select-none"
              style={{ color: "rgba(166,101,101,0.2)" }}
            >
              {primaryService.numeral}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 md:p-10 translate-y-0 md:translate-y-4 md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0 transition-transform duration-500 ease-out">
              <p
                className="font-sans text-[0.65rem] uppercase tracking-[0.25em] mb-3"
                style={{ color: "var(--color-primary-text)" }}
              >
                {primaryCopy.subtitle}
              </p>
              <h3
                className="font-serif text-3xl md:text-4xl font-light mb-4"
                style={{ color: "var(--color-fg)" }}
              >
                {primaryCopy.name}
              </h3>
              <p
                className="font-sans text-sm leading-loose max-w-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-500 delay-75"
                style={{ color: "var(--color-muted)" }}
              >
                {primaryCopy.desc}
              </p>
              <div className="mt-6 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-500 delay-150">
                <span
                  className="inline-flex items-center gap-3 font-sans text-xs uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  {t.services.btn}
                  <span
                    aria-hidden="true"
                    className="block w-6 h-px"
                    style={{ background: "currentColor" }}
                  />
                </span>
              </div>
            </div>
          </motion.button>

          {/* Small cards — col 8–12 */}
          <div className="md:col-span-5 flex flex-col gap-4 md:gap-5">
            {secondaryServices.map((service, i) => {
              const copy = t.services.catalog[service.id];
              return (
                <motion.button
                  key={service.id}
                  type="button"
                  onClick={() => startBookingWithService(service.id)}
                  aria-label={`${t.services.bookAriaPrefix}: ${copy.name}`}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: (i + 1) * 0.15 }}
                  className="group relative rounded-3xl overflow-hidden cursor-pointer flex-1 text-left w-full min-h-[240px] md:min-h-[260px]"
                >
                  <Image
                    src={service.image}
                    alt={copy.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 42vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 group-focus-visible:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(24,37,38,0.92) 0%, rgba(24,37,38,0.3) 60%, transparent 100%)",
                    }}
                  />

                  {/* Numeral */}
                  <div
                    aria-hidden="true"
                    className="absolute top-5 right-5 font-serif text-4xl font-light leading-none select-none"
                    style={{ color: "rgba(166,101,101,0.2)" }}
                  >
                    {service.numeral}
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-0 md:translate-y-3 md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0 transition-transform duration-500 ease-out">
                    <p
                      className="font-sans text-[0.65rem] uppercase tracking-[0.22em] mb-2"
                      style={{ color: "var(--color-primary-text)" }}
                    >
                      {copy.subtitle}
                    </p>
                    <h3
                      className="font-serif text-xl font-light"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {copy.name}
                    </h3>
                    <p
                      className="font-sans text-xs leading-loose mt-3 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-500 delay-75"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {copy.desc}
                    </p>
                    <div className="mt-4 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity duration-500 delay-150">
                      <span
                        className="inline-flex items-center gap-3 font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        {t.services.btn}
                        <span
                          aria-hidden="true"
                          className="block w-5 h-px"
                          style={{ background: "currentColor" }}
                        />
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
