"use client";

import { useEffect, type ReactNode } from "react";
import { useAnimate, useReducedMotion } from "framer-motion";
import { EASE_OUT_EXPO, SECTION_DURATION, SECTION_OFFSET_Y } from "@/lib/motion";

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
}

/**
 * 渐进增强版滚动触发入场包装器（规格 2.2 第 2 条）：
 * 服务端直出保持 opacity: 1，避免水合前或受限预览环境下内容隐形；
 * 客户端仅对尚未进入视口的板块执行透明度 0 -> 1、下方 20px -> 原位动画（threshold: 0.2）。
 */
export function RevealSection({ children, className }: RevealSectionProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const el = scope.current;
    if (!el || shouldReduceMotion) return;

    // 已经处于或越过当前视口的内容直接保持可见，不做闪烁隐藏
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      return;
    }

    // 使用 Framer Motion API 设置初始态，避免直接修改 ref DOM style
    animate(el, { opacity: 0, y: SECTION_OFFSET_Y }, { duration: 0 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          animate(
            el,
            { opacity: 1, y: 0 },
            { duration: SECTION_DURATION, ease: EASE_OUT_EXPO }
          );
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      animate(el, { opacity: 1, y: 0 }, { duration: 0 });
    };
  }, [scope, animate, shouldReduceMotion]);

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
