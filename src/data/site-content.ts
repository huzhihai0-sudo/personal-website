export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  description: string;
  href: string;
  accentGradient: string;
}

export interface ArticleItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  href: string;
}

export type SocialIconKey = "mail" | "code" | "globe" | "message" | "send";

export interface SocialSlot {
  id: string;
  label: string;
  iconKey: SocialIconKey;
  href: string;
}

export const PROJECT_ITEMS: ProjectItem[] = [
  {
    id: "project-1",
    index: "01",
    category: "效率工具",
    title: "作品占位 01",
    description: "一句话描述此作品的核心功能与解决的实际问题，可替换为真实项目简介。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 12% 0%, var(--orb-1) 0%, transparent 72%)",
  },
  {
    id: "project-2",
    index: "02",
    category: "设计系统",
    title: "作品占位 02",
    description: "一句话描述此设计系统或规范库的适用场景与核心价值，便于快速了解。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 88% 0%, var(--orb-2) 0%, transparent 72%)",
  },
  {
    id: "project-3",
    index: "03",
    category: "交互实验",
    title: "作品占位 03",
    description: "一句话概括该交互实验所探索的动效手感、排版节奏或界面表现形式。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 50% 0%, var(--orb-3) 0%, transparent 72%)",
  },
  {
    id: "project-4",
    index: "04",
    category: "桌面应用",
    title: "作品占位 04",
    description: "一句话介绍这款轻量工具的工作流特点与面向的目标使用人群。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 85% 0%, var(--orb-1) 0%, transparent 72%)",
  },
  {
    id: "project-5",
    index: "05",
    category: "可视化工具",
    title: "作品占位 05",
    description: "一句话说明如何将复杂信息转化为清晰、直观且易交互的视觉视图。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 15% 0%, var(--orb-2) 0%, transparent 72%)",
  },
  {
    id: "project-6",
    index: "06",
    category: "开源组件",
    title: "作品占位 06",
    description: "一句话描述该开源模块的设计初衷、可复用特性与日常应用场景。",
    href: "#projects",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 50% 0%, var(--orb-3) 0%, transparent 72%)",
  },
];

export const ARTICLE_ITEMS: ArticleItem[] = [
  {
    id: "article-1",
    date: "2026.12",
    title: "文章占位标题：关于界面克制感与细节打磨的一些思考",
    summary:
      "预留文章摘要位置。可在此简要概括文章的核心观点、设计观察或实践总结，建议控制在两行以内以保持阅读节奏。",
    href: "#articles",
  },
  {
    id: "article-2",
    date: "2026.11",
    title: "文章占位标题：构建稳定易维护的个人创作工作流",
    summary:
      "预留文章摘要位置。记录你在产品规划、写作沉淀或日常工具组合上的经验与方法，方便访客快速判断阅读兴趣。",
    href: "#articles",
  },
  {
    id: "article-3",
    date: "2026.10",
    title: "文章占位标题：从灵感到落地的近期项目复盘笔记",
    summary:
      "预留文章摘要位置。用于分享阶段性动态、项目开发过程中的关键取舍，以及后续的迭代方向。",
    href: "#articles",
  },
];

export const SOCIAL_SLOTS: SocialSlot[] = [
  {
    id: "social-mail",
    label: "邮箱",
    iconKey: "mail",
    href: "#contact",
  },
  {
    id: "social-code",
    label: "代码仓库",
    iconKey: "code",
    href: "#contact",
  },
  {
    id: "social-home",
    label: "个人主页",
    iconKey: "globe",
    href: "#contact",
  },
  {
    id: "social-message",
    label: "社交动态",
    iconKey: "message",
    href: "#contact",
  },
  {
    id: "social-send",
    label: "即时联系",
    iconKey: "send",
    href: "#contact",
  },
];
