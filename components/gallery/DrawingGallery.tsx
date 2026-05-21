"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { DrawingPreview } from "@/components/gallery/DrawingPreview";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { subscribeToSavedDrawings } from "@/lib/firestore/drawings";
import { isFirebaseConfigured } from "@/types/firebase";
import type { SavedDrawing } from "@/types/drawing";

interface DrawingGalleryProps {
  refreshKey?: number;
}

export function DrawingGallery({ refreshKey = 0 }: DrawingGalleryProps) {
  const [drawings, setDrawings] = useState<SavedDrawing[]>([]);
  const [loading, setLoading] = useState(true);
  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToSavedDrawings((items) => {
      setDrawings(items);
      setLoading(false);
    });

    return () => unsubscribe?.();
  }, [firebaseReady, refreshKey]);

  if (!firebaseReady) {
    return (
      <GlassPanel className="p-8 text-center">
        <p className="text-sm text-white/50">
          Add Firebase keys to <code className="text-accent-cyan">.env.local</code> to
          load the collaborative gallery.
        </p>
      </GlassPanel>
    );
  }

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="gallery-card skeleton h-48" />
        ))}
      </div>
    );
  }

  if (drawings.length === 0) {
    return (
      <GlassPanel className="flex flex-col items-center gap-3 p-12 text-center">
        <Sparkles className="h-8 w-8 text-accent-pink" />
        <p className="text-white/60">No marks yet. Be the first to leave yours.</p>
      </GlassPanel>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {drawings.map((drawing, index) => (
        <motion.article
          key={drawing.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="gallery-card group"
        >
          <div className="relative aspect-video overflow-hidden rounded-t-xl bg-charcoal-900">
            <DrawingPreview strokes={drawing.strokes} />
          </div>
          <div className="p-4">
            <h3 className="font-medium text-white/90">{drawing.title}</h3>
            <p className="mt-1 text-xs text-white/40">
              {drawing.authorName} · {drawing.strokeCount} strokes
            </p>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
