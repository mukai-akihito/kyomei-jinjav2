"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { emotionMeta } from "@/lib/emotions";
import type { SelectedStar, TrendWord } from "@/types";
import TextSprite from "./TextSprite";

export default function TrendStars({
  trends,
  onSelect,
}: {
  trends: TrendWord[];
  onSelect: (star: SelectedStar) => void;
}) {
  return (
    <group>
      {trends.map((trend, index) => (
        <TrendStar
          key={trend.id}
          trend={trend}
          index={index}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function TrendStar({
  trend,
  index,
  onSelect,
}: {
  trend: TrendWord;
  index: number;
  onSelect: (star: SelectedStar) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const meta = emotionMeta[trend.emotion];
  const prominence = 1 + (trend.volume / 100000) * 1.75;

  useFrame(({ clock }) => {
    if (!group.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 0.85 + index * 1.7) * 0.045;
    group.current.scale.setScalar(pulse * (hovered ? 1.12 : 1));
    group.current.position.y =
      trend.position[1] + Math.sin(clock.elapsedTime * 0.22 + index) * 0.28;
  });

  return (
    <group
      ref={group}
      position={trend.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect({ kind: "trend", data: trend });
      }}
      onPointerEnter={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerLeave={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      <TextSprite
        text={trend.word}
        color={hovered ? "#ffffff" : meta.color}
        scale={prominence}
        opacity={hovered ? 1 : 0.94}
        glow={hovered ? 34 : 24}
        weight={trend.volume > 75000 ? 700 : 500}
      />
      <group scale={1.08}>
        <TextSprite
          text={trend.word}
          color={meta.glow}
          scale={prominence}
          opacity={hovered ? 0.28 : 0.13}
          glow={52}
          weight={700}
        />
      </group>
      <group scale={1.22}>
        <TextSprite
          text={trend.word}
          color={meta.color}
          scale={prominence}
          opacity={hovered ? 0.12 : 0.045}
          glow={70}
          weight={700}
        />
      </group>
      <mesh position={[0, 0, -0.25]} scale={hovered ? 1.4 : 1}>
        <octahedronGeometry args={[0.12 + prominence * 0.06, 0]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <pointLight
        intensity={hovered ? 12 : 4}
        distance={9}
        color={meta.color}
      />
    </group>
  );
}
