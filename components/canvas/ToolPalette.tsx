"use client";

import { motion } from "framer-motion";
import {
  Eraser,
  Hand,
  MousePointer2,
  Paintbrush,
  Palette,
  Trash2,
} from "lucide-react";
import {
  BRUSH_COLORS,
  BRUSH_WIDTHS,
  type BrushColor,
  type BrushWidth,
  type DrawTool,
} from "@/types/drawing";

interface ToolPaletteProps {
  color: BrushColor;
  width: BrushWidth;
  mode: "hand" | "touch";
  drawTool: DrawTool;
  clearing?: boolean;
  onColorChange: (color: BrushColor) => void;
  onWidthChange: (width: BrushWidth) => void;
  onModeChange: (mode: "hand" | "touch") => void;
  onDrawToolChange: (tool: DrawTool) => void;
  onClearCanvas: () => void;
}

export function ToolPalette({
  color,
  width,
  mode,
  drawTool,
  clearing = false,
  onColorChange,
  onWidthChange,
  onModeChange,
  onDrawToolChange,
  onClearCanvas,
}: ToolPaletteProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex rounded-full border border-white/10 p-0.5">
        <button
          type="button"
          onClick={() => onDrawToolChange("brush")}
          className={`mode-btn ${drawTool === "brush" ? "mode-btn-active" : ""}`}
          aria-pressed={drawTool === "brush"}
          aria-label="Brush"
        >
          <Paintbrush className="h-4 w-4" />
          <span className="hidden sm:inline">Draw</span>
        </button>
        <button
          type="button"
          onClick={() => onDrawToolChange("eraser")}
          className={`mode-btn ${drawTool === "eraser" ? "mode-btn-eraser-active" : ""}`}
          aria-pressed={drawTool === "eraser"}
          aria-label="Eraser"
        >
          <Eraser className="h-4 w-4" />
          <span className="hidden sm:inline">Erase</span>
        </button>
      </div>

      {drawTool === "brush" && (
        <>
          <div className="flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-accent-cyan" aria-hidden />
            {(Object.keys(BRUSH_COLORS) as BrushColor[]).map((c) => (
              <motion.button
                key={c}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => onColorChange(c)}
                className={`color-swatch ${color === c ? "color-swatch-active" : ""}`}
                style={{ backgroundColor: BRUSH_COLORS[c] }}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
              />
            ))}
          </div>

          <div className="flex items-center gap-1">
            {BRUSH_WIDTHS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onWidthChange(w)}
                className={`width-btn ${width === w ? "width-btn-active" : ""}`}
                aria-label={`Brush width ${w}`}
                aria-pressed={width === w}
              >
                <span
                  className="rounded-full bg-white/80"
                  style={{ width: w + 4, height: w + 4 }}
                />
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex rounded-full border border-white/10 p-0.5">
        <button
          type="button"
          onClick={() => onModeChange("hand")}
          className={`mode-btn ${mode === "hand" ? "mode-btn-active" : ""}`}
          aria-pressed={mode === "hand"}
        >
          <Hand className="h-4 w-4" />
          <span className="hidden sm:inline">Air</span>
        </button>
        <button
          type="button"
          onClick={() => onModeChange("touch")}
          className={`mode-btn ${mode === "touch" ? "mode-btn-active" : ""}`}
          aria-pressed={mode === "touch"}
        >
          <MousePointer2 className="h-4 w-4" />
          <span className="hidden sm:inline">Touch</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onClearCanvas}
        disabled={clearing}
        className="icon-btn flex items-center gap-1.5 text-accent-peach hover:text-accent-pink disabled:opacity-50"
        aria-label="Clear entire canvas"
      >
        <Trash2 className="h-4 w-4" />
        <span className="hidden text-xs sm:inline">
          {clearing ? "Clearing…" : "Clear all"}
        </span>
      </button>
    </div>
  );
}
