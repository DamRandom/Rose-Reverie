"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const services = [
  {
    name: "Coupe de Cheveux",
    name_en: "Haircut",
    description:
      "Des coupes modernes et élégantes, conçues pour refléter votre personnalité unique. Réalisées avec une précision artistique.",
    image: "/images/Pink&White/girl-2189247.jpg",
    tag: "01",
  },
  {
    name: "Coiffure & Style",
    name_en: "Styling",
    description:
      "Transformez vos cheveux en une œuvre d'art personnalisée. Pour chaque occasion, nos experts subliment votre beauté naturelle.",
    image: "/images/Pink&White/pink-hair-1450045.jpg",
    tag: "02",
  },
  {
    name: "Coloration",
    name_en: "Color",
    description:
      "Offrez à vos cheveux une nouvelle vie. Techniques de pointe et produits haut de gamme pour des couleurs vibrantes et durables.",
    image: "/images/Pink&White/woman-2593366.jpg",
    tag: "03",
  },
];

const HairServices = () => {
  return (
    <section id="services" className="relative py-32 bg-background overflow-hidden">
      
      {/* Background ambient glow */}
      <div className="absolute left-0 top-1/2 w-[600px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2"></div>

      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.3em] text-primary mb-4 flex items-center gap-4"
          >
            <span className="w-8 h-px bg-primary"></span>
            Nos Services
            <span className="w-8 h-px bg-primary"></span>
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-5xl sm:text-6xl font-serif font-bold text-foreground mt-4"
          >
            L&apos;art de la <em className="text-gradient not-italic">beauté</em>
          </motion.h2>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.2 }}
              className="group relative rounded-2xl overflow-hidden h-[520px] cursor-pointer"
            >
              {/* Background Image with parallax hover effect */}
              <div className="absolute inset-0 w-full h-full">
                <Image
                  src={service.image}
                  alt={service.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>

              {/* Static gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent"></div>

              {/* Tag number */}
              <div className="absolute top-6 right-6 text-xs uppercase tracking-[0.2em] text-primary/60 font-mono">
                {service.tag}
              </div>

              {/* Content – slides up on hover */}
              <div className="absolute bottom-0 left-0 right-0 p-8 translate-y-6 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">{service.name_en}</p>
                <h3 className="text-2xl font-serif font-bold text-foreground mb-4">{service.name}</h3>
                
                {/* Description – hidden by default, revealed on hover */}
                <p className="text-muted text-sm leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 max-h-0 group-hover:max-h-40 overflow-hidden">
                  {service.description}
                </p>
                
                <div className="mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-200">
                  <span className="inline-flex items-center gap-3 text-xs uppercase tracking-widest text-primary">
                    <span>Réserver</span>
                    <span className="w-6 h-px bg-primary"></span>
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HairServices;
