import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
  deleteDoc,
  type Unsubscribe,
  type Timestamp,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import type { DrawingData } from "@/lib/types";
import type { DrawTool, Point, SavedDrawing, Stroke } from "@/types/drawing";
import { strokeToDrawingData } from "@/lib/types";

const DRAWINGS_COLLECTION = "drawings";
const ROOMS_COLLECTION = "rooms";

function strokeFromFirestore(
  id: string,
  data: Record<string, unknown>
): Stroke {
  const timestamp =
    typeof data.timestamp === "number"
      ? data.timestamp
      : typeof data.createdAt === "number"
        ? data.createdAt
        : (data.timestamp as Timestamp)?.toMillis?.() ??
          (data.createdAt as Timestamp)?.toMillis?.() ??
          Date.now();

  return {
    id,
    points: (data.points as Point[]) ?? [],
    color: (data.color as string) ?? "#ff6b9d",
    width: (data.strokeWidth as number) ?? (data.width as number) ?? 4,
    tool: (data.tool as DrawTool) ?? "brush",
    userId: (data.userId as string) ?? "anonymous",
    userName: (data.userName as string) ?? "Guest",
    createdAt: timestamp,
  };
}

function strokeToFirestorePayload(
  stroke: Omit<Stroke, "id">
): DrawingData & { tool: DrawTool; userId: string } {
  const base = strokeToDrawingData(stroke);
  return {
    ...base,
    tool: stroke.tool ?? "brush",
    userId: stroke.userId,
    userName: stroke.userName,
  };
}

export function subscribeToRoomStrokes(
  roomId: string,
  onStrokes: (strokes: Stroke[]) => void,
  onError?: (error: Error) => void
): Unsubscribe | null {
  const db = getDb();
  if (!db) {
    return null;
  }

  const strokesRef = collection(db, ROOMS_COLLECTION, roomId, "strokes");

  return onSnapshot(
    strokesRef,
    (snapshot) => {
      const strokes = snapshot.docs
        .map((d) => strokeFromFirestore(d.id, d.data()))
        .sort((a, b) => a.createdAt - b.createdAt);
      onStrokes(strokes);
    },
    (err) => onError?.(err as Error)
  );
}

export async function addStrokeToRoom(
  roomId: string,
  stroke: Omit<Stroke, "id">
): Promise<string | null> {
  const db = getDb();
  if (!db) {
    return null;
  }

  const strokesRef = collection(db, ROOMS_COLLECTION, roomId, "strokes");
  const payload = strokeToFirestorePayload(stroke);
  const docRef = await addDoc(strokesRef, {
    ...payload,
    width: stroke.width,
    createdAt: payload.timestamp,
  });

  await touchRoom(roomId);
  return docRef.id;
}

export async function touchRoom(roomId: string): Promise<void> {
  const db = getDb();
  if (!db) return;

  const roomRef = doc(db, ROOMS_COLLECTION, roomId);
  await setDoc(
    roomRef,
    {
      lastActivityAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteStrokeFromRoom(
  roomId: string,
  strokeId: string
): Promise<boolean> {
  const db = getDb();
  if (!db) return false;

  const strokeRef = doc(db, ROOMS_COLLECTION, roomId, "strokes", strokeId);
  await deleteDoc(strokeRef);
  return true;
}

export async function clearRoomStrokes(roomId: string): Promise<boolean> {
  const db = getDb();
  if (!db) return false;

  const strokesRef = collection(db, ROOMS_COLLECTION, roomId, "strokes");
  const snapshot = await getDocs(strokesRef);

  if (snapshot.empty) return true;

  const batch = writeBatch(db);
  snapshot.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  await touchRoom(roomId);
  return true;
}

export async function ensureRoom(
  roomId: string,
  name?: string
): Promise<void> {
  const db = getDb();
  if (!db) return;

  const roomRef = doc(db, ROOMS_COLLECTION, roomId);
  await setDoc(
    roomRef,
    {
      id: roomId,
      name: name ?? roomId,
      createdAt: serverTimestamp(),
      lastActivityAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveDrawingToGallery(
  drawing: Omit<SavedDrawing, "id" | "createdAt" | "updatedAt">
): Promise<string | null> {
  const db = getDb();
  if (!db) {
    return null;
  }

  const ref = collection(db, DRAWINGS_COLLECTION);
  const docRef = await addDoc(ref, {
    title: drawing.title,
    strokes: drawing.strokes,
    roomId: drawing.roomId,
    authorName: drawing.authorName,
    strokeCount: drawing.strokeCount,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function fetchSavedDrawings(
  maxResults = 24
): Promise<SavedDrawing[]> {
  const db = getDb();
  if (!db) {
    return [];
  }

  const ref = collection(db, DRAWINGS_COLLECTION);
  const q = query(ref, orderBy("createdAt", "desc"), limit(maxResults));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: (data.title as string) ?? "Untitled",
      strokes: (data.strokes as Stroke[]) ?? [],
      roomId: (data.roomId as string) ?? "",
      authorName: (data.authorName as string) ?? "Anonymous",
      strokeCount: (data.strokeCount as number) ?? 0,
      createdAt:
        (data.createdAt as Timestamp)?.toMillis?.() ?? Date.now(),
      updatedAt:
        (data.updatedAt as Timestamp)?.toMillis?.() ?? Date.now(),
    };
  });
}

export function subscribeToSavedDrawings(
  onDrawings: (drawings: SavedDrawing[]) => void,
  maxResults = 24
): Unsubscribe | null {
  const db = getDb();
  if (!db) {
    return null;
  }

  const ref = collection(db, DRAWINGS_COLLECTION);
  const q = query(ref, orderBy("createdAt", "desc"), limit(maxResults));

  return onSnapshot(q, (snapshot) => {
    const drawings = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: (data.title as string) ?? "Untitled",
        strokes: (data.strokes as Stroke[]) ?? [],
        roomId: (data.roomId as string) ?? "",
        authorName: (data.authorName as string) ?? "Anonymous",
        strokeCount: (data.strokeCount as number) ?? 0,
        createdAt:
          (data.createdAt as Timestamp)?.toMillis?.() ?? Date.now(),
        updatedAt:
          (data.updatedAt as Timestamp)?.toMillis?.() ?? Date.now(),
      };
    });
    onDrawings(drawings);
  });
}
