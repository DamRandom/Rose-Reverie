"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";


const teamMembers = [
  {
    name: "Sophie Laurent",
    role: "Styliste Capillaire",
    specialty: "Balayage & Coloration",
    initials: "SL",
    delay: 0,
  },
  {
    name: "Camille Dubois",
    role: "Styliste Capillaire",
    specialty: "Coupe & Coiffure",
    initials: "CD",
    delay: 0.15,
  },
  {
    name: "Isabelle Morel",
    role: "Spécialiste des Ongles",
    specialty: "Manucure & Nail Art",
    initials: "IM",
    delay: 0.3,
  },
];

const TeamSection = () => {
  return (
    <section id="team" className="relative overflow-hidden">

      {/* ── Top: Full-width team photo ──────────────── */}
      <div className="relative w-full" style={{ height: "clamp(300px, 50vw, 600px)" }}>
        <Image
          src="/images/Pink&White/OurTeam.jpg"
          alt="L'Équipe Rosé Reverie"
          fill
          className="object-cover object-top"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(24,37,38,0.2) 0%, rgba(24,37,38,0.7) 80%, var(--color-bg) 100%)",
          }}
        />

        {/* Overlay title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="absolute bottom-10 left-0 right-0 text-center"
        >
          <p
            className="font-sans text-[0.6rem] uppercase tracking-[0.35em] mb-3"
            style={{ color: "var(--color-primary)" }}
          >
            ✦ Notre Équipe ✦
          </p>
          <h2
            className="font-serif font-light"
            style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)", color: "var(--color-fg)" }}
          >
            Les <em className="text-gradient not-italic">Artistes</em>
          </h2>
        </motion.div>
      </div>

      {/* ── Bottom: Member cards ────────────────────── */}
      <div className="relative py-20 lg:py-28">
        {/* Big decorative number */}
        <div
          className="absolute right-0 top-1/2 -translate-y-1/2 font-serif select-none pointer-events-none leading-none"
          style={{
            fontSize: "clamp(150px, 25vw, 280px)",
            color: "rgba(166, 101, 101, 0.03)",
            fontWeight: 700,
          }}
        >
          04
        </div>

        <div className="container mx-auto px-8 lg:px-16 relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="font-sans text-sm leading-loose max-w-xl mb-16 text-center mx-auto"
            style={{ color: "var(--color-muted)" }}
          >
            Chez Rosé Reverie, nous croyons que chaque individu est unique. Notre équipe dévouée
            est là pour révéler votre élégance naturelle, avec passion et expertise.
          </motion.p>

          {/* Cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: member.delay }}
                className="group glass-panel rounded-3xl p-8 flex flex-col items-center text-center hover:glow-primary transition-all duration-500"
                style={{
                  transition: "border-color 0.4s ease, box-shadow 0.4s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(166,101,101,0.25)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border)";
                }}
              >
                {/* Avatar arch */}
                <div
                  className="relative w-28 h-36 mb-8 flex items-end justify-center overflow-hidden"
                  style={{
                    borderRadius: "100px 100px 16px 16px",
                    background:
                      "linear-gradient(to bottom, rgba(166,101,101,0.15), rgba(166,101,101,0.04))",
                    border: "1px solid rgba(166,101,101,0.15)",
                  }}
                >
                  {/* Glow on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: "linear-gradient(to top, rgba(166,101,101,0.2), transparent)",
                    }}
                  />

                  {/* Initials circle */}
                  <div
                    className="relative z-10 mb-4 flex items-center justify-center w-14 h-14 rounded-full group-hover:scale-110 transition-transform duration-500"
                    style={{
                      background: "rgba(166,101,101,0.15)",
                      border: "1px solid rgba(166,101,101,0.3)",
                    }}
                  >
                    <span
                      className="font-serif text-lg font-light text-gradient"
                    >
                      {member.initials}
                    </span>
                  </div>

                  {/* Bg letter */}
                  <div
                    className="absolute top-4 left-1/2 -translate-x-1/2 font-serif font-bold select-none pointer-events-none leading-none"
                    style={{
                      fontSize: "5rem",
                      color: "rgba(240,235,235,0.04)",
                    }}
                  >
                    {member.name[0]}
                  </div>
                </div>

                {/* Info */}
                <p
                  className="font-sans text-[0.6rem] uppercase tracking-[0.22em] mb-2"
                  style={{ color: "var(--color-primary)" }}
                >
                  {member.role}
                </p>
                <h3
                  className="font-serif text-xl font-light mb-2"
                  style={{ color: "var(--color-fg)" }}
                >
                  {member.name}
                </h3>
                <p
                  className="font-sans text-xs"
                  style={{ color: "var(--color-muted)" }}
                >
                  {member.specialty}
                </p>

                {/* Animated separator */}
                <div
                  className="mt-6 h-px group-hover:w-12 transition-all duration-500"
                  style={{
                    width: "2rem",
                    background: "var(--color-primary)",
                    opacity: 0.5,
                  }}
                />
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-center mt-16"
          >
            <p
              className="font-sans text-sm mb-6"
              style={{ color: "var(--color-muted)" }}
            >
              Une expérience beauté inoubliable vous attend.
            </p>
            <a href="#contact" className="btn-ghost">
              Prendre rendez-vous
              <span className="block w-5 h-px ml-1" style={{ background: "var(--color-fg)" }} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
