"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

const initials = ["SL", "CD", "IM"];
const delays = [0, 0.15, 0.3];
const names = ["Sophie Laurent", "Camille Dubois", "Isabelle Morel"];

const TeamSection = () => {
  const { t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  /* Track active slide */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const itemWidth = el.scrollWidth / t.team.members.length;
      const idx = Math.round(el.scrollLeft / itemWidth);
      setActiveIndex(Math.min(idx, t.team.members.length - 1));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [t.team.members.length]);

  const scrollTo = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const itemWidth = el.scrollWidth / t.team.members.length;
    el.scrollTo({ left: itemWidth * idx, behavior: "smooth" });
  };

  /* Shared card markup */
  const TeamCard = ({ member, index }: { member: { role: string; specialty: string }; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: delays[index] }}
      className="group glass-panel rounded-3xl p-8 flex flex-col items-center text-center h-full"
      style={{ transition: "border-color 0.4s ease, box-shadow 0.4s ease" }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(166,101,101,0.25)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border)";
      }}
    >
      {/* Avatar arch */}
      <div
        className="relative w-28 h-36 mb-8 flex items-end justify-center overflow-hidden"
        style={{
          borderRadius: "100px 100px 16px 16px",
          background: "linear-gradient(to bottom, rgba(166,101,101,0.15), rgba(166,101,101,0.04))",
          border: "1px solid rgba(166,101,101,0.15)",
        }}
      >
        {/* Glow on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: "linear-gradient(to top, rgba(166,101,101,0.2), transparent)" }}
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
            {initials[index]}
          </span>
        </div>

        {/* Bg letter */}
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 font-serif font-bold select-none pointer-events-none leading-none"
          style={{ fontSize: "5rem", color: "rgba(240,235,235,0.04)" }}
        >
          {names[index][0]}
        </div>
      </div>

      {/* Info */}
      <p
        className="font-sans text-[0.6rem] uppercase tracking-[0.22em] mb-2"
        style={{ color: "var(--color-primary)" }}
      >
        {member.role}
      </p>
      <h3
        className="font-serif text-xl font-light mb-2"
        style={{ color: "var(--color-fg)" }}
      >
        {names[index]}
      </h3>
      <p className="font-sans text-xs" style={{ color: "var(--color-muted)" }}>
        {member.specialty}
      </p>

      {/* Animated separator */}
      <div
        className="mt-6 h-px group-hover:w-12 transition-all duration-500"
        style={{ width: "2rem", background: "var(--color-primary)", opacity: 0.5 }}
      />
    </motion.div>
  );

  return (
    <section id="team" className="relative overflow-hidden py-32 lg:py-40">
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, rgba(166,101,101,0.03) 0%, transparent 60%)",
        }}
      />

      {/* Big decorative number */}
      <div
        className="absolute right-0 top-1/4 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        04
      </div>

      <div className="container mx-auto px-8 lg:px-16 relative z-10">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-20">
          <SectionLabel label={t.team.label} />
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-serif font-light mt-6"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "var(--color-fg)", lineHeight: 1.1 }}
          >
            {t.team.title1}<em className="text-gradient not-italic">{t.team.title2}</em>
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

        {/* ── Desktop: 3-col grid ── */}
        <div className="hidden md:grid md:grid-cols-3 gap-6 lg:gap-8">
          {t.team.members.map((member, index) => (
            <TeamCard key={index} member={member} index={index} />
          ))}
        </div>

        {/* ── Mobile: horizontal scroll + pagination dots ── */}
        <div className="md:hidden">
          <div
            ref={scrollRef}
            className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {t.team.members.map((member, index) => (
              <div
                key={index}
                className="snap-center flex-none"
                style={{ width: "min(80vw, 320px)" }}
              >
                <TeamCard member={member} index={index} />
              </div>
            ))}
          </div>

          {/* Pagination dots */}
          <div className="flex justify-center gap-3 mt-6">
            {t.team.members.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                aria-label={`Go to member ${i + 1}`}
                className="transition-all duration-300"
                style={{
                  width: activeIndex === i ? "2rem" : "0.5rem",
                  height: "0.5rem",
                  borderRadius: "9999px",
                  background: activeIndex === i
                    ? "var(--color-primary)"
                    : "rgba(166,101,101,0.25)",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center mt-16"
        >
          <p className="font-sans text-sm mb-6" style={{ color: "var(--color-muted)" }}>
            {t.team.ctaTitle}
          </p>
          <a href="#contact" className="btn-ghost">
            {t.team.ctaBtn}
            <span className="block w-5 h-px ml-1" style={{ background: "var(--color-fg)" }} />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default TeamSection;
