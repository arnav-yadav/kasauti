/**
 * Rules turn signals into evidence. Rules are typed data so every verdict can list why.
 * - severity 'hard': on its own makes the verdict "Likely scam".
 * - severity 'warn': adds `weight`; a total of SCAM_THRESHOLD or more is "Likely scam".
 * - severity 'info': shown, no weight (context, or what to check next).
 * - severity 'good': evidence for the payee (a well-formed @valid handle).
 */
import type { Extraction, Payee, Signal, SignalKind } from '../signals/extract';

export type Severity = 'hard' | 'warn' | 'info' | 'good';

export type ReasonKey =
  | 'valid_handle'
  | 'valid_bank_unconfirmed'
  | 'valid_format_only'
  | 'lookalike_handle'
  | 'investment_payee_not_valid'
  | 'not_valid_handle'
  | 'not_valid_handle_neutral'
  | 'mcc_mismatch'
  | 'securities_mcc_not_valid'
  | 'digital_arrest'
  | 'recovery_fee'
  | 'prize_fee'
  | 'guaranteed_returns'
  | 'high_return_rate'
  | 'fee_before_withdrawal'
  | 'institutional_account'
  | 'celebrity_pitch'
  | 'tips_group'
  | 'urgency'
  | 'apk_link'
  | 'short_link'
  | 'app_download'
  | 'bank_account'
  | 'registration_malformed'
  | 'registration_check'
  | 'register_found'
  | 'register_inactive'
  | 'register_name_mismatch'
  | 'register_not_found'
  | 'register_not_found_old'
  | 'journey_pitch'
  | 'journey_same_payee';

export interface Reason {
  key: ReasonKey;
  severity: Severity;
  weight: number;
  slots: Record<string, string>;
}

export const SCAM_THRESHOLD = 3;

type Of<K extends SignalKind> = Extract<Signal, { kind: K }>;

class Ctx {
  constructor(readonly x: Extraction) {}
  all<K extends SignalKind>(kind: K): Of<K>[] {
    return this.x.signals.filter((s): s is Of<K> => s.kind === kind);
  }
  first<K extends SignalKind>(kind: K): Of<K> | undefined {
    return this.all(kind)[0];
  }
  has(kind: SignalKind): boolean {
    return this.x.signals.some((s) => s.kind === kind);
  }
  /** The text talks about investing, or a payee looks like an investment business. */
  get investing(): boolean {
    return (
      this.has('investment_context') ||
      this.has('guaranteed_returns') ||
      this.has('high_return_rate') ||
      this.has('institutional_account') ||
      this.has('tips_group') ||
      this.has('investment_payee_name') ||
      this.x.payees.some((p) => p.handle.kind === 'valid')
    );
  }
}

type Rule = (c: Ctx) => Reason[];

const r = (key: ReasonKey, severity: Severity, weight: number, slots: Record<string, string> = {}): Reason => ({
  key,
  severity,
  weight,
  slots,
});

const payeeRules: Rule = (c) => {
  const out: Reason[] = [];
  const investNamed = new Set(c.all('investment_payee_name').map((s) => s.id));
  for (const p of c.x.payees as Payee[]) {
    const id = p.upi.id;
    const h = p.handle;
    if (h.kind === 'valid') {
      out.push(r('valid_handle', 'good', 0, { payee: id, intermediary: h.intermediary }));
      if (!h.bankConfirmed) out.push(r('valid_bank_unconfirmed', 'info', 0, { payee: id, bank: h.bank }));
      if (p.mcc && p.mcc !== '6211') out.push(r('mcc_mismatch', 'warn', 2, { payee: id, mcc: p.mcc }));
    } else if (h.kind === 'lookalike') {
      out.push(r('lookalike_handle', 'hard', 0, { payee: id }));
    } else if (p.mcc === '6211') {
      // The QR says "securities broker" but the ID is not the @valid kind brokers must use.
      out.push(r('securities_mcc_not_valid', 'warn', 3, { payee: id }));
    } else if (investNamed.has(id)) {
      const s = c.all('investment_payee_name').find((x) => x.id === id);
      out.push(r('investment_payee_not_valid', 'warn', s?.from === 'name' ? 3 : 2, { payee: id, name: s?.name ?? '' }));
    } else if (c.investing) {
      out.push(r('not_valid_handle', 'warn', 2, { payee: id }));
    } else {
      out.push(r('not_valid_handle_neutral', 'info', 0, { payee: id }));
    }
  }
  return out;
};

const RULES: Rule[] = [
  payeeRules,
  (c) => {
    const s = c.first('arrest_threat');
    const asks = c.has('money_demand') || c.has('bank_account') || c.x.payees.length > 0;
    return s && c.has('authority') && asks ? [r('digital_arrest', 'hard', 0, { phrase: s.phrase })] : [];
  },
  (c) => {
    // An @valid ID says nothing about the message around it, so these stop the green verdict.
    const p = c.x.payees.find((x) => x.handle.kind === 'valid');
    return p && (c.has('link') || c.has('held_money') || c.has('arrest_threat'))
      ? [r('valid_format_only', 'info', 0, { payee: p.upi.id })]
      : [];
  },
  (c) => {
    const s = c.first('guaranteed_returns');
    if (!s || !c.investing) return [];
    // A bank FD may say "guaranteed 7.25%"; with no implausible rate, that is not a scam sign.
    if (c.has('deposit_product') && !c.has('high_return_rate')) return [];
    return [r('guaranteed_returns', 'hard', 0, { phrase: s.phrase })];
  },
  (c) => {
    const s = c.first('high_return_rate');
    return s ? [r('high_return_rate', 'hard', 0, { rate: s.rate })] : [];
  },
  (c) => {
    // "Account blocked" or "withdrawal charges" alone is also what genuine banks and brokers write.
    const s = c.first('fee_before_withdrawal') ?? (c.has('money_demand') ? c.first('held_money') : undefined);
    return s ? [r('fee_before_withdrawal', 'hard', 0, { phrase: s.phrase })] : [];
  },
  (c) => {
    const s = c.first('recovery_fee');
    return s ? [r('recovery_fee', 'hard', 0, { phrase: s.phrase })] : [];
  },
  (c) => {
    const s = c.first('prize_fee');
    return s && (c.has('payment_ask') || c.x.payees.length > 0 || c.investing)
      ? [r('prize_fee', 'hard', 0, { phrase: s.phrase })]
      : [];
  },
  (c) => {
    const s = c.first('institutional_account');
    return s ? [r('institutional_account', 'warn', 2, { phrase: s.phrase })] : [];
  },
  (c) => {
    const s = c.first('celebrity');
    return s && c.investing ? [r('celebrity_pitch', 'warn', 2, { person: s.person })] : [];
  },
  (c) => {
    const s = c.first('tips_group');
    const invite = c.first('group_invite_link');
    if (!s && !invite) return [];
    const phrase = s?.phrase ?? invite?.url ?? '';
    return [r('tips_group', 'warn', c.investing ? 2 : 1, { phrase })];
  },
  (c) => {
    const s = c.first('urgency');
    return s && (c.investing || c.has('payment_ask') || c.x.payees.length > 0)
      ? [r('urgency', 'warn', 1, { phrase: s.phrase })]
      : [];
  },
  (c) => {
    const s = c.first('apk_link');
    // Banks, brokers and payment apps ship through app stores, never as a file in a message.
    return s ? [r('apk_link', 'warn', 3, { url: s.url })] : [];
  },
  (c) => {
    const s = c.first('short_link');
    return s ? [r('short_link', 'warn', 1, { url: s.url })] : [];
  },
  (c) => {
    const s = c.first('app_download');
    return s && c.investing && !c.has('apk_link') ? [r('app_download', 'warn', 1, { phrase: s.phrase })] : [];
  },
  (c) => {
    const s = c.first('bank_account');
    return s && c.investing ? [r('bank_account', 'warn', 1, { ifsc: s.ifsc })] : [];
  },
  (c) =>
    c.all('registration_number').map((s) =>
      s.wellFormed
        ? r('registration_check', 'info', 0, { number: s.value })
        : r('registration_malformed', 'warn', 2, { number: s.value }),
    ),
];

export function evaluate(x: Extraction): Reason[] {
  const c = new Ctx(x);
  return RULES.flatMap((rule) => rule(c));
}

export function isInvesting(x: Extraction): boolean {
  return new Ctx(x).investing;
}
