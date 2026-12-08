"use client";

import React from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

const SalonHistorySection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative py-16 sm:py-24 lg:py-40 overflow-hidden">
      {/* Decorative symbol */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        ✦
      </div>

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-start">
          {/* Left: Title */}
          <div className="flex flex-col gap-6 lg:gap-8 lg:sticky lg:top-32">
            <SectionLabel label={t.history.label} />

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
              {t.history.title1}
              <em className="text-gradient not-italic">{t.history.title2}</em>
            </motion.h2>

            <motion.div
              aria-hidden="true"
              initial={{ width: 0 }}
              whileInView={{ width: "3rem" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="h-px"
              style={{ background: "var(--color-primary)" }}
            />

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-sans text-sm leading-loose"
              style={{ color: "var(--color-muted)" }}
            >
              {t.history.p1}
            </motion.p>

            {/* Mission blockquote */}
            <motion.blockquote
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.4 }}
              className="pl-6 py-2 mt-2"
              style={{ borderLeft: "2px solid var(--color-primary)" }}
            >
              <p
                className="font-serif text-xl font-light italic leading-relaxed"
                style={{ color: "rgba(240,235,235,0.82)" }}
              >
                &ldquo;{t.history.quote}&rdquo;
              </p>
            </motion.blockquote>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="grid grid-cols-3 gap-4 sm:gap-8 pt-6 sm:pt-8 mt-2"
              style={{ borderTop: "1px solid var(--color-border)" }}
            >
              {[
                { value: "100%", label: t.history.stats.sat },
                { value: "3+", label: t.history.stats.exp },
                { value: "∞", label: t.history.stats.passion },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1">
                  <p className="font-serif text-2xl font-light text-gradient">
                    {stat.value}
                  </p>
                  <p
                    className="font-sans text-[0.65rem] uppercase tracking-[0.2em]"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Timeline */}
          <div className="flex flex-col gap-0 relative">
            {/* Vertical line */}
            <div
              aria-hidden="true"
              className="absolute left-[19px] top-3 bottom-3 w-px"
              style={{ background: "var(--color-border)" }}
            />

            {t.history.milestones.map((milestone, i) => (
              <motion.div
                key={milestone.title}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.18 }}
                className="flex gap-5 sm:gap-8 pb-9 sm:pb-12 relative"
              >
                {/* Dot */}
                <div aria-hidden="true" className="relative flex-shrink-0 mt-1">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.18 + 0.3 }}
                    className="w-10 h-10 rounded-full flex items-center justify-center z-10 relative"
                    style={{
                      background: "rgba(166,101,101,0.1)",
                      border: "1px solid rgba(166,101,101,0.3)",
                    }}
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ background: "var(--color-primary)" }}
                    />
                  </motion.div>
                </div>

                {/* Content */}
                <div className="flex flex-col gap-3 pb-2">
                  <p
                    className="font-sans text-[0.65rem] uppercase tracking-[0.25em]"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    {milestone.year}
                  </p>
                  <h3
                    className="font-serif text-2xl font-light"
                    style={{ color: "var(--color-fg)" }}
                  >
                    {milestone.title}
                  </h3>
                  <p
                    className="font-sans text-sm leading-loose"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {milestone.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SalonHistorySection;
