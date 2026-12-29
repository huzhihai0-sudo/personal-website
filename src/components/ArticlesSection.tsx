"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, X } from "lucide-react";
import { RevealSection } from "@/components/RevealSection";
import { FULL_ARTICLES, type FullArticle } from "@/data/articles";

export function ArticlesSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const activeArticle: FullArticle | null =
    activeIndex !== null ? FULL_ARTICLES[activeIndex] ?? null : null;

  const openArticle = (index: number) => {
    setActiveIndex(index);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setActiveIndex(null);
    };

    dialog.addEventListener("close", handleClose);

    // 针对尚未支持 closedby 属性的浏览器（如 Safari）提供 light-dismiss 回退
    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    let pressedOutside = false;

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!supportsClosedBy) {
      dialog.addEventListener("pointerdown", handlePointerDown);
      dialog.addEventListener("pointerup", handlePointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("pointerdown", handlePointerDown);
        dialog.removeEventListener("pointerup", handlePointerUp);
      }
    };
  }, []);

  const hasPrev = activeIndex !== null && activeIndex > 0;
  const hasNext =
    activeIndex !== null && activeIndex < FULL_ARTICLES.length - 1;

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
            近期文章与笔记
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--fg-secondary)]">
            共收录 {FULL_ARTICLES.length} 篇完整笔记，涵盖 DeepSeek / NVIDIA NIM 多路路由、Cloudflare 边缘部署与界面质感实验。点击任意条目即可展开阅读。
          </p>
        </div>

        {/* 液态玻璃文章列表 */}
        <div className="liquid-glass mt-12 overflow-hidden rounded-[var(--radius-glass-lg)]">
          <ul className="divide-y divide-[var(--hairline)]">
            {FULL_ARTICLES.map((article, index) => (
              <li key={article.id}>
                <button
                  type="button"
                  onClick={() => openArticle(index)}
                  className="group grid w-full grid-cols-1 gap-3 px-6 py-7 text-left transition-colors duration-300 ease-out hover:bg-[var(--surface-hover)] sm:px-9 sm:py-8 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="flex flex-wrap items-center gap-2 md:col-span-2 md:flex-col md:items-start md:gap-1">
                    <time
                      dateTime={article.date.replace(".", "-")}
                      className="font-mono text-xs text-[var(--fg-muted)] tabular-nums sm:text-sm"
                    >
                      {article.date}
                    </time>
                    <span className="rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--fg-secondary)]">
                      {article.category}
                    </span>
                  </div>

                  <div className="md:col-span-9">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--fg-primary)]">
                      {article.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-secondary)] sm:text-[0.9375rem]">
                      {article.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--fg-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        {article.readTime}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex flex-wrap gap-1.5">
                        {article.tags.map((tag) => (
                          <span key={tag} className="font-mono text-[11px]">
                            #{tag}
                          </span>
                        ))}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-[var(--fg-muted)] transition-[color,transform] duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg-primary)] md:col-span-1 md:block md:justify-self-end"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>

      {/* 原生模态阅读弹窗（遵循 Modern Web Guidance：无 role="dialog"/aria-modal，不锁 body 滚动） */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="article-reader-dialog m-auto max-h-[88dvh] w-[min(92vw,48rem)] overflow-y-auto rounded-[var(--radius-glass-lg)] border border-[var(--glass-border)] bg-[var(--bg-surface)] p-0 text-[var(--fg-primary)] shadow-2xl"
      >
        {activeArticle && (
          <div className="flex flex-col">
            {/* 顶部吸顶栏 */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--hairline)] bg-[var(--bg-surface)]/92 px-6 py-4 backdrop-blur-md sm:px-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fg-muted)]">
                <span className="rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-0.5 font-medium text-[var(--fg-secondary)]">
                  {activeArticle.category}
                </span>
                <time dateTime={activeArticle.date.replace(".", "-")} className="font-mono tabular-nums">
                  {activeArticle.date}
                </time>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  autoFocus
                  aria-label="关闭文章阅读器"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] text-[var(--fg-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--fg-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* 正文 */}
            <article className="px-6 py-7 sm:px-10 sm:py-9">
              <h1
                id={titleId}
                className="text-balance text-2xl leading-[1.28] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-3xl"
              >
                {activeArticle.title}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[var(--fg-secondary)] sm:text-base">
                {activeArticle.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 border-b border-[var(--hairline)] pb-6">
                {activeArticle.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--hairline)] bg-[var(--glass-bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 space-y-7">
                {activeArticle.sections.map((section) => (
                  <section key={section.heading} className="space-y-3.5">
                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--fg-primary)] sm:text-xl">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[0.9375rem] leading-[1.85] text-[var(--fg-secondary)]"
                      >
                        {p}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="space-y-2 rounded-[var(--radius-glass-md)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-5 py-4 text-sm leading-relaxed text-[var(--fg-secondary)]">
                        {section.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--heat-3)]"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.code && (
                      <pre className="overflow-x-auto rounded-[var(--radius-glass-md)] border border-[var(--hairline)] bg-[var(--bg-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--fg-primary)]">
                        <code>{section.code.content}</code>
                      </pre>
                    )}
                  </section>
                ))}
              </div>
            </article>

            {/* 底部上一篇 / 下一篇切换 */}
            <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] px-6 py-5 sm:px-10">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => hasPrev && setActiveIndex((activeIndex ?? 0) - 1)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-4 py-2 text-xs font-medium text-[var(--fg-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>上一篇</span>
              </button>

              <span className="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                {(activeIndex ?? 0) + 1} / {FULL_ARTICLES.length}
              </span>

              <button
                type="button"
                disabled={!hasNext}
                onClick={() => hasNext && setActiveIndex((activeIndex ?? 0) + 1)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-4 py-2 text-xs font-medium text-[var(--fg-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <span>下一篇</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
