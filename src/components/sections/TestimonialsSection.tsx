"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

const testimonialNames = ["Élodie Martin", "Luc Moreau", "Claire Bernard"];
const testimonialInitials = ["É", "L", "C"];

const TestimonialsSection = () => {
  const [hovered, setHovered] = useState<number | null>(null);
  const { t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  /* Track which slide is centered in the scroll container */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const itemWidth = el.scrollWidth / t.testimonials.reviews.length;
      const idx = Math.round(el.scrollLeft / itemWidth);
      setActiveIndex(Math.min(idx, t.testimonials.reviews.length - 1));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [t.testimonials.reviews.length]);

  const scrollTo = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const itemWidth = el.scrollWidth / t.testimonials.reviews.length;
    el.scrollTo({ left: itemWidth * idx, behavior: "smooth" });
  };

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="container mx-auto px-8 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label={t.testimonials.label} />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", color: "var(--color-fg)" }}
            >
              {t.testimonials.title1}
              <em className="text-gradient not-italic">{t.testimonials.title2}</em>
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

        {/* ── Desktop: 3-col grid ── */}
        <div className="hidden md:grid md:grid-cols-3 gap-5">
          {t.testimonials.reviews.map((review, index) => (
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
              <TestimonialCard review={review} index={index} />
            </motion.div>
          ))}
        </div>

        {/* ── Mobile: horizontal scroll + pagination dots ── */}
        <div className="md:hidden">
          {/* Scroll track */}
          <div
            ref={scrollRef}
            className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {t.testimonials.reviews.map((review, index) => (
              <div
                key={index}
                className="snap-center flex-none"
                style={{ width: "min(80vw, 320px)" }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: index * 0.1 }}
                  className="glass-panel rounded-3xl p-7 flex flex-col gap-6 h-full cursor-default"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <TestimonialCard review={review} index={index} />
                </motion.div>
              </div>
            ))}
          </div>

          {/* Pagination dots */}
          <div className="flex justify-center gap-3 mt-6">
            {t.testimonials.reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                aria-label={`Go to review ${i + 1}`}
                className="transition-all duration-300"
                style={{
                  width: activeIndex === i ? "2rem" : "0.5rem",
                  height: "0.5rem",
                  borderRadius: "9999px",
                  background:
                    activeIndex === i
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
      </div>
    </section>
  );
};

/* ── Shared card content ── */
interface ReviewItem {
  comment: string;
  role: string;
}

const TestimonialCard = ({ review, index }: { review: ReviewItem; index: number }) => (
  <>
    {/* Stars */}
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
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
      &ldquo;{review.comment}&rdquo;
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
        {testimonialInitials[index]}
      </div>
      <div>
        <p className="font-sans text-sm" style={{ color: "var(--color-fg)" }}>
          {testimonialNames[index]}
        </p>
        <p
          className="font-sans text-[0.65rem] uppercase tracking-[0.15em] mt-0.5"
          style={{ color: "var(--color-muted)" }}
        >
          {review.role}
        </p>
      </div>
    </div>
  </>
);

export default TestimonialsSection;
