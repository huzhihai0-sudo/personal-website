import type { Variants } from "framer-motion";

/** Linear / Vercel 同款快进慢出缓动曲线：cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/** 首屏入场动画时长与位移规格 */
export const HERO_CHAR_DURATION = 0.6;
export const HERO_OFFSET_Y = 8;

/** 主标题逐字淡入容器（通过 staggerChildren 控制字间节奏，禁用 setTimeout） */
export const heroHeadlineContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.032,
      delayChildren: 0.08,
    },
  },
};

/** 主标题单字动效：透明度 0 -> 1，从下方 8px 上移至原位 */
export const heroCharVariant: Variants = {
  hidden: {
    opacity: 0,
    y: HERO_OFFSET_Y,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: HERO_CHAR_DURATION,
      ease: EASE_OUT_EXPO,
    },
  },
};

/** 首屏辅助元素淡入上移变体（支持通过 custom 传入延迟秒数） */
export const heroFadeUpVariant: Variants = {
  hidden: {
    opacity: 0,
    y: HERO_OFFSET_Y,
  },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: HERO_CHAR_DURATION,
      delay,
      ease: EASE_OUT_EXPO,
    },
  }),
};

/** 滚动触发板块入场规格（规格 2.2 第 2 条：透明度 0 -> 1，下方 20px -> 原位，阈值 0.2） */
export const SECTION_OFFSET_Y = 20;
export const SECTION_DURATION = 0.65;
export const SECTION_VIEWPORT = { once: true, amount: 0.2 } as const;

export const sectionRevealVariant: Variants = {
  hidden: {
    opacity: 0,
    y: SECTION_OFFSET_Y,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: SECTION_DURATION,
      ease: EASE_OUT_EXPO,
    },
  },
};

/** 卡片悬停反馈规格（规格 2.2 第 3 条：scale 1.02，过渡 0.3s ease-out） */
export const CARD_HOVER_SCALE = 1.02;
export const CARD_HOVER_TRANSITION = {
  duration: 0.3,
  ease: "easeOut" as const,
};
