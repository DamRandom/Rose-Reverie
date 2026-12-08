"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { Locale } from "@/locales/dictionaries";
import { siteConfig } from "@/config/site";

const LANGUAGES: readonly { code: Locale; label: string }[] = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
  { code: "es", label: "ES" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { t, locale, setLocale } = useLanguage();

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#services", label: t.nav.services },
    { href: "#team", label: t.nav.team },
    { href: "#booking", label: t.nav.booking },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ["about", "services", "team", "booking"];
      let current = "";
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 150) {
          current = `#${id}`;
          break;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <motion.nav
        aria-label={t.nav.mainNavLabel}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="fixed z-50 top-0 left-0 right-0 w-full transition-all duration-500 pt-[max(0.75rem,env(safe-area-inset-top))]"
        style={{
          background: scrolled ? "rgba(24, 37, 38, 0.88)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled
            ? "1px solid rgba(166, 101, 101, 0.15)"
            : "1px solid transparent",
          paddingBottom: scrolled ? "0.75rem" : "1.25rem",
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-16 flex items-center justify-between lg:py-2">
          {/* ── Left: Logo ── */}
          <Link
            href="/"
            className="group flex items-center z-50 relative w-40 h-10 sm:w-56 sm:h-14 lg:w-72 lg:h-20 shrink-0"
          >
            <span className="sr-only">{siteConfig.name}</span>
            <Image
              src={siteConfig.logo.horizontal}
              alt={siteConfig.name}
              fill
              sizes="(max-width: 640px) 192px, (max-width: 1024px) 256px, 288px"
              className="object-contain object-left"
              priority
            />
          </Link>

          {/* ── Center: Links (Desktop) ── */}
          <div className="hidden lg:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  className="relative font-sans text-[0.65rem] uppercase tracking-[0.2em] transition-colors duration-300 group py-2"
                  style={{
                    color: isActive ? "var(--color-primary-text)" : "var(--color-fg)",
                  }}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-px transition-all duration-300"
                    style={{
                      width: isActive ? "100%" : "0%",
                      background: "var(--color-primary)",
                    }}
                  />
                </a>
              );
            })}
          </div>

          {/* ── Right: Language, CTA, Hamburger ── */}
          <div className="flex items-center gap-5 z-50 relative">
            {/* Inline Language Selector */}
            <div
              role="group"
              aria-label={t.nav.languageLabel}
              className="hidden sm:flex items-center gap-1"
            >
              {LANGUAGES.map((lang) => {
                const isSelected = locale === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLocale(lang.code)}
                    aria-pressed={isSelected}
                    className="font-sans text-[0.65rem] uppercase tracking-widest transition-colors duration-300 min-h-[44px] min-w-[34px] px-1.5 flex items-center justify-center"
                    style={{
                      color: isSelected
                        ? "var(--color-primary-text)"
                        : "var(--color-muted)",
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            {/* Separator */}
            <div
              aria-hidden="true"
              className="hidden sm:block w-px h-4"
              style={{ background: "var(--color-border)" }}
            />

            <a
              href="#booking"
              className="hidden lg:inline-flex items-center gap-3 font-sans text-[0.65rem] uppercase tracking-[0.2em] transition-all duration-300 hover:text-accent py-2"
              style={{ color: "var(--color-fg)" }}
            >
              {t.nav.book}
              <span
                aria-hidden="true"
                className="flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300 hover:bg-primary hover:border-primary"
                style={{ borderColor: "var(--color-border)" }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 13L13 1M13 1H4M13 1V10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>

            {/* Hamburger (Mobile/Tablet) */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              className="lg:hidden flex flex-col justify-center items-center gap-[6px] min-w-[44px] min-h-[44px] p-2 group"
              aria-label={isOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={isOpen}
              aria-controls="mobile-nav-drawer"
            >
              <motion.span
                aria-hidden="true"
                animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.3 }}
                className="block w-6 h-px transition-colors duration-300"
                style={{ background: "var(--color-fg)" }}
              />
              <motion.span
                aria-hidden="true"
                animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="block w-4 h-px ml-auto"
                style={{ background: "var(--color-primary)" }}
              />
              <motion.span
                aria-hidden="true"
                animate={isOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.3 }}
                className="block w-6 h-px"
                style={{ background: "var(--color-fg)" }}
              />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* ── Mobile Menu Overlay ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menuLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 lg:hidden flex"
            style={{ background: "rgba(24, 37, 38, 0.98)" }}
          >
            <div className="container mx-auto px-8 flex flex-col justify-center h-full relative">
              <p
                className="font-sans text-[0.65rem] uppercase tracking-[0.3em] mb-8"
                style={{ color: "var(--color-primary-text)" }}
              >
                {t.nav.menuLabel}
              </p>

              <div className="flex flex-col gap-6">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                  >
                    <a
                      href={link.href}
                      onClick={closeMenu}
                      className="inline-block font-serif text-4xl sm:text-5xl font-light italic transition-colors duration-300 hover:text-accent py-1"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {link.label}
                    </a>
                  </motion.div>
                ))}
              </div>

              {/* Mobile Drawer Primary CTA + Language Selector */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="mt-10 flex flex-col gap-6"
              >
                <a
                  href="#booking"
                  onClick={closeMenu}
                  className="btn-primary w-full sm:w-fit"
                >
                  {t.nav.book}
                </a>

                <div
                  role="group"
                  aria-label={t.nav.languageLabel}
                  className="flex items-center gap-4 pb-[env(safe-area-inset-bottom)]"
                >
                  {LANGUAGES.map((lang) => {
                    const isSelected = locale === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLocale(lang.code);
                          closeMenu();
                        }}
                        aria-pressed={isSelected}
                        className="font-sans text-sm uppercase tracking-widest transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                        style={{
                          color: isSelected
                            ? "var(--color-primary-text)"
                            : "var(--color-muted)",
                          borderBottom: isSelected
                            ? "1px solid var(--color-primary)"
                            : "none",
                        }}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
