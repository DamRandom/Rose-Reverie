"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useSyncExternalStore,
} from "react";
import { dictionaries, Locale } from "@/locales/dictionaries";
import { siteConfig } from "@/config/site";

const STORAGE_KEY = "rose-lang";
const VALID_LOCALES: readonly Locale[] = siteConfig.supportedLocales;
const DEFAULT_LOCALE: Locale = siteConfig.defaultLocale;

interface LanguageContextProps {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  t: (typeof dictionaries)[Locale];
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

const listeners = new Set<() => void>();
let memoryLocale: Locale | null = null;

function readStoredLocale(): Locale {
  if (memoryLocale) return memoryLocale;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && VALID_LOCALES.includes(saved)) {
      memoryLocale = saved;
      return saved;
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing or restricted storage)
  }
  return DEFAULT_LOCALE;
}

function writeStoredLocale(lang: Locale): void {
  memoryLocale = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      memoryLocale = null;
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const locale = useSyncExternalStore(
    subscribe,
    readStoredLocale,
    getServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((lang: Locale) => {
    writeStoredLocale(lang);
    listeners.forEach((listener) => listener());
  }, []);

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
