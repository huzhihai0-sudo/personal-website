"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { CARD_HOVER_SCALE, CARD_HOVER_TRANSITION } from "@/lib/motion";

interface InteractiveGlassCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "a";
  href?: string;
  target?: string;
  rel?: string;
  "aria-label"?: string;
}

/**
 * 交互式液态玻璃卡片（规格 2.2 第 3 条）：
 * 悬停时轻微放大 scale: 1.02 + 阴影加深，过渡 0.3s ease-out。
 */
export function InteractiveGlassCard({
  children,
  className = "",
  as = "div",
  href,
  target,
  rel,
  "aria-label": ariaLabel,
}: InteractiveGlassCardProps) {
  const combinedClassName = `liquid-glass-card liquid-glass-card-interactive ${className}`.trim();

  if (as === "article") {
    return (
      <motion.article
        whileHover={{ scale: CARD_HOVER_SCALE }}
        transition={CARD_HOVER_TRANSITION}
        className={combinedClassName}
        aria-label={ariaLabel}
      >
        {children}
      </motion.article>
    );
  }

  if (as === "a") {
    return (
      <motion.a
        href={href}
        target={target}
        rel={rel}
        whileHover={{ scale: CARD_HOVER_SCALE }}
        transition={CARD_HOVER_TRANSITION}
        className={combinedClassName}
        aria-label={ariaLabel}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: CARD_HOVER_SCALE }}
      transition={CARD_HOVER_TRANSITION}
      className={combinedClassName}
      aria-label={ariaLabel}
    >
      {children}
    </motion.div>
  );
}
