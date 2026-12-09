"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { SpinnerMark } from "@/components/ui/Spinner";
import { useLanguage } from "@/context/LanguageContext";
import { siteConfig } from "@/config/site";

const VIDEO_MEDIA = siteConfig.media.videos;

interface VideoCardProps {
  item: { subtitle: string; title: string; ariaLabel: string };
  index: number;
}

const VideoCard = ({ item, index }: VideoCardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const media = VIDEO_MEDIA[index];
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Progressive loading: only fetch video bytes once near the viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "250px" }
    );

    loadObserver.observe(container);
    return () => loadObserver.disconnect();
  }, []);

  // Autoplay/pause when visible (respecting reduced-motion)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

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
      { threshold: 0.25 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <>
      {/* Video Container */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl md:rounded-[2rem]"
        style={{
          aspectRatio: "9/14",
          background: "rgba(24, 37, 38, 0.72)",
          border: "1px solid rgba(166,101,101,0.15)",
          boxShadow: "0 10px 40px -10px rgba(0,0,0,0.2)",
        }}
      >
        {/* Rosé Reverie spinner while video loads (no intermediate poster image) */}
        {!isReady && !hasError && (
          <div
            role="status"
            aria-label={item.ariaLabel}
            className="absolute inset-0 z-10 flex items-center justify-center"
            style={{ background: "rgba(24, 37, 38, 0.72)" }}
          >
            <SpinnerMark sizeClass="w-8 h-8 sm:w-12 sm:h-12 md:w-14 md:h-14" />
          </div>
        )}

        {/* Graceful fallback if video fails to load */}
        {hasError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center px-2 text-center">
            <span
              className="font-sans text-[0.6rem] uppercase tracking-[0.16em]"
              style={{ color: "var(--color-muted)" }}
            >
              {item.title}
            </span>
          </div>
        )}

        <video
          ref={videoRef}
          src={shouldLoad ? media.src : undefined}
          aria-label={item.ariaLabel}
          className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${
            isReady ? "opacity-100" : "opacity-0"
          }`}
          muted
          loop
          playsInline
          controls
          preload={shouldLoad ? "auto" : "none"}
          onLoadedData={() => setIsReady(true)}
          onCanPlay={() => setIsReady(true)}
          onError={() => {
            setHasError(true);
            setIsReady(false);
          }}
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
      <div className="flex items-start justify-between px-0.5 sm:px-2">
        <div className="flex flex-col gap-1 sm:gap-2 min-w-0">
          <p
            className="font-sans text-[0.52rem] sm:text-[0.65rem] uppercase tracking-[0.12em] sm:tracking-[0.3em] truncate"
            style={{ color: "var(--color-primary-text)" }}
          >
            {item.subtitle}
          </p>
          <h3
            className="font-serif text-sm sm:text-lg md:text-2xl font-light leading-tight"
            style={{ color: "var(--color-fg)" }}
          >
            {item.title}
          </h3>
        </div>
        <div
          aria-hidden="true"
          className="hidden md:block font-serif text-2xl font-light leading-none shrink-0"
          style={{ color: "rgba(166,101,101,0.3)" }}
        >
          {media.numeral}
        </div>
      </div>

      {/* Animated line */}
      <div
        aria-hidden="true"
        className="hidden md:block h-px w-0 group-hover:w-full transition-all duration-700 ease-out mx-2"
        style={{
          background: "linear-gradient(to right, var(--color-primary), transparent)",
        }}
      />
    </>
  );
};

const VideoSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative py-16 sm:py-24 lg:py-40 overflow-hidden">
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

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-5 sm:gap-6 mb-10 sm:mb-16 lg:mb-20">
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

        {/* Simultaneous 3-column composition on mobile and desktop */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-8 lg:gap-12">
          {t.videos.items.map((item, i) => (
            <motion.div
              key={VIDEO_MEDIA[i].src}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.12 }}
              className="relative group flex flex-col gap-2.5 sm:gap-4 md:gap-6 min-w-0"
            >
              <VideoCard item={item} index={i} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoSection;
