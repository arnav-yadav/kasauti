/**
 * Journey: risk that builds across checks. Investment scams run in steps (a tips group, then
 * "guaranteed" returns, then a payment), and each message alone can look harmless.
 *
 * Uses only what History already keeps (time, reason keys, UPI IDs), never message text.
 */
import type { Reason, ReasonKey } from './rules/rules';
import type { Verdict } from './verdict';

/** One earlier check, as History stores it. */
export interface PastCheck {
  id?: string;
  at: number;
  reasons: readonly ReasonKey[];
  payees: readonly string[];
}

export const JOURNEY_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

/** Reasons that mark an investment pitch or a scam step. */
const PITCH: ReadonlySet<ReasonKey> = new Set<ReasonKey>([
  'tips_group',
  'guaranteed_returns',
  'high_return_rate',
  'institutional_account',
  'celebrity_pitch',
  'broker_impersonation',
  'app_download',
  'apk_link',
  'fee_before_withdrawal',
  'recovery_fee',
  'prize_fee',
  'lookalike_handle',
]);

const isPitch = (p: PastCheck) => p.reasons.some((k) => PITCH.has(k));

/**
 * Extra reasons for the current check, from earlier checks in the last 14 days.
 * - journey_same_payee (warn 3): the payee was in an earlier message that showed scam signs.
 * - journey_pitch (warn 2, or 3 after two or more pitches): paying a non-@valid ID after an
 *   investment pitch. One pitch alone does not flip the verdict, so paying a friend is not flagged.
 * A well-formed @valid payee is never penalised.
 */
export function journeyReasons(current: Verdict, past: readonly PastCheck[], now = Date.now()): Reason[] {
  const unverified = current.payees.filter((p) => p.handle.kind !== 'valid').map((p) => p.upi.id);
  if (unverified.length === 0) return [];

  const recent = past.filter((p) => now - p.at >= 0 && now - p.at < JOURNEY_WINDOW_MS && isPitch(p));
  if (recent.length === 0) return [];

  const linked = unverified.find((id) => recent.some((p) => p.payees.includes(id)));
  if (linked) return [{ key: 'journey_same_payee', severity: 'warn', weight: 3, slots: { payee: linked } }];

  // The current message is already a pitch: its own rules cover it.
  if (current.reasons.some((r) => PITCH.has(r.key))) return [];
  return [{ key: 'journey_pitch', severity: 'warn', weight: recent.length >= 2 ? 3 : 2, slots: {} }];
}
