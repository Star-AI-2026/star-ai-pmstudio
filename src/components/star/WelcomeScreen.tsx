import {
  Bug,
  ChartNoAxesColumn,
  Code2,
  FileText,
  Languages,
  Image as ImageIcon,
  Orbit,
  PenLine,
  Sparkle,
  Brain,
  Wand2,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { StarLogo } from "./StarLogo";
import { VERSIONS } from "@/lib/ai/versions";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useStar } from "@/lib/star/store";
import { useI18n } from "@/lib/star/i18n";

const ICONS: Record<string, LucideIcon> = {
  sparkle: Sparkle,
  pen: PenLine,
  languages: Languages,
  code: Code2,
  brain: Brain,
  bug: Bug,
  chart: ChartNoAxesColumn,
  wand: Wand2,
  file: FileText,
  image: ImageIcon,
  orbit: Orbit,
};

export function WelcomeScreen() {
  const { version, sendMessage } = useStar();
  const { displayName } = useAuth();
  const meta = VERSIONS[version];
  const { t, dir, language } = useI18n();

  const greeting = displayName
    ? language === "fa"
      ? `سلام ${displayName}`
      : language === "ar"
        ? `مرحبًا ${displayName}`
        : `Hello ${displayName}`
    : t("Welcome to Star-AI");

  return (
    <div
      key={version}
      dir={dir}
      className="version-morph mx-auto flex min-h-full w-full max-w-5xl flex-col justify-center px-4 py-6 sm:px-6 sm:py-8"
    >
      <header className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          <StarLogo className="h-9 w-9 text-primary drop-shadow-[0_0_16px_var(--glow)]" />
        </div>

        <p className="mt-4 text-sm font-medium text-muted-foreground">
          {greeting} 👋
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {meta.name}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
          {t(meta.subtitle)}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-border/80 bg-card/70 px-3 py-1.5 text-xs font-medium text-foreground">
            {t(meta.badge)}
          </span>
          {meta.advanced && (
            <span className="flex items-center gap-1.5 rounded-full bg-brand-gradient px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-soft">
              <Zap className="h-3.5 w-3.5" />
              {t("Advanced Mode")}
            </span>
          )}
        </div>
      </header>

      <section
        aria-label={t("What can I help with?")}
        className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {meta.cards.map((card) => {
          const Icon = ICONS[card.icon] ?? Sparkle;
          return (
            <button
              key={card.title}
              onClick={() => void sendMessage(card.prompt)}
              dir={dir}
              className="group flex min-h-[92px] items-start gap-3 rounded-2xl border border-border/70 bg-card/55 p-3.5 text-start shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card/80 hover:shadow-[0_12px_30px_rgba(0,0,0,0.18)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground shadow-soft transition-transform duration-200 group-hover:scale-105">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">
                  {t(card.title)}
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {t(card.description)}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      <section aria-label={t("Try an example")} className="mt-5">
        <div className="mb-2 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-border" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {t("Try an example")}
          </p>
          <span className="h-px w-8 bg-border" />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {meta.examples.slice(0, 2).map((example) => (
            <button
              key={example}
              onClick={() => void sendMessage(example)}
              className="max-w-full truncate rounded-full border border-border/80 bg-background/35 px-3.5 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:bg-secondary hover:text-foreground sm:max-w-[46%]"
            >
              {t(example)}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
