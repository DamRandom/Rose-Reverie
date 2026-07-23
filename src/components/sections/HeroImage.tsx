"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const HeroImage = () => {
  return (
    <div className="relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-background">
      
      {/* Full-screen background image with cinematic zoom-in */}
      <motion.div
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute inset-0 w-full h-full"
      >
        <Image
          src="/images/Pink&White/woman-2593366.jpg"
          alt="Rosé Reverie - Luxurious Hair Salon"
          fill
          sizes="100vw"
          className="object-cover"
          priority
          loading="eager"
        />
        {/* Dramatic vignette overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/60"></div>
      </motion.div>

      {/* Subtle ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>

      {/* Main Hero Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">

        {/* Eyebrow text */}
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.5em" }}
          animate={{ opacity: 1, letterSpacing: "0.3em" }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="text-xs uppercase tracking-[0.3em] text-primary mb-8 font-medium"
        >
          Salon de Beauté & Coiffure
        </motion.p>

        {/* Main Title */}
        <div className="overflow-hidden">
          <motion.h1
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-6xl sm:text-8xl lg:text-[11rem] font-bold leading-none tracking-tight text-foreground"
          >
            ROSÉ
          </motion.h1>
        </div>

        <div className="overflow-hidden">
          <motion.h1
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-5xl sm:text-7xl lg:text-9xl font-bold leading-none tracking-widest text-gradient italic"
          >
            Reverie
          </motion.h1>
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="text-muted text-base sm:text-lg mt-8 tracking-[0.15em] uppercase font-light"
        >
          L&apos;élégance dans chaque détail.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12"
        >
          <a
            href="#services"
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-primary text-background font-semibold text-sm uppercase tracking-widest rounded-full hover:bg-primary-dark transition-all duration-300 hover:scale-105 shadow-lg shadow-primary/20"
          >
            Découvrir nos services
          </a>
          <a
            href="#about"
            className="inline-flex items-center gap-2 px-8 py-4 border border-border text-foreground font-light text-sm uppercase tracking-widest rounded-full hover:border-primary hover:text-primary transition-all duration-300"
          >
            Notre histoire
          </a>
        </motion.div>
      </div>

      {/* Scroll down indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.5 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
      >
        <span className="text-muted text-xs uppercase tracking-widest">Défiler</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-12 bg-gradient-to-b from-primary to-transparent"
        ></motion.div>
      </motion.div>
    </div>
  );
};

export default HeroImage;
