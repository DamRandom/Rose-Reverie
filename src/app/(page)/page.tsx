"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Layout
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";

// UI
import Spinner from "@/components/ui/Spinner";

// Dynamic Imports for performance optimization
const AboutSection = dynamic(() => import("@/components/sections/AboutSection"));
const SalonHistorySection = dynamic(() => import("@/components/sections/SalonHistorySection"));
const ServicesSection = dynamic(() => import("@/components/sections/ServicesSection"));
const VideoSection = dynamic(() => import("@/components/sections/VideoSection"));
const TeamSection = dynamic(() => import("@/components/sections/TeamSection"));
const TestimonialsSection = dynamic(() => import("@/components/sections/TestimonialsSection"));
const BookingSection = dynamic(() => import("@/components/sections/BookingSection"));

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reduced fake loading time for a smoother, faster entry
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">

      {/* ── Hero ────────────────────── */}
      <HeroSection />

      {/* ── About ───────────────────── */}
      <AboutSection />

      {/* ── History ─────────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <SalonHistorySection />
      </div>

      {/* ── Services ────────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <ServicesSection />
      </div>

      {/* ── Videos ──────────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <VideoSection />
      </div>

      {/* ── Team ────────────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <TeamSection />
      </div>

      {/* ── Testimonials ────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <TestimonialsSection />
      </div>

      {/* ── Booking ─────────────────── */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border" />
        <BookingSection />
      </div>

      {/* ── Footer ──────────────────── */}
      <Footer />
    </div>
  );
}
