"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { TrendSnapshot } from "@/lib/trendService";
import type { Emotion, PrayerStar, SelectedStar } from "@/types";
import { loadPrayers, savePrayers } from "@/lib/prayerStorage";
import { getDominantEmotion } from "@/lib/emotions";
import ObservatoryHUD from "@/components/ui/ObservatoryHUD";
import DetailPanel from "@/components/ui/DetailPanel";
import PrayerForm from "@/components/ui/PrayerForm";
import MobileControls from "@/components/ui/MobileControls";

const ShrineScene = dynamic(() => import("@/components/scene/ShrineScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-[#03030a] text-xs tracking-[0.45em] text-white/50">
      星々を観測中…
    </div>
  ),
});

export default function ObservatoryApp({
  snapshot: initialSnapshot,
}: {
  snapshot: TrendSnapshot;
}) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [selected, setSelected] = useState<SelectedStar | null>(null);
  const [prayers, setPrayers] = useState<PrayerStar[]>([]);
  const [hasEntered, setHasEntered] = useState(false);
  const dominantEmotion = useMemo(
    () => getDominantEmotion(snapshot.emotionIndex),
    [snapshot.emotionIndex],
  );

  useEffect(() => {
    setPrayers(loadPrayers());
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/trends", { cache: "no-store" });
        if (!response.ok) return;
        const next = (await response.json()) as TrendSnapshot;
        if (active) setSnapshot(next);
      } catch {
        // 公開API障害時は現在表示中のスナップショットを維持する。
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 5 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const addPrayer = (text: string) => {
    const emotions: Emotion[] = ["hope", "joy", "hope", "sadness", "anxiety"];
    const prayer: PrayerStar = {
      id: `prayer-${Date.now()}`,
      text,
      emotion: emotions[Math.floor(Math.random() * emotions.length)],
      position: [
        -24 + Math.random() * 48,
        13 + Math.random() * 18,
        -28 - Math.random() * 34,
      ],
      createdAt: new Date().toISOString(),
    };
    const next = [...prayers, prayer];
    setPrayers(next);
    savePrayers(next);
    setSelected({ kind: "prayer", data: prayer });
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#03030a]">
      <ShrineScene
        snapshot={snapshot}
        prayers={prayers}
        dominantEmotion={dominantEmotion}
        onSelect={setSelected}
      />

      <ObservatoryHUD
        emotionIndex={snapshot.emotionIndex}
        dominantEmotion={dominantEmotion}
        mode={snapshot.mode}
        sources={snapshot.sources}
        capturedAt={snapshot.capturedAt}
      />

      <div className="pointer-events-none absolute bottom-28 left-5 hidden text-[10px] uppercase tracking-[0.26em] text-white/40 md:block">
        <p>WASD / Arrow keys — Walk</p>
        <p className="mt-1">Mouse drag — Look around</p>
      </div>

      <PrayerForm onSubmit={addPrayer} />
      <MobileControls />
      <DetailPanel selected={selected} onClose={() => setSelected(null)} />

      {!hasEntered && (
        <div className="absolute inset-0 z-50 grid place-items-center bg-[radial-gradient(circle_at_center,rgba(29,38,74,.72),rgba(3,3,10,.96)_65%)] px-6">
          <div className="max-w-xl text-center">
            <div className="mx-auto mb-7 h-px w-20 bg-gradient-to-r from-transparent via-[#ecd592] to-transparent" />
            <p className="mb-4 text-[10px] tracking-[0.52em] text-[#d7c58e]">
              EMOTION OBSERVATORY
            </p>
            <h1 className="shimmer text-4xl tracking-[0.14em] sm:text-6xl">
              共鳴神社
            </h1>
            <p className="mx-auto mt-7 max-w-md text-sm leading-8 tracking-[0.12em] text-white/60">
              空を見上げてください。
              <br />
              そこには、今を生きる人々の感情が輝いています。
            </p>
            <button
              type="button"
              onClick={() => setHasEntered(true)}
              className="group relative mt-10 overflow-hidden border border-[#d9c582]/45 px-10 py-3 text-xs tracking-[0.35em] text-[#f2e5b9] transition hover:border-[#f4df99] hover:bg-[#d9c582]/10"
            >
              <span className="relative z-10">境内へ入る</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
