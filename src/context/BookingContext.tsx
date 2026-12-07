"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { ServiceId } from "@/data/services";

interface BookingContextProps {
  selectedServiceId: ServiceId | null;
  selectService: (id: ServiceId | null) => void;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  startBookingWithService: (id: ServiceId) => void;
}

const BookingContext = createContext<BookingContextProps | undefined>(undefined);

export const BookingProvider = ({ children }: { children: React.ReactNode }) => {
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId | null>(null);
  const [step, setStep] = useState(1);

  const selectService = useCallback((id: ServiceId | null) => {
    setSelectedServiceId(id);
  }, []);

  const startBookingWithService = useCallback((id: ServiceId) => {
    setSelectedServiceId(id);
    setStep(1);
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <BookingContext.Provider
      value={{
        selectedServiceId,
        selectService,
        step,
        setStep,
        startBookingWithService,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return context;
};
