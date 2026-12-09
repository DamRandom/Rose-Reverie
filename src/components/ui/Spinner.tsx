"use client";

import React from "react";
import { motion } from "framer-motion";

export const SpinnerMark = ({ sizeClass = "w-10 h-10 sm:w-14 sm:h-14" }: { sizeClass?: string }) => (
  <div className={`relative ${sizeClass} flex items-center justify-center`} aria-hidden="true">
    {/* Outer rotating ring */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      className="absolute inset-0 rounded-full"
      style={{
        border: "1px solid transparent",
        borderTop: "1px solid var(--color-primary)",
        borderRight: "1px solid var(--color-accent)",
      }}
    />
    {/* Inner pulsing ring */}
    <motion.div
      animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="absolute inset-2 rounded-full"
      style={{ border: "1px solid var(--color-primary)" }}
    />
    {/* Center dot */}
    <motion.div
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      className="w-1.5 h-1.5 rounded-full"
      style={{ background: "var(--color-primary)" }}
    />
  </div>
);

const Spinner = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="flex flex-col justify-center items-center h-screen w-screen gap-8"
    style={{ background: "var(--color-bg)" }}
  >
    {/* Animated logo mark */}
    <SpinnerMark sizeClass="w-24 h-24" />

    {/* Brand name */}
    <motion.div
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      className="flex flex-col items-center gap-2"
    >
      <p
        className="font-serif text-2xl font-light tracking-[0.5em]"
        style={{ color: "var(--color-accent)" }}
      >
        ROSÉ
      </p>
      <p
        className="font-sans text-[0.6rem] tracking-[0.45em] uppercase"
        style={{ color: "var(--color-muted)" }}
      >
        Reverie
      </p>
    </motion.div>
  </motion.div>
);

export default Spinner;
