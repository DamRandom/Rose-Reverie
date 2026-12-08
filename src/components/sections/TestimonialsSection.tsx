"use client";

import React from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { useSnapCarousel } from "@/hooks/useSnapCarousel";
import { siteConfig } from "@/config/site";

const TESTIMONIAL_NAMES = siteConfig.demoShowcase.testimonialNames;
const TESTIMONIAL_INITIALS = siteConfig.demoShowcase.testimonialInitials;

interface ReviewItem {
  comment: string;
  role: string;
}

const TestimonialCard = ({
  review,
  index,
  ratingAriaLabel,
}: {
  review: ReviewItem;
  index: number;
  ratingAriaLabel: string;
}) => (
  <>
    {/* Stars */}
    <div className="flex gap-1" role="img" aria-label={ratingAriaLabel}>
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.12 + i * 0.06, duration: 0.3 }}
          viewport={{ once: true }}
          className="text-sm"
          style={{ color: "var(--color-primary-text)" }}
        >
          ★
        </motion.span>
      ))}
    </div>

    {/* Quote */}
    <p
      className="font-serif italic text-lg leading-relaxed flex-1"
      style={{ color: "rgba(240,235,235,0.85)" }}
    >
      &ldquo;{review.comment}&rdquo;
    </p>

    {/* Attribution */}
    <div
      className="flex items-center gap-4 pt-5"
      style={{ borderTop: "1px solid var(--color-border)" }}
    >
      <div
        aria-hidden="true"
        className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full font-serif text-lg font-light"
        style={{
          background: "rgba(166,101,101,0.1)",
          border: "1px solid rgba(166,101,101,0.2)",
          color: "var(--color-primary-text)",
        }}
      >
        {TESTIMONIAL_INITIALS[index]}
      </div>
      <div>
        <p className="font-sans text-sm" style={{ color: "var(--color-fg)" }}>
          {TESTIMONIAL_NAMES[index]}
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

const TestimonialsSection = () => {
  const { t } = useLanguage();
  const { scrollRef, activeIndex, scrollTo } = useSnapCarousel(
    t.testimonials.reviews.length
  );

  return (
    <section className="relative py-16 sm:py-24 lg:py-32 overflow-hidden">
      <div className="container mx-auto px-5 sm:px-8 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8 mb-10 sm:mb-14 lg:mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label={t.testimonials.label} />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{
                fontSize: "clamp(2rem, 4vw, 3.5rem)",
                color: "var(--color-fg)",
              }}
            >
              {t.testimonials.title1}
              <em className="text-gradient not-italic">{t.testimonials.title2}</em>
            </motion.h2>
          </div>

          {/* Large decorative quote mark */}
          <div
            aria-hidden="true"
            className="font-serif text-[8rem] leading-none select-none hidden lg:block"
            style={{ color: "rgba(166,101,101,0.08)", marginBottom: "-1rem" }}
          >
            &ldquo;
          </div>
        </div>

        {/* Single responsive container: mobile snap-carousel -> desktop 3-col grid */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {t.testimonials.reviews.map((review, index) => (
            <motion.article
              key={TESTIMONIAL_NAMES[index]}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.12 }}
              className="snap-center flex-none w-[min(84vw,320px)] md:w-auto glass-panel rounded-3xl p-6 sm:p-7 md:p-8 flex flex-col gap-6 transition-all duration-500 md:hover:-translate-y-1 hover:border-primary/25 cursor-default"
            >
              <TestimonialCard
                review={review}
                index={index}
                ratingAriaLabel={t.testimonials.ratingAriaLabel}
              />
            </motion.article>
          ))}
        </div>

        {/* Mobile pagination dots */}
        <div className="flex md:hidden justify-center gap-1 mt-4">
          {t.testimonials.reviews.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollTo(i)}
              aria-label={`${t.testimonials.goToSlide} ${i + 1}`}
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
      </div>
    </section>
  );
};

export default TestimonialsSection;
