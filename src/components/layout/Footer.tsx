"use client";

import React from "react";
import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

const socials = [
  { icon: FaInstagram, href: "#", label: "Instagram" },
  { icon: FaTiktok, href: "#", label: "TikTok" },
  { icon: FaFacebook, href: "#", label: "Facebook" },
];

const Footer = () => {
  const { t } = useLanguage();

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#services", label: t.nav.services },
    { href: "#team", label: t.nav.team },
    { href: "#booking", label: t.booking.label.split(" ")[0] },
  ];

  return (
    <footer
      className="relative overflow-hidden pt-24 pb-10"
      style={{ borderTop: "1px solid var(--color-border)" }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[300px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(166,101,101,0.05) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 mb-16">

          {/* Brand */}
          <div className="md:col-span-5 flex flex-col gap-6">
            <div>
              <h2 className="font-serif text-3xl font-light tracking-widest" style={{ color: "var(--color-fg)" }}>
                ROSÉ
                <span
                  className="italic font-light"
                  style={{ color: "var(--color-primary)" }}
                >
                  {" "}Reverie
                </span>
              </h2>
            </div>
            <p
              className="font-sans text-sm leading-loose max-w-xs"
              style={{ color: "var(--color-muted)" }}
            >
              {t.footer.desc}
            </p>

            {/* Socials */}
            <div className="flex items-center gap-5 mt-2">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="transition-all duration-300 hover:-translate-y-1"
                  style={{ color: "var(--color-muted)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-primary)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-muted)"; }}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Nav */}
          <div className="md:col-span-3 flex flex-col gap-5">
            <h3
              className="font-sans text-[0.6rem] uppercase tracking-[0.28em] font-medium"
              style={{ color: "var(--color-primary)" }}
            >
              {t.footer.nav}
            </h3>
            <ul className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="font-sans text-sm transition-colors duration-300"
                    style={{ color: "var(--color-muted)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-muted)"; }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 flex flex-col gap-5">
            <h3
              className="font-sans text-[0.6rem] uppercase tracking-[0.28em] font-medium"
              style={{ color: "var(--color-primary)" }}
            >
              {t.footer.contact}
            </h3>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="mailto:contact@rose-reverie.com"
                  className="font-sans text-sm transition-colors duration-300"
                  style={{ color: "var(--color-muted)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-muted)"; }}
                >
                  contact@rose-reverie.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+1234567890"
                  className="font-sans text-sm transition-colors duration-300"
                  style={{ color: "var(--color-muted)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-muted)"; }}
                >
                  +1 (234) 567-890
                </a>
              </li>
              <li>
                <span
                  className="font-sans text-sm"
                  style={{ color: "var(--color-muted)" }}
                >
                  Paris, France
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid var(--color-border)" }}
        >
          <p
            className="font-sans text-xs uppercase tracking-[0.2em]"
            style={{ color: "var(--color-muted)", opacity: 0.6 }}
          >
            © {new Date().getFullYear()} Rosé Reverie. {t.footer.rights}
          </p>
          <p
            className="font-serif italic text-xs"
            style={{ color: "var(--color-muted)", opacity: 0.4 }}
          >
            {t.footer.desc.split(".")[0]}.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
