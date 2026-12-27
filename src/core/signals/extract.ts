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
import { borrowedBrand, hasRiskyEnding, isKnownHost } from './links';
import { normalize } from './normalize';
import { isReport, secretAsked, withoutWarnings } from './warning';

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
  | { kind: 'held_money'; phrase: string }
  | { kind: 'money_demand'; phrase: string }
  | { kind: 'authority'; phrase: string }
  | { kind: 'arrest_threat'; phrase: string }
  | { kind: 'link'; url: string; known: boolean }
  | { kind: 'brand_link'; url: string; brand: string }
  | { kind: 'risky_link'; url: string }
  | { kind: 'kyc'; phrase: string }
  | { kind: 'secret_ask'; phrase: string }
  | { kind: 'remote_access'; phrase: string }
  | { kind: 'secrecy'; phrase: string }
  | { kind: 'account_threat'; phrase: string }
  | { kind: 'act_here'; phrase: string }
  | { kind: 'broker_claim'; phrase: string }
  | { kind: 'task_job'; phrase: string }
  | { kind: 'easy_job'; phrase: string }
  | { kind: 'earn'; phrase: string }
  | { kind: 'pay_first'; phrase: string }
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
  | { kind: 'investment_payee_name'; name: string; id: string; from: 'name' | 'note' }
  | { kind: 'recovery_fee'; phrase: string }
  | { kind: 'prize_fee'; phrase: string }
  | { kind: 'deposit_product'; phrase: string };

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

const PAST = /(?:last|past|previous|pichh?le|pichhla|पिछले|पिछला|गत) (?:year|years|saal|sal|साल|वर्ष)|(?:year|years|saal|साल|वर्ष)/u;
function findHighRate(text: string): string | null {
  for (const p of PERIODS) {
    const after = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:%|percent|प्रतिशत)\\s*(?:fix(?:ed)? )?(?:returns?|profits?|munafa|मुनाफा|रिटर्न)?\\s*(?:${p.re})`, 'gu');
    const before = new RegExp(`(?:${p.re})\\s*(\\d+(?:\\.\\d+)?)\\s*(?:%|percent|प्रतिशत)`, 'gu');
    for (const re of [after, before]) {
      for (const m of text.matchAll(re)) {
        if (Number(m[1]) > p.limit) return m[0];
      }
    }
  }
  // "300% in 3 din"
  for (const m of text.matchAll(/(\d{2,4})\s*(?:%|percent|प्रतिशत)\s*(?:\S+\s){0,2}(?:in|within|me|mein|में)\s*\d+\s*(?:din|days?|hafte|weeks?|दिन|हफ्ते)/gu)) {
    if (Number(m[1]) >= 30) return m[0];
  }
  // "300% returns", "returns of 200%" with no period.
  const flat = /(\d{2,4})\s*(?:%|percent|प्रतिशत)\s*(?:returns?|profits?|munafa|मुनाफा|रिटर्न|गारंटी|प्रॉफिट|gains?)|(?:returns?|profits?|munafa|मुनाफा|रिटर्न|प्रॉफिट|gains?)\s*(?:of\s*)?(\d{2,4})\s*(?:%|percent|प्रतिशत)/gu;
  for (const m of text.matchAll(flat)) {
    const n = Number(m[1] ?? m[2]);
    // A fund's past yearly return ("पिछले साल 40% रिटर्न") is a fact, not a promise.
    const around = text.slice(Math.max(0, (m.index ?? 0) - 30), (m.index ?? 0) + m[0].length + 20);
    if (n >= 30 && !PAST.test(around)) return m[0];
  }
  return null;
}

/** Each group must match somewhere in the text; returns the first group's match. */
type Combo = { kind: 'fee_before_withdrawal' | 'recovery_fee' | 'prize_fee' | 'deposit_product'; all: RegExp[] };
function combo(all: RegExp[], text: string): string | null {
  let first: string | null = null;
  for (const re of all) {
    re.lastIndex = 0;
    const m = re.exec(text);
    if (!m) return null;
    first ??= m[0];
  }
  return first;
}
const FEE = term('tax|taxes|gst|tds|fees?|charges?|security deposit|deposit|commission|शुल्क|फीस|टैक्स');
const COMBOS: Combo[] = [
  {
    // "To move the amount to your bank, the clearing charge is 15,000", "withdraw ke liye pehle 18% GST".
    kind: 'fee_before_withdrawal',
    all: [
      term('withdraw\\S*|nikal\\S*|nikaal\\S*|निकाल\\S*|निकासी|(?:move|transfer) the (?:amount|money|profit|funds?) to your bank|release (?:your |the )?(?:amount|money|profits?|funds?)|payout'),
      FEE,
      term('pehle|pahle|first|before|tabhi|only after|once (?:done|paid)|पहले|to (?:withdraw|move|release|unlock|restore|activate|reactivate|enable|unfreeze)|withdrawal (?:has )?(?:failed|blocked|rejected|on hold)'),
    ],
  },
  {
    kind: 'recovery_fee',
    all: [
      term('recover\\S*|wapas (?:dila|karwa|kara)\\S*|वापस (?:दिला|करवा)\\S*|refund (?:karwa\\S*|vibhag|cell|dept|department|officer)|वापस (?:\\S+ )?निकलवा\\S*'),
      term('lost|loss|fraud|scam|scammed|cheated|thag\\S*|ठग\\S*|नुकसान|fasa|phasa|फंसा|dooba|duba|doobe|डूब\\S*'),
      term('fees?|charges?|processing|registration|शुल्क|फीस|खर्च|प्रोसेसिंग'),
    ],
  },
  {
    kind: 'prize_fee',
    all: [
      term('lucky draw|lottery|you (?:have )?won|winner|prize|free shares|इनाम|लॉटरी|मुफ्त शेयर'),
      term('claim|processing|fees?|charges?|शुल्क|फीस'),
    ],
  },
  {
    // Bank deposits are allowed to say "guaranteed".
    kind: 'deposit_product',
    all: [term('fixed deposits?|fds?|recurring deposits?|एफडी|सावधि जमा|post office|ppf|nsc|senior citizens?')],
  },
];
const ATM = term('atm|एटीएम');
const FIGURE_ROLE = term('actor|actress|cricketer|industrialist|billionaire|finance minister|rbi governor|उद्योगपति|अभिनेता|अभिनेत्री|वित्त मंत्री|क्रिकेटर');
const FIGURE_CLAIM = term('reveal\\S*|secret|raaz|raz|राज|khud|personally|recommends?|endorse\\S*|live tv|interview|bol (?:rahi|raha|rahe)|खोला');

/**
 * "Invest 21,000 and earn 1.5 lakh every week", "2L dalo 3 mahine me 6L wapas".
 * Two money amounts: the first next to an invest word, the second next to an earn word,
 * the second at least double the first (1.5x if a short period is named). Multi-year spans are skipped.
 */
const AMOUNT_RE =
  /(₹|rs\.?|inr|रु\.?)?\s?(\d{1,3}(?:,\d{2,3})+|\d+(?:\.\d+)?)\s?(k|l|lakhs?|lacs?|cr|crores?|thousand|hazaa?r|हजार|लाख|करोड)?(?![\p{L}\p{N}])/gu;
const UNIT: Record<string, number> = { k: 1e3, thousand: 1e3, hazar: 1e3, hazaar: 1e3, हजार: 1e3, l: 1e5, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, लाख: 1e5, cr: 1e7, crore: 1e7, crores: 1e7, करोड: 1e7 };
const INVEST_VERB = term('invest\\S*|lagao|lagaye|lagakar|lagake|lagaiye|dalo|daalo|deposit|put in|turns?|do|दो|लगाकर|लगाओ|लगाएं|लगाइए|डालो|निवेश');
const EARN_VERB = term('earn\\S*|kamao|kamaye|kamaen|kamaiye|wapas|milega|milenge|lo|get|receive|into|कमाएं|कमाओ|कमाइए|पाएं|पाओ|पाइए|लो|वापस|मिलेगा|मिलेंगे');
/** Payout per period: "roz 15000 kamao" on 21000 is 71% a day. Minimum payout/stake ratio per period. */
const PER_PERIOD: { re: RegExp; min: number }[] = [
  { re: term('daily|roz|rozana|per day|a day|every day|har din|रोज|रोजाना|प्रतिदिन|हर दिन'), min: 0.02 },
  { re: term('weekly|per week|a week|every week|har hafte|हर हफ्ते'), min: 0.05 },
  { re: term('monthly|per month|a month|every month|har mahine|हर महीने'), min: 0.1 },
];
/** "ten thousand", "das hazaar", "दस हजार" -> digits, so amounts in words are compared too. */
const NUM_WORDS: Record<string, string> = {
  one: '1', ek: '1', एक: '1', two: '2', दो: '2', three: '3', teen: '3', तीन: '3', four: '4', char: '4', चार: '4',
  five: '5', paanch: '5', panch: '5', पांच: '5', पाँच: '5', ten: '10', das: '10', दस: '10', twenty: '20', bees: '20', बीस: '20',
  fifty: '50', pachas: '50', पचास: '50',
};
const NUM_WORD_RE = new RegExp(
  `(?<![\\p{L}\\p{M}])(${Object.keys(NUM_WORDS).join('|')}) (thousand|hazaa?r|हजार|lakh|लाख|crore|करोड)`,
  'gu',
);
const SHORT_PERIOD = term('daily|roz|every (?:day|week|month)|per (?:day|week|month)|weekly|monthly|har (?:din|hafte|mahine)|\\d+ (?:days?|din|weeks?|hafte|months?|mahine|mahino)|हर (?:दिन|हफ्ते|महीने)|रोज|\\d+ (?:दिन|महीने|हफ्ते)');
const LONG_PERIOD = term('years?|yrs?|saal|sal|वर्ष|साल');
function findMoneyMultiple(raw: string): string | null {
  const text = raw.replace(NUM_WORD_RE, (_m, n: string, unit: string) => `${NUM_WORDS[n]} ${unit}`);
  const amounts = [...text.matchAll(AMOUNT_RE)]
    .filter((m) => m[1] || m[3] || /,/.test(m[2] ?? '') || Number(m[2]) >= 1000)
    .map((m) => ({
      start: m.index ?? 0,
      end: (m.index ?? 0) + m[0].length,
      value: Number((m[2] ?? '0').replace(/,/g, '')) * (UNIT[m[3] ?? ''] ?? 1),
    }));
  const has = (re: RegExp, s: string) => ((re.lastIndex = 0), re.test(s));
  for (let i = 0; i < amounts.length; i++) {
    for (let j = i + 1; j < amounts.length; j++) {
      const a = amounts[i]!;
      const b = amounts[j]!;
      if (b.start - a.end > 80 || a.value <= 0) continue;
      const aWin = text.slice(Math.max(0, a.start - 25), Math.min(b.start, a.end + 25));
      const bWin = text.slice(Math.max(a.end, b.start - 30), b.end + 30);
      const span = text.slice(a.start, b.end + 30);
      if (!has(INVEST_VERB, aWin) || !has(EARN_VERB, bWin) || has(LONG_PERIOD, span)) continue;
      const ratio = b.value / a.value;
      const per = PER_PERIOD.find((p) => has(p.re, bWin));
      if (per ? ratio >= per.min : ratio >= 2 || (ratio >= 1.5 && has(SHORT_PERIOD, span))) {
        return text.slice(a.start, b.end).trim();
      }
    }
  }
  return null;
}

const URL_RE = /(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/gi;
const IFSC_RE = /(?<![a-z0-9])[a-z]{4}0[a-z0-9]{6}(?![a-z0-9])/gi;
/** SEBI registration numbers: INA (adviser), INH (research analyst), INZ (broker), INP (portfolio manager) + 9 digits. */
// Allows spaces or dashes between digits and the letter O for zero, as OCR and retyping produce ("INA 000 0123 45").
const REG_CLAIM_RE = /(?<![a-z0-9])in[ahzp][\s:-]{0,2}\d(?:[\s-]?[\do]){3,11}(?![a-z0-9])/gi;
const REG_OK_RE = /^in[ahzp]\d{9}$/;

function hostOf(url: string): string {
  return url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0]?.toLowerCase() ?? '';
}

export function extract(input: string): Extraction {
  // UPI links carry words too (payee name, note), percent-encoded: scan them decoded.
  const linkWords = findUpiUris(input)
    .map((u) => parseUpiUri(u))
    .flatMap((r) => (r.ok ? [r.payment.payeeName, r.payment.note] : []))
    .filter(Boolean)
    .join(' . ');
  const normalized = normalize(linkWords ? `${input} . ${linkWords}` : input);
  // What the sender claims or asks for, without the parts that warn about someone else.
  // A genuine warning never gives an ordinary UPI ID to pay, so then the whole message counts.
  const paysOrdinaryId = [...findUpiIds(input)].some((u) => classifyHandle(u).kind !== 'valid');
  const reachable = paysOrdinaryId || [...input.matchAll(URL_RE)].some((m) => !isKnownHost(hostOf(m[0])));
  const claims = paysOrdinaryId ? normalized : isReport(normalized) && !reachable ? '' : withoutWarnings(normalized);
  const signals: Signal[] = [];
  const payees: Payee[] = [];
  let payment: UpiPayment | undefined;

  for (const key of Object.keys(COMPILED) as LexiconKey[]) {
    const phrase = firstMatch(key, key === 'investmentContext' ? normalized : claims);
    if (!phrase) continue;
    const kind = ({
      investmentContext: 'investment_context',
      guaranteedReturns: 'guaranteed_returns',
      urgency: 'urgency',
      feeBeforeWithdrawal: 'fee_before_withdrawal',
      heldMoney: 'held_money',
      moneyDemand: 'money_demand',
      kyc: 'kyc',
      accountThreat: 'account_threat',
      actHere: 'act_here',
      remoteAccess: 'remote_access',
      secrecy: 'secrecy',
      brokerClaim: 'broker_claim',
      taskJob: 'task_job',
      easyJob: 'easy_job',
      earn: 'earn',
      payFirst: 'pay_first',
      authority: 'authority',
      arrestThreat: 'arrest_threat',
      tipsGroup: 'tips_group',
      institutionalAccount: 'institutional_account',
      appDownload: 'app_download',
      paymentAsk: 'payment_ask',
    } as const)[key];
    signals.push({ kind, phrase });
  }

  const secret = secretAsked(claims);
  if (secret) signals.push({ kind: 'secret_ask', phrase: secret });

  const rate = findHighRate(claims) ?? findMoneyMultiple(claims);
  if (rate) signals.push({ kind: 'high_return_rate', rate });

  for (const c of COMBOS) {
    // Recovery scams talk about scammers themselves, so those match on the whole message.
    const phrase = combo(c.all, c.kind === 'fee_before_withdrawal' ? claims : normalized);
    if (phrase) {
      if (c.kind === 'fee_before_withdrawal') {
        if (signals.some((s) => s.kind === c.kind)) continue;
        // A bank's ATM charges, with nobody asking for money.
        if (combo([ATM], normalized) && !signals.some((s) => s.kind === 'money_demand')) continue;
      }
      signals.push({ kind: c.kind, phrase });
    }
  }
  if (!signals.some((s) => s.kind === 'celebrity')) {
    const phrase = combo([FIGURE_ROLE, FIGURE_CLAIM], normalized);
    if (phrase) signals.push({ kind: 'celebrity', person: phrase });
  }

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
    if (payee.handle.kind === 'valid') continue;
    // A payee *name* like "X Securities" is strong evidence; a note like "investment" is weaker.
    const note = payment?.payee.id === payee.upi.id ? payment.note : undefined;
    if (payee.name && INVESTMENT_PAYEE_NAME.test(payee.name)) {
      signals.push({ kind: 'investment_payee_name', name: payee.name, id: payee.upi.id, from: 'name' });
    } else if (note && INVESTMENT_PAYEE_NAME.test(note)) {
      signals.push({ kind: 'investment_payee_name', name: note, id: payee.upi.id, from: 'note' });
    }
  }

  // Links. UPI IDs look like "name@bank", so the URL scan runs on text with payees removed.
  const linkText = payees.reduce((t, p) => t.split(p.upi.raw).join(' '), withoutUris);
  for (const m of linkText.matchAll(URL_RE)) {
    const url = m[0].replace(/[.,;:!?)\]]+$/, '');
    const host = hostOf(url);
    signals.push({ kind: 'link', url, known: isKnownHost(host) });
    const brand = borrowedBrand(host);
    if (brand) signals.push({ kind: 'brand_link', url, brand });
    else if (hasRiskyEnding(host)) signals.push({ kind: 'risky_link', url });
    if (/\.apk(?:$|[?#])/i.test(url)) signals.push({ kind: 'apk_link', url });
    else if (SHORTENERS.includes(host)) signals.push({ kind: 'short_link', url });
    else if (GROUP_INVITE_HOSTS.includes(host)) signals.push({ kind: 'group_invite_link', url });
  }

  const ifsc = normalized.match(IFSC_RE);
  if (ifsc && /(?:a\/c|account|acct|khata|खाता|ifsc)/.test(normalized)) {
    signals.push({ kind: 'bank_account', ifsc: ifsc[0].toUpperCase() });
  }

  for (const m of normalized.matchAll(REG_CLAIM_RE)) {
    const value = m[0].slice(0, 3) + m[0].slice(3).replace(/[\s:-]/g, '').replace(/o/gi, '0');
    signals.push({ kind: 'registration_number', value: value.toUpperCase(), wellFormed: REG_OK_RE.test(value) });
  }

  return payment ? { input, normalized, signals, payees, payment } : { input, normalized, signals, payees };
}
