"use client";

import React from "react";
import { motion } from "framer-motion";

const SalonHistory = () => {
  return (
    <section className="relative py-32 bg-background overflow-hidden">
      
      {/* Large decorative number */}
      <div className="absolute -left-6 top-1/2 -translate-y-1/2 font-serif text-[200px] md:text-[300px] font-bold text-foreground/[0.02] leading-none select-none pointer-events-none">
        2025
      </div>

      <div className="container mx-auto px-6 lg:px-12 relative z-10">

        {/* Section Label */}
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-xs uppercase tracking-[0.3em] text-primary mb-20 flex items-center gap-4"
        >
          <span className="w-12 h-px bg-primary"></span>
          Notre Histoire & Mission
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          
          {/* Left: Story */}
          <div className="flex flex-col gap-8">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-5xl sm:text-6xl font-serif font-bold leading-[1.1] text-foreground"
            >
              Notre <em className="text-gradient not-italic">Histoire</em>
            </motion.h2>

            <div className="w-16 h-px bg-primary"></div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-muted leading-relaxed"
            >
              Fondé en 2025, notre salon a évolué d&apos;un petit espace de beauté à un lieu de renommée, reconnu pour sa capacité à sublimer chaque personne. Nous avons bâti une réputation grâce à nos services innovants et notre attention particulière aux détails.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-muted leading-relaxed"
            >
              À travers les années, nous avons toujours eu une volonté de repousser les limites de la beauté, en cherchant constamment à offrir des expériences de qualité alliant confort et excellence.
            </motion.p>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-border"
            >
              {[
                { value: "100%", label: "Satisfaction" },
                { value: "3+", label: "Expertes" },
                { value: "∞", label: "Passion" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-3xl font-serif font-bold text-gradient">{stat.value}</p>
                  <p className="text-xs uppercase tracking-widest text-muted mt-2">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Mission & Vision */}
          <div className="flex flex-col gap-8 lg:pt-24">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl sm:text-6xl font-serif font-bold leading-[1.1] text-foreground"
            >
              Mission &amp; <em className="text-gradient not-italic">Vision</em>
            </motion.h2>

            <div className="w-16 h-px bg-primary"></div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-muted leading-relaxed"
            >
              Notre mission est de vous offrir des solutions de beauté sur mesure qui vous permettent de rayonner de confiance. Chaque service est conçu pour répondre à vos besoins individuels, en utilisant des techniques de pointe et des produits haut de gamme.
            </motion.p>

            {/* Large pull-quote */}
            <motion.blockquote
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.6 }}
              className="relative mt-4"
            >
              <span className="absolute -top-4 -left-2 text-6xl font-serif text-primary/30 leading-none">&ldquo;</span>
              <p className="font-serif text-xl italic text-foreground/80 leading-relaxed pl-6 pt-4">
                Nous aspirons à devenir un leader dans l&apos;industrie de la beauté, en mettant en avant des valeurs d&apos;inclusivité et de bien-être.
              </p>
            </motion.blockquote>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SalonHistory;
