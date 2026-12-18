import {
  CHAT_MAX_MESSAGE_LENGTH,
  CHAT_TRANSLATION_VERSION,
  detectChatMessageLanguage,
  translateChatMessageText,
  SPANISH_TO_ENGLISH_WORDS,
  ENGLISH_TO_SPANISH_WORDS,
} from './rules';

export type ChatTargetLang = 'es' | 'en';
export type ChatDetectedLang = 'es' | 'en' | 'other';

export interface FullSentenceTranslationResult {
  translatedText: string;
  detectedLang: ChatDetectedLang;
  usedExternal: boolean;
}

export interface BidirectionalChatTranslationResult {
  sourceLang: ChatDetectedLang;
  textEs: string;
  textEn: string;
  translationVersion: number;
}

const MAX_TRANSLATION_CACHE_ENTRIES = 600;
const EXTERNAL_TIMEOUT_MS = 2500;

// Bounded in-memory LRU cache keyed by `${targetLang}:${normalizedText}`
const translationCache = new Map<string, FullSentenceTranslationResult>();

function getCachedTranslation(key: string): FullSentenceTranslationResult | null {
  const existing = translationCache.get(key);
  if (!existing) return null;
  // Refresh LRU recency
  translationCache.delete(key);
  translationCache.set(key, existing);
  return existing;
}

function setCachedTranslation(key: string, value: FullSentenceTranslationResult): void {
  if (translationCache.has(key)) {
    translationCache.delete(key);
  } else if (translationCache.size >= MAX_TRANSLATION_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) {
      translationCache.delete(oldestKey);
    }
  }
  translationCache.set(key, value);
}

/**
 * Masks @mentions and specific proper game tokens so translation engines never alter usernames
 * or ecosystem symbols.
 */
function maskProtectedTokens(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const store = (original: string): string => {
    const idx = tokens.length;
    tokens.push(original);
    return `ZXTOK${idx}XZ`;
  };

  let masked = text.replace(/@([A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]{2,32})/g, (full) => store(full));
  masked = masked.replace(/\b(DIVI|WBLESS|Titanus|MetaMask|IronDivi)\b/g, (full) => store(full));
  return { masked, tokens };
}

function unmaskProtectedTokens(text: string, tokens: string[]): string {
  if (tokens.length === 0) return text;
  return text.replace(/zx\s*tok\s*(\d+)\s*xz/gi, (_m, idxStr) => {
    const idx = Number(idxStr);
    return tokens[idx] ?? '';
  });
}

/**
 * Checks whether a sentence still contains unambiguous words from the opposite language
 * (e.g. Spanglish / mixed sentences where auto-detect picks one language and leaves the other untranslated).
 */
export function hasOppositeLanguageTokens(text: string, targetLang: ChatTargetLang): boolean {
  const stripped = text
    .replace(/@[A-Za-z0-9_ÁÉÍÓÚáéíóúÑñ-]+/g, ' ')
    .replace(/zx\s*tok\s*\d+\s*xz/gi, ' ');
  const tokens = stripped
    .toLowerCase()
    .replace(/[^a-záéíóúñü'\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const foreignDict =
    targetLang === 'en' ? SPANISH_TO_ENGLISH_WORDS : ENGLISH_TO_SPANISH_WORDS;
  const nativeDict =
    targetLang === 'en' ? ENGLISH_TO_SPANISH_WORDS : SPANISH_TO_ENGLISH_WORDS;

  let exclusiveForeignHits = 0;
  for (const tok of tokens) {
    const inForeign = Object.prototype.hasOwnProperty.call(foreignDict, tok);
    const inNative = Object.prototype.hasOwnProperty.call(nativeDict, tok);
    if (inForeign && !inNative) {
      exclusiveForeignHits += 1;
    }
  }
  if (targetLang === 'en' && /[áéíóúñ¿¡]/i.test(stripped)) {
    exclusiveForeignHits += 2;
  }
  return exclusiveForeignHits >= 1;
}

function normalizeDetectedLang(code: unknown, fallbackText: string): ChatDetectedLang {
  if (typeof code === 'string') {
    const lower = code.trim().toLowerCase();
    if (lower === 'es' || lower.startsWith('es-')) return 'es';
    if (lower === 'en' || lower.startsWith('en-')) return 'en';
    if (lower.length >= 2) return 'other';
  }
  return detectChatMessageLanguage(fallbackText);
}

function cleanTranslatedOutput(text: string, targetLang: ChatTargetLang): string {
  let out = String(text || '').replace(/\s{2,}/g, ' ').trim();
  if (targetLang === 'en') {
    out = out.replace(/[¿¡]/g, '').replace(/\s+([?!.,;:])/g, '$1').trim();
  }
  return out;
}

async function fetchGtxTranslation(
  maskedText: string,
  sourceLangParam: 'auto' | 'es' | 'en',
  targetLang: ChatTargetLang
): Promise<{ translated: string; rawSourceLang?: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_TIMEOUT_MS);
  try {
    // Hardcoded trusted Google Translate public GTX endpoint (no user-controlled host)
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLangParam}&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      maskedText
    )}`;
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const segments = data[0] as unknown[];
    const joined = segments
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();
    if (!joined) return null;
    const rawSourceLang = typeof data[2] === 'string' ? data[2] : undefined;
    return { translated: joined, rawSourceLang };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMyMemoryTranslation(
  maskedText: string,
  sourceLang: 'es' | 'en',
  targetLang: ChatTargetLang
): Promise<string | null> {
  if (sourceLang === targetLang) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_TIMEOUT_MS);
  try {
    // Hardcoded trusted MyMemory public endpoint (no user-controlled host)
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      maskedText
    )}&langpair=${sourceLang}|${targetLang}`;
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (data?.responseStatus !== 200) return null;
    const text = String(data?.responseData?.translatedText || '').trim();
    if (!text || /MYMEMORY WARNING/i.test(text)) return null;
    return text;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Translates an entire chat message naturally into the target language ('es' or 'en'),
 * preserving @mentions and game tokens, handling mixed-language messages, and falling back
 * cleanly to the upgraded local bidirectional translator if external translation is unavailable.
 */
export async function translateChatFullSentence(
  rawText: string,
  targetLang: ChatTargetLang,
  options?: { disableExternal?: boolean }
): Promise<FullSentenceTranslationResult> {
  const clean = String(rawText || '').trim().slice(0, CHAT_MAX_MESSAGE_LENGTH);
  if (!clean) {
    return { translatedText: '', detectedLang: targetLang, usedExternal: false };
  }

  const cacheKey = `${targetLang}:${clean}`;
  if (!options?.disableExternal) {
    const cached = getCachedTranslation(cacheKey);
    if (cached) return cached;
  }

  const localFallback = translateChatMessageText(clean, targetLang);
  if (options?.disableExternal) {
    return {
      translatedText: localFallback.translatedText,
      detectedLang: localFallback.detectedLang,
      usedExternal: false,
    };
  }

  const { masked, tokens } = maskProtectedTokens(clean);
  const oppositeLang: ChatTargetLang = targetLang === 'en' ? 'es' : 'en';

  // 1. Primary full-sentence translator (auto source detection -> targetLang)
  const primary = await fetchGtxTranslation(masked, 'auto', targetLang);
  if (primary?.translated) {
    let resolvedMasked = primary.translated;
    const detectedLang = normalizeDetectedLang(primary.rawSourceLang, clean);

    // If the message was mixed (e.g. Spanglish) and auto-detect classified it as targetLang,
    // force a second pass from the opposite language so no foreign words remain untranslated.
    if (detectedLang === targetLang && hasOppositeLanguageTokens(resolvedMasked, targetLang)) {
      const mixedPass = await fetchGtxTranslation(resolvedMasked, oppositeLang, targetLang);
      if (mixedPass?.translated) {
        resolvedMasked = mixedPass.translated;
      }
    }

    const restored = cleanTranslatedOutput(unmaskProtectedTokens(resolvedMasked, tokens), targetLang);
    if (restored) {
      const result: FullSentenceTranslationResult = {
        translatedText: restored,
        detectedLang,
        usedExternal: true,
      };
      setCachedTranslation(cacheKey, result);
      return result;
    }
  }

  // 2. Secondary full-sentence fallback (MyMemory)
  const localDetected = localFallback.detectedLang;
  const sourceForMyMemory: 'es' | 'en' =
    localDetected === 'es' || localDetected === 'en' ? localDetected : oppositeLang;
  if (sourceForMyMemory !== targetLang || hasOppositeLanguageTokens(clean, targetLang)) {
    const secondary = await fetchMyMemoryTranslation(masked, oppositeLang, targetLang);
    if (secondary) {
      const restored = cleanTranslatedOutput(unmaskProtectedTokens(secondary, tokens), targetLang);
      if (restored) {
        const result: FullSentenceTranslationResult = {
          translatedText: restored,
          detectedLang: localDetected,
          usedExternal: true,
        };
        setCachedTranslation(cacheKey, result);
        return result;
      }
    }
  }

  // 3. Offline / timeout deterministic fallback using upgraded local full-dictionary engine
  return {
    translatedText: localFallback.translatedText,
    detectedLang: localFallback.detectedLang,
    usedExternal: false,
  };
}

/**
 * Produces complete, natural Spanish and English translations for a chat message in parallel.
 */
export async function translateChatMessageBothLanguages(
  rawText: string,
  options?: { disableExternal?: boolean }
): Promise<BidirectionalChatTranslationResult> {
  const clean = String(rawText || '').trim().slice(0, CHAT_MAX_MESSAGE_LENGTH);
  if (!clean) {
    return {
      sourceLang: 'en',
      textEs: '',
      textEn: '',
      translationVersion: CHAT_TRANSLATION_VERSION,
    };
  }

  const [esRes, enRes] = await Promise.all([
    translateChatFullSentence(clean, 'es', options),
    translateChatFullSentence(clean, 'en', options),
  ]);

  // Pick the most reliable detected language signal
  const sourceLang: ChatDetectedLang =
    esRes.usedExternal
      ? esRes.detectedLang
      : enRes.usedExternal
      ? enRes.detectedLang
      : detectChatMessageLanguage(clean);

  return {
    sourceLang,
    textEs: esRes.translatedText || clean,
    textEn: enRes.translatedText || clean,
    translationVersion: CHAT_TRANSLATION_VERSION,
  };
}

/**
 * Translates longer multi-line / multi-paragraph text (such as Admin Informative/Private Messages
 * up to 2,500 chars) naturally into both Spanish ('es') and English ('en'), preserving line breaks.
 */
export async function translateLongTextBothLanguages(
  rawText: string,
  maxLen: number = 2500,
  options?: { disableExternal?: boolean }
): Promise<BidirectionalChatTranslationResult> {
  const clean = String(rawText || '').trim().slice(0, Math.max(1, maxLen));
  if (!clean) {
    return {
      sourceLang: 'es',
      textEs: '',
      textEn: '',
      translationVersion: CHAT_TRANSLATION_VERSION,
    };
  }

  // Split by newlines so paragraphs stay intact and every chunk stays within translation length limits
  const lines = clean.split(/\r?\n/);
  const chunkTexts: Array<{ text: string; isLineBreak: boolean }> = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      chunkTexts.push({ text: '', isLineBreak: true });
      continue;
    }
    // Split very long single lines on sentence boundaries or length <= 450
    let remaining = line.trim();
    while (remaining.length > 450) {
      let splitAt = remaining.lastIndexOf('. ', 450);
      if (splitAt < 120) splitAt = remaining.lastIndexOf(' ', 450);
      if (splitAt < 80) splitAt = 450;
      else splitAt += 1;
      chunkTexts.push({ text: remaining.slice(0, splitAt).trim(), isLineBreak: false });
      remaining = remaining.slice(splitAt).trim();
    }
    if (remaining) {
      chunkTexts.push({ text: remaining, isLineBreak: false });
    }
    if (i < lines.length - 1) {
      chunkTexts.push({ text: '\n', isLineBreak: true });
    }
  }

  const translatedChunks = await Promise.all(
    chunkTexts.map(async (chunk) => {
      if (chunk.isLineBreak) {
        return { es: chunk.text || '\n', en: chunk.text || '\n', sourceLang: null as ChatDetectedLang | null };
      }
      const res = await translateChatMessageBothLanguages(chunk.text, options);
      return { es: res.textEs || chunk.text, en: res.textEn || chunk.text, sourceLang: res.sourceLang };
    })
  );

  let esCount = 0;
  let enCount = 0;
  const esParts: string[] = [];
  const enParts: string[] = [];
  for (let i = 0; i < translatedChunks.length; i++) {
    const cur = translatedChunks[i];
    const isBreak = chunkTexts[i].isLineBreak;
    if (cur.sourceLang === 'es') esCount += 1;
    else if (cur.sourceLang === 'en') enCount += 1;
    if (isBreak) {
      esParts.push(cur.es);
      enParts.push(cur.en);
    } else {
      const prev = esParts[esParts.length - 1];
      const sep = prev && !prev.endsWith('\n') ? ' ' : '';
      esParts.push(sep + cur.es);
      enParts.push(sep + cur.en);
    }
  }

  const sourceLang: ChatDetectedLang =
    esCount > enCount
      ? 'es'
      : enCount > esCount
      ? 'en'
      : detectChatMessageLanguage(clean);

  return {
    sourceLang,
    textEs: esParts.join('').trim().slice(0, maxLen) || clean,
    textEn: enParts.join('').trim().slice(0, maxLen) || clean,
    translationVersion: CHAT_TRANSLATION_VERSION,
  };
}

