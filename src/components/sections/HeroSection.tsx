"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const stagger = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.4 },
    },
  },
  item: {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
  },
};

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative w-full min-h-screen flex overflow-hidden">
      {/* ── LEFT PANEL — Text ─────────────────────── */}
      <div className="relative z-10 flex flex-col justify-center w-full lg:w-1/2 px-8 sm:px-14 lg:px-20 pt-32 pb-20 lg:pt-0 lg:pb-0">
        {/* Ambient glow behind text */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(166,101,101,0.07) 0%, transparent 70%)" }}
        />

        <motion.div
          variants={stagger.container}
          initial="hidden"
          animate="show"
          className="relative flex flex-col gap-8 max-w-lg"
        >
          {/* Eyebrow */}
          <motion.div variants={stagger.item} className="flex items-center gap-4">
            <span className="block w-8 h-px" style={{ background: "var(--color-primary)" }} />
            <span
              className="font-sans text-[0.65rem] uppercase tracking-[0.3em]"
              style={{ color: "var(--color-primary)" }}
            >
              {t.hero.eyebrow}
            </span>
          </motion.div>

          {/* Main heading */}
          <div className="overflow-hidden">
            <motion.h1
              variants={stagger.item}
              className="font-serif font-light leading-none"
              style={{
                fontSize: "clamp(4rem, 10vw, 8rem)",
                color: "var(--color-fg)",
                letterSpacing: "-0.02em",
              }}
            >
              Rosé
            </motion.h1>
          </div>

          <div className="overflow-hidden -mt-6">
            <motion.p
              variants={stagger.item}
              className="font-serif font-light italic leading-none text-gradient"
              style={{ fontSize: "clamp(3.5rem, 9vw, 7rem)", letterSpacing: "-0.01em" }}
            >
              Reverie
            </motion.p>
          </div>

          {/* Description */}
          <motion.p
            variants={stagger.item}
            className="font-sans text-sm leading-loose max-w-xs"
            style={{ color: "var(--color-muted)" }}
          >
            {t.hero.desc}
          </motion.p>

          {/* CTAs */}
          <motion.div variants={stagger.item} className="flex flex-col sm:flex-row gap-4 mt-2">
            <a href="#booking" className="btn-primary">
              {t.nav.book}
              <span className="block w-4 h-px ml-1" style={{ background: "var(--color-bg)" }} />
            </a>
            <a href="#about" className="btn-ghost">
              {t.hero.cta1}
            </a>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={stagger.item}
            className="flex gap-10 mt-4 pt-8"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            {[
              { value: "2025", label: "Fondé" },
              { value: "100%", label: "Satisfaction" },
              { value: "3+", label: "Expertes" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <p
                  className="font-serif text-2xl font-light text-gradient"
                >
                  {stat.value}
                </p>
                <p
                  className="font-sans text-[0.6rem] uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-muted)" }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* ── RIGHT PANEL — Image ────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, ease: "easeOut" }}
        className="hidden lg:block absolute right-0 top-0 w-1/2 h-full"
      >
        <Image
          src="/images/Pink&White/woman-2593366.jpg"
          alt="Rosé Reverie — Élégance & Beauté"
          fill
          className="object-cover object-center"
          priority
        />

        {/* Gradient masks */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, var(--color-bg) 0%, transparent 25%, transparent 85%, var(--color-bg) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--color-bg) 0%, transparent 20%)",
          }}
        />

        {/* Floating badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-16 right-12 glass-panel-dark rounded-2xl p-5 text-right"
        >
          <p className="font-serif text-3xl font-light italic text-gradient">Est.</p>
          <p
            className="font-sans text-[0.6rem] uppercase tracking-[0.3em] mt-1"
            style={{ color: "var(--color-muted)" }}
          >
            2025 · Paris
          </p>
        </motion.div>
      </motion.div>

      {/* Mobile background image */}
      <div className="absolute inset-0 lg:hidden">
        <Image
          src="/images/Pink&White/woman-2593366.jpg"
          alt="Rosé Reverie"
          fill
          className="object-cover object-center"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--color-bg) 50%, rgba(24,37,38,0.6) 100%)",
          }}
        />
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-10 left-8 sm:left-14 lg:left-20 flex items-center gap-3 z-10"
      >
        <motion.div
          animate={{ scaleY: [1, 1.4, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-10 origin-top"
          style={{ background: "linear-gradient(to bottom, var(--color-primary), transparent)" }}
        />
        <span
          className="font-sans text-[0.6rem] uppercase tracking-[0.25em]"
          style={{ color: "var(--color-muted)" }}
        >
          Défiler
        </span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
