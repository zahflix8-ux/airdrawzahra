"use client";

import { motion } from "framer-motion";
import { PenLine } from "lucide-react";

export function Navbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      className="navbar-glass sticky top-0 z-40 border-b border-white/5"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <a href="#" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-peach via-accent-pink to-accent-cyan shadow-neon-pink">
            <PenLine className="h-5 w-5 text-charcoal-950" />
          </span>
          <div>
            <span className="block font-display text-sm font-bold tracking-tight text-white sm:text-base">
              Leave Your Mark
            </span>
            <span className="block text-[10px] uppercase tracking-[0.25em] text-accent-cyan/80">
              Air Canvas
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-6 text-sm text-white/50 sm:flex">
          <a href="#hero" className="transition-colors hover:text-accent-pink">
            Home
          </a>
          <a href="#canvas" className="transition-colors hover:text-accent-cyan">
            Create
          </a>
          <a href="#instructions" className="transition-colors hover:text-accent-peach">
            Guide
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
