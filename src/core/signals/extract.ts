import { classifyHandle, findUpiIds, parseUpiId, type HandleClass, type UpiId } from '../upi/handle';
import { findUpiUris, parseUpiUri, type UpiPayment } from '../upi/uri';
import {
  GROUP_INVITE_HOSTS,
  INVESTMENT_PAYEE_NAME,
  LEXICON,
  PUBLIC_FIGURES,
  SHORTENERS,
  term,
  type LexiconKey,
} from './lexicon';
import { normalize } from './normalize';

export interface Payee {
  upi: UpiId;
  handle: HandleClass;
  /** From the QR's pn field, if any. */
  name?: string;
  /** From the QR's mc field, if any. */
  mcc?: string;
  source: 'qr' | 'text';
}

export type Signal =
  | { kind: 'investment_context'; phrase: string }
  | { kind: 'guaranteed_returns'; phrase: string }
  | { kind: 'high_return_rate'; rate: string }
  | { kind: 'urgency'; phrase: string }
  | { kind: 'fee_before_withdrawal'; phrase: string }
  | { kind: 'tips_group'; phrase: string }
  | { kind: 'institutional_account'; phrase: string }
  | { kind: 'app_download'; phrase: string }
  | { kind: 'payment_ask'; phrase: string }
  | { kind: 'celebrity'; person: string }
  | { kind: 'apk_link'; url: string }
  | { kind: 'short_link'; url: string }
  | { kind: 'group_invite_link'; url: string }
  | { kind: 'bank_account'; ifsc: string }
  | { kind: 'registration_number'; value: string; wellFormed: boolean }
  | { kind: 'payee'; payee: Payee }
  | { kind: 'investment_payee_name'; name: string; id: string };

export type SignalKind = Signal['kind'];

export interface Extraction {
  input: string;
  normalized: string;
  signals: Signal[];
  payees: Payee[];
  /** The scanned or pasted payment, when the input is (or contains) one UPI link. */
  payment?: UpiPayment;
}

const COMPILED = Object.fromEntries(
  Object.entries(LEXICON).map(([k, sources]) => [k, sources.map(term)]),
) as Record<LexiconKey, RegExp[]>;
const FIGURES = PUBLIC_FIGURES.map((f) => ({ name: f.name, re: f.patterns.map(term) }));

function firstMatch(key: LexiconKey, text: string): string | null {
  for (const re of COMPILED[key]) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m) return m[0];
  }
  return null;
}

const PERIODS: { re: string; limit: number }[] = [
  // Percent per period above which no lawful investment promises returns. Deliberately generous.
  { re: 'per day|a day|daily|every day|/day|roz|rozana|har din|प्रतिदिन|रोज|रोजाना|हर दिन', limit: 0.5 },
  { re: 'per week|a week|weekly|every week|/week|har hafte|hafte|हर हफ्ते|साप्ताहिक', limit: 2 },
  { re: 'per month|a month|monthly|every month|/month|pm|p\\.m\\.|har mahine|mahine|महीने|मासिक', limit: 4 },
];

function findHighRate(text: string): string | null {
  for (const p of PERIODS) {
    const re = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:%|percent|प्रतिशत)\\s*(?:returns?|profits?|munafa|मुनाफा|रिटर्न)?\\s*(?:${p.re})`, 'gu');
    for (const m of text.matchAll(re)) {
      if (Number(m[1]) > p.limit) return m[0];
    }
  }
  // "300% returns", "returns of 200%" with no period.
  const flat = /(\d{2,4})\s*(?:%|percent|प्रतिशत)\s*(?:returns?|profits?|munafa|मुनाफा|रिटर्न|गारंटी)|(?:returns?|profits?|munafa|मुनाफा|रिटर्न)\s*(?:of\s*)?(\d{2,4})\s*(?:%|percent|प्रतिशत)/gu;
  for (const m of text.matchAll(flat)) {
    const n = Number(m[1] ?? m[2]);
    if (n >= 30) return m[0];
  }
  return null;
}

const URL_RE = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/gi;
const IFSC_RE = /(?<![a-z0-9])[a-z]{4}0[a-z0-9]{6}(?![a-z0-9])/gi;
/** SEBI registration numbers: INA (adviser), INH (research analyst), INZ (broker), INP (portfolio manager) + 9 digits. */
const REG_CLAIM_RE = /(?<![a-z0-9])in[ahzp][\s-]?\d{4,12}(?![a-z0-9])/gi;
const REG_OK_RE = /^in[ahzp]\d{9}$/;

function hostOf(url: string): string {
  return url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0]?.toLowerCase() ?? '';
}

export function extract(input: string): Extraction {
  const normalized = normalize(input);
  const signals: Signal[] = [];
  const payees: Payee[] = [];
  let payment: UpiPayment | undefined;

  for (const key of Object.keys(COMPILED) as LexiconKey[]) {
    const phrase = firstMatch(key, normalized);
    if (!phrase) continue;
    const kind = ({
      investmentContext: 'investment_context',
      guaranteedReturns: 'guaranteed_returns',
      urgency: 'urgency',
      feeBeforeWithdrawal: 'fee_before_withdrawal',
      tipsGroup: 'tips_group',
      institutionalAccount: 'institutional_account',
      appDownload: 'app_download',
      paymentAsk: 'payment_ask',
    } as const)[key];
    signals.push({ kind, phrase });
  }

  const rate = findHighRate(normalized);
  if (rate) signals.push({ kind: 'high_return_rate', rate });

  for (const f of FIGURES) {
    if (f.re.some((re) => ((re.lastIndex = 0), re.test(normalized)))) signals.push({ kind: 'celebrity', person: f.name });
  }

  // Payees: UPI links first (they carry the payee name), then bare UPI IDs.
  const seen = new Set<string>();
  const uris = findUpiUris(input);
  for (const uri of uris) {
    const r = parseUpiUri(uri);
    if (!r.ok || seen.has(r.payment.payee.id)) continue;
    seen.add(r.payment.payee.id);
    payment ??= r.payment;
    const p: Payee = { upi: r.payment.payee, handle: classifyHandle(r.payment.payee), source: 'qr' };
    if (r.payment.payeeName) p.name = r.payment.payeeName;
    if (r.payment.mcc) p.mcc = r.payment.mcc;
    payees.push(p);
  }
  const withoutUris = uris.reduce((t, u) => t.replace(u, ' '), input);
  const bare = withoutUris.trim();
  const single = parseUpiId(bare);
  for (const upi of single ? [single] : findUpiIds(withoutUris)) {
    if (seen.has(upi.id)) continue;
    seen.add(upi.id);
    payees.push({ upi, handle: classifyHandle(upi), source: single ? 'qr' : 'text' });
  }
  for (const payee of payees) {
    signals.push({ kind: 'payee', payee });
    const named = [payee.name, payment?.payee.id === payee.upi.id ? payment.note : undefined].filter(Boolean).join(' ');
    if (payee.handle.kind !== 'valid' && named && INVESTMENT_PAYEE_NAME.test(named)) {
      signals.push({ kind: 'investment_payee_name', name: payee.name ?? named, id: payee.upi.id });
    }
  }

  // Links. UPI IDs look like "name@bank", so the URL scan runs on text with payees removed.
  const linkText = payees.reduce((t, p) => t.split(p.upi.raw).join(' '), withoutUris);
  for (const m of linkText.matchAll(URL_RE)) {
    const url = m[0].replace(/[.,;:!?)\]]+$/, '');
    const host = hostOf(url);
    if (/\.apk(?:$|[?#])/i.test(url)) signals.push({ kind: 'apk_link', url });
    else if (SHORTENERS.includes(host)) signals.push({ kind: 'short_link', url });
    else if (GROUP_INVITE_HOSTS.includes(host)) signals.push({ kind: 'group_invite_link', url });
  }

  const ifsc = normalized.match(IFSC_RE);
  if (ifsc && /(?:a\/c|account|acct|khata|खाता|ifsc)/.test(normalized)) {
    signals.push({ kind: 'bank_account', ifsc: ifsc[0].toUpperCase() });
  }

  for (const m of normalized.matchAll(REG_CLAIM_RE)) {
    const value = m[0].replace(/[\s-]/g, '');
    signals.push({ kind: 'registration_number', value: value.toUpperCase(), wellFormed: REG_OK_RE.test(value) });
  }

  return payment ? { input, normalized, signals, payees, payment } : { input, normalized, signals, payees };
}
