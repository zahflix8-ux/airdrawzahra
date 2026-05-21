import type { Point, Stroke } from "@/types/drawing";

const MIN_POINT_DIST = 0.0008;

export function interpolatePoints(from: Point, to: Point): Point[] {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  if (dist < MIN_POINT_DIST) return [to];

  const steps = Math.max(2, Math.ceil(dist / MIN_POINT_DIST));
  const points: Point[] = [];

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    points.push({
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
    });
  }

  return points;
}

function drawSmoothPath(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  width: number,
  height: number
): void {
  if (points.length < 2) return;

  const toPx = (p: Point) => ({ x: p.x * width, y: p.y * height });
  const first = toPx(points[0]);
  ctx.moveTo(first.x, first.y);

  if (points.length === 2) {
    const second = toPx(points[1]);
    ctx.lineTo(second.x, second.y);
    return;
  }

  for (let i = 1; i < points.length - 1; i++) {
    const curr = toPx(points[i]);
    const next = toPx(points[i + 1]);
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }

  const last = toPx(points[points.length - 1]);
  ctx.lineTo(last.x, last.y);
}

function strokeNeon(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  lineWidth: number,
  width: number,
  height: number
): void {
  if (points.length < 2) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalCompositeOperation = "source-over";

  ctx.shadowBlur = lineWidth * 4;
  ctx.shadowColor = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  drawSmoothPath(ctx, points, width, height);
  ctx.stroke();

  ctx.shadowBlur = lineWidth * 1.5;
  ctx.lineWidth = lineWidth * 0.55;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  drawSmoothPath(ctx, points, width, height);
  ctx.stroke();

  ctx.restore();
}

export function drawStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;

    if (stroke.tool === "eraser") {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = stroke.width;
      ctx.beginPath();
      drawSmoothPath(ctx, stroke.points, width, height);
      ctx.stroke();
      ctx.restore();
    } else {
      strokeNeon(ctx, stroke.points, stroke.color, stroke.width, width, height);
    }
  }
}

export function drawCurrentStroke(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  lineWidth: number,
  width: number,
  height: number,
  tool: "brush" | "eraser" = "brush"
): void {
  if (points.length < 2) return;

  if (tool === "eraser") {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    drawSmoothPath(ctx, points, width, height);
    ctx.stroke();
    ctx.restore();
    return;
  }

  strokeNeon(ctx, points, color, lineWidth, width, height);
}

/** Map normalized 0–1 coords to 3D plane positions */
export function pointsTo3D(
  points: Point[],
  scale = 8,
  depth = 0
): [number, number, number][] {
  return points.map((p) => [
    (p.x - 0.5) * scale,
    (0.5 - p.y) * scale * 0.6,
    depth,
  ]);
}
