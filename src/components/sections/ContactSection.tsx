"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";
import { FaInstagram, FaTiktok, FaFacebook } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

const socials = [
  { icon: FaInstagram, href: "#", label: "Instagram" },
  { icon: FaTiktok, href: "#", label: "TikTok" },
  { icon: FaFacebook, href: "#", label: "Facebook" },
];

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", form);
    setForm({ name: "", email: "", message: "" });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <section id="contact" className="relative py-32 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute left-1/2 bottom-0 -translate-x-1/2 w-full max-w-3xl h-[400px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(166,101,101,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Big decorative number */}
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
        style={{
          fontSize: "clamp(150px, 25vw, 280px)",
          color: "rgba(166, 101, 101, 0.03)",
          fontWeight: 700,
        }}
      >
        05
      </div>

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

          {/* ── Left: Info ──────────────────── */}
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-6">
              <SectionLabel label={t.contact.label} />
              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="font-serif font-light leading-[1.05]"
                style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", color: "var(--color-fg)" }}
              >
                {t.contact.title1}
                <em className="text-gradient not-italic">{t.contact.title2}</em>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="font-sans text-sm leading-loose"
                style={{ color: "var(--color-muted)" }}
              >
                {t.contact.desc}
              </motion.p>
            </div>

            {/* Contact details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="flex flex-col gap-6"
            >
              {[
                { label: t.contact.emailLabel, value: "contact@rose-reverie.com", href: "mailto:contact@rose-reverie.com" },
                { label: t.contact.phoneLabel, value: "+1 (234) 567-890", href: "tel:+1234567890" },
                { label: t.contact.addressLabel, value: "Paris, France", href: "#" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-1">
                  <p
                    className="font-sans text-[0.6rem] uppercase tracking-[0.25em]"
                    style={{ color: "var(--color-primary)" }}
                  >
                    {item.label}
                  </p>
                  <a
                    href={item.href}
                    className="font-sans text-sm transition-colors duration-300"
                    style={{ color: "var(--color-fg)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-accent)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-fg)"; }}
                  >
                    {item.value}
                  </a>
                </div>
              ))}
            </motion.div>

            {/* Socials */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex items-center gap-6"
              style={{ borderTop: "1px solid var(--color-border)", paddingTop: "1.5rem" }}
            >
              <p
                className="font-sans text-[0.6rem] uppercase tracking-[0.2em]"
                style={{ color: "var(--color-muted)" }}
              >
                {t.contact.followUs}
              </p>
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-all duration-300 hover:-translate-y-1"
                  style={{ color: "var(--color-muted)" }}
                  aria-label={label}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-primary)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--color-muted)"; }}
                >
                  <Icon size={20} />
                </a>
              ))}
            </motion.div>
          </div>

          {/* ── Right: Form ─────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.2 }}
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel rounded-3xl p-12 text-center flex flex-col items-center gap-6 h-full justify-center"
              >
                <div
                  className="text-5xl font-serif"
                  style={{ color: "var(--color-primary)" }}
                >
                  ✦
                </div>
                <h3
                  className="font-serif text-3xl font-light italic"
                  style={{ color: "var(--color-fg)" }}
                >
                  {t.contact.successTitle}
                </h3>
                <p
                  className="font-sans text-sm"
                  style={{ color: "var(--color-muted)" }}
                >
                  {t.contact.successDesc}
                </p>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-8"
              >
                {/* Name + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="contact-name"
                      className="font-sans text-[0.6rem] uppercase tracking-[0.22em]"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.contact.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-underline"
                      placeholder={t.contact.namePlaceholder}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="contact-email"
                      className="font-sans text-[0.6rem] uppercase tracking-[0.22em]"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {t.contact.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="input-underline"
                      placeholder={t.contact.emailPlaceholder}
                      required
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-message"
                    className="font-sans text-[0.6rem] uppercase tracking-[0.22em]"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input-underline resize-none"
                    style={{ height: "8rem" }}
                    placeholder={t.contact.messagePlaceholder}
                    required
                  />
                </div>

                {/* Submit */}
                <div className="flex items-center gap-6 mt-2">
                  <button type="submit" className="btn-primary">
                    {t.contact.send}
                  </button>
                  <p
                    className="font-sans text-xs"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {t.contact.responseTime}
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
