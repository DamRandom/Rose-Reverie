import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import SalonHistorySection from "@/components/sections/SalonHistorySection";
import ServicesSection from "@/components/sections/ServicesSection";
import VideoSection from "@/components/sections/VideoSection";
import TeamSection from "@/components/sections/TeamSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BookingSection from "@/components/sections/BookingSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* ── Hero ────────────────────── */}
      <HeroSection />

      {/* ── About ───────────────────── */}
      <AboutSection />

      {/* ── History ─────────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <SalonHistorySection />
      </div>

      {/* ── Services ────────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <ServicesSection />
      </div>

      {/* ── Videos ──────────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <VideoSection />
      </div>

      {/* ── Team ────────────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <TeamSection />
      </div>

      {/* ── Testimonials ────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <TestimonialsSection />
      </div>

      {/* ── Booking ─────────────────── */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] max-w-4xl h-px bg-border"
        />
        <BookingSection />
      </div>
    </div>
  );
}
