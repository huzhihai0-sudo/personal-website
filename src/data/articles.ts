export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: {
    language: string;
    content: string;
  };
}

export interface FullArticle {
  id: string;
  date: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  tags: string[];
  sections: ArticleSection[];
}

export const FULL_ARTICLES: FullArticle[] = [
  {
    id: "deepseek-nvidia-multi-route",
    date: "2026.12",
    category: "AI 工程",
    readTime: "7 分钟阅读",
    title: "跑完三千亿 Token 之后：我的 DeepSeek 与 NVIDIA NIM 多路路由实战",
    summary:
      "回顾一年内累计消耗 3,284 亿 Token 的真实配比与路由心得：如何让 DeepSeek 承担主力推理与批处理，NVIDIA NIM 承接高吞吐备份，OpenRouter 处理跨厂商长尾需求。",
    tags: ["DeepSeek", "NVIDIA NIM", "OpenRouter", "多路路由"],
    sections: [
      {
        heading: "为什么需要多路网关，而不是死磕一家供应商",
        paragraphs: [
          "当个人或小团队的月度调用量跨过几百亿 Token 之后，单点供应商的稳定性、限流策略和单位成本差异会被瞬间放大。高峰期一次 429 或长上下文超时，就足以拖垮一整条自动化流水线。",
          "在过去一年累计跑完约 3,284 亿 Token 的过程中，我逐渐收敛出了一套「主力便宜稳健 + 备用高吞吐 + 聚合补盲」的三层路由结构：DeepSeek 官方与托管集群吃下 68% 的日常与批处理流量，NVIDIA NIM 承接约 19% 的开源模型推理与容灾，其余 13% 交给 OpenRouter 与自建 New API 去做跨厂商对比与特定能力补位。",
        ],
      },
      {
        heading: "三层流量拆解与成本控制",
        paragraphs: [
          "如果把所有请求都扔给同一档旗舰模型，预算很快就会失控。更健康的做法是按任务类型分流：",
        ],
        bullets: [
          "主力层（DeepSeek-V4.1-Flash / V4-Pro，68%）：负责代码补全、文档总结、长文本抽取与复杂推理。开启上下文缓存命中后，重复前缀的输入成本能压到极低。",
          "加速与容灾层（NVIDIA NIM，19%）：承接 DeepSeek-V4.1、Nemotron 3.5 Super 与 Qwen4 系列的高并发回退。当主路线延迟抖动或返回 429 时，毫秒级切流过去兜底。",
          "探索与长尾层（OpenRouter & New API，13%）：统一调用 Claude Opus 5.6 / Sonnet 5.6、GPT-6.3 Astra、Gemini 4 Neon 与 Qwen4-Max 等最新旗舰模型，做交叉审阅（Cross-check）、前端视觉审校与新模型灰度评测。",
        ],
      },
      {
        heading: "一个简洁的容灾权重思路",
        paragraphs: [
          "路由层不需要复杂的强化学习调度器，只需要对上游健康度做滑动窗口记录：连续两次超时或 5xx 就临时降权 60 秒，同时在响应头里记录实际命中的 Provider 与 Token 数，方便按月汇总真实开销。",
        ],
        code: {
          language: "ts",
          content: `const ROUTE_POOL = [
  { id: "deepseek-main", weight: 68, timeoutMs: 12000 },
  { id: "nvidia-nim-fallback", weight: 19, timeoutMs: 10000 },
  { id: "openrouter-diverse", weight: 13, timeoutMs: 15000 },
];`,
        },
      },
      {
        heading: "复盘：比单价更重要的是可观测性",
        paragraphs: [
          "跑得越久越会发现，真正的隐性浪费往往不是单价差了那几分钱，而是失控的重试风暴、未裁剪的历史上下文以及重复抓取的 prompt。给每个 Key 设定预算上限、保留清晰的每日热力图与供应商占比，往往能直接省下 25% 以上的无效消耗。",
        ],
      },
    ],
  },
  {
    id: "nextjs-on-cloudflare-workers",
    date: "2026.12",
    category: "边缘架构",
    readTime: "6 分钟阅读",
    title: "在 Cloudflare Workers 上零服务器成本部署 Next.js 16 博客",
    summary:
      "记录将 Next.js 16 个人站拆分为 Static Assets + 轻量边缘 API Worker 的完整过程，兼顾首屏毫秒级响应、自定义域名 HTTPS 与动态数据聚合。",
    tags: ["Next.js 16", "Cloudflare Workers", "边缘计算"],
    sections: [
      {
        heading: "静态页面 + 边缘 API 的甜点组合",
        paragraphs: [
          "对于绝大多数个人博客与作品集来说，页面骨架、排版样式和文章内容几乎都是静态的，真正需要动态计算的往往只有一两个数据聚合接口（例如 /api/summary）。",
          "与其为此常驻一台 Node.js 服务器，不如用 Cloudflare Workers 的 Static Assets 直接在边缘节点托管 Next.js 导出的静态资源，再配上一个不到 20 KB 的轻量 Worker 专门拦截 /api/* 请求。",
        ],
      },
      {
        heading: "构建管线中的两个关键坑",
        paragraphs: [
          "Next.js 16 默认开启了 cacheComponents 与 partialPrefetching，这两项特性在纯静态导出（output: 'export'）模式下暂不支持。因此最稳妥的做法是通过环境变量 CF_EXPORT=1 做条件切换，保留默认 Node / Vercel 构建路径不被破坏。",
        ],
        bullets: [
          "环境变量开关：仅在 CF_EXPORT=1 时启用 output: 'export' 与 images: { unoptimized: true }，并省略 cacheComponents。",
          "动态接口隔离：构建静态包时将 src/app/api 临时移出，在 finally 块里确保原样还原，改由 cloudflare/worker.ts 在边缘提供 /api/summary。",
          "Web 标准 API 替代：Workers 环境里尽量使用 btoa、fetch 与 AbortSignal.timeout，避免强依赖 Node.js 专有 Buffer。",
        ],
      },
      {
        heading: "缓存策略：又快又「活着」",
        paragraphs: [
          "边缘接口返回 Cache-Control: public, s-maxage=1800, stale-while-revalidate=86400 非常舒服：访客绝大多数时候直接命中边缘缓存实现毫秒级返回，而数据每 30 分钟又会自动在后台完成新一轮拉取与更新。",
        ],
      },
    ],
  },
  {
    id: "liquid-glass-css-notes",
    date: "2026.11",
    category: "界面设计",
    readTime: "5 分钟阅读",
    title: "Liquid Glass 质感笔记：如何用纯 CSS 做出克制的光学玻璃界面",
    summary:
      "脱离夸张的彩虹霓虹与重度 WebGL，聊聊如何用双层描边、顶部高光、细微磨砂噪点与 light-dark() 配色 Token 构建耐看的液态玻璃体验。",
    tags: ["CSS", "Liquid Glass", "设计系统"],
    sections: [
      {
        heading: "玻璃感来自「折射边缘」，而不是把透明度拉得很低",
        paragraphs: [
          "很多人做毛玻璃界面容易踩一个坑：背景透明度太低导致文字对比度下降，或者模糊半径开太大让整张卡片变成一团发灰的雾。真正像实体玻璃的层次感，核心在于边缘的 1px 顶部高光（Specular Highlight）与外圈极细描边。",
        ],
        code: {
          language: "css",
          content: `.liquid-glass {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  box-shadow:
    inset 0 1px 0 0 var(--glass-specular),
    0 0 0 1px var(--glass-outer-stroke),
    var(--glass-shadow);
  backdrop-filter: blur(20px) saturate(180%);
}`,
        },
      },
      {
        heading: "三点克制原则",
        paragraphs: [
          "当页面需要承载热力图、报告卡片和长文阅读时，视觉噪音必须压到最低。",
        ],
        bullets: [
          "色相统一：背景光斑只使用银蓝、冰川青与雾灰蓝三个邻近冷色调，让彩色只属于数据密度与内容重点。",
          "表面噪点：叠加 2%~3.5% 不透明度的 SVG fractalNoise 颗粒纹理，消除大面积渐变的色带断层。",
          "尊重系统主题：用原生 light-dark() 成对维护浅/深色变量，保证深夜阅读时同样柔和护眼。",
        ],
      },
      {
        heading: "原生交互元件的回归",
        paragraphs: [
          "做文章阅读器弹窗时，我刻意抛弃了手写遮罩与锁死 body 滚动的老套路，转而采用原生 <dialog> 配合 showModal()、closedby='any' 以及 overscroll-behavior: contain。不仅焦点管理与 Esc 关闭开箱即用，也不会出现滚动条消失导致的页面横向抖动。",
        ],
      },
    ],
  },
  {
    id: "free-public-apis-live-homepage",
    date: "2026.11",
    category: "个人系统",
    readTime: "5 分钟阅读",
    title: "用免费公开 API 给个人主页注入「呼吸感」",
    summary:
      "不买昂贵 SaaS、不暴露任何私有 Key，精选 GitHub 贡献图、Open-Meteo 天气、Hitokoto 一言、OpenRouter 模型目录与 Hacker News 热点五个免费数据源。",
    tags: ["公开 API", "自动化", "个人主页"],
    sections: [
      {
        heading: "让静态博客不再像一张静止的名片",
        paragraphs: [
          "个人网站写完之后最容易面临的问题就是「落灰」。即使不每天写长文，如果页面上能随时间自动呈现所在城市的天气、一句新的诗词摘录、公开代码提交节奏以及今天技术圈的热门讨论，每次打开都会有一种轻微但真实的生命力。",
        ],
      },
      {
        heading: "五个零门槛免费接口清单",
        paragraphs: [
          "下面五个接口全部无需注册 Key，非常适合放在边缘 Worker 里并发聚合：",
        ],
        bullets: [
          "GitHub Contributions API（jogruber.de）：直接按年拉取公开提交总数与每日格子数据，自动同步热力图代码维度。",
          "Open-Meteo + wttr.in 双源天气：前者输出干净的 JSON 与 WMO 天气码，限流时自动回退到 wttr.in，保证温度与湿度常亮。",
          "Hitokoto 一言：每次刷新随机提供一句中文文学、诗词或哲学摘录，给偏技术的页面留一点留白。",
          "OpenRouter Models API：免 Key 即可统计当前在线的模型总数、DeepSeek / NVIDIA 模型数与免费模型数量。",
          "Hacker News Firebase API：实时抓取 Top 4 技术热点与来源域名，当成自己的轻量信息雷达。",
        ],
      },
      {
        heading: "韧性设计：永远假设外部接口会挂",
        paragraphs: [
          "免费公开 API 最大的变量是限流与偶发超时。因此在聚合层一定要遵循三个铁律：全部使用 Promise.allSettled 并发隔离、每个请求设定 4.5 秒 AbortSignal.timeout、以及保留一份完整的确定性静态回退数据。即便上游全部失联，页面依然完好无损。",
        ],
      },
    ],
  },
  {
    id: "digital-archive-without-anxiety",
    date: "2026.10",
    category: "随笔",
    readTime: "4 分钟阅读",
    title: "长期主义者的个人数字档案：记录轨迹，但不被指标绑架",
    summary:
      "关于为什么要把 Token 消耗、听歌记录与提交热力图放进同一张视图里：数据不是用来炫耀的 KPI，而是回望一年生活节奏的坐标。",
    tags: ["随笔", "数字生活", "长期主义"],
    sections: [
      {
        heading: "热力图里最动人的其实是空白",
        paragraphs: [
          "很多人在搭建个人仪表盘时，会下意识地希望每天的格子都是深色、数字越大越好。但真正翻看一整年的轨迹后，我反而最喜欢那些留白的周末——那往往说明我合上了电脑，去海边走了走、认真看完了一部电影，或者单纯睡了个好觉。",
        ],
      },
      {
        heading: "把散落的记忆收回自己的域名",
        paragraphs: [
          "算法平台会不断改版、服务可能会停运，但一个挂载在自己域名下、结构清晰、数据随时可导出的个人档案，可以安静地陪自己走过很多年。音乐记录着当时的情绪，代码提交记录着当时的执念，Token 曲线则记录着自己和 AI 协作思考的密度。",
        ],
      },
      {
        heading: "慢一点，持续更新就好",
        paragraphs: [
          "不必等到「想清楚了全部」才动笔，也不必追求每篇文章都是完美教程。把当下的观察、踩过的坑和正在做的实验坦诚记下来，本身就是留给未来自己最好的礼物。",
        ],
      },
    ],
  },
];
