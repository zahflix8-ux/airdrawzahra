"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type * as THREE from "three";
import { pointsTo3D } from "@/lib/canvas-utils";
import type { Stroke } from "@/types/drawing";

function NeonLine({ stroke, index }: { stroke: Stroke; index: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const depth = -2 - (index % 5) * 0.4 + Math.sin(index * 0.7) * 0.3;

  const points = useMemo(() => {
    const pts = pointsTo3D(stroke.points, 9, depth);
    return pts as [number, number, number][];
  }, [stroke.points, depth]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.35 + index * 0.5) * 0.08;
  });

  if (points.length < 2) return null;

  return (
    <group ref={groupRef}>
      <Line
        points={points}
        color={stroke.color}
        lineWidth={1.5}
        transparent
        opacity={0.4}
      />
    </group>
  );
}

export function NeonStrokeLines({ strokes }: { strokes: Stroke[] }) {
  return (
    <group>
      {strokes.map((stroke, i) => (
        <NeonLine key={`${stroke.id}-${i}`} stroke={stroke} index={i} />
      ))}
    </group>
  );
}
