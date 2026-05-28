"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export default function CommentFormSection() {
  const [formData, setFormData] = useState({ name: "", email: "", comment: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Comment submitted:", formData);
    setFormData({ name: "", email: "", comment: "" });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Section Header */}
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-xs uppercase tracking-[0.3em] text-primary mb-12 flex items-center gap-4"
        >
          <span className="w-12 h-px bg-primary"></span>
          Votre Avis
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h2 className="text-4xl sm:text-5xl font-serif font-bold text-foreground mb-3">
            Laissez un <em className="text-gradient not-italic">message</em>
          </h2>
          <p className="text-muted text-sm mb-10 leading-relaxed">
            Votre expérience chez Rosé Reverie est précieuse. Partagez-la avec nous.
          </p>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel rounded-2xl p-12 text-center"
            >
              <p className="text-4xl mb-4">✦</p>
              <h3 className="font-serif text-2xl text-primary mb-2">Merci !</h3>
              <p className="text-muted text-sm">Votre commentaire a été soumis avec succès.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Name & Email Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="name" className="text-xs uppercase tracking-widest text-muted">
                    Votre Nom
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-transparent border-b border-border focus:border-primary text-foreground placeholder-muted/50 focus:outline-none py-3 text-sm transition-colors duration-300"
                    placeholder="Sophie Martin"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-xs uppercase tracking-widest text-muted">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-transparent border-b border-border focus:border-primary text-foreground placeholder-muted/50 focus:outline-none py-3 text-sm transition-colors duration-300"
                    placeholder="sophie@example.com"
                    required
                  />
                </div>
              </div>

              {/* Comment */}
              <div className="flex flex-col gap-2 mt-4">
                <label htmlFor="comment" className="text-xs uppercase tracking-widest text-muted">
                  Votre Commentaire
                </label>
                <textarea
                  id="comment"
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="bg-transparent border-b border-border focus:border-primary text-foreground placeholder-muted/50 focus:outline-none py-3 text-sm resize-none h-28 transition-colors duration-300"
                  placeholder="Partagez votre expérience..."
                  required
                ></textarea>
              </div>

              <div className="mt-6">
                <button
                  type="submit"
                  className="group inline-flex items-center gap-4 text-sm uppercase tracking-widest text-foreground hover:text-primary transition-colors duration-300"
                >
                  <span className="w-10 h-px bg-current group-hover:w-16 transition-all duration-300"></span>
                  Soumettre
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
