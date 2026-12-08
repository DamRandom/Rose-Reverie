"use client";

import React from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { useSnapCarousel } from "@/hooks/useSnapCarousel";
import { siteConfig } from "@/config/site";

const INITIALS = siteConfig.demoShowcase.teamInitials;
const DELAYS = [0, 0.15, 0.3] as const;
const NAMES = siteConfig.demoShowcase.teamNames;

interface TeamCardProps {
  member: { role: string; specialty: string };
  index: number;
}

const TeamCard = ({ member, index }: TeamCardProps) => (
  <motion.article
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay: DELAYS[index] }}
    className="group glass-panel rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center h-full transition-all duration-400 hover:border-primary/25"
  >
    {/* Avatar arch */}
    <div
      aria-hidden="true"
      className="relative w-28 h-36 mb-6 sm:mb-8 flex items-end justify-center overflow-hidden"
      style={{
        borderRadius: "100px 100px 16px 16px",
        background:
          "linear-gradient(to bottom, rgba(166,101,101,0.15), rgba(166,101,101,0.04))",
        border: "1px solid rgba(166,101,101,0.15)",
      }}
    >
      {/* Glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: "linear-gradient(to top, rgba(166,101,101,0.2), transparent)",
        }}
      />

      {/* Initials circle */}
      <div
        className="relative z-10 mb-4 flex items-center justify-center w-14 h-14 rounded-full group-hover:scale-110 transition-transform duration-500"
        style={{
          background: "rgba(166,101,101,0.15)",
          border: "1px solid rgba(166,101,101,0.3)",
        }}
      >
        <span className="font-serif text-lg font-light text-gradient">
          {INITIALS[index]}
        </span>
      </div>

      {/* Bg letter */}
      <div
        className="absolute top-4 left-1/2 -translate-x-1/2 font-serif font-bold select-none pointer-events-none leading-none"
        style={{ fontSize: "5rem", color: "rgba(240,235,235,0.04)" }}
      >
        {NAMES[index][0]}
      </div>
    </div>

    {/* Info */}
    <p
      className="font-sans text-[0.65rem] uppercase tracking-[0.22em] mb-2"
      style={{ color: "var(--color-primary-text)" }}
    >
      {member.role}
    </p>
    <h3
      className="font-serif text-xl font-light mb-2"
      style={{ color: "var(--color-fg)" }}
    >
      {NAMES[index]}
    </h3>
    <p className="font-sans text-xs" style={{ color: "var(--color-muted)" }}>
      {member.specialty}
    </p>

    {/* Animated separator */}
    <div
      aria-hidden="true"
      className="mt-6 h-px w-8 group-hover:w-12 transition-all duration-500"
      style={{ background: "var(--color-primary)", opacity: 0.5 }}
    />
  </motion.article>
);

const TeamSection = () => {
  const { t } = useLanguage();
  const { scrollRef, activeIndex, scrollTo } = useSnapCarousel(
    t.team.members.length
  );

  return (
    <section id="team" className="relative overflow-hidden py-16 sm:py-24 lg:py-40">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(166,101,101,0.03) 0%, transparent 60%)",
        }}
      />

      {/* Big decorative number */}
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/4 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        04
      </div>

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-10 sm:mb-16 lg:mb-20">
          <SectionLabel label={t.team.label} align="center" />
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-serif font-light mt-6"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
              color: "var(--color-fg)",
              lineHeight: 1.1,
            }}
          >
            {t.team.title1}
            <em className="text-gradient not-italic">{t.team.title2}</em>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-sans text-sm leading-loose max-w-xl mt-6"
            style={{ color: "var(--color-muted)" }}
          >
            {t.team.desc}
          </motion.p>
        </div>

        {/* Single responsive container: mobile snap-carousel -> desktop 3-col grid */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 lg:gap-8 md:overflow-visible md:pb-0"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {t.team.members.map((member, index) => (
            <div
              key={NAMES[index]}
              className="snap-center flex-none w-[min(80vw,320px)] md:w-auto"
            >
              <TeamCard member={member} index={index} />
            </div>
          ))}
        </div>

        {/* Mobile pagination dots */}
        <div className="flex md:hidden justify-center gap-1 mt-4">
          {t.team.members.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollTo(i)}
              aria-label={`${t.team.goToSlide} ${i + 1}`}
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

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center mt-10 sm:mt-14 lg:mt-16"
        >
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted)" }}>
            {t.team.ctaTitle}
          </p>
          <a href="#booking" className="btn-ghost">
            {t.team.ctaBtn}
            <span
              aria-hidden="true"
              className="block w-5 h-px ml-1"
              style={{ background: "var(--color-fg)" }}
            />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default TeamSection;
