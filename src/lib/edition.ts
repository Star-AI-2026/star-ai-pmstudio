/**
 * Build-time edition flags for the three Windows desktop products.
 * The public website and the full desktop app default to the full edition.
 */
export type StarAIEdition = "full" | "lite" | "liteplus";

const requestedEdition = String(import.meta.env.VITE_STAR_AI_EDITION || "full").toLowerCase();
export const STAR_AI_EDITION: StarAIEdition =
  requestedEdition === "lite" || requestedEdition === "liteplus"
    ? requestedEdition
    : "full";

export const IS_LITE_EDITION = STAR_AI_EDITION === "lite";
export const IS_LITE_PLUS_EDITION = STAR_AI_EDITION === "liteplus";

const HIDDEN_VERSIONS: Record<StarAIEdition, ReadonlySet<string>> = {
  full: new Set(),
  lite: new Set(["2.0", "5.5"]),
  liteplus: new Set(["2.0", "5.0", "5.5", "6.2"]),
};

export function isEditionVersionVisible(id: string): boolean {
  return !HIDDEN_VERSIONS[STAR_AI_EDITION].has(id);
}

export const EDITION_DEFAULT_VERSION = IS_LITE_PLUS_EDITION ? "3.0" : "5.0";
