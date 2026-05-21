/**
 * Hand → canvas coordinate mapping aligned with the webcam preview.
 * Desktop front cameras are usually NOT mirrored; mobile usually ARE.
 */

function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry/i.test(
    navigator.userAgent
  );
}

/** Desktop: flip X to match CSS-mirrored preview. Mobile: use raw X (stream already mirrored). */
export function shouldMirrorHandX(): boolean {
  return !isMobileDevice();
}

export function mapHandToCanvas(rawX: number, rawY: number): { x: number; y: number } {
  const x = shouldMirrorHandX() ? 1 - rawX : rawX;

  return {
    x: Math.min(1, Math.max(0, x)),
    y: Math.min(1, Math.max(0, rawY)),
  };
}

export function smoothPoint(
  current: { x: number; y: number } | null,
  target: { x: number; y: number },
  factor: number
): { x: number; y: number } {
  if (!current) return { ...target };
  return {
    x: current.x + (target.x - current.x) * factor,
    y: current.y + (target.y - current.y) * factor,
  };
}
