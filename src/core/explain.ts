import { REASON_COPY, VERDICT_COPY, fill, type Lang } from './copy/reasons';
import type { Severity } from './rules/rules';
import type { Verdict } from './verdict';

export interface Explanation {
  title: string;
  subtitle: string;
  lines: { severity: Severity; text: string }[];
}

/** Turns a verdict into sentences. Hard and warning reasons first; at most `max` lines. */
export function explain(v: Verdict, lang: Lang, max = 4): Explanation {
  const lines = v.reasons
    .filter((r) => !(v.kind === 'likely_scam' && r.severity === 'good'))
    .slice(0, max)
    .map((r) => ({ severity: r.severity, text: fill(REASON_COPY[r.key][lang], r.slots) }));
  if (lines.length === 0) lines.push({ severity: 'info', text: VERDICT_COPY.nothing_found[lang] });
  const arrest = v.reasons.some((r) => r.key === 'digital_arrest');
  return {
    title: VERDICT_COPY[`${v.kind}_title`][lang],
    subtitle: (arrest ? VERDICT_COPY.digital_arrest_sub : VERDICT_COPY[`${v.kind}_sub`])[lang],
    lines,
  };
}
