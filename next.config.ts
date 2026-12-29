import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 默认按 Next.js 标准项目结构运行（适合 Vercel 或 Node.js 服务器部署）。
  // 如需纯静态导出（如 GitHub Pages、Nginx 静态目录等），可取消下方两行注释：
  // output: "export",
  // images: { unoptimized: true },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
