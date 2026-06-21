import {
  mockConstellations,
  mockEmotionIndex,
  mockTrends,
} from "@/data/mockTrends";
import type { Constellation, EmotionIndex, TrendWord } from "@/types";
import type { Emotion } from "@/types";

export interface TrendSnapshot {
  trends: TrendWord[];
  emotionIndex: EmotionIndex;
  constellations: Constellation[];
  capturedAt: string;
  mode: "live" | "demo";
  sources: string[];
}

export interface TrendProvider {
  getSnapshot(): Promise<TrendSnapshot>;
}

class MockTrendProvider implements TrendProvider {
  async getSnapshot(): Promise<TrendSnapshot> {
    return {
      trends: mockTrends,
      emotionIndex: mockEmotionIndex,
      constellations: mockConstellations,
      capturedAt: new Date().toISOString(),
      mode: "demo",
      sources: ["デモデータ"],
    };
  }
}

interface MastodonHistory {
  accounts: string;
  uses: string;
}

interface MastodonTag {
  name: string;
  url: string;
  history: MastodonHistory[];
}

interface MisskeyNote {
  id: string;
  text: string | null;
  reactionCount: number;
  renoteCount: number;
  repliesCount: number;
}

interface HackerNewsItem {
  id: number;
  title?: string;
  score?: number;
  descendants?: number;
}

const MASTODON_INSTANCES = [
  { name: "mstdn.jp", url: "https://mstdn.jp" },
  { name: "mastodon.social", url: "https://mastodon.social" },
  { name: "techhub.social", url: "https://techhub.social" },
  { name: "mastodon.art", url: "https://mastodon.art" },
];

const stopWords = new Set([
  "これ",
  "それ",
  "あれ",
  "こと",
  "もの",
  "ため",
  "よう",
  "さん",
  "する",
  "いる",
  "ある",
  "ない",
  "です",
  "ます",
  "から",
  "まで",
  "今日",
  "the",
  "and",
  "for",
  "with",
  "from",
  "this",
  "that",
  "your",
  "you",
  "are",
  "was",
  "has",
  "have",
  "how",
  "why",
  "what",
  "new",
]);

const emotionHints: Record<Emotion, string[]> = {
  joy: ["好き", "最高", "かわいい", "おめでとう", "楽しい", "love", "happy", "art"],
  hope: ["未来", "応援", "希望", "頑張", "新しい", "科学", "tech", "ai", "future"],
  anxiety: ["地震", "災害", "不安", "心配", "警報", "怖", "weather", "climate"],
  anger: ["怒", "抗議", "反対", "差別", "戦争", "政治", "protest", "war"],
  sadness: ["悲", "つらい", "訃報", "疲れ", "寂", "rip", "grief"],
  chaos: [],
};

function classifyEmotion(word: string): Emotion {
  const normalized = word.toLowerCase();
  for (const emotion of ["joy", "hope", "anxiety", "anger", "sadness"] as Emotion[]) {
    if (emotionHints[emotion].some((hint) => normalized.includes(hint))) {
      return emotion;
    }
  }
  const emotions: Emotion[] = ["joy", "hope", "anxiety", "chaos", "hope", "chaos"];
  const hash = [...normalized].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return emotions[hash % emotions.length];
}

function positionFor(index: number, total: number): [number, number, number] {
  const angle = index * 2.399963;
  const ring = 8 + Math.sqrt(index + 1) * 5.2;
  return [
    Math.cos(angle) * ring,
    13 + ((index * 7) % 17) + Math.sin(index * 1.7) * 2,
    -23 - (index / Math.max(total - 1, 1)) * 28 + Math.sin(angle) * 4,
  ];
}

function extractKeywords(text: string): string[] {
  const cleaned = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/:[a-zA-Z0-9_+-]+:/g, " ")
    .replace(/<[^>]+>/g, " ");
  const hashtags = [...cleaned.matchAll(/[#＃]([\p{L}\p{N}_]{2,24})/gu)].map(
    (match) => match[1],
  );
  const segmenter = new Intl.Segmenter(["ja", "en"], { granularity: "word" });
  const words = [...segmenter.segment(cleaned)]
    .filter((segment) => segment.isWordLike)
    .map((segment) => segment.segment.trim())
    .filter((word) => {
      const normalized = word.toLocaleLowerCase();
      return (
        word.length >= 2 &&
        word.length <= 18 &&
        !stopWords.has(normalized) &&
        !/^\d+$/.test(word)
      );
    });
  return [...new Set([...hashtags, ...words])].slice(0, 8);
}

class MastodonTrendProvider implements TrendProvider {
  async getSnapshot(): Promise<TrendSnapshot> {
    const mastodonPromise = Promise.allSettled(
      MASTODON_INSTANCES.map(async (instance) => {
        const response = await fetch(`${instance.url}/api/v1/trends/tags?limit=20`, {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(4500),
        });
        if (!response.ok) throw new Error(`${instance.name}: ${response.status}`);
        return {
          instance: instance.name,
          tags: (await response.json()) as MastodonTag[],
        };
      }),
    );

    const otherSourcesPromise = Promise.allSettled([
      (async () => {
        const response = await fetch("https://misskey.io/api/notes/local-timeline", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ limit: 50, withFiles: false }),
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) throw new Error(`misskey.io: ${response.status}`);
        return (await response.json()) as MisskeyNote[];
      })(),
      (async () => {
        const idsResponse = await fetch(
          "https://hacker-news.firebaseio.com/v0/topstories.json",
          { signal: AbortSignal.timeout(4000) },
        );
        if (!idsResponse.ok) throw new Error(`Hacker News: ${idsResponse.status}`);
        const ids = ((await idsResponse.json()) as number[]).slice(0, 12);
        const items = await Promise.allSettled(
          ids.map(async (id) => {
            const response = await fetch(
              `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
              { signal: AbortSignal.timeout(3500) },
            );
            if (!response.ok) throw new Error(String(response.status));
            return (await response.json()) as HackerNewsItem;
          }),
        );
        return items
          .filter((item): item is PromiseFulfilledResult<HackerNewsItem> => item.status === "fulfilled")
          .map((item) => item.value);
      })(),
    ]);

    const [mastodonResults, [misskeyResult, hackerNewsResult]] =
      await Promise.all([mastodonPromise, otherSourcesPromise]);

    const successful = mastodonResults
      .filter((result): result is PromiseFulfilledResult<{ instance: string; tags: MastodonTag[] }> => result.status === "fulfilled")
      .map((result) => result.value);

    const aggregate = new Map<
      string,
      {
        word: string;
        uses: number;
        accounts: number;
        previous: number;
        urls: string[];
        sources: string[];
      }
    >();

    const addSignal = ({
      word,
      activity,
      participants,
      previous = 0,
      source,
      url,
    }: {
      word: string;
      activity: number;
      participants: number;
      previous?: number;
      source: string;
      url: string;
    }) => {
      const trimmed = word.replace(/^#+/, "").trim();
      if (!trimmed || trimmed.length > 24 || /^\d+$/.test(trimmed)) return;
      const key = trimmed.toLocaleLowerCase();
      const current = aggregate.get(key) ?? {
        word: trimmed,
        uses: 0,
        accounts: 0,
        previous: 0,
        urls: [],
        sources: [],
      };
      current.uses += activity;
      current.accounts += participants;
      current.previous += previous;
      if (!current.urls.includes(url)) current.urls.push(url);
      if (!current.sources.includes(source)) current.sources.push(source);
      aggregate.set(key, current);
    };

    successful.forEach(({ instance, tags }) => {
      tags.forEach((tag) => {
        const today = tag.history[0];
        const yesterday = tag.history[1];
        addSignal({
          word: tag.name,
          activity: Number(today?.uses ?? 0),
          participants: Number(today?.accounts ?? 0),
          previous: Number(yesterday?.uses ?? 0),
          source: instance,
          url: tag.url,
        });
      });
    });

    if (misskeyResult.status === "fulfilled") {
      misskeyResult.value.forEach((note) => {
        if (!note.text) return;
        const engagement =
          2 + note.reactionCount * 2 + note.renoteCount * 3 + note.repliesCount * 2;
        extractKeywords(note.text).forEach((word, keywordIndex) => {
          addSignal({
            word,
            activity: Math.max(1, engagement - keywordIndex),
            participants: 1,
            source: "misskey.io",
            url: `https://misskey.io/notes/${note.id}`,
          });
        });
      });
    }

    if (hackerNewsResult.status === "fulfilled") {
      hackerNewsResult.value.forEach((item) => {
        if (!item.title) return;
        const engagement = Math.max(2, (item.score ?? 0) + (item.descendants ?? 0));
        extractKeywords(item.title).forEach((word, keywordIndex) => {
          addSignal({
            word,
            activity: Math.max(1, Math.round(engagement / (keywordIndex + 1))),
            participants: Math.max(1, item.descendants ?? 1),
            source: "Hacker News",
            url: `https://news.ycombinator.com/item?id=${item.id}`,
          });
        });
      });
    }

    const byScore = (a: { uses: number; accounts: number }, b: { uses: number; accounts: number }) =>
      b.uses + b.accounts * 2 - (a.uses + a.accounts * 2);
    const allSignals = [...aggregate.values()];
    const selected = [
      ...allSignals.sort(byScore).slice(0, 12),
      ...allSignals
        .filter((item) => item.sources.includes("misskey.io"))
        .sort(byScore)
        .slice(0, 5),
      ...allSignals
        .filter((item) => item.sources.includes("Hacker News"))
        .sort(byScore)
        .slice(0, 5),
    ];
    const ranked = [...new Map(selected.map((item) => [item.word.toLocaleLowerCase(), item])).values()]
      .slice(0, 22);

    if (ranked.length < 6) throw new Error("公開トレンドを十分に取得できませんでした");

    const maxVolume = Math.max(...ranked.map((item) => item.uses + item.accounts * 2), 1);
    const trends: TrendWord[] = ranked.map((item, index) => {
      const rawVolume = item.uses + item.accounts * 2;
      const changeRate =
        item.previous > 0
          ? Math.round(((item.uses - item.previous) / item.previous) * 100)
          : item.uses > 0
            ? 100
            : 0;
      const emotion = classifyEmotion(item.word);
      return {
        id: `social-${index}-${item.word.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`,
        word: item.word,
        volume: Math.round(18000 + (rawVolume / maxVolume) * 82000),
        changeRate: Math.max(-99, Math.min(999, changeRate)),
        emotion,
        description: `${item.sources.join("・")}の公開投稿群から観測された話題。活動量 ${item.uses.toLocaleString("ja-JP")}、反応・参加指標 ${item.accounts.toLocaleString("ja-JP")}。`,
        relatedWords: [],
        position: positionFor(index, ranked.length),
        isRising: changeRate >= 30,
        source: item.sources.join(" / "),
        sourceUrl: item.urls[0],
      };
    });

    trends.forEach((trend) => {
      trend.relatedWords = trends
        .filter((candidate) => candidate.id !== trend.id && candidate.emotion === trend.emotion)
        .slice(0, 3)
        .map((candidate) => candidate.word);
    });

    const emotionTotals: Record<Emotion, number> = {
      joy: 0,
      hope: 0,
      anxiety: 0,
      anger: 0,
      sadness: 0,
      chaos: 0,
    };
    trends.forEach((trend) => {
      emotionTotals[trend.emotion] += trend.volume;
    });
    const maxEmotion = Math.max(...Object.values(emotionTotals), 1);
    const emotionIndex = Object.fromEntries(
      Object.entries(emotionTotals).map(([emotion, value]) => [
        emotion,
        Math.round(22 + (value / maxEmotion) * 68),
      ]),
    ) as unknown as EmotionIndex;

    const constellationEmotions = (Object.entries(emotionTotals) as [Emotion, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);
    const constellations: Constellation[] = constellationEmotions.map(([emotion], index) => ({
      id: `live-${emotion}`,
      name: `${["共鳴", "兆し"][index]}座`,
      trendIds: trends.filter((trend) => trend.emotion === emotion).slice(0, 4).map((trend) => trend.id),
      color: index === 0 ? "#a8dcff" : "#e8c97c",
    }));

    return {
      trends,
      emotionIndex,
      constellations,
      capturedAt: new Date().toISOString(),
      mode: "live",
      sources: [
        ...successful.map((result) => result.instance),
        ...(misskeyResult.status === "fulfilled" ? ["misskey.io"] : []),
        ...(hackerNewsResult.status === "fulfilled" ? ["Hacker News"] : []),
      ],
    };
  }
}

const mockProvider = new MockTrendProvider();
const liveProvider = new MastodonTrendProvider();

export async function getMockTrendSnapshot(): Promise<TrendSnapshot> {
  return mockProvider.getSnapshot();
}

export async function getTrendSnapshot(): Promise<TrendSnapshot> {
  try {
    return await liveProvider.getSnapshot();
  } catch (error) {
    console.error("[trendService] Live aggregation failed:", error);
    return mockProvider.getSnapshot();
  }
}
