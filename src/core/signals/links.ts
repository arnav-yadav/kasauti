/**
 * Offline link checks. Kasauti never opens a link and never calls one safe: it only notices a
 * well-known name on an address we don't know, and endings that scam sites often use.
 *
 * The addresses were checked on 28 Dec 2026 by opening each one. Companies add new ones, so a
 * name on an unknown address is a warning, never enough for "Likely scam" on its own.
 */
interface Brand {
  name: string;
  /** Names as they appear in a web address. Short ones (up to 4 letters) must stand alone or start a word. */
  tokens: string[];
  domains: string[];
}

export const BRANDS: Brand[] = [
  { name: 'Zerodha', tokens: ['zerodha'], domains: ['zerodha.com', 'zerodha.tech', 'kite.trade'] },
  { name: 'Groww', tokens: ['groww'], domains: ['groww.in'] },
  { name: 'Upstox', tokens: ['upstox'], domains: ['upstox.com'] },
  { name: 'Angel One', tokens: ['angelone', 'angelbroking'], domains: ['angelone.in', 'angelbroking.com'] },
  { name: 'Sharekhan', tokens: ['sharekhan'], domains: ['sharekhan.com'] },
  { name: 'Motilal Oswal', tokens: ['motilal'], domains: ['motilaloswal.com', 'motilaloswalmf.com'] },
  { name: '5paisa', tokens: ['5paisa'], domains: ['5paisa.com'] },
  {
    name: 'ICICI',
    tokens: ['icici'],
    domains: ['icicibank.com', 'icicidirect.com', 'icicipruamc.com', 'iciciprulife.com', 'icicilife.com', 'icicilombard.com'],
  },
  {
    name: 'HDFC',
    tokens: ['hdfc'],
    domains: ['hdfcbank.com', 'hdfcsec.com', 'hdfcsky.com', 'hdfcfund.com', 'hdfclife.com', 'hdfcergo.com', 'hdfcbk.io'],
  },
  { name: 'Kotak', tokens: ['kotak'], domains: ['kotak.com', 'kotaksecurities.com', 'kotakneo.com', 'kotakmf.com'] },
  { name: 'Axis', tokens: ['axisbank', 'axisdirect'], domains: ['axisbank.com', 'axisdirect.in', 'axismf.com'] },
  { name: 'SBI', tokens: ['sbi', 'onlinesbi', 'sbicard', 'sbisecurities'], domains: ['sbi.co.in', 'sbisecurities.in', 'sbimf.com', 'sbicard.com'] },
  { name: 'NSDL', tokens: ['nsdl'], domains: ['nsdl.com', 'nsdl.co.in'] },
  { name: 'CDSL', tokens: ['cdsl'], domains: ['cdslindia.com'] },
  { name: 'NSE', tokens: ['nse', 'nseindia'], domains: ['nseindia.com', 'nseindia.in'] },
  { name: 'BSE', tokens: ['bse', 'bseindia'], domains: ['bseindia.com'] },
  { name: 'SEBI', tokens: ['sebi'], domains: [] },
  { name: 'RBI', tokens: ['rbi'], domains: ['rbi.org.in'] },
  { name: 'NPCI', tokens: ['npci'], domains: ['npci.org.in'] },
  { name: 'Paytm', tokens: ['paytm'], domains: ['paytm.com', 'paytmmoney.com'] },
  { name: 'PhonePe', tokens: ['phonepe'], domains: ['phonepe.com'] },
];

/** Endings only the government or RBI-regulated banks can register, and SBI's own. */
const RESTRICTED = ['gov.in', 'nic.in', 'bank.in', 'sbi'];
/** Registrars and KYC agencies that genuinely send KYC links. */
const REGISTRARS = ['kfintech.com', 'camsonline.com', 'cvlkra.com'];
/** Cheap endings that throwaway scam sites favour. Plenty of honest sites use them too. */
const RISKY_ENDINGS = ['xyz', 'top', 'icu', 'cyou', 'vip', 'buzz', 'club', 'click', 'cfd', 'sbs', 'monster', 'rest'];

const under = (host: string, d: string) => host === d || host.endsWith(`.${d}`);

/** An address we know. Not a promise that the page is safe: it only means "no warning". */
export function isKnownHost(host: string): boolean {
  return [...RESTRICTED, ...REGISTRARS, ...BRANDS.flatMap((b) => b.domains)].some((d) => under(host, d));
}

/** Folds digit swaps such as "zer0dha" and "ange1one". "5paisa" keeps its digit. */
const fold = (s: string) => s.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e');

/** The brand whose name appears in an address that isn't one of its own. */
export function borrowedBrand(host: string): string | null {
  if (isKnownHost(host)) return null;
  // The ending (".in", ".top") is not part of the name.
  const words = host.split('.').slice(0, -1).join('.').split(/[.-]/).flatMap((w) => [w, fold(w)]);
  for (const b of BRANDS) {
    for (const t of b.tokens) {
      const hit = words.some((w) => (t.length <= 3 ? w === t : t.length === 4 ? w.startsWith(t) : w.includes(t)));
      if (hit) return b.name;
    }
  }
  return null;
}

export function hasRiskyEnding(host: string): boolean {
  return RISKY_ENDINGS.includes(host.split('.').pop() ?? '');
}
