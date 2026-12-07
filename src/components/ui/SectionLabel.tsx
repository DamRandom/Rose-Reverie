"use client";

import React from "react";
import { motion } from "framer-motion";

interface SectionLabelProps {
  label: string;
  align?: "left" | "center";
  className?: string;
}

const SectionLabel = ({ label, align = "left", className = "" }: SectionLabelProps) => {
  const isCenter = align === "center";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`flex items-center gap-4 ${isCenter ? "justify-center" : ""} ${className}`}
    >
      <span aria-hidden="true" className="block w-10 h-px bg-gradient-rose opacity-70" />
      <span
        className="text-[0.65rem] uppercase tracking-[0.28em] font-sans font-medium"
        style={{ color: "var(--color-primary-text)" }}
      >
        {label}
      </span>
      {isCenter && (
        <span aria-hidden="true" className="block w-10 h-px bg-gradient-rose opacity-70" />
      )}
    </motion.div>
  );
};

export default SectionLabel;
