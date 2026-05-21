/**
 * App-level drawing types — extends lib/types.ts with UI constants.
 */
export type {
  DrawingPoint,
  DrawingData,
  DrawingStroke,
  DrawTool,
  SavedDrawingRecord,
  DrawingRoomRecord,
} from "@/lib/types";

export { strokeToDrawingData, drawingDataToStroke } from "@/lib/types";

import type { DrawingPoint, DrawingStroke, DrawTool } from "@/lib/types";

export type Point = DrawingPoint;

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  width: number;
  tool: DrawTool;
  userId: string;
  userName: string;
  createdAt: number;
}

export function strokeFromDrawingStroke(s: DrawingStroke): Stroke {
  return {
    id: s.id,
    points: s.points,
    color: s.color,
    width: s.strokeWidth,
    tool: s.tool ?? "brush",
    userId: s.userId ?? "anonymous",
    userName: s.userName ?? "Guest",
    createdAt: s.timestamp,
  };
}

export function strokeToAppStroke(
  stroke: Omit<Stroke, "id">
): Omit<DrawingStroke, "id"> {
  return {
    points: stroke.points,
    color: stroke.color,
    strokeWidth: stroke.width,
    timestamp: stroke.createdAt,
    userName: stroke.userName,
    tool: stroke.tool,
    userId: stroke.userId,
  };
}

export interface LiveStroke extends Stroke {
  roomId: string;
}

export interface SavedDrawing {
  id: string;
  title: string;
  strokes: Stroke[];
  roomId: string;
  authorName: string;
  strokeCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface DrawingRoom {
  id: string;
  name: string;
  activeUsers: number;
  createdAt: number;
  lastActivityAt: number;
}

export type BrushColor = "peach" | "pink" | "cyan" | "white";

export const BRUSH_COLORS: Record<BrushColor, string> = {
  peach: "#ff8a65",
  pink: "#ff6b9d",
  cyan: "#4dd0e1",
  white: "#f5f5f7",
};

export const BRUSH_WIDTHS = [2, 4, 8, 14] as const;
export type BrushWidth = (typeof BRUSH_WIDTHS)[number];

export const ERASER_WIDTH = 32;
export const ERASER_COLOR = "#000000";
