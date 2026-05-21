"use client";

import { motion } from "framer-motion";
import { ArrowDown, Users } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="hero-glow absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl"
        >
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-accent-cyan">
            <Users className="h-3.5 w-3.5" />
            Real-time collaboration
          </p>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="gradient-text">Leave Your Mark</span>
            <br />
            <span className="text-white/90">in the air.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/55 sm:text-lg">
            Wave your hand in front of the camera to paint neon strokes that sync
            instantly with everyone in the room. Every mark persists in Firestore
            for the world to see.
          </p>

          <motion.a
            href="#canvas"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-accent-peach"
          >
            Start creating
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
