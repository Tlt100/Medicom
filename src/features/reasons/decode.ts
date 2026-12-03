import type { Reason } from './api';

/** Lowercase, punctuation to spaces, padded so phrases match whole words only. */
export const normalize = (text: string) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/** Reasons whose phrases appear in the text, in the order the text mentions them. */
export function matchReasons(text: string, reasons: readonly Reason[]): Reason[] {
  const haystack = normalize(text);
  return reasons
    .map((reason) => {
      const positions = reason.phrases.map((p) => haystack.indexOf(` ${p} `)).filter((i) => i >= 0);
      return { reason, first: positions.length ? Math.min(...positions) : -1 };
    })
    .filter((m) => m.first >= 0)
    .sort((a, b) => a.first - b.first)
    .map((m) => m.reason);
}

// Group code plus reason number (CO-50, PR 1, oa-23) and remark codes (N130, M15, MA130).
const GROUP_CODE = /\b(CO|PR|OA|PI|CR)[ -]?(\d{1,3})\b/gi;
const REMARK_CODE = /\b(MA\d{2,3}|M\d{1,3}|N\d{1,3})\b/g;
const CODE_WORDS = /\b(carc|rarc|remark codes?|reason codes?|denial codes?|adjustment codes?|group codes?)\b/i;

export interface CodeFinding {
  /** The codes as people usually write them, e.g. "CO-50". */
  codes: string[];
  /** The text talks about a code even if none was recognized. */
  mentionsCode: boolean;
}

/** Recognizes insurer codes without decoding them: what a code means is for the plan to explain. */
export function findCodes(text: string): CodeFinding {
  const codes = new Set<string>();
  for (const m of text.matchAll(GROUP_CODE)) codes.add(`${m[1]!.toUpperCase()}-${m[2]!}`);
  for (const m of text.matchAll(REMARK_CODE)) codes.add(m[1]!);
  return { codes: [...codes], mentionsCode: codes.size > 0 || CODE_WORDS.test(text) };
}
