"use client";

import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "@/context/LanguageContext";
import { BookingProvider } from "@/context/BookingContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <BookingProvider>{children}</BookingProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
