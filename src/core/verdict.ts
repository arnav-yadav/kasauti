import { journeyReasons, type PastCheck } from './journey';
import { registerReasons, type SebiRegister } from './register/register';
import { extract, type Extraction, type Payee } from './signals/extract';
import { evaluate, isInvesting, SCAM_THRESHOLD, type Reason, type Severity } from './rules/rules';
import type { UpiPayment } from './upi/uri';

/**
 * - matches_sebi_format: every payee is a well-formed SEBI @valid handle, nothing else is wrong, and
 *   the message has no link, threat or "account blocked" (valid_format_only).
 *   It is never "verified": there is no public list of @valid IDs.
 * - cant_tell: nothing proves it is safe. Not a "safe" verdict.
 * - likely_scam: a hard sign, or warning signs adding up to SCAM_THRESHOLD.
 */
export type VerdictKind = 'matches_sebi_format' | 'cant_tell' | 'likely_scam';

/**
 * Why a cant_tell verdict can't tell, so each case gets its own next step.
 * - warnings: warning signs, but below SCAM_THRESHOLD. Paying needs the same hold as likely_scam.
 * - ordinary_id: no warning signs, and the money goes to a UPI ID anyone can have.
 * - nothing: no warning signs and no UPI ID. Often a scam the rules missed, so never word it as safe.
 * An @valid ID held back by valid_format_only has none of these: its own reason says what to do.
 */
export type Doubt = 'warnings' | 'ordinary_id' | 'nothing';

export interface Verdict {
  kind: VerdictKind;
  /** Only on cant_tell. */
  doubt?: Doubt;
  score: number;
  /** Ordered: hard, warn, good, info. */
  reasons: Reason[];
  payees: Payee[];
  payment?: UpiPayment;
  investing: boolean;
}

const ORDER: Record<Severity, number> = { hard: 0, warn: 1, good: 2, info: 3 };

function doubtOf(reasons: readonly Reason[]): Doubt | undefined {
  if (reasons.some((r) => r.severity === 'warn')) return 'warnings';
  if (reasons.some((r) => r.key === 'valid_format_only')) return undefined;
  return reasons.some((r) => r.key === 'not_valid_handle_neutral') ? 'ordinary_id' : 'nothing';
}

export function decide(x: Extraction, extra: readonly Reason[] = []): Verdict {
  // A register result replaces the plain "look it up" note for the same number.
  const looked = new Set(extra.filter((r) => r.key.startsWith('register_')).map((r) => r.slots.number));
  const base = evaluate(x).filter((r) => !(r.key === 'registration_check' && looked.has(r.slots.number)));
  const reasons = [...base, ...extra].sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || b.weight - a.weight);
  const score = reasons.reduce((s, r) => s + r.weight, 0);
  const hard = reasons.some((r) => r.severity === 'hard');
  const allValid = x.payees.length > 0 && x.payees.every((p) => p.handle.kind === 'valid');
  const clean = score === 0 && !reasons.some((r) => r.key === 'valid_format_only');
  const kind: VerdictKind =
    hard || score >= SCAM_THRESHOLD ? 'likely_scam' : allValid && clean ? 'matches_sebi_format' : 'cant_tell';
  const v: Verdict = { kind, score, reasons, payees: x.payees, investing: isInvesting(x) };
  const doubt = kind === 'cant_tell' ? doubtOf(reasons) : undefined;
  if (doubt) v.doubt = doubt;
  if (x.payment) v.payment = x.payment;
  return v;
}

/** Check pasted text, a UPI ID, or a scanned QR payload. */
export function check(input: string): Verdict {
  return decide(extract(input));
}

/**
 * Like `check`, plus what earlier checks (from History) add and, when a SEBI register snapshot is
 * bundled, what it says about quoted registration numbers.
 */
export function checkWithJourney(
  input: string,
  past: readonly PastCheck[],
  now = Date.now(),
  register?: SebiRegister,
): Verdict {
  const x = extract(input);
  const reg = registerReasons(x, register, now);
  const first = decide(x, reg);
  const extra = journeyReasons(first, past, now);
  return extra.length ? decide(x, [...reg, ...extra]) : first;
}
