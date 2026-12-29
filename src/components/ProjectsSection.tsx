import { ArrowUpRight } from "lucide-react";
import { InteractiveGlassCard } from "@/components/InteractiveGlassCard";
import { RevealSection } from "@/components/RevealSection";
import { PROJECT_ITEMS } from "@/data/site-content";

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative px-6 py-24 sm:px-10 sm:py-32"
    >
      <RevealSection className="mx-auto max-w-6xl">
        {/* 板块标题 */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] text-[var(--fg-muted)]">
            03 / 作品与工具
          </p>
          <h2 className="mt-4 text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-4xl">
            精选作品与工具
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--fg-secondary)]">
            围绕多路 AI 网关、边缘无服务器部署与个人数字档案沉淀的日常工具与实验项目。
          </p>
        </div>

        {/* 响应式网格：PC 端 3 列 / 平板 2 列 / 手机 1 列 */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECT_ITEMS.map((item) => {
            const isExternal = item.href.startsWith("http");
            return (
              <InteractiveGlassCard
                key={item.id}
                as="article"
                className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-glass-md)] p-6 sm:p-7"
              >
                {/* 顶部柔和液态光晕 */}
                <div
                  aria-hidden="true"
                  style={{ background: item.accentGradient }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-55"
                />

                <div className="relative">
                  <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
                    <span className="font-mono tabular-nums">{item.index}</span>
                    <span>{item.category}</span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                    {item.description}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {item.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-6 border-t border-[var(--hairline)] pt-4">
                  <a
                    href={item.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--fg-primary)]"
                  >
                    <span>{isExternal ? "访问仓库" : "查看详情"}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--fg-muted)] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg-primary)]"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </InteractiveGlassCard>
            );
          })}
        </div>
      </RevealSection>
    </section>
  );
}
