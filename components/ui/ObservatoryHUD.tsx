import { emotionMeta } from "@/lib/emotions";
import type { Emotion, EmotionIndex } from "@/types";

export default function ObservatoryHUD({
  emotionIndex,
  dominantEmotion,
  mode = "demo",
  sources = [],
  capturedAt = new Date().toISOString(),
}: {
  emotionIndex: EmotionIndex;
  dominantEmotion: Emotion;
  mode: "live" | "demo";
  sources: string[];
  capturedAt: string;
}) {
  const meta = emotionMeta[dominantEmotion];

  return (
    <>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-5 sm:p-7">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-lg text-[#d7bd72]">◇</span>
            <h1 className="text-sm tracking-[0.32em] text-white/90 sm:text-base">
              KYOMEI JINJA
            </h1>
          </div>
          <p className="ml-8 mt-1 text-[8px] tracking-[0.36em] text-white/35">
            EMOTION OBSERVATORY
          </p>
        </div>

        <section className="glass pointer-events-auto w-[152px] rounded-sm p-3 sm:w-[210px] sm:p-4">
          <div className="flex items-center justify-between">
            <p className="text-[8px] tracking-[0.22em] text-white/45">
              {mode === "live" ? "SOCIAL LIVE" : "DEMO MODE"}
            </p>
            <span
              className={`breathe h-1.5 w-1.5 rounded-full ${
                mode === "live"
                  ? "bg-cyan-200 shadow-[0_0_12px_#b9f2ff]"
                  : "bg-amber-200 shadow-[0_0_12px_#ffe7a3]"
              }`}
            />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <p style={{ color: meta.color }} className="text-lg tracking-[0.18em]">
              {meta.label}
            </p>
            <p className="text-2xl font-light text-white/90">
              {emotionIndex[dominantEmotion]}
            </p>
          </div>
          <div className="mt-3 hidden space-y-1.5 sm:block">
            {(Object.entries(emotionIndex) as [Emotion, number][]).map(
              ([emotion, value]) => (
                <div key={emotion} className="flex items-center gap-2">
                  <span className="w-7 text-[8px] text-white/40">
                    {emotionMeta[emotion].label}
                  </span>
                  <div className="h-px flex-1 bg-white/10">
                    <div
                      className="h-px"
                      style={{
                        width: `${value}%`,
                        backgroundColor: emotionMeta[emotion].color,
                        boxShadow: `0 0 7px ${emotionMeta[emotion].color}`,
                      }}
                    />
                  </div>
                  <span className="w-4 text-right text-[8px] text-white/35">
                    {value}
                  </span>
                </div>
              ),
            )}
          </div>
          <p className="mt-3 hidden truncate border-t border-white/10 pt-2 text-[7px] tracking-[0.12em] text-white/25 sm:block">
            {sources.join("・")} /{" "}
            {new Date(capturedAt).toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </section>
      </header>

      <aside className="pointer-events-none absolute left-5 top-1/2 hidden -translate-y-1/2 md:block">
        <p className="vertical-label text-[9px] text-white/25">
          社会集合意識観測領域
        </p>
      </aside>
    </>
  );
}
