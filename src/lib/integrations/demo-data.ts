import type {
  HeatLevel,
  HeatmapDay,
  SummaryPayload,
} from "@/lib/integrations/types";

/** 固定基准日期，避免 SSR 与客户端水合差异 */
const REFERENCE_DATE = "2026-12-29";
const TOTAL_WEEKS = 52;
const TOTAL_DAYS = TOTAL_WEEKS * 7;

/** 确定性伪随机函数（LCG），保证预览数据可复现 */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function quantize(value: number, thresholds: [number, number, number, number]): HeatLevel {
  if (value <= 0) return 0;
  if (value < thresholds[0]) return 1;
  if (value < thresholds[1]) return 2;
  if (value < thresholds[2]) return 3;
  return 4;
}

function buildHeatmap(): SummaryPayload["heatmap"] {
  const rand = seededRandom(20261229);
  const endUtc = Date.parse(`${REFERENCE_DATE}T00:00:00Z`);
  const dayMs = 86400000;
  const startUtc = endUtc - (TOTAL_DAYS - 1) * dayMs;

  const days: HeatmapDay[] = [];
  const monthMarkers: Array<{ colIndex: number; label: string }> = [];
  let prevMonth = -1;
  let activeDays = 0;
  let currentStreak = 0;
  let longestStreak = 0;

  for (let i = 0; i < TOTAL_DAYS; i++) {
    const dt = new Date(startUtc + i * dayMs);
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth() + 1;
    const dateNum = dt.getUTCDate();
    const dayOfWeek = dt.getUTCDay();
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(dateNum).padStart(2, "0")}`;
    const monthLabel = `${month}月`;

    const colIndex = Math.floor(i / 7);
    if (dayOfWeek === 0 && month !== prevMonth) {
      monthMarkers.push({ colIndex, label: monthLabel });
      prevMonth = month;
    } else if (i === 0) {
      prevMonth = month;
    }

    const r = rand();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const quietDay = r < (isWeekend ? 0.24 : 0.08);
    const seasonalWave = 0.78 + 0.35 * Math.sin((i / TOTAL_DAYS) * Math.PI * 2 - 0.8);

    const tokens = quietDay
      ? 0
      : Math.round((80000 + rand() * 820000) * seasonalWave * (isWeekend ? 0.7 : 1));
    const tracks = quietDay && rand() < 0.45
      ? 0
      : Math.round((6 + rand() * 44) * (isWeekend ? 1.2 : 0.95));
    const commits = quietDay
      ? 0
      : Math.round(rand() * (isWeekend ? 5 : 9) * seasonalWave);
    const writingMinutes = quietDay
      ? 0
      : rand() > 0.55
        ? Math.round(15 + rand() * 85)
        : 0;

    const combinedScore =
      (tokens / 1000000) * 1.6 +
      (tracks / 50) * 1.0 +
      (commits / 8) * 1.4 +
      (writingMinutes / 90) * 0.8;

    const levels = {
      all: quantize(combinedScore, [0.8, 1.5, 2.3, 3.1]),
      tokens: quantize(tokens, [180000, 380000, 620000, 880000]),
      music: quantize(tracks, [12, 22, 34, 46]),
      code: quantize(commits + Math.round(writingMinutes / 35), [2, 4, 7, 10]),
    };

    if (levels.all > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }

    days.push({
      date: dateStr,
      monthLabel,
      dayOfWeek,
      tokens,
      tracks,
      commits,
      writingMinutes,
      levels,
    });
  }

  return {
    days,
    activeDays,
    longestStreak,
    monthMarkers,
  };
}

/**
 * 创建确定性的预览示例数据（未配置真实环境变量 API Key 时默认展示）。
 */
export function createDemoSummary(): SummaryPayload {
  return {
    isLive: false,
    connectedSources: [],
    updatedAt: `${REFERENCE_DATE}T12:00:00Z`,
    heatmap: buildHeatmap(),
    tokens: {
      monthly: {
        periodLabel: "2026 年 12 月",
        totalTokens: 18420000,
        promptTokens: 12640000,
        completionTokens: 5780000,
        estimatedCostUsd: 26.8,
        requestCount: 1486,
        trend: [
          { label: "第1周", value: 3.8 },
          { label: "第2周", value: 4.9 },
          { label: "第3周", value: 5.4 },
          { label: "第4周", value: 4.3 },
        ],
        providers: [
          { id: "new-api", name: "New API 中转站", type: "new-api", tokens: 9640000, costUsd: 13.4, connected: false },
          { id: "openrouter", name: "OpenRouter", type: "openrouter", tokens: 5620000, costUsd: 9.2, connected: false },
          { id: "deepseek", name: "DeepSeek 官方", type: "official", tokens: 3160000, costUsd: 4.2, connected: false },
        ],
        topModels: [
          { name: "Claude 4.5 Sonnet", tokens: 7420000, sharePercent: 40 },
          { name: "GPT-5 Mini", tokens: 5180000, sharePercent: 28 },
          { name: "Gemini 2.5 Pro", tokens: 3480000, sharePercent: 19 },
        ],
      },
      yearly: {
        periodLabel: "2026 年度",
        totalTokens: 196850000,
        promptTokens: 134200000,
        completionTokens: 62650000,
        estimatedCostUsd: 284.5,
        requestCount: 16240,
        trend: [
          { label: "1月", value: 11.2 },
          { label: "2月", value: 12.8 },
          { label: "3月", value: 15.6 },
          { label: "4月", value: 14.1 },
          { label: "5月", value: 16.9 },
          { label: "6月", value: 18.2 },
          { label: "7月", value: 15.4 },
          { label: "8月", value: 17.5 },
          { label: "9月", value: 19.3 },
          { label: "10月", value: 18.1 },
          { label: "11月", value: 19.4 },
          { label: "12月", value: 18.4 },
        ],
        providers: [
          { id: "new-api", name: "New API 中转站", type: "new-api", tokens: 102400000, costUsd: 142.8, connected: false },
          { id: "openrouter", name: "OpenRouter", type: "openrouter", tokens: 58900000, costUsd: 96.4, connected: false },
          { id: "deepseek", name: "DeepSeek 官方", type: "official", tokens: 35550000, costUsd: 45.3, connected: false },
        ],
        topModels: [
          { name: "Claude 4.5 Sonnet", tokens: 82670000, sharePercent: 42 },
          { name: "GPT-5 Mini", tokens: 55110000, sharePercent: 28 },
          { name: "Gemini 2.5 Pro", tokens: 35430000, sharePercent: 18 },
        ],
      },
    },
    music: {
      monthly: {
        periodLabel: "2026 年 12 月",
        totalTracks: 428,
        totalHours: 27.6,
        uniqueArtists: 64,
        peakWindow: "21:00 – 23:30",
        platforms: [
          { id: "lastfm", name: "Last.fm", tracks: 214, connected: false },
          { id: "spotify", name: "Spotify", tracks: 118, connected: false },
          { id: "netease", name: "网易云音乐", tracks: 96, connected: false },
        ],
        topTracks: [
          { rank: 1, title: "示例曲目 01 · 深夜氛围", artist: "Artist Placeholder A", plays: 38, platform: "Spotify" },
          { rank: 2, title: "示例曲目 02 · 雨夜独行", artist: "Artist Placeholder B", plays: 31, platform: "网易云" },
          { rank: 3, title: "示例曲目 03 · 电子慢板", artist: "Artist Placeholder C", plays: 26, platform: "Apple Music" },
          { rank: 4, title: "示例曲目 04 · 城市晨光", artist: "Artist Placeholder D", plays: 22, platform: "Last.fm" },
        ],
      },
      yearly: {
        periodLabel: "2026 年度",
        totalTracks: 5142,
        totalHours: 328.4,
        uniqueArtists: 312,
        peakWindow: "21:00 – 23:30",
        platforms: [
          { id: "lastfm", name: "Last.fm", tracks: 2560, connected: false },
          { id: "spotify", name: "Spotify", tracks: 1482, connected: false },
          { id: "netease", name: "网易云音乐", tracks: 1100, connected: false },
        ],
        topTracks: [
          { rank: 1, title: "示例曲目 01 · 深夜氛围", artist: "Artist Placeholder A", plays: 214, platform: "Spotify" },
          { rank: 2, title: "示例曲目 02 · 雨夜独行", artist: "Artist Placeholder B", plays: 186, platform: "网易云" },
          { rank: 3, title: "示例曲目 03 · 电子慢板", artist: "Artist Placeholder C", plays: 162, platform: "Apple Music" },
          { rank: 4, title: "示例曲目 04 · 城市晨光", artist: "Artist Placeholder D", plays: 148, platform: "Last.fm" },
        ],
      },
    },
    extended: {
      monthly: [
        {
          id: "github",
          title: "GitHub 代码提交",
          sourceLabel: "GitHub GraphQL",
          primaryMetric: "84",
          primaryUnit: "commits",
          secondaryDetail: "涉及 6 个仓库 · 活跃 22 天",
          connected: false,
        },
        {
          id: "wakatime",
          title: "WakaTime 编程时长",
          sourceLabel: "WakaTime API",
          primaryMetric: "112.5",
          primaryUnit: "小时",
          secondaryDetail: "TypeScript 48% · Python 27%",
          connected: false,
        },
        {
          id: "media",
          title: "书影音与阅读",
          sourceLabel: "NeoDB / 豆瓣 / Trakt",
          primaryMetric: "7",
          primaryUnit: "部 / 本",
          secondaryDetail: "阅读 2 本 · 电影 4 部 · 剧集 1 部",
          connected: false,
        },
      ],
      yearly: [
        {
          id: "github",
          title: "GitHub 代码提交",
          sourceLabel: "GitHub GraphQL",
          primaryMetric: "1,126",
          primaryUnit: "commits",
          secondaryDetail: "涉及 18 个仓库 · 最长连续 34 天",
          connected: false,
        },
        {
          id: "wakatime",
          title: "WakaTime 编程时长",
          sourceLabel: "WakaTime API",
          primaryMetric: "1,384",
          primaryUnit: "小时",
          secondaryDetail: "TypeScript 46% · Python 29%",
          connected: false,
        },
        {
          id: "media",
          title: "书影音与阅读",
          sourceLabel: "NeoDB / 豆瓣 / Trakt",
          primaryMetric: "68",
          primaryUnit: "部 / 本",
          secondaryDetail: "阅读 21 本 · 电影 38 部 · 剧集 9 部",
          connected: false,
        },
      ],
    },
  };
}
