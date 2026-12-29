"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  CloudSun,
  Code2,
  Cpu,
  Flame,
  Music2,
  Newspaper,
  Quote,
  Radio,
  Sparkles,
} from "lucide-react";
import { InteractiveGlassCard } from "@/components/InteractiveGlassCard";
import { RevealSection } from "@/components/RevealSection";
import { createDemoSummary } from "@/lib/integrations/demo-data";
import type {
  ExtendedApiStat,
  HeatmapDay,
  HeatmapLayer,
  HeatLevel,
  ReportPeriod,
  SummaryPayload,
} from "@/lib/integrations/types";
import { EASE_OUT_EXPO } from "@/lib/motion";

const INITIAL_SUMMARY = createDemoSummary();

const HEAT_BG: Record<HeatLevel, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const LAYER_OPTIONS: Array<{ id: HeatmapLayer; label: string }> = [
  { id: "all", label: "全部轨迹" },
  { id: "tokens", label: "Token 消耗" },
  { id: "music", label: "听歌记录" },
  { id: "code", label: "代码与写作" },
];

const PERIOD_OPTIONS: Array<{ id: ReportPeriod; label: string }> = [
  { id: "monthly", label: "月度报告" },
  { id: "yearly", label: "年度报告" },
];

const EXTENDED_ICONS: Record<ExtendedApiStat["id"], typeof Code2> = {
  github: Code2,
  wakatime: Clock,
  media: BookOpen,
};

function formatTokens(count: number): string {
  if (count >= 1_000_000_000_000) {
    return `${(count / 1_000_000_000_000).toFixed(2)}万亿`;
  }
  if (count >= 1_000_000_000) {
    const yi = count / 100_000_000;
    return `${Math.round(yi).toLocaleString("en-US")}亿`;
  }
  if (count >= 100_000_000) {
    return `${(count / 100_000_000).toFixed(1)}亿`;
  }
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${Math.round(count / 1_000)}K`;
  return String(count);
}

function formatUpdatedTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "自动更新";
  return `${String(dt.getUTCHours() + 8 >= 24 ? dt.getUTCHours() + 8 - 24 : dt.getUTCHours() + 8).padStart(2, "0")}:${String(dt.getUTCMinutes()).padStart(2, "0")} UTC+8`;
}

export function InsightsSection() {
  const [summary, setSummary] = useState<SummaryPayload>(INITIAL_SUMMARY);
  const [period, setPeriod] = useState<ReportPeriod>("yearly");
  const [layer, setLayer] = useState<HeatmapLayer>("all");
  const [selectedDay, setSelectedDay] = useState<HeatmapDay>(
    INITIAL_SUMMARY.heatmap.days[INITIAL_SUMMARY.heatmap.days.length - 1]
  );

  // 客户端尝试拉取实时聚合接口（未配置环境变量时返回相同结构的示例数据）
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/summary", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SummaryPayload | null) => {
        if (data && Array.isArray(data.heatmap?.days) && data.heatmap.days.length > 0) {
          setSummary(data);
          setSelectedDay(data.heatmap.days[data.heatmap.days.length - 1]);
        }
      })
      .catch(() => {
        // 静默回退至已渲染的示例数据
      });

    return () => controller.abort();
  }, []);

  const tokenReport = summary.tokens[period];
  const musicReport = summary.music[period];
  const extendedCards = summary.extended[period];

  const maxTrendValue = useMemo(
    () => Math.max(...tokenReport.trend.map((point) => point.value), 1),
    [tokenReport.trend]
  );

  const maxTrackPlays = useMemo(
    () => Math.max(...musicReport.topTracks.map((track) => track.plays), 1),
    [musicReport.topTracks]
  );

  return (
    <section
      id="insights"
      className="relative px-6 py-24 sm:px-10 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <RevealSection>
          {/* 板块头部 + 月度/年度报告切换器 */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs tracking-[0.18em] text-[var(--fg-muted)]">
                02 / 数字轨迹
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)]">
                <Radio className="h-3 w-3" aria-hidden="true" />
                {summary.isLive
                  ? `已自动同步 ${summary.connectedSources.length} 个实时源 · ${formatUpdatedTime(summary.updatedAt)}`
                  : "准备接入实时公开 API"}
              </span>
            </div>
            <h2 className="mt-4 text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-4xl">
              年度热力图与算力档案
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--fg-secondary)]">
              集中记录以 DeepSeek 为主力、NVIDIA NIM 与 OpenRouter 协同的三千亿级 Token 消耗、音乐轨迹与公开代码提交。
            </p>
          </div>

          {/* 液态玻璃分段切换器：月度报告 / 年度报告 */}
          <div
            role="tablist"
            aria-label="报告时间维度"
            className="liquid-glass inline-flex w-fit shrink-0 items-center rounded-[var(--radius-glass-pill)] p-1"
          >
            {PERIOD_OPTIONS.map((option) => {
              const active = period === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(option.id)}
                  className={`relative rounded-[var(--radius-glass-pill)] px-4 py-1.5 text-sm transition-colors duration-200 ${
                    active
                      ? "font-medium text-[var(--fg-primary)]"
                      : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="report-period-pill"
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                      className="pointer-events-none absolute inset-0 -z-10 rounded-[var(--radius-glass-pill)] bg-[var(--bg-surface)] shadow-sm"
                    />
                  )}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. GitHub 风格 52 周贡献热力图 */}
        <div className="liquid-glass mt-10 rounded-[var(--radius-glass-lg)] p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
              <Activity className="h-4 w-4 text-[var(--fg-secondary)]" aria-hidden="true" />
              <span>近 52 周活动热力图</span>
            </div>

            {/* 维度过滤标签 */}
            <div
              role="group"
              aria-label="热力图数据维度"
              className="flex flex-wrap items-center gap-1.5"
            >
              {LAYER_OPTIONS.map((opt) => {
                const active = layer === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLayer(opt.id)}
                    className={`relative rounded-[var(--radius-glass-pill)] px-3 py-1 text-xs transition-colors duration-200 ${
                      active
                        ? "font-medium text-[var(--fg-primary)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="heatmap-layer-pill"
                        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                        className="pointer-events-none absolute inset-0 -z-10 rounded-[var(--radius-glass-pill)] bg-[var(--surface-hover)] ring-1 ring-[var(--hairline)]"
                      />
                    )}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 横向可滚动网格容器 */}
          <div className="mt-6 overflow-x-auto pb-2">
            <div className="inline-flex min-w-max items-start gap-2">
              {/* 星期标签 */}
              <div
                aria-hidden="true"
                className="mt-5 grid grid-rows-7 gap-[3px] pr-1 text-[10px] leading-[12px] text-[var(--fg-muted)] sm:gap-[4px]"
              >
                <span className="h-[11px] sm:h-[12px]" />
                <span className="flex h-[11px] items-center sm:h-[12px]">一</span>
                <span className="h-[11px] sm:h-[12px]" />
                <span className="flex h-[11px] items-center sm:h-[12px]">三</span>
                <span className="h-[11px] sm:h-[12px]" />
                <span className="flex h-[11px] items-center sm:h-[12px]">五</span>
                <span className="h-[11px] sm:h-[12px]" />
              </div>

              <div>
                {/* 月份刻度 */}
                <div
                  aria-hidden="true"
                  style={{ gridTemplateColumns: "repeat(52, minmax(0, 1fr))" }}
                  className="mb-1.5 grid gap-[3px] text-[10px] text-[var(--fg-muted)] sm:gap-[4px]"
                >
                  {Array.from({ length: 52 }).map((_, colIdx) => {
                    const marker = summary.heatmap.monthMarkers.find(
                      (m) => m.colIndex === colIdx
                    );
                    return (
                      <span key={colIdx} className="w-[11px] overflow-visible whitespace-nowrap sm:w-[12px]">
                        {marker?.label ?? ""}
                      </span>
                    );
                  })}
                </div>

                {/* 52 × 7 贡献格子 */}
                <div
                  role="grid"
                  aria-label="年度活动热力图格子"
                  className="grid grid-flow-col grid-rows-7 gap-[3px] sm:gap-[4px]"
                >
                  {summary.heatmap.days.map((day) => {
                    const level = day.levels[layer];
                    const isSelected = selectedDay.date === day.date;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setSelectedDay(day)}
                        onFocus={() => setSelectedDay(day)}
                        onClick={() => setSelectedDay(day)}
                        aria-label={`${day.date}：Token ${formatTokens(day.tokens)}，听歌 ${day.tracks} 首，代码与写作 ${day.commits} 次`}
                        style={{ backgroundColor: HEAT_BG[level] }}
                        className={`h-[11px] w-[11px] rounded-[3px] transition-[transform,box-shadow] duration-150 sm:h-[12px] sm:w-[12px] ${
                          isSelected
                            ? "ring-1 ring-[var(--fg-primary)] ring-offset-1 ring-offset-transparent"
                            : "hover:scale-125"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 选中日期详情与图例栏 */}
          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[var(--hairline)] pt-4 text-xs sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--fg-secondary)]">
              <span className="font-mono font-medium text-[var(--fg-primary)] tabular-nums">
                {selectedDay.date}
              </span>
              <span className="tabular-nums">
                Token：{formatTokens(selectedDay.tokens)}
              </span>
              <span className="tabular-nums">
                听歌：{selectedDay.tracks} 首
              </span>
              <span className="tabular-nums">
                提交：{selectedDay.commits} 次
              </span>
              {selectedDay.writingMinutes > 0 && (
                <span className="tabular-nums">
                  写作：{selectedDay.writingMinutes} 分钟
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-[var(--fg-muted)]">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                活跃 {summary.heatmap.activeDays} 天 · 最长连续 {summary.heatmap.longestStreak} 天
              </span>
              <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
                <span>少</span>
                {([0, 1, 2, 3, 4] as HeatLevel[]).map((lv) => (
                  <span
                    key={lv}
                    style={{ backgroundColor: HEAT_BG[lv] }}
                    className="h-2.5 w-2.5 rounded-[2px]"
                  />
                ))}
                <span>多</span>
              </div>
            </div>
          </div>
        </div>
        </RevealSection>

        {/* 2. 核心报告双栏：Token 用量报告 + 音乐平台听歌报告 */}
        <RevealSection className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* AI 中转站 Token 用量报告 */}
          <InteractiveGlassCard
            as="article"
            className="flex flex-col justify-between rounded-[var(--radius-glass-lg)] p-6 sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
                  <Cpu className="h-4 w-4 text-[var(--fg-secondary)]" aria-hidden="true" />
                  <span>中转站 Token 用量报告</span>
                </div>
                <span className="font-mono text-xs text-[var(--fg-muted)]">
                  {tokenReport.periodLabel}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-3xl font-semibold tracking-[-0.03em] text-[var(--fg-primary)] tabular-nums sm:text-4xl">
                    {formatTokens(tokenReport.totalTokens)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--fg-muted)] tabular-nums">
                    输入 {formatTokens(tokenReport.promptTokens)} · 输出{" "}
                    {formatTokens(tokenReport.completionTokens)} · {tokenReport.requestCount.toLocaleString("en-US")} 次调用
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-medium text-[var(--fg-primary)] tabular-nums">
                    ${tokenReport.estimatedCostUsd.toFixed(1)}
                  </p>
                  <p className="text-[11px] text-[var(--fg-muted)]">估算费用 (USD)</p>
                </div>
              </div>

              {/* 趋势柱状图 */}
              <div className="mt-7">
                <div className="flex h-28 items-end gap-1.5 sm:gap-2">
                  {tokenReport.trend.map((point) => {
                    const ratio = Math.max(point.value / maxTrendValue, 0.08);
                    return (
                      <div
                        key={point.label}
                        className="flex flex-1 flex-col items-center gap-1.5"
                      >
                        <motion.div
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: ratio }}
                          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                          title={`${point.label}：${point.value} ${tokenReport.trendUnit ?? "亿"} Tokens`}
                          className="h-24 w-full origin-bottom rounded-t-[6px]"
                          style={{
                            background:
                              "linear-gradient(180deg, var(--heat-3) 0%, var(--heat-1) 100%)",
                          }}
                        />
                        <span className="text-[10px] text-[var(--fg-muted)] tabular-nums">
                          {point.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top 模型占比 */}
              <div className="mt-7 space-y-3 border-t border-[var(--hairline)] pt-5">
                <p className="text-xs font-medium text-[var(--fg-muted)]">
                  主要模型分布
                </p>
                {tokenReport.topModels.map((model) => (
                  <div key={model.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--fg-primary)]">
                        {model.name}
                      </span>
                      <span className="font-mono text-[var(--fg-muted)] tabular-nums">
                        {formatTokens(model.tokens)} ({model.sharePercent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--heat-0)]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: model.sharePercent / 100 }}
                        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                        className="h-full origin-left rounded-full"
                        style={{ backgroundColor: "var(--heat-3)" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 已支持的中转站源 */}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--hairline)] pt-4">
              {tokenReport.providers.map((provider) => (
                <span
                  key={provider.id}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-1 text-[11px] text-[var(--fg-secondary)]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      provider.connected ? "bg-emerald-500" : "bg-[var(--fg-muted)]/50"
                    }`}
                  />
                  {provider.name}
                </span>
              ))}
            </div>
          </InteractiveGlassCard>

          {/* 音乐平台听歌报告 */}
          <InteractiveGlassCard
            as="article"
            className="flex flex-col justify-between rounded-[var(--radius-glass-lg)] p-6 sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
                  <Music2 className="h-4 w-4 text-[var(--fg-secondary)]" aria-hidden="true" />
                  <span>音乐平台听歌报告</span>
                </div>
                <span className="font-mono text-xs text-[var(--fg-muted)]">
                  {musicReport.periodLabel}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-3xl font-semibold tracking-[-0.03em] text-[var(--fg-primary)] tabular-nums sm:text-4xl">
                    {musicReport.totalTracks.toLocaleString("en-US")}
                    <span className="ml-1.5 text-base font-normal text-[var(--fg-muted)]">
                      首
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--fg-muted)] tabular-nums">
                    累计 {musicReport.totalHours} 小时 · {musicReport.uniqueArtists} 位音乐人
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-medium text-[var(--fg-primary)] tabular-nums">
                    {musicReport.peakWindow}
                  </p>
                  <p className="text-[11px] text-[var(--fg-muted)]">高频收听时段</p>
                </div>
              </div>

              {/* 常听曲目排行 */}
              <div className="mt-7 space-y-4 border-t border-[var(--hairline)] pt-5">
                <p className="text-xs font-medium text-[var(--fg-muted)]">
                  {period === "monthly" ? "本月循环曲目" : "年度最常听曲目"}
                </p>
                {musicReport.topTracks.map((track) => (
                  <div key={`${track.rank}-${track.title}`} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex min-w-0 items-baseline gap-2.5">
                        <span className="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                          0{track.rank}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--fg-primary)]">
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-[var(--fg-muted)]">
                            {track.artist} · {track.platform}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[var(--fg-secondary)] tabular-nums">
                        {track.plays} 次
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--heat-0)]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: track.plays / maxTrackPlays }}
                        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                        className="h-full origin-left rounded-full"
                        style={{ backgroundColor: "var(--heat-2)" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 平台聚合层说明 */}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--hairline)] pt-4">
              {musicReport.platforms.map((platform) => (
                <span
                  key={platform.id}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-1 text-[11px] text-[var(--fg-secondary)]"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      platform.connected ? "bg-emerald-500" : "bg-[var(--fg-muted)]/50"
                    }`}
                  />
                  {platform.name}
                </span>
              ))}
            </div>
          </InteractiveGlassCard>
        </RevealSection>

        {/* 3. 拓展 API 汇总卡片（PC 3 列 / 平板 1-3 自适应） */}
        <RevealSection>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {extendedCards.map((card) => {
            const Icon = EXTENDED_ICONS[card.id];
            return (
              <InteractiveGlassCard
                key={card.id}
                as="article"
                className="rounded-[var(--radius-glass-md)] p-6"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {card.title}
                  </span>
                  <span className="font-mono text-[11px]">{card.sourceLabel}</span>
                </div>
                <p className="mt-4 flex items-baseline gap-1.5 text-2xl font-semibold tracking-[-0.02em] text-[var(--fg-primary)] tabular-nums">
                  <span>{card.primaryMetric}</span>
                  <span className="text-xs font-normal text-[var(--fg-muted)]">
                    {card.primaryUnit}
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  {card.secondaryDetail}
                </p>
              </InteractiveGlassCard>
            );
          })}
        </div>

        {/* 4. 实时脉搏：免 Key 免费公开 API 自动更新 */}
        <div id="live-pulse" className="mt-10 scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--fg-secondary)]" aria-hidden="true" />
              <span>实时脉搏 · 免费公开 API 自动更新</span>
            </div>
            <span className="font-mono text-[11px] text-[var(--fg-muted)]">
              Edge SWR · 每 30 分钟自动刷新
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* 实时天气 */}
            <InteractiveGlassCard
              as="article"
              className="flex flex-col justify-between rounded-[var(--radius-glass-md)] p-6"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
                  <CloudSun className="h-4 w-4" aria-hidden="true" />
                  实时天气 · {summary.liveFeed.weather.city}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      summary.liveFeed.weather.live
                        ? "bg-emerald-500"
                        : "bg-[var(--fg-muted)]/50"
                    }`}
                  />
                  {summary.liveFeed.weather.source}
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="text-3xl font-semibold tracking-[-0.03em] text-[var(--fg-primary)] tabular-nums">
                  {summary.liveFeed.weather.temperatureC}°C
                </p>
                <span className="text-sm text-[var(--fg-secondary)]">
                  {summary.liveFeed.weather.condition}
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--fg-muted)] tabular-nums">
                相对湿度 {summary.liveFeed.weather.humidity}% · 双源自动容灾（Open-Meteo / wttr.in）
              </p>
            </InteractiveGlassCard>

            {/* 每日一言 */}
            <InteractiveGlassCard
              as="article"
              className="flex flex-col justify-between rounded-[var(--radius-glass-md)] p-6"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
                  <Quote className="h-4 w-4" aria-hidden="true" />
                  每日一言
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      summary.liveFeed.quote.live
                        ? "bg-emerald-500"
                        : "bg-[var(--fg-muted)]/50"
                    }`}
                  />
                  {summary.liveFeed.quote.source}
                </span>
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-[var(--fg-primary)]">
                “{summary.liveFeed.quote.text}”
              </blockquote>
              <p className="mt-3 text-right text-xs text-[var(--fg-muted)]">
                — {summary.liveFeed.quote.author ? `${summary.liveFeed.quote.author} ` : ""}
                《{summary.liveFeed.quote.from}》
              </p>
            </InteractiveGlassCard>

            {/* OpenRouter 公开模型生态 */}
            <InteractiveGlassCard
              as="article"
              className="flex flex-col justify-between rounded-[var(--radius-glass-md)] p-6 md:col-span-2 lg:col-span-1"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                  AI 模型生态雷达
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      summary.liveFeed.aiEcosystem.live
                        ? "bg-emerald-500"
                        : "bg-[var(--fg-muted)]/50"
                    }`}
                  />
                  OpenRouter
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="text-3xl font-semibold tracking-[-0.03em] text-[var(--fg-primary)] tabular-nums">
                  {summary.liveFeed.aiEcosystem.totalModels}
                </p>
                <span className="text-xs text-[var(--fg-muted)]">个在线模型</span>
              </div>
              <p className="mt-2 text-xs text-[var(--fg-secondary)] tabular-nums">
                DeepSeek {summary.liveFeed.aiEcosystem.deepseekModels} · NVIDIA{" "}
                {summary.liveFeed.aiEcosystem.nvidiaModels} · 免费{" "}
                {summary.liveFeed.aiEcosystem.freeModels}
              </p>
              <p className="mt-1 truncate text-[11px] text-[var(--fg-muted)]">
                最新上架：{summary.liveFeed.aiEcosystem.latestModel}
              </p>
            </InteractiveGlassCard>
          </div>

          {/* Hacker News 技术热点 */}
          <div className="liquid-glass mt-6 overflow-hidden rounded-[var(--radius-glass-md)]">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] px-5 py-3.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--fg-secondary)]">
                <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                Hacker News 实时热点
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--fg-muted)]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    summary.liveFeed.techNewsLive
                      ? "bg-emerald-500"
                      : "bg-[var(--fg-muted)]/50"
                  }`}
                />
                Top 4
              </span>
            </div>
            <ul className="divide-y divide-[var(--hairline)]">
              {summary.liveFeed.techNews.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 px-5 py-3.5 text-xs transition-colors duration-200 hover:bg-[var(--surface-hover)] sm:text-sm"
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="shrink-0 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="truncate font-medium text-[var(--fg-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-[var(--fg-muted)] tabular-nums">
                      <span className="hidden sm:inline">{item.domain}</span>
                      <span>{item.score} pts</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg-primary)]"
                        aria-hidden="true"
                      />
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 后续可继续拓展的数据源提示 */}
        <p className="mt-6 text-center text-xs text-[var(--fg-muted)]">
          已默认启用 5 个零配置免费公开 API 自动更新；配置私有 Secrets 后可同步个人中转站、Last.fm、WakaTime 与 NeoDB 实时账单。
        </p>
        </RevealSection>
      </div>
    </section>
  );
}
