"use client";

import { useEffect, useState } from "react";
import {
  subscribeToRoomStrokes,
  subscribeToSavedDrawings,
} from "@/lib/firestore/drawings";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { Stroke } from "@/types/drawing";

export function useBackgroundStrokes(roomId: string) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;

    let roomStrokes: Stroke[] = [];
    let galleryStrokes: Stroke[] = [];

    const merge = () => {
      const seen = new Set<string>();
      const merged: Stroke[] = [];
      for (const s of [...galleryStrokes, ...roomStrokes]) {
        const key = `${s.id}-${s.createdAt}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (s.tool !== "eraser" && s.points.length >= 2) merged.push(s);
      }
      setStrokes(merged.slice(-120));
    };

    const unsubRoom = subscribeToRoomStrokes(roomId, (s) => {
      roomStrokes = s;
      merge();
    });

    const unsubGallery = subscribeToSavedDrawings((drawings) => {
      galleryStrokes = drawings.flatMap((d) =>
        (d.strokes ?? []).map((stroke, i) => ({
          ...stroke,
          id: stroke.id || `${d.id}_${i}`,
        }))
      );
      merge();
    }, 32);

    return () => {
      unsubRoom?.();
      unsubGallery?.();
    };
  }, [roomId]);

  return strokes;
}
