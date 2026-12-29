import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_SC } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lumivale · Lumi — 个人博客与数字轨迹",
  description:
    "记录 AI 工程实践、几千亿级 Token 路由心得、边缘架构与数字生活轨迹的 Liquid Glass 个人博客。",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansSC.variable} h-full`}
    >
      <body className="min-h-full font-sans antialiased bg-[var(--bg-canvas)] text-[var(--fg-primary)] selection:bg-[var(--selection-bg)] selection:text-[var(--selection-fg)]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
