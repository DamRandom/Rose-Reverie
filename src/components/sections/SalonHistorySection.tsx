"use client";

import React from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";

const milestones = [
  {
    year: "2025",
    title: "La Fondation",
    description:
      "Rosé Reverie ouvre ses portes avec une vision : créer un sanctuaire de beauté alliant luxe et accessibilité.",
  },
  {
    year: "2025",
    title: "L'Expansion",
    description:
      "Notre équipe d'expertes grandit, apportant de nouvelles techniques et une passion renouvelée pour l'art capillaire.",
  },
  {
    year: "2025",
    title: "La Reconnaissance",
    description:
      "Rosé Reverie devient une référence locale, reconnue pour son excellence et son attention aux moindres détails.",
  },
];

const SalonHistorySection = () => {
  return (
    <section className="relative py-32 lg:py-40 overflow-hidden">
      {/* Decorative number */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        ✦
      </div>

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">

          {/* Left: Title */}
          <div className="flex flex-col gap-8 lg:sticky lg:top-32">
            <SectionLabel label="Notre Histoire & Mission" />

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "var(--color-fg)" }}
            >
              Notre{" "}
              <em className="text-gradient not-italic">Histoire</em>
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
              Fondé en 2025, Rosé Reverie est né d&apos;une passion profonde pour l&apos;art de la
              beauté et du désir de créer un espace où chaque cliente se sent unique et valorisée.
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
                style={{ color: "rgba(240,235,235,0.75)" }}
              >
                &ldquo;Nous aspirons à devenir un leader dans l&apos;industrie de la beauté, en
                mettant en avant des valeurs d&apos;inclusivité et de bien-être.&rdquo;
              </p>
            </motion.blockquote>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="grid grid-cols-3 gap-8 pt-8 mt-2"
              style={{ borderTop: "1px solid var(--color-border)" }}
            >
              {[
                { value: "100%", label: "Satisfaction" },
                { value: "3+", label: "Expertes" },
                { value: "∞", label: "Passion" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1">
                  <p className="font-serif text-2xl font-light text-gradient">{stat.value}</p>
                  <p
                    className="font-sans text-[0.6rem] uppercase tracking-[0.2em]"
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
              className="absolute left-[19px] top-3 bottom-3 w-px"
              style={{ background: "var(--color-border)" }}
            />

            {milestones.map((milestone, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.18 }}
                className="flex gap-8 pb-12 relative"
              >
                {/* Dot */}
                <div className="relative flex-shrink-0 mt-1">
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
                    className="font-sans text-[0.6rem] uppercase tracking-[0.25em]"
                    style={{ color: "var(--color-primary)" }}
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
                    {milestone.description}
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
