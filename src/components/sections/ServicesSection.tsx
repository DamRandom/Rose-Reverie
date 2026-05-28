"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import SectionLabel from "@/components/ui/SectionLabel";

const services = [
  {
    name: "Coupe de Cheveux",
    nameEn: "Haircut",
    numeral: "I",
    description:
      "Des coupes modernes et élégantes, conçues pour refléter votre personnalité unique. Réalisées avec une précision artistique par nos experts.",
    image: "/images/Pink&White/girl-2189247.jpg",
    size: "large", // spans 2 rows
  },
  {
    name: "Coiffure & Style",
    nameEn: "Styling",
    numeral: "II",
    description:
      "Transformez vos cheveux en une œuvre d'art. Pour chaque occasion, nos experts subliment votre beauté naturelle.",
    image: "/images/Pink&White/pink-hair-1450045.jpg",
    size: "small",
  },
  {
    name: "Coloration",
    nameEn: "Color",
    numeral: "III",
    description:
      "Techniques de pointe et produits haut de gamme pour des couleurs vibrantes, durables et parfaitement adaptées à votre teint.",
    image: "/images/Pink&White/woman-2593366.jpg",
    size: "small",
  },
];

const ServicesSection = () => {
  return (
    <section id="services" className="relative py-32 lg:py-40 overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(166,101,101,0.05) 0%, transparent 70%)",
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
        02
      </div>

      <div className="container mx-auto px-8 lg:px-16 relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="flex flex-col gap-6">
            <SectionLabel label="Nos Services" />
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif font-light leading-[1.05]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", color: "var(--color-fg)" }}
            >
              L&apos;art de la{" "}
              <em className="text-gradient not-italic">beauté</em>
            </motion.h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-sans text-sm leading-loose max-w-xs"
            style={{ color: "var(--color-muted)" }}
          >
            Chaque service est une invitation à vous révéler, avec soin et passion.
          </motion.p>
        </div>

        {/* Magazine Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5">
          {/* Large card — col 1–7 */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="md:col-span-7 group relative rounded-3xl overflow-hidden cursor-pointer"
            style={{ height: "min(70vh, 580px)" }}
          >
            <Image
              src={services[0].image}
              alt={services[0].name}
              fill
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(24,37,38,0.95) 0%, rgba(24,37,38,0.3) 50%, transparent 100%)",
              }}
            />

            {/* Numeral */}
            <div
              className="absolute top-8 right-8 font-serif text-6xl font-light leading-none select-none"
              style={{ color: "rgba(166,101,101,0.2)" }}
            >
              {services[0].numeral}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
              <p
                className="font-sans text-[0.65rem] uppercase tracking-[0.25em] mb-3"
                style={{ color: "var(--color-primary)" }}
              >
                {services[0].nameEn}
              </p>
              <h3
                className="font-serif text-3xl md:text-4xl font-light mb-4"
                style={{ color: "var(--color-fg)" }}
              >
                {services[0].name}
              </h3>
              <p
                className="font-sans text-sm leading-loose max-w-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-75"
                style={{ color: "var(--color-muted)" }}
              >
                {services[0].description}
              </p>
              <div className="mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-150">
                <span
                  className="inline-flex items-center gap-3 font-sans text-xs uppercase tracking-[0.2em]"
                  style={{ color: "var(--color-primary)" }}
                >
                  Réserver
                  <span className="block w-6 h-px" style={{ background: "var(--color-primary)" }} />
                </span>
              </div>
            </div>
          </motion.div>

          {/* Small cards — col 8–12 */}
          <div className="md:col-span-5 flex flex-col gap-4 md:gap-5">
            {services.slice(1).map((service, i) => (
              <motion.div
                key={service.nameEn}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: (i + 1) * 0.15 }}
                className="group relative rounded-3xl overflow-hidden cursor-pointer flex-1"
                style={{ minHeight: "260px" }}
              >
                <Image
                  src={service.image}
                  alt={service.name}
                  fill
                  className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(24,37,38,0.92) 0%, rgba(24,37,38,0.2) 60%, transparent 100%)",
                  }}
                />

                {/* Numeral */}
                <div
                  className="absolute top-5 right-5 font-serif text-4xl font-light leading-none select-none"
                  style={{ color: "rgba(166,101,101,0.2)" }}
                >
                  {service.numeral}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-3 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                  <p
                    className="font-sans text-[0.6rem] uppercase tracking-[0.22em] mb-2"
                    style={{ color: "var(--color-primary)" }}
                  >
                    {service.nameEn}
                  </p>
                  <h3
                    className="font-serif text-xl font-light"
                    style={{ color: "var(--color-fg)" }}
                  >
                    {service.name}
                  </h3>
                  <p
                    className="font-sans text-xs leading-loose mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-75"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {service.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
