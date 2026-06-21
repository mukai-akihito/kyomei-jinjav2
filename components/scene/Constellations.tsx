"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Constellation, TrendWord } from "@/types";
import TextSprite from "./TextSprite";

export default function Constellations({
  trends,
  constellations,
}: {
  trends: TrendWord[];
  constellations: Constellation[];
}) {
  return (
    <group>
      {constellations.map((constellation) => (
        <ConstellationLine
          key={constellation.id}
          constellation={constellation}
          trends={trends}
        />
      ))}
    </group>
  );
}

function ConstellationLine({
  constellation,
  trends,
}: {
  constellation: Constellation;
  trends: TrendWord[];
}) {
  const { line, labelPosition } = useMemo(() => {
    const matching = constellation.trendIds
      .map((id) => trends.find((trend) => trend.id === id))
      .filter((trend): trend is TrendWord => Boolean(trend));
    const points = matching.map(
      (trend) => new THREE.Vector3(...trend.position),
    );
    if (points.length > 1) points.push(points[0].clone());
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const lineMaterial = new THREE.LineBasicMaterial({
      color: constellation.color,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const center = points
      .slice(0, -1)
      .reduce((sum, point) => sum.add(point), new THREE.Vector3())
      .divideScalar(Math.max(1, points.length - 1));
    return {
      line: new THREE.Line(lineGeometry, lineMaterial),
      labelPosition: [center.x, center.y + 2.2, center.z] as [
        number,
        number,
        number,
      ],
    };
  }, [constellation, trends]);

  return (
    <group>
      <primitive object={line} />
      <group position={labelPosition}>
        <TextSprite
          text={constellation.name}
          color={constellation.color}
          scale={0.55}
          opacity={0.42}
        />
      </group>
    </group>
  );
}
