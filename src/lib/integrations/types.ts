export type ReportPeriod = "monthly" | "yearly";

export type HeatmapLayer = "all" | "tokens" | "music" | "code";

export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  monthLabel: string; // e.g. "12月"
  dayOfWeek: number; // 0 (周日) .. 6 (周六)
  tokens: number; // 当日 Token 总消耗
  tracks: number; // 当日听歌首数
  commits: number; // 当日代码提交与写作记录数
  writingMinutes: number; // 当日写作时长（分钟）
  levels: Record<HeatmapLayer, HeatLevel>;
}

export interface RelayProviderStat {
  id: string;
  name: string;
  type: "new-api" | "one-api" | "openrouter" | "official";
  tokens: number;
  costUsd: number;
  connected: boolean;
}

export interface ModelUsageStat {
  name: string;
  tokens: number;
  sharePercent: number;
}

export interface TrendPoint {
  label: string;
  value: number; // tokens（百万级或千级，由 unit 说明）
}

export interface TokenUsageReport {
  periodLabel: string;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
  requestCount: number;
  trend: TrendPoint[];
  providers: RelayProviderStat[];
  topModels: ModelUsageStat[];
}

export interface MusicTrackItem {
  rank: number;
  title: string;
  artist: string;
  plays: number;
  platform: string;
}

export interface MusicPlatformStat {
  id: string;
  name: string;
  tracks: number;
  connected: boolean;
}

export interface MusicListeningReport {
  periodLabel: string;
  totalTracks: number;
  totalHours: number;
  uniqueArtists: number;
  peakWindow: string;
  platforms: MusicPlatformStat[];
  topTracks: MusicTrackItem[];
}

export interface ExtendedApiStat {
  id: "github" | "wakatime" | "media";
  title: string;
  sourceLabel: string;
  primaryMetric: string;
  primaryUnit: string;
  secondaryDetail: string;
  connected: boolean;
}

export interface SummaryPayload {
  isLive: boolean;
  connectedSources: string[];
  updatedAt: string;
  heatmap: {
    days: HeatmapDay[];
    activeDays: number;
    longestStreak: number;
    monthMarkers: Array<{ colIndex: number; label: string }>;
  };
  tokens: Record<ReportPeriod, TokenUsageReport>;
  music: Record<ReportPeriod, MusicListeningReport>;
  extended: Record<ReportPeriod, ExtendedApiStat[]>;
}
