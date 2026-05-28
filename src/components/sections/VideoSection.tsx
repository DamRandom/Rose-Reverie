"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { ChevronLeft, ChevronRight } from "lucide-react";

const videos = [
  {
    id: 1,
    src: "/videos/video1.mp4",
    title: "Les dernières tendances",
    subtitle: "Coiffure & Style",
    numeral: "01",
  },
  {
    id: 2,
    src: "/videos/video2.mp4",
    title: "Transformez votre style",
    subtitle: "Coloration & Soin",
    numeral: "02",
  },
  {
    id: 3,
    src: "/videos/video3.mp4",
    title: "L'art de la coiffure",
    subtitle: "Coupe & Finition",
    numeral: "03",
  },
];

const VideoSection = () => {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const prev = () => setActive((a) => Math.max(0, a - 1));
  const next = () => setActive((a) => Math.min(videos.length - 1, a + 1));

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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label="Nos Vidéos" />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "var(--color-fg)" }}
            >
              Découvrez notre{" "}
              <em className="text-gradient not-italic">univers</em>
            </motion.h2>
          </div>

          {/* Navigation arrows */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center gap-3 self-end"
          >
            <button
              onClick={prev}
              disabled={active === 0}
              className="flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 disabled:opacity-30"
              style={{
                border: "1px solid var(--color-border)",
                color: "var(--color-fg)",
              }}
              onMouseEnter={(e) => {
                if (active > 0) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-primary)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-border)";
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <span
              className="font-sans text-xs tracking-widest"
              style={{ color: "var(--color-muted)" }}
            >
              {String(active + 1).padStart(2, "0")} / {String(videos.length).padStart(2, "0")}
            </span>
            <button
              onClick={next}
              disabled={active === videos.length - 1}
              className="flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 disabled:opacity-30"
              style={{
                border: "1px solid var(--color-border)",
                color: "var(--color-fg)",
              }}
              onMouseEnter={(e) => {
                if (active < videos.length - 1) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-primary)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-border)";
              }}
            >
              <ChevronRight size={16} />
            </button>
          </motion.div>
        </div>

        {/* Carousel track */}
        <div className="overflow-hidden" ref={trackRef}>
          <motion.div
            className="flex gap-5"
            animate={{ x: `calc(-${active} * (min(80vw, 420px) + 1.25rem))` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {videos.map((video, i) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="flex-shrink-0 glass-panel rounded-3xl overflow-hidden group cursor-pointer"
                style={{
                  width: "min(80vw, 420px)",
                  border: `1px solid ${i === active ? "rgba(166,101,101,0.25)" : "var(--color-border)"}`,
                  transition: "border-color 0.4s ease",
                }}
                onClick={() => setActive(i)}
              >
                {/* Video */}
                <div className="relative overflow-hidden" style={{ aspectRatio: "9/14", maxHeight: "500px" }}>
                  <video
                    src={video.src}
                    className="w-full h-full object-cover"
                    controls
                    playsInline
                    preload="metadata"
                  />
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between p-6">
                  <div>
                    <p
                      className="font-sans text-[0.6rem] uppercase tracking-[0.25em] mb-1"
                      style={{ color: "var(--color-primary)" }}
                    >
                      {video.numeral} — {video.subtitle}
                    </p>
                    <h3
                      className="font-serif text-lg font-light"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {video.title}
                    </h3>
                  </div>

                  <div
                    className="font-serif text-4xl font-light leading-none select-none"
                    style={{ color: "rgba(166,101,101,0.15)" }}
                  >
                    {video.numeral}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Dots */}
        <div className="flex items-center gap-2 mt-8">
          {videos.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="transition-all duration-400 rounded-full"
              style={{
                width: i === active ? "2rem" : "0.375rem",
                height: "0.375rem",
                background: i === active ? "var(--color-primary)" : "var(--color-border)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoSection;
