import { REASON_COPY, VERDICT_COPY, fill, type Lang } from './copy/reasons';
import type { Severity } from './rules/rules';
import type { Doubt, Verdict, VerdictKind } from './verdict';

export interface Explanation {
  title: string;
  subtitle: string;
  /** What to do now. Only for cant_tell; the other verdicts say it in the title or subtitle. */
  next?: string;
  lines: { severity: Severity; text: string }[];
}

/** The words on the stamp, on the Verdict screen and in History (where older checks have no `doubt`). */
export function verdictTitle(v: { kind: VerdictKind; doubt?: Doubt }, lang: Lang): string {
  const key: keyof typeof VERDICT_COPY = v.doubt ? `${v.doubt}_title` : `${v.kind}_title`;
  return VERDICT_COPY[key][lang];
}

/** Not every scam is an investment scam: name the kind when the evidence does. */
function subtitleKey(v: Verdict): keyof typeof VERDICT_COPY {
  if (v.doubt) return `${v.doubt}_sub`;
  if (v.kind !== 'likely_scam') return `${v.kind}_sub`;
  const hard = v.reasons.filter((r) => r.severity === 'hard').map((r) => r.key);
  if (hard.includes('digital_arrest')) return 'digital_arrest_sub';
  if (hard.includes('task_scam')) return 'task_scam_sub';
  // Asking for an OTP or remote access isn't tied to investing, so it doesn't decide the kind by itself.
  const other = hard.filter((k) => k !== 'asks_secret' && k !== 'remote_access');
  const notice = new Set(['kyc_threat', 'brand_link', 'asks_secret', 'remote_access']);
  if (other.length === 0 && v.reasons.some((r) => notice.has(r.key))) return 'fake_notice_sub';
  return 'likely_scam_sub';
}

/** Turns a verdict into sentences. Hard and warning reasons first; at most `max` lines. */
export function explain(v: Verdict, lang: Lang, max = 4): Explanation {
  const lines = v.reasons
    .filter((r) => !(v.kind === 'likely_scam' && r.severity === 'good'))
    .slice(0, max)
    .map((r) => ({ severity: r.severity, text: fill(REASON_COPY[r.key][lang], r.slots) }));
  if (lines.length === 0) lines.push({ severity: 'info', text: VERDICT_COPY.nothing_found[lang] });
  const out: Explanation = {
    title: verdictTitle(v, lang),
    subtitle: VERDICT_COPY[subtitleKey(v)][lang],
    lines,
  };
  if (v.doubt) out.next = VERDICT_COPY[`${v.doubt}_next`][lang];
  return out;
}
