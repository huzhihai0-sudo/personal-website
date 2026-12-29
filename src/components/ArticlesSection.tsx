import { ArrowUpRight } from "lucide-react";
import { RevealSection } from "@/components/RevealSection";
import { ARTICLE_ITEMS } from "@/data/site-content";

export function ArticlesSection() {
  return (
    <section
      id="articles"
      className="relative px-6 py-24 sm:px-10 sm:py-32"
    >
      <RevealSection className="mx-auto max-w-6xl">
        {/* 板块标题 */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] text-[var(--fg-muted)]">
            04 / 博客文章
          </p>
          <h2 className="mt-4 text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-4xl">
            近期文章与动态
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--fg-secondary)]">
            预留 3 条博客列表占位，包含标题、日期与摘要，后续可直接接入 Markdown / MDX 文章。
          </p>
        </div>

        {/* 液态玻璃列表容器 */}
        <div className="liquid-glass mt-12 overflow-hidden rounded-[var(--radius-glass-lg)]">
          <ul className="divide-y divide-[var(--hairline)]">
            {ARTICLE_ITEMS.map((article) => (
              <li key={article.id}>
                <a
                  href={article.href}
                  className="group grid grid-cols-1 gap-3 px-6 py-7 transition-colors duration-300 ease-out hover:bg-[var(--surface-hover)] sm:px-9 sm:py-8 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <time
                    dateTime={article.date.replace(".", "-")}
                    className="font-mono text-xs text-[var(--fg-muted)] tabular-nums sm:text-sm md:col-span-2"
                  >
                    {article.date}
                  </time>

                  <div className="md:col-span-9">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                      {article.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-secondary)] sm:text-[0.9375rem]">
                      {article.summary}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-[var(--fg-muted)] transition-[color,transform] duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg-primary)] md:col-span-1 md:block md:justify-self-end"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>
    </section>
  );
}
