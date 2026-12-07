"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { siteConfig } from "@/config/site";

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
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
  },
};

const HeroSection = () => {
  const { t } = useLanguage();

  const stats = [
    { value: siteConfig.foundedYear, label: t.hero.est },
    { value: "100%", label: t.hero.sat },
    { value: "3+", label: t.hero.exp },
  ];

  return (
    <section className="relative w-full min-h-screen flex overflow-hidden">
      {/* ── LEFT PANEL — Text ─────────────────────── */}
      <div className="relative z-10 flex flex-col justify-center w-full lg:w-1/2 px-8 sm:px-14 lg:px-20 pt-32 pb-20 lg:pt-40 lg:pb-20">
        {/* Ambient glow behind text */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(166,101,101,0.07) 0%, transparent 70%)",
          }}
        />

        <motion.div
          variants={stagger.container}
          initial="hidden"
          animate="show"
          className="relative flex flex-col gap-8 max-w-lg"
        >
          {/* Main heading (single semantic H1 preserving two-line stacked reveal) */}
          <h1 className="flex flex-col">
            <span className="overflow-hidden block">
              <motion.span
                variants={stagger.item}
                className="block font-serif font-light leading-[0.8]"
                style={{
                  fontSize: "clamp(4rem, 10vw, 8rem)",
                  color: "var(--color-fg)",
                  letterSpacing: "-0.02em",
                }}
              >
                {siteConfig.brandPrefix}
              </motion.span>
            </span>

            <span className="overflow-hidden block -mt-2">
              <motion.span
                variants={stagger.item}
                className="block font-serif font-light italic leading-[0.85] text-gradient"
                style={{
                  fontSize: "clamp(3.5rem, 9vw, 7rem)",
                  letterSpacing: "-0.01em",
                }}
              >
                {siteConfig.brandSuffix}
              </motion.span>
            </span>
          </h1>

          {/* Description */}
          <motion.p
            variants={stagger.item}
            className="font-sans text-sm leading-loose max-w-xs"
            style={{ color: "var(--color-muted)" }}
          >
            {t.hero.desc}
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={stagger.item}
            className="flex flex-col sm:flex-row gap-4 mt-2"
          >
            <a href="#booking" className="btn-primary">
              {t.nav.book}
              <span
                aria-hidden="true"
                className="block w-4 h-px ml-1"
                style={{ background: "var(--color-bg)" }}
              />
            </a>
            <a href="#services" className="btn-ghost">
              {t.hero.cta1}
            </a>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={stagger.item}
            className="flex gap-10 mt-4 pt-8"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            {stats.map((stat) => (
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
        </motion.div>
      </div>

      {/* ── RESPONSIVE HERO IMAGE (Single DOM mount for desktop & mobile) ── */}
      <motion.div
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, ease: "easeOut" }}
        className="absolute inset-0 lg:left-1/2 lg:w-1/2 h-full"
      >
        <Image
          src="/images/Pink&White/woman-2593366.jpg"
          alt={t.hero.imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
          priority
        />

        {/* Desktop gradient masks */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, var(--color-bg) 0%, transparent 25%, transparent 85%, var(--color-bg) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--color-bg) 0%, transparent 20%)",
          }}
        />

        {/* Mobile gradient mask */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--color-bg) 50%, rgba(24,37,38,0.6) 100%)",
          }}
        />

        {/* Floating badge (Desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="hidden lg:block absolute bottom-16 right-12 glass-panel-dark rounded-2xl p-5 text-right"
        >
          <p className="font-serif text-3xl font-light italic text-gradient">
            {t.hero.estBadgeTitle}
          </p>
          <p
            className="font-sans text-[0.65rem] uppercase tracking-[0.3em] mt-1"
            style={{ color: "var(--color-muted)" }}
          >
            {t.hero.estBadgeSub}
          </p>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-10 left-8 sm:left-14 lg:left-20 flex items-center gap-3 z-10"
      >
        <motion.div
          animate={{ scaleY: [1, 1.4, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-10 origin-top"
          style={{
            background:
              "linear-gradient(to bottom, var(--color-primary), transparent)",
          }}
        />
        <span
          className="font-sans text-[0.65rem] uppercase tracking-[0.25em]"
          style={{ color: "var(--color-muted)" }}
        >
          {t.hero.scroll}
        </span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
