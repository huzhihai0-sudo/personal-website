import { createDemoSummary } from "@/lib/integrations/demo-data";
import type {
  MusicTrackItem,
  RelayProviderStat,
  SummaryPayload,
} from "@/lib/integrations/types";

interface RelayConfigEntry {
  name: string;
  type: "new-api" | "one-api" | "openrouter";
  baseUrl: string;
  apiKey: string;
  userId?: string;
}

const REQUEST_TIMEOUT_MS = 5000;

/**
 * 尝试拉取各 AI 中转站（One API / New API、OpenRouter）的真实用量。
 * 未配置环境变量或请求失败时自动保留占位数据，避免拖垮页面。
 */
type EnvRecord = Record<string, string | undefined>;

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
      if (entry.type === "openrouter") {
        const res = await fetch(`${entry.baseUrl.replace(/\/$/, "")}/api/v1/auth/key`, {
          headers: { Authorization: `Bearer ${entry.apiKey}` },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) continue;
        const json = (await res.json()) as { data?: { usage?: number } };
        const usageUsd = Number(json.data?.usage ?? 0);
        results.push({
          id: `relay-${entry.name}`,
          name: entry.name,
          type: "openrouter",
          tokens: Math.round(usageUsd * 450000),
          costUsd: Number(usageUsd.toFixed(2)),
          connected: true,
        });
      } else {
        // One API / New API 常见用户额度查询接口（不同分支路径可能微调）
        const headers: Record<string, string> = {
          Authorization: `Bearer ${entry.apiKey}`,
        };
        if (entry.userId) {
          headers["New-Api-User"] = entry.userId;
        }
        const res = await fetch(`${entry.baseUrl.replace(/\/$/, "")}/api/user/self`, {
          headers,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) continue;
        const json = (await res.json()) as { data?: { used_quota?: number } };
        const usedQuota = Number(json.data?.used_quota ?? 0);
        // New API 默认 500000 quota ≈ $1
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
 * 尝试拉取拓展 API：GitHub 年度贡献数、WakaTime 近 30 天编程时长、NeoDB 书影音。
 */
async function fetchExtendedSummary(env: EnvRecord): Promise<{
  github?: { totalCommits: number };
  wakatime?: { hours: number; topLanguage: string };
  media?: { count: number };
}> {
  const result: {
    github?: { totalCommits: number };
    wakatime?: { hours: number; topLanguage: string };
    media?: { count: number };
  } = {};

  const ghToken = env.GITHUB_TOKEN;
  const ghUser = env.GITHUB_USERNAME;
  if (ghToken && ghUser) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ghToken}`,
          "Content-Type": "application/json",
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
          result.github = { totalCommits: total };
        }
      }
    } catch {
      // 忽略单个源异常，回退预览数据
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
 * 聚合全部数据源：存在真实环境变量时合并实时结果，否则返回确定性预览数据。
 */
export async function getAggregatedSummary(
  env: EnvRecord = process.env
): Promise<SummaryPayload> {
  const payload = createDemoSummary();
  const connectedSources: string[] = [];

  const [relays, music, extended] = await Promise.all([
    fetchRelayTokenSummary(payload, env),
    fetchMusicSummary(env),
    fetchExtendedSummary(env),
  ]);

  if (relays.connected && relays.providers) {
    connectedSources.push("AI 中转站");
    const totalTokens = relays.providers.reduce((sum, p) => sum + p.tokens, 0);
    const totalCost = relays.providers.reduce((sum, p) => sum + p.costUsd, 0);
    payload.tokens.yearly.providers = relays.providers;
    payload.tokens.yearly.totalTokens = totalTokens;
    payload.tokens.yearly.estimatedCostUsd = Number(totalCost.toFixed(2));
  }

  if (music.connected && music.topTracks) {
    connectedSources.push("Last.fm 音乐");
    payload.music.monthly.topTracks = music.topTracks;
    if (typeof music.totalTracks === "number") {
      payload.music.monthly.totalTracks = music.totalTracks;
    }
    payload.music.monthly.platforms = payload.music.monthly.platforms.map((p) =>
      p.id === "lastfm" ? { ...p, connected: true } : p
    );
  }

  if (extended.github) {
    connectedSources.push("GitHub");
    payload.extended.yearly = payload.extended.yearly.map((item) =>
      item.id === "github"
        ? {
            ...item,
            primaryMetric: extended.github!.totalCommits.toLocaleString("en-US"),
            connected: true,
          }
        : item
    );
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

  payload.isLive = connectedSources.length > 0;
  payload.connectedSources = connectedSources;

  return payload;
}
