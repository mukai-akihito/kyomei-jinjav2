import type { Emotion, EmotionIndex } from "@/types";

export const emotionMeta: Record<
  Emotion,
  { label: string; color: string; glow: string }
> = {
  joy: { label: "喜び", color: "#f5c65d", glow: "#fff0a6" },
  hope: { label: "希望", color: "#bfefff", glow: "#ffffff" },
  anxiety: { label: "不安", color: "#7267d9", glow: "#a694ff" },
  anger: { label: "怒り", color: "#e34b4b", glow: "#ff8b75" },
  sadness: { label: "悲しみ", color: "#4f8fd8", glow: "#79c7ff" },
  chaos: { label: "混沌", color: "#a34fd0", glow: "#e080ff" },
};

export function getDominantEmotion(index: EmotionIndex): Emotion {
  return (Object.entries(index) as [Emotion, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0][0];
}
