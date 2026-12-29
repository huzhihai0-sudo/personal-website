export interface ProfileInfo {
  name: string;
  handle: string;
  siteBrand: string;
  tagline: string;
  avatarSrc: string;
  avatarAlt: string;
  avatarBadge: string;
  bioParagraphs: string[];
  tags: string[];
  meta: Array<{ label: string; value: string }>;
}

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  description: string;
  techStack: string[];
  href: string;
  accentGradient: string;
}

export type SocialIconKey = "mail" | "code" | "globe" | "message" | "send";

export interface SocialSlot {
  id: string;
  label: string;
  iconKey: SocialIconKey;
  href: string;
}

export const PROFILE: ProfileInfo = {
  name: "Lumi",
  handle: "@lumivale",
  siteBrand: "Lumivale",
  tagline: "AI 工程实践者 · 独立开发者 · 数字档案记录者",
  avatarSrc: "/avatar-anime.webp",
  avatarAlt: "Lumi 的二次元动漫头像，银白发色搭配浅冰川蓝磨砂光影背景",
  avatarBadge: "DeepSeek & NVIDIA 重度玩家",
  bioParagraphs: [
    "你好，我是 Lumi。这是一个记录 AI 工程实践、边缘架构实验与数字生活轨迹的个人博客。过去一年累计跑完三千多亿 Token，其中大部分由 DeepSeek-V4.1-Flash / V4-Pro 主力承担，NVIDIA NIM 作为高吞吐容灾与补充，OpenRouter 则用于 Claude Opus 5.6、GPT-6.3 Astra、Gemini 4 Neon 等最新旗舰模型的横向对比。",
    "平时偏爱清晰的信息结构、细腻的光学玻璃质感与克制的动效反馈。相比追逐喧嚣的短期热点，我更愿意在自己掌控的域名下，把真正跑通的代码、工具与阅读观察慢慢沉淀下来。",
  ],
  tags: [
    "DeepSeek-V4.1 / V4-Pro",
    "NVIDIA NIM",
    "OpenRouter",
    "Cloudflare Workers",
    "Next.js & TypeScript",
    "Liquid Glass UI",
  ],
  meta: [
    { label: "内容方向", value: "AI 工程 / 独立开发" },
    { label: "所在城市", value: "香港 · UTC+8" },
    { label: "算力轨迹", value: "3,200亿+ Tokens" },
  ],
};

export const PROJECT_ITEMS: ProjectItem[] = [
  {
    id: "token-router-pulse",
    index: "01",
    category: "AI 路由",
    title: "Token Router Pulse",
    description:
      "面向三千亿级 Token 消耗的多路网关调度工具，按任务类型在 DeepSeek、NVIDIA NIM 与 OpenRouter 之间自动分流与超时熔断。",
    techStack: ["TypeScript", "DeepSeek API", "NVIDIA NIM"],
    href: "#insights",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 12% 0%, var(--orb-1) 0%, transparent 72%)",
  },
  {
    id: "lumivale-liquid-blog",
    index: "02",
    category: "个人主页",
    title: "Lumivale Liquid Blog",
    description:
      "本站点开源源码。基于 Next.js 16 与 Cloudflare Workers Static Assets 构建，原生支持浅深色液态玻璃与零服务器边缘聚合接口。",
    techStack: ["Next.js 16", "Cloudflare", "Tailwind 4"],
    href: "https://blog.lumivale.cv",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 88% 0%, var(--orb-2) 0%, transparent 72%)",
  },
  {
    id: "deepseek-cache-lab",
    index: "03",
    category: "性能实验",
    title: "DeepSeek Cache Lab",
    description:
      "用于观测长上下文前缀缓存命中率、TTFT 首字延迟与不同分块策略对推理成本影响的轻量评测脚本集。",
    techStack: ["Python", "Prompt Caching", "Bench"],
    href: "#articles",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 50% 0%, var(--orb-3) 0%, transparent 72%)",
  },
  {
    id: "edge-live-feed",
    index: "04",
    category: "边缘服务",
    title: "Edge Live Feed Adapter",
    description:
      "聚合 GitHub 公开贡献图、Open-Meteo/wttr.in 双源天气、Hitokoto 一言、OpenRouter 模型目录与 Hacker News 热点的免 Key 适配器。",
    techStack: ["Workers", "Promise.allSettled", "SWR"],
    href: "#live-pulse",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 85% 0%, var(--orb-1) 0%, transparent 72%)",
  },
  {
    id: "music-scrobble-hub",
    index: "05",
    category: "数字档案",
    title: "Music Scrobble Hub",
    description:
      "以 Last.fm 作为统一汇总层，将 Spotify、Apple Music 与网易云音乐的日常听歌记录合并至年度活动热力图与月度榜单。",
    techStack: ["Last.fm API", "Heatmap", "JSON"],
    href: "#insights",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 15% 0%, var(--orb-2) 0%, transparent 72%)",
  },
  {
    id: "glass-ui-kit",
    index: "06",
    category: "设计系统",
    title: "Liquid Glass UI Kit",
    description:
      "沉淀自日常项目的光学磨砂卡片、自适应 light-dark() 变量、原生 dialog 阅读器与零依赖 SVG 噪点纹理配方。",
    techStack: ["CSS Tokens", "Framer Motion", "A11y"],
    href: "#articles",
    accentGradient:
      "radial-gradient(ellipse 85% 65% at 50% 0%, var(--orb-3) 0%, transparent 72%)",
  },
];

export const SOCIAL_SLOTS: SocialSlot[] = [
  {
    id: "social-code",
    label: "GitHub",
    iconKey: "code",
    href: "#contact",
  },
  {
    id: "social-mail",
    label: "lumi@lumivale.cv",
    iconKey: "mail",
    href: "mailto:lumi@lumivale.cv",
  },
  {
    id: "social-home",
    label: "主站域名",
    iconKey: "globe",
    href: "https://blog.lumivale.cv",
  },
  {
    id: "social-message",
    label: "数字轨迹",
    iconKey: "message",
    href: "#insights",
  },
  {
    id: "social-send",
    label: "阅读文章",
    iconKey: "send",
    href: "#articles",
  },
];
