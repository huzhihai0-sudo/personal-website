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
    const quietDay = r < (isWeekend ? 0.2 : 0.06);
    const seasonalWave = 0.78 + 0.35 * Math.sin((i / TOTAL_DAYS) * Math.PI * 2 - 0.8);

    // 与年度 3,284 亿（328.4B）量级对齐：单日约 1.8 亿 ~ 16.5 亿
    const tokens = quietDay
      ? 0
      : Math.round((180_000_000 + rand() * 1_470_000_000) * seasonalWave * (isWeekend ? 0.72 : 1));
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
      (tokens / 1_200_000_000) * 1.6 +
      (tracks / 50) * 1.0 +
      (commits / 8) * 1.4 +
      (writingMinutes / 90) * 0.8;

    const levels = {
      all: quantize(combinedScore, [0.8, 1.5, 2.3, 3.1]),
      tokens: quantize(tokens, [350_000_000, 680_000_000, 1_050_000_000, 1_400_000_000]),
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
 * 创建确定性的默认数据：
 * - Token 统计贴合几千亿级真实用量结构（DeepSeek 为主，NVIDIA NIM 次之，OpenRouter / New API 补位）
 * - liveFeed 作为免费公开 API 请求失败或 SSR 首屏时的静态回退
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
        totalTokens: 31_200_000_000,
        promptTokens: 23_700_000_000,
        completionTokens: 7_500_000_000,
        estimatedCostUsd: 44.6,
        requestCount: 238_400,
        trendUnit: "亿",
        trend: [
          { label: "第1周", value: 68 },
          { label: "第2周", value: 82 },
          { label: "第3周", value: 88 },
          { label: "第4周", value: 74 },
        ],
        providers: [
          {
            id: "deepseek",
            name: "DeepSeek 官方 & 集群",
            type: "official",
            tokens: 21_216_000_000,
            costUsd: 27.3,
            connected: false,
          },
          {
            id: "nvidia",
            name: "NVIDIA NIM",
            type: "nvidia",
            tokens: 5_928_000_000,
            costUsd: 4.6,
            connected: false,
          },
          {
            id: "openrouter",
            name: "OpenRouter",
            type: "openrouter",
            tokens: 2_808_000_000,
            costUsd: 8.8,
            connected: false,
          },
          {
            id: "new-api",
            name: "New API 自建聚合",
            type: "new-api",
            tokens: 1_248_000_000,
            costUsd: 3.9,
            connected: false,
          },
        ],
        topModels: [
          {
            name: "DeepSeek-V4.1-Flash / V4-Pro",
            tokens: 21_216_000_000,
            sharePercent: 68,
          },
          {
            name: "NVIDIA NIM (DeepSeek-V4.1 / Nemotron 3.5 / Qwen4)",
            tokens: 5_928_000_000,
            sharePercent: 19,
          },
          {
            name: "OpenRouter 多模型路由 (Claude Opus 5.6 / GPT-6.3 Astra / Gemini 4 Neon)",
            tokens: 4_056_000_000,
            sharePercent: 13,
          },
        ],
      },
      yearly: {
        periodLabel: "2026 年度",
        totalTokens: 328_400_000_000,
        promptTokens: 249_600_000_000,
        completionTokens: 78_800_000_000,
        estimatedCostUsd: 468.5,
        requestCount: 2_486_200,
        trendUnit: "亿",
        trend: [
          { label: "1月", value: 186 },
          { label: "2月", value: 212 },
          { label: "3月", value: 248 },
          { label: "4月", value: 235 },
          { label: "5月", value: 264 },
          { label: "6月", value: 289 },
          { label: "7月", value: 276 },
          { label: "8月", value: 304 },
          { label: "9月", value: 318 },
          { label: "10月", value: 312 },
          { label: "11月", value: 328 },
          { label: "12月", value: 312 },
        ],
        providers: [
          {
            id: "deepseek",
            name: "DeepSeek 官方 & 集群",
            type: "official",
            tokens: 223_300_000_000,
            costUsd: 286.4,
            connected: false,
          },
          {
            id: "nvidia",
            name: "NVIDIA NIM",
            type: "nvidia",
            tokens: 62_400_000_000,
            costUsd: 48.2,
            connected: false,
          },
          {
            id: "openrouter",
            name: "OpenRouter",
            type: "openrouter",
            tokens: 29_600_000_000,
            costUsd: 92.5,
            connected: false,
          },
          {
            id: "new-api",
            name: "New API 自建聚合",
            type: "new-api",
            tokens: 13_100_000_000,
            costUsd: 41.4,
            connected: false,
          },
        ],
        topModels: [
          {
            name: "DeepSeek-V4.1-Flash / V4-Pro",
            tokens: 223_300_000_000,
            sharePercent: 68,
          },
          {
            name: "NVIDIA NIM (DeepSeek-V4.1 / Nemotron 3.5 / Qwen4)",
            tokens: 62_400_000_000,
            sharePercent: 19,
          },
          {
            name: "OpenRouter 多模型路由 (Claude Opus 5.6 / GPT-6.3 Astra / Gemini 4 Neon)",
            tokens: 42_700_000_000,
            sharePercent: 13,
          },
        ],
      },
    },
    music: {
      monthly: {
        periodLabel: "2026 年 12 月",
        totalTracks: 428,
        totalHours: 27.6,
        uniqueArtists: 64,
        peakWindow: "21:30 – 00:30",
        platforms: [
          { id: "lastfm", name: "Last.fm", tracks: 214, connected: false },
          { id: "spotify", name: "Spotify", tracks: 118, connected: false },
          { id: "netease", name: "网易云音乐", tracks: 96, connected: false },
        ],
        topTracks: [
          { rank: 1, title: "Merry Christmas Mr. Lawrence", artist: "坂本龙一", plays: 38, platform: "Spotify" },
          { rank: 2, title: "Aruarian Dance", artist: "Nujabes", plays: 31, platform: "网易云" },
          { rank: 3, title: "Summer", artist: "久石让", plays: 26, platform: "Apple Music" },
          { rank: 4, title: "Sparkle (Movie Ver.)", artist: "RADWIMPS", plays: 22, platform: "Last.fm" },
        ],
      },
      yearly: {
        periodLabel: "2026 年度",
        totalTracks: 5142,
        totalHours: 328.4,
        uniqueArtists: 312,
        peakWindow: "21:30 – 00:30",
        platforms: [
          { id: "lastfm", name: "Last.fm", tracks: 2560, connected: false },
          { id: "spotify", name: "Spotify", tracks: 1482, connected: false },
          { id: "netease", name: "网易云音乐", tracks: 1100, connected: false },
        ],
        topTracks: [
          { rank: 1, title: "Merry Christmas Mr. Lawrence", artist: "坂本龙一", plays: 214, platform: "Spotify" },
          { rank: 2, title: "Aruarian Dance", artist: "Nujabes", plays: 186, platform: "网易云" },
          { rank: 3, title: "Summer", artist: "久石让", plays: 162, platform: "Apple Music" },
          { rank: 4, title: "Sparkle (Movie Ver.)", artist: "RADWIMPS", plays: 148, platform: "Last.fm" },
        ],
      },
    },
    extended: {
      monthly: [
        {
          id: "github",
          title: "GitHub 代码提交",
          sourceLabel: "GitHub Contributions",
          primaryMetric: "16",
          primaryUnit: "commits",
          secondaryDetail: "持续迭代个人站与工具脚本",
          connected: false,
        },
        {
          id: "wakatime",
          title: "WakaTime 编程时长",
          sourceLabel: "WakaTime API",
          primaryMetric: "112.5",
          primaryUnit: "小时",
          secondaryDetail: "TypeScript 48% · Python 31%",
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
          sourceLabel: "GitHub Contributions",
          primaryMetric: "30",
          primaryUnit: "commits",
          secondaryDetail: "公开仓库年度贡献汇总（自动更新）",
          connected: false,
        },
        {
          id: "wakatime",
          title: "WakaTime 编程时长",
          sourceLabel: "WakaTime API",
          primaryMetric: "1,384",
          primaryUnit: "小时",
          secondaryDetail: "TypeScript 46% · Python 33%",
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
    liveFeed: {
      weather: {
        city: "香港",
        temperatureC: 18,
        humidity: 72,
        condition: "多云",
        source: "Open-Meteo",
        live: false,
      },
      quote: {
        text: "接叶巢莺，平波卷絮，断桥斜日归船。",
        from: "高阳台·西湖春感",
        author: "张炎",
        source: "Hitokoto 一言",
        live: false,
      },
      aiEcosystem: {
        totalModels: 420,
        deepseekModels: 18,
        nvidiaModels: 24,
        freeModels: 28,
        latestModel: "DeepSeek-V4.1-Flash-1214",
        source: "OpenRouter Models",
        live: false,
      },
      techNews: [
        {
          id: 1,
          title: "DeepSeek & NVIDIA NIM Multi-Route Latency Notes",
          url: "https://news.ycombinator.com/",
          score: 128,
          domain: "news.ycombinator.com",
        },
        {
          id: 2,
          title: "Running Next.js Static Exports on Cloudflare Workers",
          url: "https://developers.cloudflare.com/workers/",
          score: 96,
          domain: "developers.cloudflare.com",
        },
        {
          id: 3,
          title: "Modern Dialog & Scroll Containment Patterns on the Web",
          url: "https://developer.mozilla.org/",
          score: 84,
          domain: "developer.mozilla.org",
        },
        {
          id: 4,
          title: "OpenRouter Model Catalog & Routing Overview",
          url: "https://openrouter.ai/models",
          score: 72,
          domain: "openrouter.ai",
        },
      ],
      techNewsLive: false,
    },
  };
}
