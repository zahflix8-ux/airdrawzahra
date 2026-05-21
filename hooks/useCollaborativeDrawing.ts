"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  addStrokeToRoom,
  clearRoomStrokes,
  deleteStrokeFromRoom,
  ensureRoom,
  subscribeToRoomStrokes,
} from "@/lib/firestore/drawings";
import { getDisplayName, getOrCreateUserId } from "@/lib/user-session";
import { isFirebaseConfigured } from "@/lib/firebase";
import { interpolatePoints } from "@/lib/canvas-utils";
import type { DrawTool, Point, Stroke } from "@/types/drawing";

interface UseCollaborativeDrawingOptions {
  roomId: string;
  enabled?: boolean;
}

export function useCollaborativeDrawing({
  roomId,
  enabled = true,
}: UseCollaborativeDrawingOptions) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const localStrokesRef = useRef<Stroke[]>([]);
  const undoStackRef = useRef<string[]>([]);
  const pendingStrokeRef = useRef<{
    points: Point[];
    color: string;
    width: number;
    tool: DrawTool;
  } | null>(null);

  const firebaseReady = isFirebaseConfigured();
  const userId = getOrCreateUserId();

  useEffect(() => {
    if (!enabled || !firebaseReady || !roomId) {
      setConnected(false);
      return;
    }

    let cancelled = false;

    ensureRoom(roomId).catch(() => {
      if (!cancelled) setError("Could not join room");
    });

    const unsubscribe = subscribeToRoomStrokes(
      roomId,
      (remoteStrokes) => {
        if (!cancelled) {
          setStrokes(remoteStrokes);
          setConnected(true);
          setError(null);
        }
      },
      (err) => {
        if (!cancelled) {
          setError(err.message);
          setConnected(false);
        }
      }
    );

    if (!unsubscribe) {
      setError("Firebase not configured");
      setConnected(false);
      return;
    }

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [roomId, enabled, firebaseReady]);

  const beginStroke = useCallback(
    (color: string, width: number, tool: DrawTool = "brush") => {
      pendingStrokeRef.current = { points: [], color, width, tool };
    },
    []
  );

  const extendStroke = useCallback((point: Point) => {
    const pending = pendingStrokeRef.current;
    if (!pending) return;
    const last = pending.points[pending.points.length - 1];
    if (!last) {
      pending.points.push(point);
      return;
    }
    const dist = Math.hypot(last.x - point.x, last.y - point.y);
    if (dist < 0.0003) return;
    pending.points.push(...interpolatePoints(last, point));
  }, []);

  const commitStroke = useCallback(async (): Promise<string | null> => {
    const pending = pendingStrokeRef.current;
    pendingStrokeRef.current = null;

    if (!pending || pending.points.length < 2) return null;

    const stroke: Omit<Stroke, "id"> = {
      points: pending.points,
      color: pending.color,
      width: pending.width,
      tool: pending.tool,
      userId,
      userName: getDisplayName(),
      createdAt: Date.now(),
    };

    if (firebaseReady && enabled) {
      const id = await addStrokeToRoom(roomId, stroke);
      if (id) undoStackRef.current.push(id);
      return id;
    }

    const localStroke: Stroke = { ...stroke, id: `local_${Date.now()}` };
    localStrokesRef.current = [...localStrokesRef.current, localStroke];
    undoStackRef.current.push(localStroke.id);
    setStrokes(localStrokesRef.current);
    return localStroke.id;
  }, [roomId, enabled, firebaseReady, userId]);

  const cancelStroke = useCallback(() => {
    pendingStrokeRef.current = null;
  }, []);

  const undoLastStroke = useCallback(async (): Promise<boolean> => {
    const myStrokes = strokes.filter((s) => s.userId === userId);
    const lastMine =
      undoStackRef.current.pop() ??
      myStrokes[myStrokes.length - 1]?.id;

    if (!lastMine) return false;

    if (firebaseReady && enabled && !lastMine.startsWith("local_")) {
      await deleteStrokeFromRoom(roomId, lastMine);
      return true;
    }

    localStrokesRef.current = localStrokesRef.current.filter(
      (s) => s.id !== lastMine
    );
    setStrokes(localStrokesRef.current);
    return true;
  }, [strokes, userId, roomId, enabled, firebaseReady]);

  const clearCanvas = useCallback(async (): Promise<boolean> => {
    setClearing(true);
    pendingStrokeRef.current = null;
    undoStackRef.current = [];
    localStrokesRef.current = [];

    let ok = false;
    if (firebaseReady && enabled) {
      ok = await clearRoomStrokes(roomId);
      if (ok) setStrokes([]);
    } else {
      setStrokes([]);
      ok = true;
    }

    setClearing(false);
    return ok;
  }, [roomId, enabled, firebaseReady]);

  return {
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
  };
}
