"use client";

import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-16"
    >
      <div className="hero-glow absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-4xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-accent-cyan"
        >
          Collaborative Air Canvas
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="hero-title font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
        >
          Leave Your Mark
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-5 max-w-lg text-base text-white/55 sm:text-lg"
        >
          Draw in the air. Become part of the art.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-8 flex justify-center gap-2"
        >
          <span className="h-1 w-12 rounded-full bg-accent-peach/80" />
          <span className="h-1 w-8 rounded-full bg-accent-pink/80" />
          <span className="h-1 w-12 rounded-full bg-accent-cyan/80" />
        </motion.div>
      </div>
    </section>
  );
}
