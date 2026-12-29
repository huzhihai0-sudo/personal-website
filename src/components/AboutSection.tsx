import { InteractiveGlassCard } from "@/components/InteractiveGlassCard";
import { RevealSection } from "@/components/RevealSection";
import { PROFILE } from "@/data/site-content";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative px-6 py-24 sm:px-10 sm:py-32"
    >
      <RevealSection className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* 左侧：个人介绍文字区域 */}
        <div className="lg:col-span-7">
          <p className="font-mono text-xs tracking-[0.18em] text-[var(--fg-muted)]">
            01 / 关于我
          </p>
          <h2 className="mt-4 text-balance text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-4xl">
            在工程精度与视觉温度之间，寻找恰如其分的表达。
          </h2>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-[var(--fg-secondary)]">
            {PROFILE.bioParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <ul
            aria-label="技术与关注方向"
            className="mt-7 flex flex-wrap gap-2"
          >
            {PROFILE.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-3 py-1 text-xs font-medium text-[var(--fg-secondary)]"
              >
                {tag}
              </li>
            ))}
          </ul>

          <dl className="mt-9 grid grid-cols-1 gap-6 border-t border-[var(--hairline)] pt-7 sm:grid-cols-3">
            {PROFILE.meta.map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-[var(--fg-muted)]">{item.label}</dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--fg-primary)] tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 右侧：二次元动漫头像玻璃卡片 */}
        <div className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, var(--orb-1) 0%, var(--orb-2) 45%, transparent 72%)",
            }}
            className="pointer-events-none absolute -inset-6 rounded-full opacity-80 blur-[56px]"
          />

          <InteractiveGlassCard className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-[var(--radius-glass-lg)] p-2.5 lg:ml-auto">
            <div className="relative h-full w-full overflow-hidden rounded-[calc(var(--radius-glass-lg)-0.5rem)] bg-[var(--bg-surface)]">
              <img
                src={PROFILE.avatarSrc}
                alt={PROFILE.avatarAlt}
                width={768}
                height={1024}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />

              {/* 底部柔和渐变与毛玻璃名片条 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
              />
              <div className="absolute inset-x-3 bottom-3 rounded-[var(--radius-glass-md)] border border-white/25 bg-white/18 px-4 py-3 text-white backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold tracking-[-0.01em]">
                      {PROFILE.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-white/85">
                      {PROFILE.handle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 text-[10px] font-medium">
                    UTC+8
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-white/90">
                  {PROFILE.avatarBadge}
                </p>
              </div>
            </div>
          </InteractiveGlassCard>
        </div>
      </RevealSection>
    </section>
  );
}
