"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

const AboutSection = () => {
  const { t } = useLanguage();

  return (
    <section id="about" className="relative py-32 lg:py-40 overflow-hidden">
      {/* Decorative large number */}
      <div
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

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          {/* ── Images ──────────────────────────────── */}
          <div>

            {/* 
              ── Desktop collage: absolute-positioned overlapping images ──
              Preserved exactly as-is on lg+ screens.
            */}
            <div className="hidden lg:block relative h-[620px]">
              {/* Main large image */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0 w-[72%] h-[82%] overflow-hidden rounded-2xl"
                style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}
              >
                <Image
                  src="/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg"
                  alt="Notre Salon — Rosé Reverie"
                  fill
                  sizes="(max-width: 1024px) 70vw, 38vw"
                  className="object-cover hover:scale-105 transition-transform duration-[1400ms] ease-out"
                  priority
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to bottom, transparent 60%, rgba(24,37,38,0.5) 100%)",
                  }}
                />
              </motion.div>

              {/* Accent image — bottom right */}
              <motion.div
                initial={{ opacity: 0, y: -40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-0 right-0 w-[52%] h-[50%] overflow-hidden rounded-2xl"
                style={{
                  boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                  border: "1px solid rgba(166,101,101,0.15)",
                }}
              >
                <Image
                  src="/images/Pink&White/pink-hair-1450045.jpg"
                  alt="Détail — Rosé Reverie"
                  fill
                  sizes="(max-width: 1024px) 55vw, 28vw"
                  className="object-cover hover:scale-105 transition-transform duration-[1400ms] ease-out"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, rgba(24,37,38,0.4) 0%, transparent 60%)",
                  }}
                />
              </motion.div>

              {/* Floating stat card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.55 }}
                className="absolute bottom-[28%] left-[8%] glass-panel-dark rounded-2xl p-5 z-20"
              >
                <p className="font-serif text-3xl font-light text-gradient leading-none">100%</p>
                <p
                  className="font-sans text-[0.6rem] uppercase tracking-[0.2em] mt-2"
                  style={{ color: "var(--color-muted)" }}
                >
                  {t.about.stat}
                </p>
              </motion.div>
            </div>

            {/* 
              ── Mobile / tablet collage: scaled-down version that keeps
                 the overlapping "wall of frames" feel ──
            */}
            <div className="lg:hidden relative" style={{ height: "min(75vw, 400px)" }}>
              {/* Main large image — top-left, takes ~68% width / 80% height */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0 overflow-hidden rounded-xl"
                style={{
                  width: "68%",
                  height: "80%",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
                }}
              >
                <Image
                  src="/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg"
                  alt="Notre Salon — Rosé Reverie"
                  fill
                  sizes="70vw"
                  className="object-cover"
                  priority
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to bottom, transparent 55%, rgba(24,37,38,0.55) 100%)",
                  }}
                />
              </motion.div>

              {/* Accent image — bottom-right overlap */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-0 right-0 overflow-hidden rounded-xl"
                style={{
                  width: "50%",
                  height: "52%",
                  boxShadow: "0 15px 40px rgba(0,0,0,0.5)",
                  border: "1px solid rgba(166,101,101,0.18)",
                }}
              >
                <Image
                  src="/images/Pink&White/pink-hair-1450045.jpg"
                  alt="Détail — Rosé Reverie"
                  fill
                  sizes="55vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, rgba(24,37,38,0.4) 0%, transparent 60%)",
                  }}
                />
              </motion.div>

              {/* Floating stat chip — compact for mobile */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="absolute glass-panel-dark rounded-xl px-4 py-3 z-20"
                style={{ bottom: "26%", left: "6%" }}
              >
                <p className="font-serif text-2xl font-light text-gradient leading-none">100%</p>
                <p
                  className="font-sans text-[0.55rem] uppercase tracking-[0.2em] mt-1.5"
                  style={{ color: "var(--color-muted)" }}
                >
                  {t.about.stat}
                </p>
              </motion.div>
            </div>
          </div>

          {/* ── Right: Text ─────────────────────── */}
          <div className="flex flex-col gap-8">
            <SectionLabel label={t.about.label} />

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.1]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", color: "var(--color-fg)" }}
            >
              {t.about.title1}<em className="text-gradient not-italic">{t.about.title2}</em>
            </motion.h2>

            <motion.div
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
                style={{ color: "rgba(240, 235, 235, 0.75)" }}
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
              className="inline-flex items-center gap-4 font-sans text-xs uppercase tracking-[0.2em] group w-fit mt-2"
              style={{ color: "var(--color-primary)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-primary)"; }}
            >
              <span>{t.about.btn}</span>
              <motion.span
                className="block h-px"
                style={{ background: "currentColor", width: "2rem" }}
                whileHover={{ width: "3.5rem" }}
                transition={{ duration: 0.3 }}
              />
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
