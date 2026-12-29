import { createDemoSummary } from "@/lib/integrations/demo-data";
import type {
  HeatmapDay,
  LiveAiEcosystemInfo,
  LiveQuoteInfo,
  LiveTechNewsItem,
  LiveWeatherInfo,
  MusicTrackItem,
  RelayProviderStat,
  SummaryPayload,
} from "@/lib/integrations/types";

interface RelayConfigEntry {
  name: string;
  type: "new-api" | "one-api" | "openrouter" | "nvidia";
  baseUrl: string;
  apiKey: string;
  userId?: string;
}

type EnvRecord = Record<string, string | undefined>;

const REQUEST_TIMEOUT_MS = 4500;
const DEFAULT_GITHUB_USERNAME = "huzhihai0-sudo";

const WMO_WEATHER_LABELS: Record<number, string> = {
  0: "晴朗",
  1: "大致晴朗",
  2: "多云",
  3: "阴天",
  45: "有雾",
  48: "雾凇",
  51: "小毛毛雨",
  53: "毛毛雨",
  55: "浓毛毛雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  71: "小雪",
  73: "中雪",
  75: "大雪",
  80: "阵雨",
  81: "强阵雨",
  82: "暴雨",
  95: "雷阵雨",
  96: "雷暴",
  99: "强雷暴",
};

function translateWeatherCode(code: number): string {
  return WMO_WEATHER_LABELS[code] ?? "微云";
}

function translateWttrDesc(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes("sunny") || lower.includes("clear")) return "晴朗";
  if (lower.includes("partly cloudy")) return "局部多云";
  if (lower.includes("cloud") || lower.includes("overcast")) return "多云";
  if (lower.includes("thunder")) return "雷阵雨";
  if (lower.includes("rain") || lower.includes("shower") || lower.includes("drizzle")) return "有雨";
  if (lower.includes("mist") || lower.includes("fog") || lower.includes("haze")) return "薄雾";
  return raw || "微云";
}

function extractDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return "news.ycombinator.com";
  }
}

/**
 * 尝试拉取各 AI 中转站（One API / New API、OpenRouter）的真实用量。
 * 未配置环境变量或请求失败时保留默认数据，避免拖垮页面。
 */
async function fetchRelayTokenSummary(
  base: SummaryPayload,
  env: EnvRecord
): Promise<{ connected: boolean; providers?: RelayProviderStat[] }> {
  const rawConfig = env.AI_RELAYS_CONFIG;
  if (!rawConfig) return { connected: false };

  try {
    const entries = JSON.parse(rawConfig) as RelayConfigEntry[];
    if (!Array.isArray(entries) || entries.length === 0) {
      return { connected: false };
    }

    const results: RelayProviderStat[] = [];

    for (const entry of entries) {
      const cleanBase = entry.baseUrl.replace(/\/$/, "");
      if (entry.type === "openrouter") {
        // 优先使用 OpenRouter 新版 GET /api/v1/key，失败时回退至 /api/v1/auth/key
        let res = await fetch(`${cleanBase}/api/v1/key`, {
          headers: { Authorization: `Bearer ${entry.apiKey}` },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) {
          res = await fetch(`${cleanBase}/api/v1/auth/key`, {
            headers: { Authorization: `Bearer ${entry.apiKey}` },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          });
        }
        if (!res.ok) continue;
        const json = (await res.json()) as {
          data?: { usage?: number; usage_monthly?: number };
        };
        const usageUsd = Number(json.data?.usage ?? 0);
        results.push({
          id: `relay-${entry.name}`,
          name: entry.name,
          type: "openrouter",
          tokens: Math.round(usageUsd * 450000),
          costUsd: Number(usageUsd.toFixed(2)),
          connected: true,
        });
      } else if (entry.type === "new-api" || entry.type === "one-api") {
        const headers: Record<string, string> = {
          Authorization: `Bearer ${entry.apiKey}`,
        };
        if (entry.userId) {
          headers["New-Api-User"] = entry.userId;
        }
        const res = await fetch(`${cleanBase}/api/user/self`, {
          headers,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) continue;
        const json = (await res.json()) as { data?: { used_quota?: number } };
        const usedQuota = Number(json.data?.used_quota ?? 0);
        const costUsd = Number((usedQuota / 500000).toFixed(2));
        results.push({
          id: `relay-${entry.name}`,
          name: entry.name,
          type: entry.type,
          tokens: Math.round(usedQuota * 1.4),
          costUsd,
          connected: true,
        });
      }
    }

    if (results.length > 0) {
      return { connected: true, providers: results };
    }
  } catch {
    return { connected: false };
  }

  return { connected: false, providers: base.tokens.monthly.providers };
}

/**
 * 尝试通过 Last.fm（支持聚合 Spotify / Apple Music / 网易云 scrobble）拉取月度听歌汇总。
 */
async function fetchMusicSummary(env: EnvRecord): Promise<{
  connected: boolean;
  topTracks?: MusicTrackItem[];
  totalTracks?: number;
}> {
  const apiKey = env.LASTFM_API_KEY;
  const username = env.LASTFM_USERNAME;
  if (!apiKey || !username) return { connected: false };

  try {
    const url = new URL("https://ws.audioscrobbler.com/2.0/");
    url.searchParams.set("method", "user.gettoptracks");
    url.searchParams.set("user", username);
    url.searchParams.set("period", "1month");
    url.searchParams.set("limit", "4");
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("format", "json");

    const res = await fetch(url.toString(), {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return { connected: false };

    const json = (await res.json()) as {
      toptracks?: {
        track?: Array<{
          name?: string;
          playcount?: string;
          artist?: { name?: string };
        }>;
        "@attr"?: { total?: string };
      };
    };

    const rawTracks = json.toptracks?.track ?? [];
    if (rawTracks.length === 0) return { connected: false };

    return {
      connected: true,
      totalTracks: Number(json.toptracks?.["@attr"]?.total ?? rawTracks.length),
      topTracks: rawTracks.map((t, index) => ({
        rank: index + 1,
        title: t.name ?? "未知曲目",
        artist: t.artist?.name ?? "未知歌手",
        plays: Number(t.playcount ?? 0),
        platform: "Last.fm",
      })),
    };
  } catch {
    return { connected: false };
  }
}

/**
 * 免费公开 API #1：GitHub 贡献图（无需 Token；若已配置 GITHUB_TOKEN 则优先走官方 GraphQL）。
 */
async function fetchPublicGitHubContributions(username: string): Promise<{
  totalCommits: number;
  dailyMap: Map<string, number>;
  sourceLabel: string;
} | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        headers: { "User-Agent": "personal-website-edge" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      total?: { lastYear?: number };
      contributions?: Array<{ date?: string; count?: number }>;
    };
    const totalCommits = json.total?.lastYear;
    if (typeof totalCommits !== "number") return null;

    const dailyMap = new Map<string, number>();
    for (const item of json.contributions ?? []) {
      if (item.date && typeof item.count === "number") {
        dailyMap.set(item.date, item.count);
      }
    }

    return {
      totalCommits,
      dailyMap,
      sourceLabel: "GitHub Public API",
    };
  } catch {
    return null;
  }
}

/**
 * 尝试拉取拓展 API：GitHub（优先 GraphQL，未配 Token 自动走免费公开贡献图）、WakaTime、NeoDB。
 */
async function fetchExtendedSummary(env: EnvRecord): Promise<{
  github?: {
    totalCommits: number;
    monthlyCommits?: number;
    dailyMap?: Map<string, number>;
    sourceLabel?: string;
  };
  wakatime?: { hours: number; topLanguage: string };
  media?: { count: number };
}> {
  const result: {
    github?: {
      totalCommits: number;
      monthlyCommits?: number;
      dailyMap?: Map<string, number>;
      sourceLabel?: string;
    };
    wakatime?: { hours: number; topLanguage: string };
    media?: { count: number };
  } = {};

  const ghToken = env.GITHUB_TOKEN;
  const ghUser = env.GITHUB_USERNAME || DEFAULT_GITHUB_USERNAME;
  if (ghToken && ghUser) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ghToken}`,
          "Content-Type": "application/json",
          "User-Agent": "personal-website-edge",
        },
        body: JSON.stringify({
          query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions}}}}`,
          variables: { login: ghUser },
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            user?: {
              contributionsCollection?: {
                contributionCalendar?: { totalContributions?: number };
              };
            };
          };
        };
        const total =
          json.data?.user?.contributionsCollection?.contributionCalendar
            ?.totalContributions;
        if (typeof total === "number") {
          result.github = { totalCommits: total, sourceLabel: "GitHub GraphQL" };
        }
      }
    } catch {
      // 回退到公开贡献图接口
    }
  }

  if (!result.github) {
    const publicGh = await fetchPublicGitHubContributions(ghUser);
    if (publicGh) {
      const nowCutoff = Date.now() - 30 * 86400000;
      let monthlyCommits = 0;
      for (const [dateStr, count] of publicGh.dailyMap.entries()) {
        const ts = Date.parse(`${dateStr}T00:00:00Z`);
        if (!Number.isNaN(ts) && ts >= nowCutoff) {
          monthlyCommits += count;
        }
      }
      result.github = {
        totalCommits: publicGh.totalCommits,
        monthlyCommits,
        dailyMap: publicGh.dailyMap,
        sourceLabel: publicGh.sourceLabel,
      };
    }
  }

  const wakaKey = env.WAKATIME_API_KEY;
  if (wakaKey) {
    try {
      const auth = btoa(wakaKey);
      const res = await fetch(
        "https://wakatime.com/api/v1/users/current/stats/last_30_days",
        {
          headers: { Authorization: `Basic ${auth}` },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            total_seconds?: number;
            languages?: Array<{ name?: string; percent?: number }>;
          };
        };
        const totalSec = Number(json.data?.total_seconds ?? 0);
        const topLang = json.data?.languages?.[0];
        result.wakatime = {
          hours: Number((totalSec / 3600).toFixed(1)),
          topLanguage: topLang
            ? `${topLang.name ?? "Code"} ${Math.round(topLang.percent ?? 0)}%`
            : "已连接实时统计",
        };
      }
    } catch {
      // 忽略单个源异常
    }
  }

  const neodbToken = env.NEODB_ACCESS_TOKEN;
  if (neodbToken) {
    try {
      const res = await fetch("https://neodb.social/api/me/shelf/complete?page=1", {
        headers: { Authorization: `Bearer ${neodbToken}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (res.ok) {
        const json = (await res.json()) as { count?: number };
        if (typeof json.count === "number") {
          result.media = { count: json.count };
        }
      }
    } catch {
      // 忽略单个源异常
    }
  }

  return result;
}

/**
 * 免费公开 API #2：实时天气（优先 Open-Meteo，限流/异常时自动回退 wttr.in）。
 */
async function fetchLiveWeather(): Promise<LiveWeatherInfo | null> {
  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FShanghai",
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
        };
      };
      if (typeof json.current?.temperature_2m === "number") {
        return {
          city: "香港",
          temperatureC: Math.round(json.current.temperature_2m),
          humidity: Math.round(json.current.relative_humidity_2m ?? 70),
          condition: translateWeatherCode(json.current.weather_code ?? 2),
          source: "Open-Meteo",
          live: true,
        };
      }
    }
  } catch {
    // 继续尝试 wttr.in 回退
  }

  try {
    const res = await fetch("https://wttr.in/Hong+Kong?format=j1", {
      headers: { "User-Agent": "curl/8.5.0" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      current_condition?: Array<{
        temp_C?: string;
        humidity?: string;
        weatherDesc?: Array<{ value?: string }>;
      }>;
    };
    const current = json.current_condition?.[0];
    if (!current || current.temp_C === undefined) return null;
    return {
      city: "香港",
      temperatureC: Math.round(Number(current.temp_C)),
      humidity: Math.round(Number(current.humidity ?? 70)),
      condition: translateWttrDesc(current.weatherDesc?.[0]?.value ?? ""),
      source: "wttr.in",
      live: true,
    };
  } catch {
    return null;
  }
}

/**
 * 免费公开 API #3：Hitokoto 一言（文学 / 诗词 / 哲学短句）。
 */
async function fetchLiveQuote(): Promise<LiveQuoteInfo | null> {
  try {
    const res = await fetch("https://v1.hitokoto.cn/?c=d&c=i&c=k&encode=json", {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      hitokoto?: string;
      from?: string;
      from_who?: string | null;
    };
    if (!json.hitokoto) return null;
    return {
      text: json.hitokoto,
      from: json.from ?? "一言",
      author: json.from_who ?? undefined,
      source: "Hitokoto 一言",
      live: true,
    };
  } catch {
    return null;
  }
}

/**
 * 免费公开 API #4：OpenRouter 公开模型目录统计（免 Key，自动追踪 DeepSeek / NVIDIA / 免费模型数量）。
 */
async function fetchOpenRouterEcosystem(): Promise<LiveAiEcosystemInfo | null> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{
        id?: string;
        name?: string;
        created?: number;
      }>;
    };
    const models = json.data ?? [];
    if (models.length === 0) return null;

    let deepseekModels = 0;
    let nvidiaModels = 0;
    let freeModels = 0;
    let latestModel = models[0]?.name ?? models[0]?.id ?? "未知";
    let latestCreated = -1;

    for (const m of models) {
      const idLower = (m.id ?? "").toLowerCase();
      if (idLower.includes("deepseek")) deepseekModels += 1;
      if (idLower.includes("nvidia")) nvidiaModels += 1;
      if (idLower.endsWith(":free")) freeModels += 1;
      const created = Number(m.created ?? 0);
      if (created > latestCreated && m.name) {
        latestCreated = created;
        latestModel = m.name.replace(/^[^:]+:\s*/, "");
      }
    }

    return {
      totalModels: models.length,
      deepseekModels,
      nvidiaModels,
      freeModels,
      latestModel,
      source: "OpenRouter Models",
      live: true,
    };
  } catch {
    return null;
  }
}

/**
 * 免费公开 API #5：Hacker News 实时技术热点（免 Key）。
 */
async function fetchHackerNewsTop(): Promise<LiveTechNewsItem[] | null> {
  try {
    const idsRes = await fetch(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
    );
    if (!idsRes.ok) return null;
    const ids = ((await idsRes.json()) as number[]).slice(0, 6);
    if (ids.length === 0) return null;

    const settled = await Promise.allSettled(
      ids.map(async (id) => {
        const res = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
        );
        if (!res.ok) return null;
        const item = (await res.json()) as {
          id?: number;
          title?: string;
          url?: string;
          score?: number;
        };
        if (!item?.id || !item.title) return null;
        const url = item.url ?? `https://news.ycombinator.com/item?id=${item.id}`;
        return {
          id: item.id,
          title: item.title,
          url,
          score: Number(item.score ?? 0),
          domain: extractDomain(url),
        } satisfies LiveTechNewsItem;
      })
    );

    const items: LiveTechNewsItem[] = [];
    for (const s of settled) {
      if (s.status === "fulfilled" && s.value) {
        items.push(s.value);
      }
      if (items.length >= 4) break;
    }

    return items.length > 0 ? items : null;
  } catch {
    return null;
  }
}

function mergeGitHubIntoHeatmap(
  days: HeatmapDay[],
  dailyMap: Map<string, number>
): HeatmapDay[] {
  return days.map((day) => {
    const realCommits = dailyMap.get(day.date);
    if (typeof realCommits !== "number") return day;
    const codeScore = realCommits + Math.round(day.writingMinutes / 35);
    const codeLevel =
      codeScore <= 0
        ? 0
        : codeScore < 2
          ? 1
          : codeScore < 4
            ? 2
            : codeScore < 7
              ? 3
              : 4;
    return {
      ...day,
      commits: realCommits,
      levels: {
        ...day.levels,
        code: codeLevel,
      },
    };
  });
}

/**
 * 聚合全部数据源：
 * - 零配置免费公开 API 自动刷新（GitHub 公开贡献图 / 天气 / 一言 / OpenRouter 模型生态 / HN 热点）
 * - 存在私有环境变量时自动合并实时 Token、听歌、WakaTime、书影音数据
 */
export async function getAggregatedSummary(
  env: EnvRecord = process.env
): Promise<SummaryPayload> {
  const payload = createDemoSummary();
  const connectedSources: string[] = [];

  const [
    relaysResult,
    musicResult,
    extendedResult,
    weatherResult,
    quoteResult,
    ecosystemResult,
    newsResult,
  ] = await Promise.allSettled([
    fetchRelayTokenSummary(payload, env),
    fetchMusicSummary(env),
    fetchExtendedSummary(env),
    fetchLiveWeather(),
    fetchLiveQuote(),
    fetchOpenRouterEcosystem(),
    fetchHackerNewsTop(),
  ]);

  if (
    relaysResult.status === "fulfilled" &&
    relaysResult.value.connected &&
    relaysResult.value.providers
  ) {
    connectedSources.push("AI 中转站");
    const totalTokens = relaysResult.value.providers.reduce((sum, p) => sum + p.tokens, 0);
    const totalCost = relaysResult.value.providers.reduce((sum, p) => sum + p.costUsd, 0);
    payload.tokens.yearly.providers = relaysResult.value.providers;
    payload.tokens.yearly.totalTokens = totalTokens;
    payload.tokens.yearly.estimatedCostUsd = Number(totalCost.toFixed(2));
  }

  if (
    musicResult.status === "fulfilled" &&
    musicResult.value.connected &&
    musicResult.value.topTracks
  ) {
    connectedSources.push("Last.fm 音乐");
    payload.music.monthly.topTracks = musicResult.value.topTracks;
    if (typeof musicResult.value.totalTracks === "number") {
      payload.music.monthly.totalTracks = musicResult.value.totalTracks;
    }
    payload.music.monthly.platforms = payload.music.monthly.platforms.map((p) =>
      p.id === "lastfm" ? { ...p, connected: true } : p
    );
  }

  if (extendedResult.status === "fulfilled") {
    const extended = extendedResult.value;
    if (extended.github) {
      connectedSources.push("GitHub");
      payload.extended.yearly = payload.extended.yearly.map((item) =>
        item.id === "github"
          ? {
              ...item,
              primaryMetric: extended.github!.totalCommits.toLocaleString("en-US"),
              sourceLabel: extended.github!.sourceLabel ?? item.sourceLabel,
              secondaryDetail: "公开仓库年度贡献（已实时同步）",
              connected: true,
            }
          : item
      );
      if (typeof extended.github.monthlyCommits === "number") {
        payload.extended.monthly = payload.extended.monthly.map((item) =>
          item.id === "github"
            ? {
                ...item,
                primaryMetric: extended.github!.monthlyCommits!.toLocaleString("en-US"),
                sourceLabel: extended.github!.sourceLabel ?? item.sourceLabel,
                secondaryDetail: "近 30 天公开代码提交（实时同步）",
                connected: true,
              }
            : item
        );
      }
      if (extended.github.dailyMap) {
        payload.heatmap.days = mergeGitHubIntoHeatmap(
          payload.heatmap.days,
          extended.github.dailyMap
        );
      }
    }

    if (extended.wakatime) {
      connectedSources.push("WakaTime");
      payload.extended.monthly = payload.extended.monthly.map((item) =>
        item.id === "wakatime"
          ? {
              ...item,
              primaryMetric: String(extended.wakatime!.hours),
              secondaryDetail: extended.wakatime!.topLanguage,
              connected: true,
            }
          : item
      );
    }

    if (extended.media) {
      connectedSources.push("NeoDB 书影音");
      payload.extended.yearly = payload.extended.yearly.map((item) =>
        item.id === "media"
          ? {
              ...item,
              primaryMetric: String(extended.media!.count),
              connected: true,
            }
          : item
      );
    }
  }

  if (weatherResult.status === "fulfilled" && weatherResult.value) {
    connectedSources.push(`天气 (${weatherResult.value.source})`);
    payload.liveFeed.weather = weatherResult.value;
  }

  if (quoteResult.status === "fulfilled" && quoteResult.value) {
    connectedSources.push("Hitokoto 一言");
    payload.liveFeed.quote = quoteResult.value;
  }

  if (ecosystemResult.status === "fulfilled" && ecosystemResult.value) {
    connectedSources.push("OpenRouter 模型生态");
    payload.liveFeed.aiEcosystem = ecosystemResult.value;
  }

  if (newsResult.status === "fulfilled" && newsResult.value) {
    connectedSources.push("Hacker News");
    payload.liveFeed.techNews = newsResult.value;
    payload.liveFeed.techNewsLive = true;
  }

  payload.isLive = connectedSources.length > 0;
  payload.connectedSources = connectedSources;
  if (payload.isLive) {
    payload.updatedAt = new Date().toISOString();
  }

  return payload;
}
