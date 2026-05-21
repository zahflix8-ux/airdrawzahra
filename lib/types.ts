/**
 * Core drawing data structures for Firestore and the canvas.
 */

export interface DrawingPoint {
  x: number;
  y: number;
}

/** Base stroke/document shape stored in Firebase */
export interface DrawingData {
  points: DrawingPoint[];
  color: string;
  strokeWidth: number;
  timestamp: number;
  userName?: string;
}

export type DrawTool = "brush" | "eraser";

/** Full stroke with app metadata (Firestore document) */
export interface DrawingStroke extends DrawingData {
  id: string;
  tool?: DrawTool;
  userId?: string;
}

export interface SavedDrawingRecord {
  id: string;
  title: string;
  strokes: DrawingStroke[];
  roomId: string;
  authorName: string;
  strokeCount: number;
  timestamp: number;
  updatedAt: number;
}

export interface DrawingRoomRecord {
  id: string;
  name: string;
  createdAt: number;
  lastActivityAt: number;
}

/** Convert app stroke fields ↔ DrawingData for Firestore */
export function strokeToDrawingData(stroke: {
  points: DrawingPoint[];
  color: string;
  width: number;
  createdAt: number;
  userName?: string;
  tool?: DrawTool;
  userId?: string;
}): DrawingData & { tool?: DrawTool; userId?: string } {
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

export function drawingDataToStroke(
  id: string,
  data: DrawingData & { tool?: DrawTool; userId?: string }
): DrawingStroke {
  return {
    id,
    points: data.points,
    color: data.color,
    strokeWidth: data.strokeWidth,
    timestamp: data.timestamp,
    userName: data.userName,
    tool: data.tool,
    userId: data.userId,
  };
}
