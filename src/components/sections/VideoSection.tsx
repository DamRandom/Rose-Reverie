"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { useLanguage } from "@/context/LanguageContext";

const videoSrcs = ["/videos/video1.mp4", "/videos/video2.mp4", "/videos/video3.mp4"];
const videoNumerals = ["01", "02", "03"];

const VideoSection = () => {
  const { t } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  /* Track which slide is centered in the scroll container */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const itemWidth = el.scrollWidth / t.videos.items.length;
      const idx = Math.round(el.scrollLeft / itemWidth);
      setActiveIndex(Math.min(idx, t.videos.items.length - 1));
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [t.videos.items.length]);

  const scrollTo = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const itemWidth = el.scrollWidth / t.videos.items.length;
    el.scrollTo({ left: itemWidth * idx, behavior: "smooth" });
  };

  return (
    <section className="relative py-32 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(166,101,101,0.04) 0%, transparent 65%)",
        }}
      />

      {/* Big decorative number */}
      <div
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
          <SectionLabel label={t.videos.label} />
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-serif font-light leading-[1.05]"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "var(--color-fg)" }}
          >
            {t.videos.title1}
            <em className="text-gradient not-italic">{t.videos.title2}</em>
          </motion.h2>
        </div>

        {/* ── Desktop: elegant 3-col grid ── */}
        <div className="hidden md:grid md:grid-cols-3 gap-8 lg:gap-12">
          {t.videos.items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.15 }}
              className="relative group flex flex-col gap-6"
            >
              <VideoCard item={item} index={i} />
            </motion.div>
          ))}
        </div>

        {/* ── Mobile: horizontal scroll + pagination dots ── */}
        <div className="md:hidden">
          {/* Scroll track */}
          <div
            ref={scrollRef}
            className="flex overflow-x-auto gap-5 pb-4 snap-x snap-mandatory"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {t.videos.items.map((item, i) => (
              <div
                key={i}
                className="snap-center flex-none"
                style={{ width: "min(80vw, 320px)" }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.1 }}
                  className="relative group flex flex-col gap-6"
                >
                  <VideoCard item={item} index={i} />
                </motion.div>
              </div>
            ))}
          </div>

          {/* Pagination dots */}
          <div className="flex justify-center gap-3 mt-6">
            {t.videos.items.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                aria-label={`Go to video ${i + 1}`}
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

/* ── Shared card UI ── */
interface VideoCardProps {
  item: { subtitle: string; title: string };
  index: number;
}

const VideoCard = ({ item, index }: VideoCardProps) => (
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
        src={videoSrcs[index]}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="auto"
      />
      {/* Hover overlay glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500"
        style={{
          background: "radial-gradient(circle at center, transparent 30%, rgba(24,37,38,0.4) 100%)",
          boxShadow: "inset 0 0 0 1px rgba(166,101,101,0.3)",
        }}
      />
    </div>

    {/* Typography / Meta */}
    <div className="flex items-start justify-between px-2">
      <div className="flex flex-col gap-2">
        <p
          className="font-sans text-[0.6rem] uppercase tracking-[0.3em]"
          style={{ color: "var(--color-primary)" }}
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
        className="font-serif text-2xl font-light leading-none"
        style={{ color: "rgba(166,101,101,0.3)" }}
      >
        {videoNumerals[index]}
      </div>
    </div>

    {/* Animated line */}
    <div
      className="h-px w-0 group-hover:w-full transition-all duration-700 ease-out mx-2"
      style={{ background: "linear-gradient(to right, var(--color-primary), transparent)" }}
    />
  </>
);

export default VideoSection;
