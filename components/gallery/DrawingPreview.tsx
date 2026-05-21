"use client";

import { useEffect, useRef } from "react";
import { drawStrokes } from "@/lib/canvas-utils";
import type { Stroke } from "@/types/drawing";

interface DrawingPreviewProps {
  strokes: Stroke[];
  className?: string;
}

export function DrawingPreview({ strokes, className = "" }: DrawingPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStrokes(ctx, strokes, rect.width, rect.height);
  }, [strokes]);

  return (
    <canvas
      ref={canvasRef}
      className={`h-full w-full ${className}`}
      aria-hidden
    />
  );
}
