"use server";

import { lookupCommonTamilName } from "@/lib/i18n";
import type { ActionResult } from "@/lib/types";

const TAMIL_CHAR_RE = /[\u0B80-\u0BFF]/;

async function fetchWithTimeout(url: string, timeoutMs = 4500) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timeout);
  }
}

async function tryMyMemoryTranslate(text: string): Promise<string | null> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text,
    )}&langpair=en|ta`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const translated = json.responseData?.translatedText?.trim();
    if (
      !translated ||
      !TAMIL_CHAR_RE.test(translated) ||
      translated.toLowerCase() === text.toLowerCase()
    ) {
      return null;
    }
    return translated;
  } catch {
    return null;
  }
}

async function tryGoogleTransliterate(text: string): Promise<string | null> {
  try {
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
      text,
    )}&itc=ta-t-i0-und&num=1`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const json = (await res.json()) as [
      string,
      [string, string[]][],
    ];
    if (json?.[0] !== "SUCCESS" || !Array.isArray(json[1])) return null;
    // Multi-word input returns one segment per word/chunk — join cleanly
    const result = json[1]
      .map((entry) => entry?.[1]?.[0] ?? entry?.[0] ?? "")
      .join(" ")
      .trim();
    if (!result || !TAMIL_CHAR_RE.test(result)) return null;
    return result;
  } catch {
    return null;
  }
}

/**
 * Translates an English ingredient or dish name into Tamil.
 * 1. Curated South Indian culinary dictionary (instant, handles spelling variants like Idly/Idli).
 * 2. MyMemory English → Tamil translation API (best for English words like Tomato, Coriander).
 * 3. Google Input Tools Tamil transliteration fallback (best for Tamil dish names like Kuska, Chukka, Idly).
 */
export async function translateToTamilAction(
  text: string,
): Promise<
  ActionResult<{
    translated: string;
    source: "dictionary" | "translation" | "transliteration";
  }>
> {
  const cleaned = text.trim();
  if (!cleaned) {
    return { ok: false, error: "Enter a name first." };
  }

  // Already contains Tamil script — return as-is
  if (TAMIL_CHAR_RE.test(cleaned)) {
    return {
      ok: true,
      data: { translated: cleaned, source: "dictionary" },
    };
  }

  // 1. Instant culinary dictionary match
  const localMatch = lookupCommonTamilName(cleaned);
  if (localMatch) {
    return {
      ok: true,
      data: { translated: localMatch, source: "dictionary" },
    };
  }

  // 2. MyMemory translation (only accept valid non-empty Tamil output)
  const translated = await tryMyMemoryTranslate(cleaned);
  if (translated) {
    return {
      ok: true,
      data: { translated, source: "translation" },
    };
  }

  // 3. Google Input Tools transliteration fallback (great for South Indian dish names)
  const transliterated = await tryGoogleTransliterate(cleaned);
  if (transliterated) {
    return {
      ok: true,
      data: { translated: transliterated, source: "transliteration" },
    };
  }

  return { ok: false, error: "Could not find a Tamil translation." };
}
