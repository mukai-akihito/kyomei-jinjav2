"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrendWord } from "@/types";
import TextSprite from "./TextSprite";

export default function MeteorShower({ trends }: { trends: TrendWord[] }) {
  const meteors = useMemo(
    () =>
      Array.from({ length: 4 }, (_, index) => ({
        id: index,
        delay: index * 4.4 + Math.random() * 3,
        word: trends[index % Math.max(1, trends.length)]?.word ?? "共鳴",
      })),
    [trends],
  );

  return (
    <group>
      {meteors.map((meteor) => (
        <Meteor key={meteor.id} delay={meteor.delay} word={meteor.word} />
      ))}
    </group>
  );
}

function Meteor({ delay, word }: { delay: number; word: string }) {
  const ref = useRef<THREE.Group>(null);
  const cycle = 15;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const progress = ((clock.elapsedTime + cycle - delay) % cycle) / cycle;
    const active = progress < 0.18;
    ref.current.visible = active;
    if (active) {
      const p = progress / 0.18;
      ref.current.position.set(34 - p * 70, 34 - p * 24, -42 + p * 8);
      ref.current.rotation.z = -0.35;
    }
  });

  return (
    <group ref={ref} visible={false}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.22, 9, 8]} />
        <meshBasicMaterial
          color="#ccefff"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-4.5, 0, 0]}>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <group position={[-4, 1.2, 0]}>
        <TextSprite text={`急上昇・${word}`} scale={0.55} opacity={0.75} />
      </group>
    </group>
  );
}
