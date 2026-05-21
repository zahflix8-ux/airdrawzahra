"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { PenLine } from "lucide-react";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 border-b border-white/5 bg-charcoal-950/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-peach via-accent-pink to-accent-cyan shadow-neon-pink">
            <PenLine className="h-4 w-4 text-charcoal-950" />
          </span>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-white">
              Leave Your Mark
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-accent-cyan/80">
              Collaborative Air Canvas
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <a
            href="#canvas"
            className="text-white/60 transition-colors hover:text-accent-pink"
          >
            Create
          </a>
          <a
            href="#gallery"
            className="text-white/60 transition-colors hover:text-accent-cyan"
          >
            Gallery
          </a>
        </nav>
      </div>
    </motion.header>
  );
}
