import type { Values } from "./model";

const STORAGE_KEY = "hive-sum-save-v1";

export type Save = {
  version: 1;
  cleared: string[];
  drafts: Record<string, Values>;
  hints: Record<string, number>;
  muted: boolean;
};

export function defaultSave(): Save {
  return { version: 1, cleared: [], drafts: {}, hints: {}, muted: false };
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<Save>;
    return {
      version: 1,
      cleared: Array.isArray(parsed.cleared) ? parsed.cleared.filter((id) => typeof id === "string") : [],
      drafts: parsed.drafts && typeof parsed.drafts === "object" ? parsed.drafts : {},
      hints: parsed.hints && typeof parsed.hints === "object" ? parsed.hints : {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return defaultSave();
  }
}

export function writeSave(save: Save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    /* private mode or quota — play continues in memory */
  }
}
