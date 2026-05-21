"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const COLORS = ["#ff8a65", "#ff6b9d", "#4dd0e1", "#f5f5f7", "#e91e8c"];

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  rotate: number;
  size: number;
}

interface ConfettiBurstProps {
  active: boolean;
  onDone?: () => void;
}

export function ConfettiBurst({ active, onDone }: ConfettiBurstProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) return;

    const items: Particle[] = Array.from({ length: 64 }, (_, i) => ({
      id: i,
      x: 30 + Math.random() * 40,
      y: 35 + Math.random() * 20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotate: Math.random() * 720 - 360,
      size: 6 + Math.random() * 8,
    }));
    setParticles(items);

    const t = setTimeout(() => {
      setParticles([]);
      onDone?.();
    }, 3200);

    return () => clearTimeout(t);
  }, [active, onDone]);

  return (
    <AnimatePresence>
      {particles.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                opacity: 1,
                scale: 0,
                rotate: 0,
              }}
              animate={{
                left: `${p.x + (Math.random() - 0.5) * 50}%`,
                top: `${p.y + 40 + Math.random() * 40}%`,
                opacity: 0,
                scale: 1,
                rotate: p.rotate,
              }}
              transition={{ duration: 2.2, ease: "easeOut" }}
              className="absolute rounded-sm"
              style={{
                width: p.size,
                height: p.size * 0.6,
                backgroundColor: p.color,
                boxShadow: `0 0 12px ${p.color}`,
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
