"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { siteConfig } from "@/config/site";

const AboutSection = () => {
  const { t } = useLanguage();

  return (
    <section id="about" className="relative py-16 sm:py-24 lg:py-40 overflow-hidden">
      {/* Decorative large number */}
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
          lineHeight: 1,
        }}
      >
        01
      </div>

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-14 lg:gap-24 items-center">
          {/* ── Images (Single responsive overlapping collage) ── */}
          <div className="relative h-[min(75vw,400px)] lg:h-[620px]">
            {/* Main large image */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 w-[68%] h-[80%] lg:w-[72%] lg:h-[82%] overflow-hidden rounded-xl lg:rounded-2xl"
              style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}
            >
              <Image
                src={siteConfig.media.aboutMainImage}
                alt={t.about.mainImageAlt}
                fill
                sizes="(max-width: 1024px) 68vw, 38vw"
                className="object-cover hover:scale-105 transition-transform duration-[1400ms] ease-out"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent 58%, rgba(24,37,38,0.52) 100%)",
                }}
              />
            </motion.div>

            {/* Accent image — bottom right */}
            <motion.div
              initial={{ opacity: 0, y: -40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 w-[50%] h-[52%] lg:w-[52%] lg:h-[50%] overflow-hidden rounded-xl lg:rounded-2xl"
              style={{
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                border: "1px solid rgba(166,101,101,0.16)",
              }}
            >
              <Image
                src={siteConfig.media.aboutDetailImage}
                alt={t.about.detailImageAlt}
                fill
                sizes="(max-width: 1024px) 50vw, 28vw"
                className="object-cover hover:scale-105 transition-transform duration-[1400ms] ease-out"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(24,37,38,0.4) 0%, transparent 60%)",
                }}
              />
            </motion.div>

            {/* Floating stat card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="absolute bottom-[26%] left-[6%] lg:bottom-[28%] lg:left-[8%] glass-panel-dark rounded-xl lg:rounded-2xl px-4 py-3 lg:p-5 z-20"
            >
              <p className="font-serif text-2xl lg:text-3xl font-light text-gradient leading-none">
                100%
              </p>
              <p
                className="font-sans text-[0.6rem] uppercase tracking-[0.2em] mt-1.5 lg:mt-2"
                style={{ color: "var(--color-muted)" }}
              >
                {t.about.stat}
              </p>
            </motion.div>
          </div>

          {/* ── Right: Text ─────────────────────── */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <SectionLabel label={t.about.label} />

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.1]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", color: "var(--color-fg)" }}
            >
              {t.about.title1}
              <em className="text-gradient not-italic">{t.about.title2}</em>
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
              {t.about.p1}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="font-sans text-sm leading-loose"
              style={{ color: "var(--color-muted)" }}
            >
              {t.about.p2}
            </motion.p>

            {/* Pull quote */}
            <motion.blockquote
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="pl-6 py-2"
              style={{ borderLeft: "2px solid var(--color-primary)" }}
            >
              <p
                className="font-serif text-xl font-light italic leading-relaxed"
                style={{ color: "rgba(240, 235, 235, 0.82)" }}
              >
                &ldquo;{t.about.quote}&rdquo;
              </p>
            </motion.blockquote>

            <motion.a
              href="#services"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="inline-flex items-center gap-4 font-sans text-xs uppercase tracking-[0.2em] group w-fit mt-2 py-2 transition-colors duration-300 hover:text-accent"
              style={{ color: "var(--color-primary-text)" }}
            >
              <span>{t.about.btn}</span>
              <span
                aria-hidden="true"
                className="block h-px w-8 group-hover:w-14 transition-all duration-300"
                style={{ background: "currentColor" }}
              />
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
