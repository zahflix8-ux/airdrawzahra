"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { NeonButton } from "@/components/ui/NeonButton";

interface SaveMarkModalProps {
  open: boolean;
  name: string;
  saving: boolean;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function SaveMarkModal({
  open,
  name,
  saving,
  onNameChange,
  onSave,
  onClose,
}: SaveMarkModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="glass-panel w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Save My Mark</h3>
              <button
                type="button"
                onClick={onClose}
                className="icon-btn text-white/50"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-sm text-white/50">
              Add your name so others know who left this mark in the gallery.
            </p>
            <label className="mb-6 block">
              <span className="mb-1.5 block text-xs uppercase tracking-wider text-white/40">
                Your name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSave()}
                placeholder="Artist name"
                className="input-glass"
                autoFocus
              />
            </label>
            <div className="flex gap-3">
              <NeonButton variant="ghost" onClick={onClose} className="flex-1">
                Cancel
              </NeonButton>
              <NeonButton
                variant="cyan"
                onClick={onSave}
                disabled={saving}
                className="flex-1"
              >
                {saving ? "Saving…" : "Save My Mark"}
              </NeonButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
