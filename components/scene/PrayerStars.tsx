"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PrayerStar, SelectedStar } from "@/types";
import { emotionMeta } from "@/lib/emotions";

export default function PrayerStars({
  prayers,
  onSelect,
}: {
  prayers: PrayerStar[];
  onSelect: (star: SelectedStar) => void;
}) {
  return (
    <group>
      {prayers.map((prayer, index) => (
        <Prayer key={prayer.id} prayer={prayer} index={index} onSelect={onSelect} />
      ))}
    </group>
  );
}

function Prayer({
  prayer,
  index,
  onSelect,
}: {
  prayer: PrayerStar;
  index: number;
  onSelect: (star: SelectedStar) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const meta = emotionMeta[prayer.emotion];

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y =
        prayer.position[1] + Math.sin(clock.elapsedTime * 0.7 + index) * 0.22;
    }
  });

  return (
    <group
      ref={ref}
      position={prayer.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect({ kind: "prayer", data: prayer });
      }}
    >
      <mesh>
        <octahedronGeometry args={[0.3, 0]} />
        <meshBasicMaterial color={meta.color} />
      </mesh>
      <mesh scale={3.5}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshBasicMaterial
          color={meta.glow}
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
