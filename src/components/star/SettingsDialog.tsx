import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AI_MODES, type AIMode } from "@/lib/ai/modes";
import { RESPONSE_STYLES, VERSION_LIST, type ResponseStyle, type StarVersion } from "@/lib/ai/versions";
import { useStar } from "@/lib/star/store";
import { useI18n } from "@/lib/star/i18n";
import { cn } from "@/lib/utils";
import { IS_LITE_EDITION, IS_LITE_PLUS_EDITION } from "@/lib/edition";

const SECTIONS = [
  "General",
  "Language",
  "Appearance",
  "AI",
  "Memory",
  "Privacy",
  "Notifications",
  "Shortcuts",
  "About",
] as const;
type Section = (typeof SECTIONS)[number];

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ on, onChange, disabled = false }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!on)}
      role="switch"
      aria-checked={on}
      aria-disabled={disabled}
      disabled={disabled}
      className={cn(
        "h-6 w-11 rounded-full p-0.5 transition-colors",
        on ? "bg-brand-gradient" : "bg-secondary",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      <span
        className={cn(
          "block h-5 w-5 rounded-full bg-background transition-transform",
          on && "translate-x-5",
        )}
      />
    </button>
  );
}

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, updateSettings, memories, addMemory, deleteMemory, clearMemories, conversations, isCeleron, hardwareChecked } =
    useStar();
  const [section, setSection] = useState<Section>("General");
  const [memoryDraft, setMemoryDraft] = useState("");
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const { t, dir } = useI18n();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (open) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
      timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, 240);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [open, mounted]);

  if (!mounted) return null;

  return (
    <div
      dir={dir}
      data-settings-closing={closing ? "true" : "false"}
      className={cn(
        "settings-dialog-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 backdrop-blur-sm",
        closing && "settings-dialog-backdrop-exit",
      )}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={cn(
        "glass settings-dialog-panel flex h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl shadow-glow md:flex-row",
        closing && "settings-dialog-panel-exit",
      )}>
        <nav className="scrollbar-thin flex shrink-0 gap-1 overflow-x-auto border-b border-border p-3 md:w-48 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
          <p className="hidden px-2 pb-2 font-display text-sm font-semibold md:block">{t("Settings")}</p>
          {SECTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              className={cn(
                "whitespace-nowrap rounded-xl px-3 py-2 text-start text-xs font-medium transition-colors",
                section === s ? "bg-brand-gradient text-primary-foreground" : "hover:bg-secondary",
              )}
            >
              {t(s)}
            </button>
          ))}
        </nav>

        <div className="scrollbar-thin flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{t(section)}</h2>
            <button
              onClick={onClose}
              className="rounded-xl border border-border px-3 py-1.5 text-xs hover:bg-secondary"
            >
              {t("Done")}
            </button>
          </div>

          {section === "General" && (
            <div>
              <Row label={t("conversationsStored")} hint={t("savedOnDevice")}>
                <span className="text-sm tabular-nums">{conversations.length}</span>
              </Row>
              <Row label={t("Send with Enter")} hint={t("Shift + Enter adds a new line")}>
                <span className="text-xs text-muted-foreground">{t("Always on")}</span>
              </Row>
              <Row label={t("replyLanguage")} hint={t("Automatic follows the language you write in")}>
                <select
                  value={settings.language}
                  onChange={(e) => updateSettings({ language: e.target.value })}
                  className="rounded-xl border border-border bg-popover px-3 py-1.5 text-xs"
                >
                  {["auto", "English", "Spanish", "French", "German", "Portuguese", "Arabic", "Hindi", "Chinese", "Japanese"].map((l) => (
                    <option key={l} value={l}>
                      {l === "auto" ? t("Automatic") : t(l)}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label={t("Call me by")} hint={t("What Star-AI should call itself for you")}>
                <input
                  value={settings.assistantName}
                  onChange={(e) => updateSettings({ assistantName: e.target.value })}
                  placeholder={t("Star-AI")}
                  aria-label={t("Assistant name")}
                  className="w-40 rounded-xl border border-border bg-transparent px-3 py-1.5 text-xs outline-none"
                />
              </Row>
            </div>
          )}

          {section === "Language" && (
            <div>
              <Row
                label={t("uiLanguage")}
                hint={t("Choose the language used throughout the app")}
              >
                <select
                  value={settings.uiLanguage ?? "en"}
                  onChange={(e) => updateSettings({ uiLanguage: e.target.value as "fa" | "en" | "ar" })}
                  className="min-w-32 rounded-xl border border-border bg-popover px-3 py-2 text-xs"
                  aria-label={t("uiLanguage")}
                >
                  <option value="en">English</option>
                  <option value="fa">فارسی</option>
                  <option value="ar">العربية</option>
                </select>
              </Row>
            </div>
          )}

          {section === "Appearance" && (
            <div>
              {IS_LITE_PLUS_EDITION ? (
                <Row label={t("Blur")} hint={t("Enable background blur effects")}>
                  <Toggle
                    on={settings.blur && !isCeleron}
                    disabled={!hardwareChecked || isCeleron}
                    onChange={(v) => updateSettings({ blur: v, liquidGlass: false })}
                  />
                </Row>
              ) : (
                <>

              <Row label={t("Color mode")}>
                <div className="flex gap-1 rounded-xl border border-border p-1">
                  {(["dark", "light", "system"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => updateSettings({ colorMode: m })}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs capitalize",
                        settings.colorMode === m && "bg-brand-gradient text-primary-foreground",
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </Row>
              <Row label={t("Background intensity")}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.backgroundIntensity}
                  onChange={(e) => updateSettings({ backgroundIntensity: Number(e.target.value) })}
                  className="w-40 accent-[var(--primary)]"
                />
              </Row>
              <Row label={t("Animations")}>
                <Toggle on={settings.animations} onChange={(v) => updateSettings({ animations: v })} />
              </Row>
              <Row label={t("Blur")} hint={t("Enable background blur effects")}>
                <Toggle on={settings.blur && !isCeleron} disabled={IS_LITE_PLUS_EDITION && (!hardwareChecked || isCeleron)} onChange={(v) => updateSettings({ blur: v, ...(v ? {} : { liquidGlass: false }) })} />
              </Row>
              {!IS_LITE_PLUS_EDITION && <Row label={t("Liquid Glass")} hint={t("Enable translucent liquid glass surfaces")}>
                <Toggle on={settings.blur && settings.liquidGlass} disabled={!settings.blur} onChange={(v) => updateSettings({ liquidGlass: v })} />
              </Row>}
              {!IS_LITE_PLUS_EDITION && settings.blur && settings.liquidGlass && (
                <div
                  className="liquid-glass-style-picker ml-2 mb-3 mt-1 rounded-2xl border border-border/70 bg-background/20 p-3 sm:ml-4"
                  role="group"
                  aria-label={t("Liquid Glass style")}
                >
                  <p className="mb-2 text-xs font-semibold">{t("Liquid Glass style")}</p>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("Liquid Glass style")}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={(settings.liquidGlassStyle ?? "old") === "old"}
                      onClick={() => updateSettings({ liquidGlassStyle: "old" })}
                      className={cn(
                        "liquid-glass-choice rounded-xl border px-3 py-2.5 text-start text-xs transition-all",
                        (settings.liquidGlassStyle ?? "old") === "old"
                          ? "border-primary bg-primary/10 text-foreground shadow-sm"
                          : "border-border bg-background/20 text-muted-foreground hover:bg-secondary/70",
                      )}
                    >
                      <span className="block font-semibold">{t("Old version")}</span>
                      <span className="mt-1 block text-[10px] opacity-70">{t("Current Liquid Glass appearance")}</span>
                    </button>
{!IS_LITE_EDITION && (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={settings.liquidGlassStyle === "new"}
                        onClick={() => updateSettings({ liquidGlassStyle: "new" })}
                        className={cn(
                          "liquid-glass-choice liquid-glass-choice-new rounded-xl border px-3 py-2.5 text-start text-xs transition-all",
                          settings.liquidGlassStyle === "new"
                            ? "border-white/40 bg-white/10 text-foreground shadow-sm"
                            : "border-border bg-background/20 text-muted-foreground hover:bg-secondary/70",
                        )}
                      >
                        <span className="block font-semibold">{t("New version")}</span>
                        <span className="mt-1 block text-[10px] opacity-70">{t("Refractive glass appearance")}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
              <Row label={t("Particle effects")}>
                <Toggle on={settings.particles} onChange={(v) => updateSettings({ particles: v })} />
              </Row>
                </>
              )}
            </div>
          )}

          {section === "AI" && (
            <div>
              <Row label={t("Default version")} hint={t("Used when Star-AI starts")}>
                <select
                  value={settings.defaultVersion}
                  onChange={(e) =>
                    updateSettings({ defaultVersion: e.target.value as StarVersion })
                  }
                  className="rounded-xl border border-border bg-popover px-3 py-1.5 text-xs"
                >
                  {VERSION_LIST.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label={t("Response style")} hint={t("Applied to the AI system configuration")}>
                <select
                  value={settings.style}
                  onChange={(e) => updateSettings({ style: e.target.value as ResponseStyle })}
                  className="rounded-xl border border-border bg-popover px-3 py-1.5 text-xs"
                >
                  {RESPONSE_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {t(s.label)} — {t(s.hint)}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label={t("Default mode")} hint={t("Task framing applied to new messages")}>
                <select
                  value={settings.mode}
                  onChange={(e) => updateSettings({ mode: e.target.value as AIMode })}
                  className="rounded-xl border border-border bg-popover px-3 py-1.5 text-xs"
                >
                  {AI_MODES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {t(m.label)} — {t(m.hint)}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label={t("Web search")} hint={t("Requires a search provider key on the server")}>
                <Toggle on={settings.webSearch} onChange={(v) => updateSettings({ webSearch: v })} />
              </Row>
              <Row label={t("Read answers aloud")} hint={t("Speak each response when it finishes")}>
                <Toggle on={settings.autoSpeak} onChange={(v) => updateSettings({ autoSpeak: v })} />
              </Row>
              <Row label={t("Streaming responses")} hint={t("Show text as it is generated")}>
                <Toggle on={settings.streaming} onChange={(v) => updateSettings({ streaming: v })} />
              </Row>
              <Row label={t("Model configuration")} hint={t("Chosen on the server per version")}>
                <span className="text-xs text-muted-foreground">STAR_AI_2_MODEL / STAR_AI_3_MODEL / STAR_AI_4_MODEL / STAR_AI_5_MODEL</span>
              </Row>
            </div>
          )}

          {section === "Memory" && (
            <div>
              <Row label={t("Enable memory")} hint={t("Let Star-AI remember useful details")}>
                <Toggle
                  on={settings.memoryEnabled}
                  onChange={(v) => updateSettings({ memoryEnabled: v })}
                />
              </Row>
              <div className="mt-4 flex gap-2">
                <input
                  value={memoryDraft}
                  onChange={(e) => setMemoryDraft(e.target.value)}
                  placeholder={t("Remember that…")}
                  className="flex-1 rounded-xl border border-border bg-transparent px-3 py-2 text-xs outline-none"
                />
                <button
                  onClick={() => {
                    addMemory(memoryDraft);
                    setMemoryDraft("");
                  }}
                  className="rounded-xl bg-brand-gradient px-3 py-2 text-xs font-medium text-primary-foreground"
                >
                  Save
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {memories.length === 0 && (
                  <p className="text-xs text-muted-foreground">{t("No saved memories yet.")}</p>
                )}
                {memories.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2"
                  >
                    <p className="text-xs">{m.text}</p>
                    <button
                      onClick={() => deleteMemory(m.id)}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={t("Delete")}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              {memories.length > 0 && (
                <button
                  onClick={() => {
                    clearMemories();
                    toast.success("All memories cleared.");
                  }}
                  className="mt-4 rounded-xl border border-destructive/50 px-3 py-1.5 text-xs text-destructive"
                >
                  Clear all memories
                </button>
              )}
              <p className="mt-4 text-[11px] text-muted-foreground">
                Avoid storing passwords, financial details or other sensitive information.
              </p>
            </div>
          )}

          {section === "Privacy" && (
            <div>
              <Row label={t("Data location")} hint={t("Conversations stay in this browser")}>
                <span className="text-xs text-muted-foreground">{t("Local device")}</span>
              </Row>
              <Row label={t("API keys")} hint={t("Never exposed to the browser")}>
                <span className="text-xs text-muted-foreground">{t("Server-side only")}</span>
              </Row>
              <button
                onClick={() => {
                  window.localStorage.removeItem("star-ai:state:v1");
                  window.location.reload();
                }}
                className="mt-4 rounded-xl border border-destructive/50 px-3 py-1.5 text-xs text-destructive"
              >
                Delete all local data
              </button>
            </div>
          )}

          {section === "Notifications" && (
            <div>
              <Row label={t("Completion alerts")} hint={t("Notify when a long response finishes")}>
                <Toggle
                  on={settings.notifications}
                  onChange={(v) => updateSettings({ notifications: v })}
                />
              </Row>
            </div>
          )}

          {section === "Shortcuts" && (
            <div className="space-y-2 text-xs">
              {[
                ["Enter", "Send message"],
                ["Shift + Enter", "New line"],
                ["Ctrl / ⌘ + K", "Search conversations"],
                ["Ctrl / ⌘ + N", "New chat"],
                ["Esc", "Stop generating"],
              ].map(([k, d]) => (
                <div key={k} className="flex items-center justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">{d}</span>
                  <kbd className="rounded-md border border-border px-2 py-1 font-mono text-[11px]">
                    {k}
                  </kbd>
                </div>
              ))}
            </div>
          )}

          {section === "About" && (
            <div className="space-y-3 text-sm">
              <p className="font-display text-xl font-semibold text-brand-gradient">{t("Star-AI")}</p>
              <p className="text-xs text-muted-foreground">
                Two generations of the same assistant. Star-AI 2.0 is tuned for fast everyday work;
                Star-AI 3.0 adds deeper reasoning, file and image understanding, and long-form work.
              </p>
              <p className="text-xs text-muted-foreground">
                Model selection happens entirely on the server via the STAR_AI_2_MODEL and
                STAR_AI_3_MODEL environment variables.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
