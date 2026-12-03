import { Download, Eraser, Menu, RefreshCw, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AdBanner } from "./AdBanner";
import { Composer } from "./Composer";
import { MessageItem } from "./MessageItem";
import { StarLogo } from "./StarLogo";
import { WelcomeScreen } from "./WelcomeScreen";
import { UpdateCheckerDialog } from "./UpdateCheckerDialog";
import { VersionMenu } from "./VersionMenu";
import { MODE_MAP } from "@/lib/ai/modes";
import { VERSIONS } from "@/lib/ai/versions";
import { exportConversation } from "@/lib/star/export";
import { useStar } from "@/lib/star/store";
import { getDesktopBridge, versionJsonUrl } from "@/lib/desktop/bridge";
import { detectChannel, evaluatePolicy, normalizePolicy, type UpdateDecision } from "@/lib/desktop/policy";
import { useI18n } from "@/lib/star/i18n";

export function ChatView({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { active, version, stream, settings, regenerate, editMessage, clearConversation } =
    useStar();
  const meta = VERSIONS[version];
  const { t, dir } = useI18n();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [updateCheckerOpen, setUpdateCheckerOpen] = useState(false);
  const [updateAvailableVersion, setUpdateAvailableVersion] = useState<string | null>(null);
  const [cachedUpdateDecision, setCachedUpdateDecision] = useState<UpdateDecision | null>(null);
  const [autoCheckToken, setAutoCheckToken] = useState(0);

  // Keep the latest automatic/manual update result in React state so Later never loses it.
  useEffect(() => {
    const updateDetected = (event: Event) => {
      const detail = (event as CustomEvent<{ decision?: UpdateDecision }>).detail;
      if (!detail?.decision) return;
      setCachedUpdateDecision(detail.decision);
      setUpdateAvailableVersion(detail.decision.kind === "none" ? null : detail.decision.target);
    };
    const openUpdateDialog = (event: Event) => {
      const detail = (event as CustomEvent<{ decision?: UpdateDecision }>).detail;
      if (detail?.decision) {
        setCachedUpdateDecision(detail.decision);
        setUpdateAvailableVersion(detail.decision.kind === "none" ? null : detail.decision.target);
      } else {
        setAutoCheckToken((token) => token + 1);
      }
      setUpdateCheckerOpen(true);
    };
    window.addEventListener("star-ai:update-detected", updateDetected);
    window.addEventListener("star-ai:open-update-dialog", openUpdateDialog);
    return () => {
      window.removeEventListener("star-ai:update-detected", updateDetected);
      window.removeEventListener("star-ai:open-update-dialog", openUpdateDialog);
    };
  }, []);

  // Windows desktop fallback: check the live release policy at launch and every 30 seconds.
  useEffect(() => {
    const bridge = getDesktopBridge();
    if (!bridge || bridge.externalUpdateWatcher) return;
    let active = true;
    let checking = false;
    const checkForUpdate = async () => {
      if (checking) return;
      checking = true;
      try {
        const [installedVersion, response] = await Promise.all([
          bridge.getVersion(),
          fetch(versionJsonUrl(), { cache: "no-store" }),
        ]);
        if (!response.ok) throw new Error(`version.json returned HTTP ${response.status}`);
        const policy = normalizePolicy(await response.json());
        const channel = detectChannel(installedVersion);
        if (!channel) throw new Error(`Invalid installed version: ${installedVersion}`);
        const decision = evaluatePolicy(installedVersion, channel, policy);
        if (!active) return;
        if (decision.kind === "none") {
          setUpdateAvailableVersion(null);
        } else {
          setUpdateAvailableVersion(decision.target);
          if (bridge.notifyUpdateAvailable) {
            try { await bridge.notifyUpdateAvailable(decision.target); } catch { /* OS notification is best-effort */ }
          }
        }
      } catch {
        // Keep the last known update indicator during temporary network failures.
      } finally {
        checking = false;
      }
    };

    const unsubscribe = bridge.onOpenUpdateDialog?.(() => {
      setUpdateCheckerOpen(true);
      setAutoCheckToken((token) => token + 1);
    });
    void checkForUpdate();
    const interval = setInterval(() => void checkForUpdate(), 30 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [active?.messages.length, active?.messages[active.messages.length - 1]?.content]);

  return (
    <div dir={dir} className="flex h-full min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-2 px-3 py-3 sm:px-5">
        <button
          onClick={onOpenSidebar}
          className="glass rounded-xl p-2 md:hidden"
          aria-label={t("Open menu")}
        >
          <Menu className="h-4 w-4" />
        </button>
        <VersionMenu />
        <StarLogo className="hidden h-6 w-6 text-primary md:block" animated={false} />
        <div className="min-w-0">
          <h1 className="truncate font-display text-sm font-semibold">
            {active?.title ?? meta.name}
          </h1>
          <p className="truncate text-[11px] text-muted-foreground">
            {stream.busy && stream.status ? stream.status : t(meta.subtitle)}
            {" · "}
            {t(MODE_MAP[settings.mode].label)} {t("mode")}
          </p>
        </div>
        {meta.advanced && (
          <span className="ml-2 hidden items-center gap-1 rounded-full bg-brand-gradient px-2.5 py-1 text-[11px] font-semibold text-primary-foreground sm:flex">
            <Zap className="h-3 w-3" /> {t("Advanced Mode")}
          </span>
        )}

        <button
          type="button"
          onClick={() => {
            setUpdateCheckerOpen(true);
            if (!updateAvailableVersion) setAutoCheckToken((token) => token + 1);
          }}
          className={`relative ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all sm:px-3.5 ${
            updateAvailableVersion
              ? "bg-brand-gradient text-primary-foreground shadow-[0_0_18px_rgba(190,110,255,0.38)] hover:brightness-110"
              : "border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
          }`}
          aria-label={updateAvailableVersion ? `Update available: Star-AI ${updateAvailableVersion}` : "Check for updates"}
          title={updateAvailableVersion ? `Star-AI ${updateAvailableVersion} is ready to download` : "Check for updates"}
        >
          {updateAvailableVersion && <span className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-background" aria-label="Update available" />}
          <RefreshCw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{updateAvailableVersion ? `Update ${updateAvailableVersion}` : "Check for updates"}</span>
          <span className="sm:hidden">Update</span>
        </button>
        {active && active.messages.length > 0 && (
          <div className="relative flex shrink-0 items-center gap-1.5">
            <button
              onClick={() => setExportOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              className="flex items-center gap-1.5 rounded-xl border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Download className="h-3 w-3" /> {t("Export")}
            </button>
            {exportOpen && (
              <div
                role="menu"
                className="glass absolute right-0 top-full z-30 mt-2 w-40 rounded-2xl p-1 text-xs shadow-glow"
                onMouseLeave={() => setExportOpen(false)}
              >
                {(["md", "txt", "json", "pdf"] as const).map((f) => (
                  <button
                    key={f}
                    role="menuitem"
                    onClick={() => {
                      exportConversation(active, f);
                      setExportOpen(false);
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-start hover:bg-secondary"
                  >
                    {f === "md"
                      ? "Markdown (.md)"
                      : f === "txt"
                        ? "Plain text (.txt)"
                        : f === "json"
                          ? "JSON (.json)"
                          : "PDF / print"}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => clearConversation(active.id)}
              className="flex items-center gap-1.5 rounded-xl border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Eraser className="h-3 w-3" /> {t("Clear")}
            </button>
          </div>
        )}
      </header>

      <div className="scrollbar-thin flex-1 overflow-y-auto" role="log" aria-live="polite">
        {!active || active.messages.length === 0 ? (
          <WelcomeScreen />
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
            {active.messages.map((m, i) => (
              <MessageItem
                key={m.id}
                message={m}
                streaming={stream.busy && i === active.messages.length - 1}
                autoSpeak={settings.autoSpeak}
                onRegenerate={() => void regenerate(m.id)}
                onEdit={(text) => void editMessage(m.id, text)}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

            <AdBanner className="shrink-0" />
      <Composer />
      <UpdateCheckerDialog open={updateCheckerOpen} autoCheckToken={autoCheckToken} cachedDecision={cachedUpdateDecision} onDecision={(decision) => { setCachedUpdateDecision(decision); setUpdateAvailableVersion(decision.kind === "none" ? null : decision.target); }} onClose={() => setUpdateCheckerOpen(false)} />
    </div>
  );
}
