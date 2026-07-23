"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const AboutUs = () => {
  return (
    <section id="about" className="relative py-32 bg-background overflow-hidden">
      
      {/* Background ambient glow */}
      <div className="absolute right-0 top-1/2 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Section Label */}
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-xs uppercase tracking-[0.3em] text-primary mb-16 flex items-center gap-4"
        >
          <span className="w-12 h-px bg-primary"></span>
          À Propos de Nous
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left: Overlapping images (editorial magazine spread) */}
          <div className="relative h-[550px] lg:h-[700px]">
            {/* Large image */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 w-[75%] h-[80%] rounded-2xl overflow-hidden shadow-2xl"
            >
              <Image
                src="/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg"
                alt="Notre Salon"
                fill
                sizes="(max-width: 1024px) 75vw, 38vw"
                className="object-cover hover:scale-105 transition-transform duration-700"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent"></div>
            </motion.div>
            
            {/* Smaller accent image, overlapping */}
            <motion.div
              initial={{ opacity: 0, y: -40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 w-[55%] h-[55%] rounded-2xl overflow-hidden shadow-2xl border border-border"
            >
              <Image
                src="/images/Pink&White/woman-2593366.jpg"
                alt="Élégance"
                fill
                sizes="(max-width: 1024px) 55vw, 30vw"
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-background/50"></div>
            </motion.div>

            {/* Floating stats card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="absolute bottom-[30%] left-[5%] glass-panel rounded-2xl p-6 z-20"
            >
              <p className="text-3xl font-serif font-bold text-gradient">2025</p>
              <p className="text-xs uppercase tracking-widest text-muted mt-1">Fondé</p>
            </motion.div>
          </div>

          {/* Right: Text content */}
          <div className="flex flex-col gap-8">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-5xl sm:text-6xl font-serif font-bold leading-none text-foreground"
            >
              Qui sommes-<em className="text-gradient not-italic">nous</em>
            </motion.h2>

            <div className="w-16 h-px bg-primary"></div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-muted text-base leading-relaxed"
            >
              Chez <span className="text-primary font-medium">Rosé Reverie</span>, nous sommes passionnés par l&apos;art de révéler votre beauté naturelle. Notre équipe de professionnels expérimentés s&apos;engage à vous offrir des services personnalisés qui vous laisseront confiante et revitalisée.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-muted text-base leading-relaxed"
            >
              Fondé en 2025, notre salon est un sanctuaire pour celles qui recherchent des soins beauté haut de gamme dans un environnement serein et accueillant. Nous croyons en l&apos;utilisation des meilleurs produits et des dernières techniques.
            </motion.p>

            {/* Large decorative quote */}
            <motion.blockquote
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.5 }}
              className="border-l-2 border-primary pl-6 mt-4"
            >
              <p className="font-serif text-xl italic text-foreground/80 leading-relaxed">
                &ldquo;Chaque visiteur mérite de se sentir unique, élégant et extraordinaire.&rdquo;
              </p>
            </motion.blockquote>

            <motion.a
              href="#services"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="inline-flex items-center gap-3 text-sm uppercase tracking-widest text-primary hover:text-foreground transition-colors duration-300 mt-4 w-fit group"
            >
              <span>Découvrir nos services</span>
              <span className="w-8 h-px bg-current group-hover:w-12 transition-all duration-300"></span>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
