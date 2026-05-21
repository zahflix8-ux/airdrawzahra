"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CameraOff } from "lucide-react";
import { shouldMirrorHandX } from "@/lib/hand-coords";

interface WebcamPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  active: boolean;
  /** Show visible PiP preview; when false, video stays hidden but active for tracking */
  showPreview?: boolean;
  onStreamReady?: () => void;
  onCameraReady?: (ready: boolean) => void;
  onError?: (message: string) => void;
}

export function WebcamPreview({
  videoRef,
  active,
  showPreview = true,
  onStreamReady,
  onCameraReady,
  onError,
}: WebcamPreviewProps) {
  const streamRef = useRef<MediaStream | null>(null);
  const [permission, setPermission] = useState<"idle" | "granted" | "denied">(
    "idle"
  );

  useEffect(() => {
    if (!active) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      onCameraReady?.(false);
      return;
    }

    let cancelled = false;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera not supported on this device");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.playsInline = true;
          video.muted = true;

          await new Promise<void>((resolve) => {
            const onReady = () => {
              video.removeEventListener("loadeddata", onReady);
              video.width = video.videoWidth;
              video.height = video.videoHeight;
              resolve();
            };
            if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
              video.width = video.videoWidth;
              video.height = video.videoHeight;
              resolve();
            } else {
              video.addEventListener("loadeddata", onReady);
            }
          });

          await video.play();
          setPermission("granted");
          onStreamReady?.();
          onCameraReady?.(video.videoWidth > 0 && video.videoHeight > 0);
        }
      } catch (err) {
        setPermission("denied");
        onCameraReady?.(false);
        const msg =
          err instanceof DOMException && err.name === "NotAllowedError"
            ? "Camera permission denied. Allow camera access in browser settings."
            : "Could not access camera. Check permissions and try again.";
        onError?.(msg);
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [active, videoRef, onStreamReady, onCameraReady, onError]);

  const mirror = shouldMirrorHandX() ? "-scale-x-100" : "";

  return (
    <>
      <video
        ref={videoRef}
        className={
          showPreview
            ? `absolute bottom-3 right-3 z-10 h-24 w-32 rounded-xl border border-white/15 object-cover shadow-lg sm:h-28 sm:w-40 ${mirror}`
            : `pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 ${mirror}`
        }
        playsInline
        muted
        aria-hidden
      />
      <AnimatePresence>
        {permission === "denied" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-charcoal-950/90 p-6"
          >
            <CameraOff className="h-10 w-10 text-accent-peach" />
            <p className="max-w-xs text-center text-sm text-white/70">
              Enable camera access to draw in the air with hand tracking.
            </p>
          </motion.div>
        )}
        {permission === "idle" && active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-charcoal-950/80"
          >
            <Camera className="h-8 w-8 animate-pulse text-accent-cyan" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
