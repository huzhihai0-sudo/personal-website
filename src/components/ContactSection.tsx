import { Code2, Globe, Mail, MessageCircle, Send } from "lucide-react";
import { InteractiveGlassCard } from "@/components/InteractiveGlassCard";
import { RevealSection } from "@/components/RevealSection";
import { PROFILE, SOCIAL_SLOTS, type SocialIconKey } from "@/data/site-content";

const SOCIAL_ICONS: Record<SocialIconKey, typeof Mail> = {
  mail: Mail,
  code: Code2,
  globe: Globe,
  message: MessageCircle,
  send: Send,
};

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative px-6 pt-24 pb-16 sm:px-10 sm:pt-32 sm:pb-20"
    >
      <RevealSection className="relative mx-auto max-w-4xl">
        {/* 柔和环境光晕 */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 68% 58% at 50% 50%, var(--orb-2) 0%, var(--orb-3) 48%, transparent 74%)",
          }}
          className="pointer-events-none absolute -inset-x-8 -inset-y-6 rounded-full opacity-55 blur-[72px]"
        />

        <div className="liquid-glass relative rounded-[var(--radius-glass-lg)] px-6 py-14 text-center sm:px-12 sm:py-16">
          <p className="font-mono text-xs tracking-[0.18em] text-[var(--fg-muted)]">
            05 / 联系方式
          </p>
          <h2 className="mt-4 text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-[var(--fg-primary)] sm:text-4xl">
            保持联系
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--fg-secondary)]">
            欢迎交流 AI 模型路由、Cloudflare 边缘部署与前端设计细节，随时通过下方入口找到我。
          </p>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            {SOCIAL_SLOTS.map((slot) => {
              const Icon = SOCIAL_ICONS[slot.iconKey];
              const isExternal = slot.href.startsWith("http");
              return (
                <li key={slot.id}>
                  <InteractiveGlassCard
                    as="a"
                    href={slot.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    aria-label={slot.label}
                    className="inline-flex items-center gap-2.5 rounded-[var(--radius-glass-pill)] px-5 py-3 text-sm font-medium text-[var(--fg-primary)]"
                  >
                    <Icon
                      className="h-4 w-4 text-[var(--fg-secondary)]"
                      aria-hidden="true"
                    />
                    <span>{slot.label}</span>
                  </InteractiveGlassCard>
                </li>
              );
            })}
          </ul>
        </div>

        <footer className="relative mt-16 border-t border-[var(--hairline)] pt-8 text-center text-xs text-[var(--fg-muted)]">
          © 2026 {PROFILE.name} · Deployed on Cloudflare Workers
        </footer>
      </RevealSection>
    </section>
  );
}
