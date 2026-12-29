"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { motion, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { EASE_OUT_EXPO } from "@/lib/motion";

const NAV_ITEMS = [
  { id: "hero", label: "首页" },
  { id: "about", label: "关于我" },
  { id: "insights", label: "数字轨迹" },
  { id: "projects", label: "作品" },
  { id: "articles", label: "文章" },
  { id: "contact", label: "联系" },
] as const;

export function Navbar() {
  const { scrollY } = useScroll();
  const [activeId, setActiveId] = useState<string>("hero");
  const [mobileOpen, setMobileOpen] = useState(false);

  // 规格 2.2 第 4 条：滚动超过 50px 后切换为毛玻璃效果（blur(12px) + 0.7 透明度）
  const subscribeScroll = useCallback(
    (onStoreChange: () => void) => scrollY.on("change", onStoreChange),
    [scrollY]
  );
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => (typeof window !== "undefined" ? window.scrollY > 50 : false),
    () => false
  );

  // 监听当前可见板块并高亮对应导航项
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ease-out ${
        scrolled
          ? "liquid-glass-nav"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="主导航"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-10"
      >
        {/* 左侧站点标识 */}
        <a
          href="#hero"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[var(--fg-primary)]"
        >
          <img
            src="/avatar-anime.webp"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full border border-[var(--hairline)] object-cover object-top"
          />
          <span>Lumivale</span>
        </a>

        {/* 桌面端锚点导航 */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative rounded-[var(--radius-glass-pill)] px-3.5 py-2 text-sm transition-colors duration-200 ease-out ${
                    isActive
                      ? "font-medium text-[var(--fg-primary)]"
                      : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                      className="pointer-events-none absolute inset-0 -z-10 rounded-[var(--radius-glass-pill)] bg-[var(--surface-hover)]"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* 移动端菜单按钮 */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "关闭导航菜单" : "打开导航菜单"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-glass-pill)] text-[var(--fg-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* 移动端毛玻璃下拉菜单 */}
      {mobileOpen && (
        <motion.div
          id="mobile-nav-panel"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          className="px-4 pb-4 md:hidden"
        >
          <ul className="liquid-glass mx-auto flex max-w-6xl flex-col gap-1 rounded-[var(--radius-glass-md)] p-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-[var(--radius-glass-sm)] px-4 py-2.5 text-sm transition-colors duration-200 ${
                      isActive
                        ? "bg-[var(--surface-hover)] font-medium text-[var(--fg-primary)]"
                        : "text-[var(--fg-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg-primary)]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </motion.div>
      )}
    </header>
  );
}
