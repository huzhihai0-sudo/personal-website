import { UserRound } from "lucide-react";
import { InteractiveGlassCard } from "@/components/InteractiveGlassCard";
import { RevealSection } from "@/components/RevealSection";

const ABOUT_META = [
  { label: "内容方向", value: "技术博客 / 数字记录" },
  { label: "所在城市", value: "待填写" },
  { label: "当前状态", value: "持续更新中" },
];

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
            <p>
              你好，这里是我的个人博客与数字档案。我在这里长期沉淀写作笔记、产品观察与实用工具，同时也汇总每月、每年的数字生活轨迹。
            </p>
            <p>
              平时我喜欢研究清晰的信息结构、细腻的材质光影与自然顺手的交互反馈，相信好的数字作品应当让使用者几乎察觉不到技术本身的存在，只留下流畅与安心的体验。
            </p>
          </div>

          <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[var(--hairline)] pt-7 sm:grid-cols-3">
            {ABOUT_META.map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-[var(--fg-muted)]">{item.label}</dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--fg-primary)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 右侧：预留头像位置 */}
        <div className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, var(--orb-1) 0%, var(--orb-2) 45%, transparent 72%)",
            }}
            className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-[56px]"
          />

          <InteractiveGlassCard className="relative mx-auto flex aspect-[4/5] w-full max-w-sm flex-col items-center justify-center rounded-[var(--radius-glass-lg)] p-6 text-center lg:ml-auto">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] text-[var(--fg-muted)]">
              <UserRound className="h-10 w-10 stroke-[1.5]" aria-hidden="true" />
            </div>
            <p className="mt-6 text-sm font-medium text-[var(--fg-primary)]">
              预留头像位置
            </p>
            <p className="mt-1.5 text-xs text-[var(--fg-muted)]">
              可替换为个人照片（推荐 4:5 或 1:1）
            </p>
          </InteractiveGlassCard>
        </div>
      </RevealSection>
    </section>
  );
}
