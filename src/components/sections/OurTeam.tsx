"use client";

import React from "react";
import { motion } from "framer-motion";

const teamMembers = [
  {
    name: "Sophie Laurent",
    role: "Styliste Capillaire",
    specialty: "Balayage & Coloration",
    delay: 0,
  },
  {
    name: "Camille Dubois",
    role: "Styliste Capillaire",
    specialty: "Coupe & Coiffure",
    delay: 0.2,
  },
  {
    name: "Isabelle Morel",
    role: "Spécialiste des Ongles",
    specialty: "Manucure & Nail Art",
    delay: 0.4,
  },
];

export default function OurTeam() {
  return (
    <section id="team" className="relative py-32 bg-background overflow-hidden">
      
      {/* Background ambient glow */}
      <div className="absolute right-0 bottom-0 w-[600px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="container mx-auto px-6 lg:px-12 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-24">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.3em] text-primary mb-4 flex items-center gap-4"
          >
            <span className="w-8 h-px bg-primary"></span>
            L&apos;Équipe
            <span className="w-8 h-px bg-primary"></span>
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-5xl sm:text-6xl font-serif font-bold mt-4 text-foreground"
          >
            Notre <em className="text-gradient not-italic">Équipe</em>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-muted text-sm mt-6 max-w-lg leading-relaxed"
          >
              Chez Rosé Reverie, nous croyons que chaque individu est unique. Notre équipe dévouée est là pour révéler votre élégance naturelle.
          </motion.p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: member.delay }}
              className="group flex flex-col items-center text-center"
            >
              {/* Arch/Portrait placeholder with a gradient background */}
              <div className="relative w-48 h-64 mb-8 overflow-hidden"
                style={{ borderRadius: "120px 120px 16px 16px" }}
              >
                <div className="w-full h-full bg-gradient-to-b from-primary/30 to-primary/5 border border-border flex items-end justify-center pb-6 group-hover:border-primary/30 transition-all duration-500">
                  {/* Glow on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-primary/20 to-transparent"></div>
                  {/* Initials */}
                  <div className="w-16 h-16 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mb-4 z-10 group-hover:bg-primary/30 transition-colors duration-300">
                    <span className="font-serif text-xl font-bold text-primary">
                      {member.name.split(" ").map(n => n[0]).join("")}
                    </span>
                  </div>
                </div>

                {/* Large decorative letter in background */}
                <div className="absolute top-6 left-1/2 -translate-x-1/2 font-serif text-7xl font-bold text-foreground/5 select-none pointer-events-none leading-none">
                  {member.name[0]}
                </div>
              </div>

              {/* Member info */}
              <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">{member.role}</p>
              <h3 className="text-xl font-serif font-bold text-foreground mb-2">{member.name}</h3>
              <p className="text-xs text-muted tracking-wide">{member.specialty}</p>

              {/* Thin separator */}
              <div className="w-8 h-px bg-primary/30 group-hover:w-16 group-hover:bg-primary transition-all duration-500 mt-6"></div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-20"
        >
          <p className="text-muted text-sm mb-6">Une expérience beauté inoubliable vous attend.</p>
          <a
            href="#contact"
            className="inline-flex items-center gap-3 text-sm uppercase tracking-widest text-primary hover:text-foreground transition-colors duration-300 group"
          >
            <span>Prendre rendez-vous</span>
            <span className="w-8 h-px bg-current group-hover:w-12 transition-all duration-300"></span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
