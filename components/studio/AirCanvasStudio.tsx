"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Sparkles, Wifi, WifiOff } from "lucide-react";
import { DrawingCanvas } from "@/components/canvas/DrawingCanvas";
import { WebcamPreview } from "@/components/canvas/WebcamPreview";
import { ConfettiBurst } from "@/components/effects/ConfettiBurst";
import { ControlBar } from "@/components/studio/ControlBar";
import { SaveMarkModal } from "@/components/studio/SaveMarkModal";
import { NeonButton } from "@/components/ui/NeonButton";
import { useCollaborativeDrawing } from "@/hooks/useCollaborativeDrawing";
import { useHandTracking, type HandFrameUpdate } from "@/hooks/useHandTracking";
import { interpolatePoints } from "@/lib/canvas-utils";
import { saveDrawingToGallery } from "@/lib/firestore/drawings";
import { getDisplayName, setUserName } from "@/lib/user-session";
import {
  BRUSH_COLORS,
  type BrushColor,
  type BrushWidth,
  type Point,
} from "@/types/drawing";

const DEFAULT_ROOM = "studio";

interface AirCanvasStudioProps {
  onSaved?: () => void;
}

export function AirCanvasStudio({ onSaved }: AirCanvasStudioProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef(false);

  const [color, setColor] = useState<BrushColor>("pink");
  const [width, setWidth] = useState<BrushWidth>(4);
  const [showWebcam, setShowWebcam] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [pinchStrength, setPinchStrength] = useState(0);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [artistName, setArtistName] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const brushColor = BRUSH_COLORS[color];
  const roomId = DEFAULT_ROOM;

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
    undoLastStroke,
    clearCanvas,
  } = useCollaborativeDrawing({ roomId, enabled: true });

  useEffect(() => {
    setArtistName(getDisplayName());
  }, []);

  const startDrawing = useCallback(
    (point: Point) => {
      drawingRef.current = true;
      setIsDrawing(true);
      beginStroke(brushColor, width, "brush");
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
        if (Math.hypot(last.x - point.x, last.y - point.y) < 0.0003) {
          return prev;
        }
        return [...prev, ...interpolatePoints(last, point)];
      });
    },
    [extendStroke]
  );

  const finishStroke = useCallback(async () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setIsDrawing(false);
    setCurrentPoints([]);
    await commitStroke();
  }, [commitStroke]);

  const finishStrokeRef = useRef(finishStroke);
  useEffect(() => {
    finishStrokeRef.current = finishStroke;
  }, [finishStroke]);

  const handleHandFrame = useCallback(
    ({ tip, isPinching: pinching, pinchStrength: strength }: HandFrameUpdate) => {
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
    [startDrawing, continueDrawing]
  );

  const { fingerTip, isPinching, ready: handReady, error: handError } =
    useHandTracking({
      videoRef,
      enabled: true,
      cameraReady,
      onFrame: handleHandFrame,
    });

  const handleSaveMark = async () => {
    const name = artistName.trim() || "Guest";
    setUserName(name);
    setSaving(true);

    const id = await saveDrawingToGallery({
      title: `${name}'s Mark`,
      strokes,
      roomId,
      authorName: name,
      strokeCount: strokes.length,
    });

    setSaving(false);
    setSaveModalOpen(false);

    if (id) {
      setConfetti(true);
      setStatusMsg("Your mark is saved in the gallery!");
      onSaved?.();
    } else if (!firebaseReady) {
      setStatusMsg("Connect Firebase to save your mark.");
    } else {
      setStatusMsg("Save failed. Try again.");
    }
  };

  const handleClear = async () => {
    if (drawingRef.current) {
      drawingRef.current = false;
      cancelStroke();
      setCurrentPoints([]);
    }
    await clearCanvas();
    setStatusMsg("Canvas cleared.");
  };

  return (
    <>
      <ConfettiBurst
        active={confetti}
        onDone={() => setConfetti(false)}
      />

      <SaveMarkModal
        open={saveModalOpen}
        name={artistName}
        saving={saving}
        onNameChange={setArtistName}
        onSave={handleSaveMark}
        onClose={() => setSaveModalOpen(false)}
      />

      <section id="canvas" className="relative mx-auto max-w-6xl px-3 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <ControlBar
            color={color}
            width={width}
            showWebcam={showWebcam}
            isDrawing={isDrawing}
            clearing={clearing}
            onColorChange={setColor}
            onWidthChange={setWidth}
            onClear={handleClear}
            onUndo={() => void undoLastStroke()}
            onStopDrawing={() => void finishStroke()}
            onToggleWebcam={() => setShowWebcam((v) => !v)}
          />

          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1 text-xs ${
                connected ? "text-accent-cyan" : "text-white/35"
              }`}
            >
              {connected ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {connected ? "Live" : "Offline"}
            </span>
            <NeonButton
              variant="cyan"
              size="sm"
              onClick={() => setSaveModalOpen(true)}
            >
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
              Save My Mark
            </NeonButton>
          </div>
        </div>

        {(error || handError || cameraError) && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-3 flex items-center gap-2 text-xs text-accent-peach"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {cameraError || error || handError}
          </motion.p>
        )}

        {statusMsg && (
          <p className="mb-3 text-xs text-accent-cyan" role="status">
            {statusMsg}
          </p>
        )}

        <div
          ref={containerRef}
          className="canvas-stage studio-canvas relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-video"
        >
          <WebcamPreview
            videoRef={videoRef}
            active
            showPreview={showWebcam}
            onCameraReady={setCameraReady}
            onError={setCameraError}
          />

          <div className="canvas-vignette absolute inset-0 pointer-events-none" />

          <DrawingCanvas
            strokes={strokes}
            currentPoints={currentPoints}
            currentColor={brushColor}
            currentWidth={width}
            currentTool="brush"
          />

          {fingerTip && (
            <div
              className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all duration-75 ${
                isPinching
                  ? "border-white scale-100"
                  : "border-dashed border-white/40 scale-90"
              }`}
              style={{
                left: `${fingerTip.x * 100}%`,
                top: `${fingerTip.y * 100}%`,
                width: isPinching ? width + 14 : 22,
                height: isPinching ? width + 14 : 22,
                backgroundColor: isPinching
                  ? brushColor
                  : `rgba(255,107,157,${0.12 + pinchStrength * 0.3})`,
                boxShadow: isPinching
                  ? `0 0 32px ${brushColor}, 0 0 64px ${brushColor}66`
                  : "0 0 16px rgba(255,107,157,0.5)",
              }}
            />
          )}

          <div
            className={`absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 sm:left-auto sm:right-3 sm:max-w-xs ${
              showWebcam ? "sm:bottom-auto sm:top-3" : ""
            }`}
          >
            <div
              className={`rounded-lg px-2.5 py-1 text-xs font-medium backdrop-blur-md ${
                isPinching
                  ? "bg-accent-pink/25 text-accent-pink"
                  : "bg-black/50 text-white/55"
              }`}
            >
              {!handReady
                ? "Loading hand tracking…"
                : isPinching
                  ? "Pinch — drawing"
                  : "Pinch to draw · Open hand to stop"}
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
