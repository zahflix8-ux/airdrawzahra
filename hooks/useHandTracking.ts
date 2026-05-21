"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mapHandToCanvas, smoothPoint } from "@/lib/hand-coords";
import { detectPinch } from "@/lib/pinch-detect";

const WASM_CDN =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const SMOOTH_FACTOR = 0.55;

export interface NormalizedPoint {
  x: number;
  y: number;
  confidence: number;
}

export interface HandFrameUpdate {
  tip: NormalizedPoint | null;
  isPinching: boolean;
  /** 0 = open hand, 1 = firm pinch */
  pinchStrength: number;
}

interface UseHandTrackingOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  cameraReady?: boolean;
  /** Called every processed frame — use for drawing (smoother than React state) */
  onFrame?: (update: HandFrameUpdate) => void;
}

export function useHandTracking({
  videoRef,
  enabled,
  cameraReady = false,
  onFrame,
}: UseHandTrackingOptions) {
  const [fingerTip, setFingerTip] = useState<NormalizedPoint | null>(null);
  const [isPinching, setIsPinching] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const landmarkerRef = useRef<{
    detectForVideo: (
      video: HTMLVideoElement,
      timestamp: number
    ) => { landmarks: { x: number; y: number; z: number }[][] };
    close: () => void;
  } | null>(null);
  const rafRef = useRef<number>(0);
  const lastVideoTimeRef = useRef(-1);
  const runningRef = useRef(false);
  const smoothRef = useRef<{ x: number; y: number } | null>(null);
  const pinchingRef = useRef(false);
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  const emitFrame = useCallback(
    (tip: NormalizedPoint | null, pinching: boolean, pinchStrength: number) => {
      setFingerTip(tip);
      setIsPinching(pinching);
      onFrameRef.current?.({ tip, isPinching: pinching, pinchStrength });
    },
    []
  );

  const processFrame = useCallback(() => {
    if (!runningRef.current) return;

    const video = videoRef.current;
    const landmarker = landmarkerRef.current;

    if (
      !video ||
      !landmarker ||
      video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      rafRef.current = requestAnimationFrame(processFrame);
      return;
    }

    if (video.currentTime === lastVideoTimeRef.current) {
      rafRef.current = requestAnimationFrame(processFrame);
      return;
    }

    lastVideoTimeRef.current = video.currentTime;

    try {
      const result = landmarker.detectForVideo(video, performance.now());

      if (result.landmarks.length > 0) {
        const hand = result.landmarks[0];
        const indexTip = hand[8];
        const thumbTip = hand[4];

        const mapped = mapHandToCanvas(indexTip.x, indexTip.y);
        const smoothed = smoothPoint(smoothRef.current, mapped, SMOOTH_FACTOR);
        smoothRef.current = smoothed;

        const { isPinching: pinching, strength } = detectPinch(
          hand,
          pinchingRef.current
        );
        pinchingRef.current = pinching;

        emitFrame(
          { x: smoothed.x, y: smoothed.y, confidence: 1 },
          pinching,
          strength
        );
      } else {
        smoothRef.current = null;
        pinchingRef.current = false;
        emitFrame(null, false, 0);
      }
    } catch {
      /* skip bad frames */
    }

    rafRef.current = requestAnimationFrame(processFrame);
  }, [videoRef, emitFrame]);

  useEffect(() => {
    if (!enabled || !cameraReady) {
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
      smoothRef.current = null;
      pinchingRef.current = false;
      emitFrame(null, false, 0);
      setReady(false);
      return;
    }

    let disposed = false;
    runningRef.current = false;
    lastVideoTimeRef.current = -1;
    smoothRef.current = null;
    pinchingRef.current = false;

    async function init() {
      try {
        const { FilesetResolver, HandLandmarker } = await import(
          "@mediapipe/tasks-vision"
        );

        const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.4,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });

        if (disposed) {
          landmarker.close();
          return;
        }

        landmarkerRef.current = landmarker;
        runningRef.current = true;
        setReady(true);
        setError(null);
        rafRef.current = requestAnimationFrame(processFrame);
      } catch {
        try {
          const { FilesetResolver, HandLandmarker } = await import(
            "@mediapipe/tasks-vision"
          );
          const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
          const landmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: MODEL_URL },
            runningMode: "VIDEO",
            numHands: 1,
          });

          if (disposed) {
            landmarker.close();
            return;
          }

          landmarkerRef.current = landmarker;
          runningRef.current = true;
          setReady(true);
          setError(null);
          rafRef.current = requestAnimationFrame(processFrame);
        } catch (e) {
          if (!disposed) {
            setError(
              e instanceof Error
                ? e.message
                : "Hand tracking failed to load"
            );
            setReady(false);
          }
        }
      }
    }

    init();

    return () => {
      disposed = true;
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
      lastVideoTimeRef.current = -1;
      smoothRef.current = null;
      pinchingRef.current = false;
      const lm = landmarkerRef.current;
      landmarkerRef.current = null;
      try {
        lm?.close();
      } catch {
        /* ignore */
      }
      setReady(false);
    };
  }, [enabled, cameraReady, processFrame, emitFrame]);

  return { fingerTip, isPinching, ready, error };
}
