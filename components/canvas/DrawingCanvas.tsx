"use client";

import { useEffect, useRef } from "react";
import { drawCurrentStroke, drawStrokes } from "@/lib/canvas-utils";
import type { DrawTool, Point, Stroke } from "@/types/drawing";

interface DrawingCanvasProps {
  strokes: Stroke[];
  currentPoints: Point[];
  currentColor: string;
  currentWidth: number;
  currentTool?: DrawTool;
  className?: string;
}

export function DrawingCanvas({
  strokes,
  currentPoints,
  currentColor,
  currentWidth,
  currentTool = "brush",
  className = "",
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStrokes(ctx, strokes, rect.width, rect.height);
      drawCurrentStroke(
        ctx,
        currentPoints,
        currentColor,
        currentWidth,
        rect.width,
        rect.height,
        currentTool
      );
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [strokes, currentPoints, currentColor, currentWidth, currentTool]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 h-full w-full touch-none ${className}`}
      aria-label="Collaborative drawing canvas"
    />
  );
}
