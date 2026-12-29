"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";

const HEADLINE_LINES = ["以克制与秩序，", "构建历久弥新的数字体验。"];
const FULL_HEADLINE = HEADLINE_LINES.join("");

function delayStyle(seconds: number): CSSProperties {
  return { "--reveal-delay": `${seconds.toFixed(3)}s` } as CSSProperties;
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // 利用 Framer Motion useScroll + useTransform 驱动液态渐变色块的细微视差深度
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const orbThreeY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const lensY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  let globalCharIdx = 0;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-6 py-24 sm:px-10"
    >
      {/* 液态玻璃渐变色块背景（纯光学渐变与模糊折射，无具体图片与 WebGL） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* 主色块：左上银蓝液态光斑 */}
        <motion.div
          style={{
            y: orbOneY,
            background:
              "radial-gradient(circle at center, var(--orb-1) 0%, transparent 70%)",
          }}
          className="absolute -top-[18%] -left-[10%] h-[58vw] max-h-[680px] min-h-[340px] w-[58vw] max-w-[680px] min-w-[340px] rounded-full blur-[90px]"
        />

        {/* 次色块：右侧冰川青液态光斑 */}
        <motion.div
          style={{
            y: orbTwoY,
            background:
              "radial-gradient(circle at center, var(--orb-2) 0%, transparent 68%)",
          }}
          className="absolute top-[10%] -right-[12%] h-[54vw] max-h-[640px] min-h-[320px] w-[54vw] max-w-[640px] min-w-[320px] rounded-full blur-[96px]"
        />

        {/* 第三色块：底部雾灰蓝折射光斑 */}
        <motion.div
          style={{
            y: orbThreeY,
            background:
              "radial-gradient(circle at center, var(--orb-3) 0%, transparent 70%)",
          }}
          className="absolute -bottom-[24%] left-[18%] h-[52vw] max-h-[600px] min-h-[300px] w-[62vw] max-w-[760px] min-w-[360px] rounded-full blur-[100px]"
        />

        {/* 第四高光层：顶部珠光漫射 */}
        <div
          style={{
            background:
              "radial-gradient(ellipse 64% 44% at 50% 8%, var(--orb-4) 0%, transparent 72%)",
          }}
          className="absolute inset-0"
        />

        {/* 居中的液态玻璃折射光环 */}
        <motion.div
          style={{ y: lensY }}
          className="liquid-glass-lens absolute top-1/2 left-1/2 h-[min(74vw,560px)] w-[min(92vw,940px)] -translate-x-1/2 -translate-y-1/2 rounded-[3rem] opacity-75 sm:rounded-[4rem]"
        />

        {/* 细微光学磨砂噪点纹理 */}
        <div className="glass-grain absolute inset-0" />
      </div>

      {/* 首屏核心内容：主标题 + 一句话自我介绍 + 「查看作品」按钮 */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <h1
          aria-label={FULL_HEADLINE}
          className="text-balance text-4xl leading-[1.16] font-semibold tracking-[-0.035em] text-[var(--fg-primary)] sm:text-6xl sm:leading-[1.14] lg:text-[4.25rem]"
        >
          <span className="inline-block">
            {HEADLINE_LINES.map((line, lineIndex) => (
              <span key={lineIndex} className="block">
                {Array.from(line).map((char, charIndex) => {
                  const delay = 0.08 + globalCharIdx * 0.032;
                  globalCharIdx += 1;
                  return (
                    <span
                      key={`${lineIndex}-${charIndex}`}
                      aria-hidden="true"
                      style={delayStyle(delay)}
                      className="hero-reveal-item inline-block"
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  );
                })}
              </span>
            ))}
          </span>
        </h1>

        <p
          style={delayStyle(0.56)}
          className="hero-reveal-item mt-6 max-w-xl text-base leading-relaxed text-[var(--fg-secondary)] sm:mt-8 sm:text-lg"
        >
          Lumi 的个人博客：记录三千亿级 Token 的 DeepSeek-V4.1 / NVIDIA NIM 多模型路由实战、边缘架构笔记与自动更新的数字生活轨迹。
        </p>

        <div
          style={delayStyle(0.68)}
          className="hero-reveal-item mt-9 flex flex-wrap items-center justify-center gap-3.5 sm:mt-11"
        >
          <a
            href="#insights"
            className="liquid-glass-button group inline-flex items-center gap-2 rounded-[var(--radius-glass-pill)] px-7 py-3.5 text-sm font-medium text-[var(--fg-primary)] sm:text-base"
          >
            <span>探索数字轨迹</span>
            <ArrowDownRight
              className="h-4 w-4 text-[var(--fg-secondary)] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[var(--fg-primary)]"
              aria-hidden="true"
            />
          </a>
          <a
            href="#articles"
            className="inline-flex items-center gap-2 rounded-[var(--radius-glass-pill)] border border-[var(--hairline)] bg-[var(--glass-bg)] px-6 py-3.5 text-sm font-medium text-[var(--fg-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--fg-primary)] sm:text-base"
          >
            <span>阅读文章</span>
          </a>
        </div>
      </div>

      {/* 底部克制引导线（静止状态，无常驻闪烁或循环弹跳） */}
      <div
        aria-hidden="true"
        style={delayStyle(0.86)}
        className="hero-reveal-item pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2"
      >
        <span className="text-xs tracking-[0.2em] text-[var(--fg-muted)]">
          向下探索
        </span>
        <span className="h-8 w-px bg-gradient-to-b from-[var(--fg-muted)]/60 to-transparent" />
      </div>
    </section>
  );
}
