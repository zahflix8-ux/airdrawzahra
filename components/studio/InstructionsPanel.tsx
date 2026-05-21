"use client";

import { motion } from "framer-motion";
import { CircleDot, Hand, Sparkles, Video } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";

export function InstructionsPanel() {
  const steps = [
    {
      icon: Video,
      text: "Allow camera access when prompted",
    },
    {
      icon: Hand,
      text: "Hold your index finger in frame — cursor follows your fingertip",
    },
    {
      icon: CircleDot,
      text: "Pinch thumb + index together to draw glowing neon strokes",
    },
    {
      icon: Sparkles,
      text: "Open your hand or tap Stop to finish · Save My Mark to keep it forever",
    },
  ];

  return (
    <GlassPanel className="p-4 sm:p-5" delay={0.15}>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-cyan">
        How to draw
      </h3>
      <ul className="space-y-3">
        {steps.map(({ icon: Icon, text }, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
            className="flex items-start gap-3 text-sm text-white/65"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5 text-accent-pink">
              <Icon className="h-3.5 w-3.5" />
            </span>
            {text}
          </motion.li>
        ))}
      </ul>
    </GlassPanel>
  );
}
