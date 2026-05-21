/** Normalized landmark from MediaPipe */
interface Landmark {
  x: number;
  y: number;
  z: number;
}

const PINCH_ON_RATIO = 0.48;
const PINCH_OFF_RATIO = 0.62;
const MIN_HAND_SIZE = 0.08;

/**
 * Hand-size-normalized pinch detection.
 * Sensitive when pinching (easy to start), strict when releasing (must open fingers).
 */
export function detectPinch(
  hand: Landmark[],
  wasPinching: boolean
): { isPinching: boolean; strength: number; ratio: number } {
  const indexTip = hand[8];
  const thumbTip = hand[4];
  const wrist = hand[0];
  const middleBase = hand[9];

  const handSize = Math.max(
    MIN_HAND_SIZE,
    Math.hypot(middleBase.x - wrist.x, middleBase.y - wrist.y)
  );

  const pinchDist = Math.hypot(
    indexTip.x - thumbTip.x,
    indexTip.y - thumbTip.y,
    (indexTip.z - thumbTip.z) * 2.5
  );

  const ratio = pinchDist / handSize;

  let isPinching = wasPinching;
  if (!isPinching && ratio < PINCH_ON_RATIO) isPinching = true;
  else if (isPinching && ratio > PINCH_OFF_RATIO) isPinching = false;

  const strength = Math.min(1, Math.max(0, 1 - ratio / PINCH_OFF_RATIO));

  return { isPinching, strength, ratio };
}
