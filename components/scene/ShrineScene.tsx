"use client";

import { Canvas } from "@react-three/fiber";
import type { TrendSnapshot } from "@/lib/trendService";
import type { Emotion, PrayerStar, SelectedStar } from "@/types";
import CameraController from "./CameraController";
import Environment from "./Environment";
import ShrineGrounds from "./ShrineGrounds";
import TrendStars from "./TrendStars";
import PrayerStars from "./PrayerStars";
import Constellations from "./Constellations";
import MeteorShower from "./MeteorShower";
import Aurora from "./Aurora";

export default function ShrineScene({
  snapshot,
  prayers,
  dominantEmotion,
  onSelect,
}: {
  snapshot: TrendSnapshot;
  prayers: PrayerStar[];
  dominantEmotion: Emotion;
  onSelect: (star: SelectedStar) => void;
}) {
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 3.3, 15], fov: 60, near: 0.1, far: 250 }}
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onPointerMissed={() => undefined}
      >
        <color attach="background" args={["#03040d"]} />
        <fog attach="fog" args={["#0b1020", 22, 105]} />
        <ambientLight intensity={0.2} color="#7083bd" />
        <directionalLight
          position={[-15, 28, 5]}
          intensity={1.2}
          color="#c9dcff"
        />
        <pointLight
          position={[0, 7, -24]}
          intensity={22}
          distance={45}
          color="#df8f56"
        />

        <CameraController />
        <Environment />
        <Aurora emotion={dominantEmotion} />
        <ShrineGrounds />
        <Constellations
          trends={snapshot.trends}
          constellations={snapshot.constellations}
        />
        <TrendStars trends={snapshot.trends} onSelect={onSelect} />
        <PrayerStars prayers={prayers} onSelect={onSelect} />
        <MeteorShower trends={snapshot.trends.filter((trend) => trend.isRising)} />
      </Canvas>
    </div>
  );
}
