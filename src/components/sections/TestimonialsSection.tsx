"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";

const testimonials = [
  {
    name: "Élodie Martin",
    initial: "É",
    comment:
      "Une expérience incroyable ! Mes cheveux n'ont jamais été aussi beaux. Je recommande vivement Rosé Reverie à toutes mes amies.",
    stars: 5,
    role: "Cliente fidèle",
  },
  {
    name: "Luc Moreau",
    initial: "L",
    comment:
      "Le service est impeccable, et l'équipe est vraiment talentueuse. Un salon d'exception qui mérite amplement sa réputation.",
    stars: 5,
    role: "Client depuis l'ouverture",
  },
  {
    name: "Claire Bernard",
    initial: "C",
    comment:
      "Je suis émerveillée par le professionnalisme et l'attention aux détails. Chaque visite est un vrai moment de luxe et de bien-être.",
    stars: 5,
    role: "Cliente régulière",
  },
];

const TestimonialsSection = () => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="container mx-auto px-8 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label="Témoignages" />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", color: "var(--color-fg)" }}
            >
              Ce qu&apos;elles disent{" "}
              <em className="text-gradient not-italic">de nous</em>
            </motion.h2>
          </div>

          {/* Large decorative quote mark */}
          <div
            className="font-serif text-[8rem] leading-none select-none hidden lg:block"
            style={{ color: "rgba(166,101,101,0.08)", marginBottom: "-1rem" }}
          >
            &ldquo;
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.12 }}
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
              className="glass-panel rounded-3xl p-8 flex flex-col gap-6 transition-all duration-500 cursor-default"
              style={{
                borderColor:
                  hovered === index ? "rgba(166,101,101,0.22)" : "var(--color-border)",
                transform: hovered === index ? "translateY(-4px)" : "translateY(0)",
              }}
            >
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: t.stars }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.12 + i * 0.06, duration: 0.3 }}
                    viewport={{ once: true }}
                    className="text-sm"
                    style={{ color: "var(--color-primary)" }}
                  >
                    ★
                  </motion.span>
                ))}
              </div>

              {/* Quote */}
              <p
                className="font-serif italic text-lg leading-relaxed flex-1"
                style={{ color: "rgba(240,235,235,0.8)" }}
              >
                &ldquo;{t.comment}&rdquo;
              </p>

              {/* Attribution */}
              <div
                className="flex items-center gap-4 pt-5"
                style={{ borderTop: "1px solid var(--color-border)" }}
              >
                <div
                  className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full font-serif text-lg font-light"
                  style={{
                    background: "rgba(166,101,101,0.1)",
                    border: "1px solid rgba(166,101,101,0.2)",
                    color: "var(--color-primary)",
                  }}
                >
                  {t.initial}
                </div>
                <div>
                  <p
                    className="font-sans text-sm"
                    style={{ color: "var(--color-fg)" }}
                  >
                    {t.name}
                  </p>
                  <p
                    className="font-sans text-[0.65rem] uppercase tracking-[0.15em] mt-0.5"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
