export type Emotion =
  | "joy"
  | "hope"
  | "anxiety"
  | "anger"
  | "sadness"
  | "chaos";

export type Vector3Tuple = [number, number, number];

export interface TrendWord {
  id: string;
  word: string;
  volume: number;
  changeRate: number;
  emotion: Emotion;
  description: string;
  relatedWords: string[];
  position: Vector3Tuple;
  isRising: boolean;
  source?: string;
  sourceUrl?: string;
}

export interface PrayerStar {
  id: string;
  text: string;
  emotion: Emotion;
  position: Vector3Tuple;
  createdAt: string;
}

export interface EmotionIndex {
  joy: number;
  hope: number;
  anxiety: number;
  anger: number;
  sadness: number;
  chaos: number;
}

export interface Constellation {
  id: string;
  name: string;
  trendIds: string[];
  color: string;
}

export type SelectedStar =
  | { kind: "trend"; data: TrendWord }
  | { kind: "prayer"; data: PrayerStar };
