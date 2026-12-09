"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import { siteConfig } from "@/config/site";

const SOCIAL_ITEMS = [
  { icon: FaInstagram, href: siteConfig.contact.socials.instagram, label: "Instagram" },
  { icon: FaTiktok, href: siteConfig.contact.socials.tiktok, label: "TikTok" },
  { icon: FaFacebook, href: siteConfig.contact.socials.facebook, label: "Facebook" },
].filter((item): item is { icon: typeof FaInstagram; href: string; label: string } =>
  Boolean(item.href)
);

const Footer = () => {
  const { t, locale } = useLanguage();

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#services", label: t.nav.services },
    { href: "#team", label: t.nav.team },
    { href: "#booking", label: t.nav.booking },
  ];

  return (
    <footer
      className="relative overflow-hidden pb-[calc(1.75rem+env(safe-area-inset-bottom))] md:pb-[calc(2.5rem+env(safe-area-inset-bottom))]"
      style={{ borderTop: "1px solid var(--color-border)" }}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[300px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(166,101,101,0.05) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-5 sm:px-8 lg:px-16 pt-12 sm:pt-20 lg:pt-36 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 md:gap-10 lg:gap-16 mb-7 md:mb-12 lg:mb-16">
          {/* Brand */}
          <div className="md:col-span-5 flex flex-col gap-3 md:gap-6">
            <Link
              href="/"
              className="group flex items-center relative w-36 h-9 sm:w-44 sm:h-11 md:w-56 md:h-14"
            >
              <span className="sr-only">{siteConfig.name}</span>
              <Image
                src={siteConfig.logo.horizontal}
                alt={siteConfig.name}
                fill
                sizes="(max-width: 640px) 144px, (max-width: 768px) 176px, 224px"
                className="object-contain object-left"
              />
            </Link>
            <p
              className="font-sans text-xs md:text-sm leading-relaxed md:leading-loose max-w-[270px] md:max-w-xs"
              style={{ color: "var(--color-muted)" }}
            >
              {t.footer.desc}
            </p>

            {/* Socials (rendered only when valid URLs are configured) */}
            {SOCIAL_ITEMS.length > 0 && (
              <div className="flex items-center gap-4 md:gap-5 mt-1 md:mt-2">
                {SOCIAL_ITEMS.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-muted hover:text-primary transition-all duration-300 hover:-translate-y-1"
                  >
                    <Icon size={18} aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Nav */}
          <div className="md:col-span-3 flex flex-col gap-2.5 md:gap-5">
            <h2
              className="font-sans text-[0.62rem] md:text-[0.65rem] uppercase tracking-[0.26em] md:tracking-[0.28em] font-medium"
              style={{ color: "var(--color-primary-text)" }}
            >
              {t.footer.nav}
            </h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 md:flex-col md:gap-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-block font-sans text-xs md:text-sm text-muted hover:text-accent transition-colors duration-300 py-1"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 flex flex-col gap-2.5 md:gap-5">
            <h2
              className="font-sans text-[0.62rem] md:text-[0.65rem] uppercase tracking-[0.26em] md:tracking-[0.28em] font-medium"
              style={{ color: "var(--color-primary-text)" }}
            >
              {t.footer.contact}
            </h2>
            <ul className="flex flex-col gap-1.5 md:gap-3">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-block font-sans text-xs md:text-sm text-muted hover:text-accent transition-colors duration-300 py-0.5 md:py-1"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              {siteConfig.contact.phone && (
                <li>
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-block font-sans text-xs md:text-sm text-muted hover:text-accent transition-colors duration-300 py-0.5 md:py-1"
                  >
                    {siteConfig.contact.phone}
                  </a>
                </li>
              )}
              <li>
                <span
                  className="font-sans text-xs md:text-sm"
                  style={{ color: "var(--color-muted)" }}
                >
                  {siteConfig.contact.locationLabel[locale]}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-2 md:gap-4 pt-5 md:pt-8"
          style={{ borderTop: "1px solid var(--color-border)" }}
        >
          <p
            className="font-sans text-[0.65rem] md:text-xs uppercase tracking-[0.18em] md:tracking-[0.2em] text-center sm:text-left"
            style={{ color: "var(--color-muted)" }}
          >
            © {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights}
          </p>
          <p
            className="font-serif italic text-xs"
            style={{ color: "var(--color-muted)" }}
          >
            {t.footer.demoNotice}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
