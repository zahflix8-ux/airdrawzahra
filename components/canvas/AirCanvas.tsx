"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Save, Users, Wifi, WifiOff } from "lucide-react";
import { DrawingCanvas } from "@/components/canvas/DrawingCanvas";
import { ToolPalette } from "@/components/canvas/ToolPalette";
import { WebcamPreview } from "@/components/canvas/WebcamPreview";
import { NeonButton } from "@/components/ui/NeonButton";
import { useCollaborativeDrawing } from "@/hooks/useCollaborativeDrawing";
import { useHandTracking, type HandFrameUpdate } from "@/hooks/useHandTracking";
import { interpolatePoints } from "@/lib/canvas-utils";
import { saveDrawingToGallery } from "@/lib/firestore/drawings";
import { getDisplayName, setUserName } from "@/lib/user-session";
import {
  BRUSH_COLORS,
  ERASER_COLOR,
  ERASER_WIDTH,
  type BrushColor,
  type BrushWidth,
  type DrawTool,
  type Point,
} from "@/types/drawing";

interface AirCanvasProps {
  roomId: string;
  userName: string;
  onSaved?: () => void;
}

export function AirCanvas({ roomId, userName, onSaved }: AirCanvasProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef(false);
  const drawToolRef = useRef<DrawTool>("brush");

  const [color, setColor] = useState<BrushColor>("pink");
  const [width, setWidth] = useState<BrushWidth>(4);
  const [drawTool, setDrawTool] = useState<DrawTool>("brush");
  const [mode, setMode] = useState<"hand" | "touch">("hand");
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [pinchStrength, setPinchStrength] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const brushColor = BRUSH_COLORS[color];
  const handMode = mode === "hand";
  const isErasing = drawTool === "eraser";
  const activeColor = isErasing ? ERASER_COLOR : brushColor;
  const activeWidth = isErasing ? ERASER_WIDTH : width;

  useEffect(() => {
    drawToolRef.current = drawTool;
  }, [drawTool]);

  const {
    strokes,
    connected,
    error,
    clearing,
    firebaseReady,
    beginStroke,
    extendStroke,
    commitStroke,
    cancelStroke,
    clearCanvas,
  } = useCollaborativeDrawing({ roomId, enabled: true });

  useEffect(() => {
    if (!handMode) setCameraReady(false);
  }, [handMode]);

  useEffect(() => {
    setUserName(userName);
  }, [userName]);

  const startDrawing = useCallback(
    (point: Point) => {
      const tool = drawToolRef.current;
      drawingRef.current = true;
      beginStroke(
        tool === "eraser" ? ERASER_COLOR : brushColor,
        tool === "eraser" ? ERASER_WIDTH : width,
        tool
      );
      setCurrentPoints([point]);
      extendStroke(point);
    },
    [beginStroke, brushColor, width, extendStroke]
  );

  const continueDrawing = useCallback(
    (point: Point) => {
      if (!drawingRef.current) return;
      extendStroke(point);
      setCurrentPoints((prev) => {
        const last = prev[prev.length - 1];
        if (!last) return [point];
        const dist = Math.hypot(last.x - point.x, last.y - point.y);
        if (dist < 0.0003) return prev;
        return [...prev, ...interpolatePoints(last, point)];
      });
    },
    [extendStroke]
  );

  const finishStroke = useCallback(async () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setCurrentPoints([]);
    await commitStroke();
  }, [commitStroke]);

  const finishStrokeRef = useRef(finishStroke);
  useEffect(() => {
    finishStrokeRef.current = finishStroke;
  }, [finishStroke]);

  const handleHandFrame = useCallback(
    ({ tip, isPinching: pinching, pinchStrength: strength }: HandFrameUpdate) => {
      if (!handMode) return;

      setPinchStrength(strength);

      if (!tip) {
        if (drawingRef.current) void finishStrokeRef.current();
        return;
      }

      if (!pinching) {
        if (drawingRef.current) void finishStrokeRef.current();
        return;
      }

      if (!drawingRef.current) {
        startDrawing({ x: tip.x, y: tip.y });
      } else {
        continueDrawing({ x: tip.x, y: tip.y });
      }
    },
    [handMode, startDrawing, continueDrawing]
  );

  const {
    fingerTip,
    isPinching,
    ready: handReady,
    error: handError,
  } = useHandTracking({
    videoRef,
    enabled: handMode,
    cameraReady: handMode && cameraReady,
    onFrame: handleHandFrame,
  });

  const handlePointerDown = useCallback(
    (clientX: number, clientY: number) => {
      if (handMode) return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      startDrawing({
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      });
    },
    [handMode, startDrawing]
  );

  const handlePointerMove = useCallback(
    (clientX: number, clientY: number) => {
      if (handMode || !drawingRef.current) return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      continueDrawing({
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      });
    },
    [handMode, continueDrawing]
  );

  const handleClearCanvas = async () => {
    if (drawingRef.current) {
      drawingRef.current = false;
      cancelStroke();
      setCurrentPoints([]);
    }
    const ok = await clearCanvas();
    setSaveMessage(ok ? "Canvas cleared." : "Could not clear canvas.");
  };

  const handleSave = async () => {
    if (strokes.length === 0) {
      setSaveMessage("Draw something first!");
      return;
    }
    setSaving(true);
    setSaveMessage(null);
    const id = await saveDrawingToGallery({
      title: `Mark in ${roomId}`,
      strokes,
      roomId,
      authorName: getDisplayName(),
      strokeCount: strokes.length,
    });
    setSaving(false);
    if (id) {
      setSaveMessage("Saved to gallery!");
      onSaved?.();
    } else if (!firebaseReady) {
      setSaveMessage("Connect Firebase to save.");
    } else {
      setSaveMessage("Save failed. Try again.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToolPalette
          color={color}
          width={width}
          mode={mode}
          drawTool={drawTool}
          clearing={clearing}
          onColorChange={setColor}
          onWidthChange={setWidth}
          onModeChange={setMode}
          onDrawToolChange={setDrawTool}
          onClearCanvas={handleClearCanvas}
        />

        <div className="flex items-center gap-3">
          <span
            className={`flex items-center gap-1.5 text-xs ${
              connected ? "text-accent-cyan" : "text-white/40"
            }`}
          >
            {connected ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            {connected ? "Live" : firebaseReady ? "Connecting…" : "Offline"}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-white/50">
            <Users className="h-3.5 w-3.5" />
            {roomId}
          </span>
          <NeonButton
            variant="cyan"
            size="sm"
            onClick={handleSave}
            disabled={saving}
          >
            <Save className="mr-1.5 inline h-3.5 w-3.5" />
            {saving ? "Saving…" : "Save mark"}
          </NeonButton>
        </div>
      </div>

      {(error || handError) && (
        <p className="text-xs text-accent-peach" role="alert">
          {error || handError}
        </p>
      )}
      {saveMessage && (
        <p className="text-xs text-accent-cyan" role="status">
          {saveMessage}
        </p>
      )}

      <div
        ref={containerRef}
        className="canvas-stage relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-video"
        onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
        onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
        onMouseUp={() => void finishStroke()}
        onMouseLeave={() => void finishStroke()}
        onTouchStart={(e) => {
          if (handMode) return;
          e.preventDefault();
          const t = e.touches[0];
          const el = containerRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          startDrawing({
            x: (t.clientX - rect.left) / rect.width,
            y: (t.clientY - rect.top) / rect.height,
          });
        }}
        onTouchMove={(e) => {
          if (handMode) return;
          e.preventDefault();
          const t = e.touches[0];
          const el = containerRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          continueDrawing({
            x: (t.clientX - rect.left) / rect.width,
            y: (t.clientY - rect.top) / rect.height,
          });
        }}
        onTouchEnd={() => void finishStroke()}
      >
        {handMode && (
          <WebcamPreview
            videoRef={videoRef}
            active={handMode}
            onCameraReady={setCameraReady}
          />
        )}

        <div className="canvas-grid absolute inset-0" aria-hidden />

        <DrawingCanvas
          strokes={strokes}
          currentPoints={currentPoints}
          currentColor={activeColor}
          currentWidth={activeWidth}
          currentTool={drawTool}
        />

        {handMode && fingerTip && (
          <div
            className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[left,top,width,height,background-color,box-shadow,border-color] duration-75 ease-out ${
              isPinching
                ? isErasing
                  ? "border-accent-peach bg-accent-peach/30"
                  : "border-white/90"
                : "border-white/30 border-dashed"
            }`}
            style={{
              left: `${fingerTip.x * 100}%`,
              top: `${fingerTip.y * 100}%`,
              width: isPinching
                ? isErasing
                  ? ERASER_WIDTH + 8
                  : width + 12
                : 20,
              height: isPinching
                ? isErasing
                  ? ERASER_WIDTH + 8
                  : width + 12
                : 20,
              backgroundColor: isPinching
                ? isErasing
                  ? "rgba(255,138,101,0.35)"
                  : brushColor
                : `rgba(255,107,157,${0.15 + pinchStrength * 0.25})`,
              boxShadow: isPinching
                ? isErasing
                  ? "0 0 28px rgba(255,138,101,0.7)"
                  : `0 0 24px ${brushColor}`
                : "0 0 12px rgba(255,107,157,0.4)",
            }}
          />
        )}

        {handMode && handReady && (
          <div
            className={`absolute bottom-3 left-3 rounded-lg px-2.5 py-1 text-xs font-medium ${
              isPinching
                ? isErasing
                  ? "bg-accent-peach/20 text-accent-peach"
                  : "bg-accent-pink/20 text-accent-pink"
                : "bg-black/50 text-white/50"
            }`}
          >
            {isPinching
              ? isErasing
                ? "Pinch — erasing"
                : "Pinch — drawing"
              : "Pinch thumb + index to start"}
          </div>
        )}

        {handMode && !handReady && (
          <div className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-2 py-1 text-xs text-white/60">
            Loading hand tracking…
          </div>
        )}
      </div>

      <p className="text-center text-xs text-white/40">
        {handMode
          ? isErasing
            ? "Pinch to erase · Open hand to stop"
            : "Pinch thumb & index to draw · Open hand to stop"
          : isErasing
            ? "Drag to erase on canvas"
            : "Drag on the canvas to draw with touch or mouse"}
      </p>
    </div>
  );
}
