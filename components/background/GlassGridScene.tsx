"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";
import { NeonStrokeLines } from "@/components/background/NeonStrokeLines";
import type { Stroke } from "@/types/drawing";

function GlassGrid() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.elapsedTime * 0.04;
    }
  });

  const cells: [number, number, number][] = [];
  for (let x = -4; x <= 4; x += 2) {
    for (let z = -4; z <= 4; z += 2) {
      cells.push([x, -1.5 + ((x + z) % 3) * 0.15, z]);
    }
  }

  return (
    <group ref={group}>
      {cells.map(([x, y, z], i) => (
        <Float
          key={i}
          speed={1.2}
          rotationIntensity={0.15}
          floatIntensity={0.4}
        >
          <mesh position={[x, y, z]}>
            <boxGeometry args={[0.55, 0.55, 0.55]} />
            <meshPhysicalMaterial
              color="#1a1a28"
              transparent
              opacity={0.4}
              metalness={0.85}
              roughness={0.12}
              transmission={0.6}
              thickness={0.5}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function SceneContent({ strokes }: { strokes: Stroke[] }) {
  return (
    <>
      <color attach="background" args={["#050508"]} />
      <fog attach="fog" args={["#050508", 6, 22]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[4, 6, 4]} intensity={1.2} color="#ff6b9d" />
      <pointLight position={[-5, 3, -3]} intensity={0.9} color="#4dd0e1" />
      <pointLight position={[0, -2, 6]} intensity={0.5} color="#ff8a65" />
      <GlassGrid />
      <NeonStrokeLines strokes={strokes} />
    </>
  );
}

export function GlassGridScene({ strokes }: { strokes: Stroke[] }) {
  return (
    <div className="scene-3d fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 1.5, 11], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <SceneContent strokes={strokes} />
      </Canvas>
    </div>
  );
}
