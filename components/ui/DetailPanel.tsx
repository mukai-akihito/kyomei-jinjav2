import { emotionMeta } from "@/lib/emotions";
import type { SelectedStar } from "@/types";

export default function DetailPanel({
  selected,
  onClose,
}: {
  selected: SelectedStar | null;
  onClose: () => void;
}) {
  const emotion = selected?.data.emotion;
  const meta = emotion ? emotionMeta[emotion] : null;

  return (
    <aside
      className={`glass absolute bottom-0 right-0 top-0 z-40 w-full max-w-sm transform border-y-0 border-r-0 p-7 pt-24 transition-transform duration-500 sm:p-9 sm:pt-28 ${
        selected ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {selected && meta && (
        <>
          <button
            type="button"
            onClick={onClose}
            aria-label="詳細を閉じる"
            className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/55 transition hover:bg-white/5 hover:text-white"
          >
            ×
          </button>
          <p className="text-[9px] tracking-[0.35em] text-white/35">
            {selected.kind === "trend" ? "TREND STAR" : "PRAYER STAR"}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: meta.color,
                boxShadow: `0 0 16px ${meta.glow}`,
              }}
            />
            <span
              className="text-xs tracking-[0.2em]"
              style={{ color: meta.color }}
            >
              {meta.label}
            </span>
          </div>

          {selected.kind === "trend" ? (
            <>
              <h2 className="mt-5 text-3xl tracking-[0.08em] text-white">
                {selected.data.word}
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <DataCell
                  label="話題量"
                  value={selected.data.volume.toLocaleString("ja-JP")}
                />
                <DataCell
                  label="前日比"
                  value={`${selected.data.changeRate >= 0 ? "+" : ""}${selected.data.changeRate}%`}
                />
              </div>
              <p className="mt-7 border-l border-[#dac47c]/30 pl-4 text-sm leading-7 text-white/65">
                {selected.data.description}
              </p>
              {selected.data.source && (
                <p className="mt-4 text-[9px] tracking-[0.18em] text-white/30">
                  SOURCE — {selected.data.source}
                </p>
              )}
              <div className="mt-9">
                <p className="text-[9px] tracking-[0.28em] text-white/30">
                  RELATED WORDS
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.data.relatedWords.map((word) => (
                    <span
                      key={word}
                      className="border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/55"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-6 text-xl leading-9 tracking-[0.08em] text-white/90">
                「{selected.data.text}」
              </h2>
              <p className="mt-8 text-[10px] tracking-[0.2em] text-white/30">
                {new Date(selected.data.createdAt).toLocaleString("ja-JP")}
              </p>
              <p className="mt-8 text-sm leading-7 text-white/45">
                この願いは、あなたの空に保存されています。
              </p>
            </>
          )}
        </>
      )}
    </aside>
  );
}

function DataCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-white/10 bg-white/[0.025] p-4">
      <p className="text-[9px] tracking-[0.2em] text-white/30">{label}</p>
      <p className="mt-2 text-lg tracking-[0.08em] text-white/80">{value}</p>
    </div>
  );
}
