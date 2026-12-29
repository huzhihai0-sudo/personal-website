import type { NextConfig } from "next";

const isCfExport = process.env.CF_EXPORT === "1";

const nextConfig: NextConfig = {
  // 默认按 Next.js 标准项目结构运行（适合 Vercel 或 Node.js 服务器部署）。
  // 使用 CF_EXPORT=1（npm run build:cf）构建 Cloudflare Workers 静态资源时切换为静态导出：
  ...(isCfExport
    ? {
        output: "export" as const,
        images: { unoptimized: true },
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),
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
