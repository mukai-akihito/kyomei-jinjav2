"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Emotion } from "@/types";

const palettes: Record<Emotion, [string, string]> = {
  joy: ["#f0c765", "#8bd8d0"],
  hope: ["#8bdcff", "#efd58a"],
  anxiety: ["#4f55bb", "#8f55c7"],
  anger: ["#801b2a", "#22060b"],
  sadness: ["#174f91", "#172c63"],
  chaos: ["#7724a8", "#3157a0"],
};

export default function Aurora({ emotion }: { emotion: Emotion }) {
  const group = useRef<THREE.Group>(null);
  const colors = palettes[emotion];
  const ribbons = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => ({
        y: 24 + index * 2.2,
        z: -50 - index * 3,
        rotation: -0.12 + index * 0.045,
        color: index % 2 ? colors[0] : colors[1],
        opacity: 0.035 + index * 0.008,
      })),
    [colors],
  );

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.z = Math.sin(clock.elapsedTime * 0.09) * 0.035;
      group.current.position.x = Math.sin(clock.elapsedTime * 0.06) * 5;
    }
  });

  return (
    <group ref={group}>
      {ribbons.map((ribbon, index) => (
        <mesh
          key={index}
          position={[0, ribbon.y, ribbon.z]}
          rotation={[0, 0, ribbon.rotation]}
        >
          <planeGeometry args={[95, 7, 32, 2]} />
          <meshBasicMaterial
            color={ribbon.color}
            transparent
            opacity={ribbon.opacity}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
