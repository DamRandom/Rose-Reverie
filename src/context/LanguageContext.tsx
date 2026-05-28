"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { dictionaries, Locale } from "@/locales/dictionaries";

interface LanguageContextProps {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  t: typeof dictionaries.fr;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>("fr");

  // On mount, check local storage for preferred language
  useEffect(() => {
    const saved = localStorage.getItem("rose-lang") as Locale;
    if (saved && ["fr", "en", "es"].includes(saved)) {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
    localStorage.setItem("rose-lang", lang);
  };

  const t = dictionaries[locale];

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
