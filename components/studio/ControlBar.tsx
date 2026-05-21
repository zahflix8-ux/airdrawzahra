"use client";

import {
  Camera,
  CameraOff,
  Palette,
  Square,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  BRUSH_COLORS,
  BRUSH_WIDTHS,
  type BrushColor,
  type BrushWidth,
} from "@/types/drawing";

interface ControlBarProps {
  color: BrushColor;
  width: BrushWidth;
  showWebcam: boolean;
  isDrawing: boolean;
  clearing: boolean;
  onColorChange: (c: BrushColor) => void;
  onWidthChange: (w: BrushWidth) => void;
  onClear: () => void;
  onUndo: () => void;
  onStopDrawing: () => void;
  onToggleWebcam: () => void;
}

export function ControlBar({
  color,
  width,
  showWebcam,
  isDrawing,
  clearing,
  onColorChange,
  onWidthChange,
  onClear,
  onUndo,
  onStopDrawing,
  onToggleWebcam,
}: ControlBarProps) {
  return (
    <div className="control-bar flex flex-wrap items-center gap-2 sm:gap-3">
      <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1 backdrop-blur-md">
        <Palette className="ml-1 h-3.5 w-3.5 text-accent-cyan" aria-hidden />
        {(Object.keys(BRUSH_COLORS) as BrushColor[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onColorChange(c)}
            className={`color-swatch ${color === c ? "color-swatch-active" : ""}`}
            style={{ backgroundColor: BRUSH_COLORS[c] }}
            aria-label={`Color ${c}`}
            aria-pressed={color === c}
          />
        ))}
      </div>

      <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-black/30 p-1 backdrop-blur-md">
        {BRUSH_WIDTHS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => onWidthChange(w)}
            className={`width-btn ${width === w ? "width-btn-active" : ""}`}
            aria-pressed={width === w}
          >
            <span
              className="rounded-full bg-white/80"
              style={{ width: w + 4, height: w + 4 }}
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onStopDrawing}
        disabled={!isDrawing}
        className="control-chip control-chip-pink"
        title="Stop drawing"
      >
        <Square className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Stop</span>
      </button>

      <button
        type="button"
        onClick={onUndo}
        className="control-chip"
        title="Undo last stroke"
      >
        <Undo2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Undo</span>
      </button>

      <button
        type="button"
        onClick={onClear}
        disabled={clearing}
        className="control-chip control-chip-peach"
        title="Clear canvas"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{clearing ? "…" : "Clear"}</span>
      </button>

      <button
        type="button"
        onClick={onToggleWebcam}
        className="control-chip"
        title={showWebcam ? "Hide webcam" : "Show webcam"}
      >
        {showWebcam ? (
          <CameraOff className="h-3.5 w-3.5" />
        ) : (
          <Camera className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">Cam</span>
      </button>
    </div>
  );
}
