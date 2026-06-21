"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

export default function TextSprite({
  text,
  color = "#ffffff",
  scale = 1,
  opacity = 0.85,
  glow = 14,
  weight = 500,
}: {
  text: string;
  color?: string;
  scale?: number;
  opacity?: number;
  glow?: number;
  weight?: number;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const fontSize =
      text.length > 22 ? 48 : text.length > 14 ? 60 : text.length > 8 ? 76 : 94;
    context.font = `${weight} ${fontSize}px "Yu Mincho", "Hiragino Mincho ProN", serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.shadowColor = color;
    context.shadowBlur = glow;
    context.fillStyle = color;
    context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 72);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.minFilter = THREE.LinearFilter;
    return result;
  }, [color, glow, text, weight]);

  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;

  return (
    <sprite scale={[8 * scale, 2 * scale, 1]}>
      <spriteMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </sprite>
  );
}
