"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { Locale } from "@/locales/dictionaries";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  
  const { t, locale, setLocale } = useLanguage();

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#services", label: t.nav.services },
    { href: "#team", label: t.nav.team },
    { href: "#booking", label: t.booking.label.split(" ")[0] },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ["about", "services", "team", "booking"];
      for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 150) {
          setActiveSection(`#${id}`);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


  const closeMenu = () => setIsOpen(false);

  const languages: { code: Locale; label: string }[] = [
    { code: "fr", label: "FR" },
    { code: "en", label: "EN" },
    { code: "es", label: "ES" },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="fixed z-50 top-0 left-0 right-0 w-full transition-all duration-500"
        style={{
          background: scrolled ? "rgba(24, 37, 38, 0.85)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(166, 101, 101, 0.15)" : "1px solid transparent",
          padding: scrolled ? "1rem 0" : "2rem 0",
        }}
      >
        <div className="container mx-auto px-6 lg:px-16 flex items-center justify-between">
          
          {/* ── Left: Logo ── */}
          <Link href="/" className="group flex items-center gap-2 z-50 relative">
            <span
              className="font-serif text-2xl tracking-[0.2em] font-light transition-colors duration-300"
              style={{ color: "var(--color-fg)" }}
            >
              ROSÉ
            </span>
            <span
              className="font-serif text-2xl tracking-[0.1em] font-light italic transition-colors duration-300"
              style={{ color: "var(--color-primary)" }}
            >
              Reverie
            </span>
          </Link>

          {/* ── Center: Links (Desktop) ── */}
          <div className="hidden lg:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative font-sans text-[0.65rem] uppercase tracking-[0.2em] transition-colors duration-300 group"
                style={{ color: activeSection === link.href ? "var(--color-primary)" : "var(--color-fg)" }}
              >
                {link.label}
                <span 
                  className="absolute -bottom-2 left-0 h-px bg-primary transition-all duration-300"
                  style={{ 
                    width: activeSection === link.href ? "100%" : "0%",
                    background: "var(--color-primary)" 
                  }}
                />
              </Link>
            ))}
          </div>

          {/* ── Right: Language, CTA, Hamburger ── */}
          <div className="flex items-center gap-6 z-50 relative">
            
            {/* Inline Language Selector (No Dropdown to prevent clipping) */}
            <div className="hidden sm:flex items-center gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLocale(lang.code)}
                  className="font-sans text-[0.6rem] uppercase tracking-widest transition-colors duration-300"
                  style={{
                    color: locale === lang.code ? "var(--color-primary)" : "var(--color-muted)",
                    fontWeight: locale === lang.code ? 600 : 400,
                  }}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            
            {/* Separator */}
            <div className="hidden sm:block w-px h-4" style={{ background: "var(--color-border)" }} />

            <a
              href="#booking"
              className="hidden lg:inline-flex items-center gap-3 font-sans text-[0.65rem] uppercase tracking-[0.2em] transition-all duration-300 hover:text-primary"
              style={{ color: "var(--color-fg)" }}
            >
              {t.nav.book}
              <span
                className="flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300 hover:bg-primary hover:border-primary"
                style={{ borderColor: "var(--color-border)" }}
              >
                <svg width="10" height="10" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 13L13 1M13 1H4M13 1V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            </a>

            {/* Hamburger (Mobile/Tablet) */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden flex flex-col gap-[6px] p-2 group"
              aria-label="Menu"
            >
              <motion.span
                animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.3 }}
                className="block w-6 h-px transition-colors duration-300"
                style={{ background: "var(--color-fg)" }}
              />
              <motion.span
                animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="block w-4 h-px ml-auto"
                style={{ background: "var(--color-primary)" }}
              />
              <motion.span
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 lg:hidden flex"
            style={{ background: "rgba(24, 37, 38, 0.98)" }}
          >
            <div className="container mx-auto px-8 flex flex-col justify-center h-full relative">
              
              <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] mb-8" style={{ color: "var(--color-primary)" }}>
                Menu Principal
              </p>

              <div className="flex flex-col gap-6">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                  >
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className="font-serif text-4xl sm:text-5xl font-light italic transition-colors duration-300"
                      style={{ color: "var(--color-fg)" }}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Mobile Language Selector */}
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                className="absolute bottom-12 left-8 flex items-center gap-6"
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { setLocale(lang.code); closeMenu(); }}
                    className="font-sans text-sm uppercase tracking-widest transition-colors"
                    style={{
                      color: locale === lang.code ? "var(--color-primary)" : "var(--color-muted)",
                      borderBottom: locale === lang.code ? "1px solid var(--color-primary)" : "none",
                      paddingBottom: "2px"
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </motion.div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
