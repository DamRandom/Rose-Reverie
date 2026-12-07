"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";
import { useSnapCarousel } from "@/hooks/useSnapCarousel";

const VIDEO_MEDIA = [
  {
    src: "/videos/video1.mp4",
    poster: "/images/Pink&White/girl-2189247.jpg",
    numeral: "01",
  },
  {
    src: "/videos/video2.mp4",
    poster: "/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg",
    numeral: "02",
  },
  {
    src: "/videos/video3.mp4",
    poster: "/images/Pink&White/pink-hair-1450045.jpg",
    numeral: "03",
  },
] as const;

interface VideoCardProps {
  item: { subtitle: string; title: string; ariaLabel: string };
  index: number;
}

const VideoCard = ({ item, index }: VideoCardProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const media = VIDEO_MEDIA[index];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Autoplay may be blocked by browser policy; controls remain available
            });
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Video Container */}
      <div
        className="relative overflow-hidden rounded-[2rem]"
        style={{
          aspectRatio: "9/14",
          border: "1px solid rgba(166,101,101,0.15)",
          boxShadow: "0 10px 40px -10px rgba(0,0,0,0.2)",
        }}
      >
        <video
          ref={videoRef}
          src={media.src}
          poster={media.poster}
          aria-label={item.ariaLabel}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          muted
          loop
          playsInline
          controls
          preload="metadata"
        />
        {/* Hover overlay glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500"
          style={{
            background:
              "radial-gradient(circle at center, transparent 30%, rgba(24,37,38,0.4) 100%)",
            boxShadow: "inset 0 0 0 1px rgba(166,101,101,0.3)",
          }}
        />
      </div>

      {/* Typography / Meta */}
      <div className="flex items-start justify-between px-2">
        <div className="flex flex-col gap-2">
          <p
            className="font-sans text-[0.65rem] uppercase tracking-[0.3em]"
            style={{ color: "var(--color-primary-text)" }}
          >
            {item.subtitle}
          </p>
          <h3
            className="font-serif text-xl sm:text-2xl font-light"
            style={{ color: "var(--color-fg)" }}
          >
            {item.title}
          </h3>
        </div>
        <div
          aria-hidden="true"
          className="font-serif text-2xl font-light leading-none"
          style={{ color: "rgba(166,101,101,0.3)" }}
        >
          {media.numeral}
        </div>
      </div>

      {/* Animated line */}
      <div
        aria-hidden="true"
        className="h-px w-0 group-hover:w-full transition-all duration-700 ease-out mx-2"
        style={{
          background: "linear-gradient(to right, var(--color-primary), transparent)",
        }}
      />
    </>
  );
};

const VideoSection = () => {
  const { t } = useLanguage();
  const { scrollRef, activeIndex, scrollTo } = useSnapCarousel(
    t.videos.items.length
  );

  return (
    <section className="relative py-32 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(166,101,101,0.04) 0%, transparent 65%)",
        }}
      />

      {/* Big decorative number */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        03
      </div>

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-6 mb-20">
          <SectionLabel label={t.videos.label} align="center" />
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-serif font-light leading-[1.05]"
            style={{
              fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
              color: "var(--color-fg)",
            }}
          >
            {t.videos.title1}
            <em className="text-gradient not-italic">{t.videos.title2}</em>
          </motion.h2>
        </div>

        {/* Single responsive container: mobile snap-carousel -> desktop 3-col grid */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-5 pb-4 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-8 lg:gap-12 md:overflow-visible md:pb-0"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {t.videos.items.map((item, i) => (
            <motion.div
              key={VIDEO_MEDIA[i].src}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.15 }}
              className="snap-center flex-none w-[min(80vw,320px)] md:w-auto relative group flex flex-col gap-6"
            >
              <VideoCard item={item} index={i} />
            </motion.div>
          ))}
        </div>

        {/* Mobile pagination dots */}
        <div className="flex md:hidden justify-center gap-1 mt-4">
          {t.videos.items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollTo(i)}
              aria-label={`${t.videos.goToSlide} ${i + 1}`}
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

export default VideoSection;
