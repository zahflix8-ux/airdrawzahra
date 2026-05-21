"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface NeonButtonProps {
  children: ReactNode;
  variant?: "peach" | "pink" | "cyan" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}

const variantClasses = {
  peach: "neon-btn-peach",
  pink: "neon-btn-pink",
  cyan: "neon-btn-cyan",
  ghost: "neon-btn-ghost",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export function NeonButton({
  children,
  variant = "pink",
  size = "md",
  className = "",
  disabled,
  onClick,
  type = "button",
}: NeonButtonProps) {
  return (
    <motion.div
      whileHover={{ scale: disabled ? 1 : 1.03 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className="inline-block"
    >
      <button
        type={type}
        onClick={onClick}
        className={`neon-btn ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        disabled={disabled}
      >
        {children}
      </button>
    </motion.div>
  );
}
