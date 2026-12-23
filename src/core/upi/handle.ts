/**
 * UPI ID (VPA) parsing and SEBI "@valid" handle checks.
 *
 * Format checked: SEBI circular SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2025/86 (11 Jun 2025),
 * Annexure B. Live since 1 Oct 2025.
 *   <username>.<suffix>@valid<bank>   e.g. abc.brk@validhdfc, xyz.mf@validicici
 * The format alone cannot prove a handle exists: there is no public list of @valid IDs.
 */

export const VALID_SUFFIXES = {
  brk: 'stock broker',
  bti: 'banker to an issue',
  dp: 'depository participant',
  ra: 'research analyst',
  ia: 'investment adviser',
  invit: 'infrastructure investment trust',
  mf: 'mutual fund',
  pms: 'portfolio manager',
  sreit: 'small and medium REIT',
  reit: 'real estate investment trust',
} as const;

export type ValidSuffix = keyof typeof VALID_SUFFIXES;

/** Bank parts seen in official SEBI documents. */
export const CONFIRMED_VALID_BANKS = ['hdfc', 'icici'] as const;
/**
 * Short codes a UPI-member bank could plausibly use after "@valid". Unconfirmed, so a handle
 * using one is shown with a "check the bank" note. Any other bank part ("@validhdfcbank",
 * "@validhdfcc") is treated as an imitation: real handles use a short bank code.
 */
export const PLAUSIBLE_VALID_BANKS = [
  'axis', 'sbi', 'kotak', 'yes', 'idfc', 'indus', 'pnb', 'bob', 'canara', 'union', 'federal', 'rbl', 'au',
] as const;

export interface UpiId {
  raw: string;
  /** Lower-cased "user@host". */
  id: string;
  user: string;
  host: string;
}

export type HandleClass =
  | { kind: 'valid'; suffix: ValidSuffix; intermediary: string; bank: string; bankConfirmed: boolean }
  /** Contains "valid" or a SEBI suffix pattern but is not a well-formed @valid handle. */
  | { kind: 'lookalike'; why: string }
  | { kind: 'ordinary' };

const UPI_ID_RE = /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9]{1,63}$/;
const SUFFIX_ALT = Object.keys(VALID_SUFFIXES).join('|');
const VALID_RE = new RegExp(`^([a-z0-9][a-z0-9._-]*)\\.(${SUFFIX_ALT})@valid([a-z]+)$`);
/** Characters scammers swap into "valid": I/l/1, 0/o and Cyrillic look-alikes are folded first. */
const CONFUSABLES: Record<string, string> = {
  '1': 'l', '|': 'l', '0': 'o', 'а': 'a', 'і': 'i', 'ӏ': 'l', 'ԁ': 'd', 'о': 'o', 'ν': 'v', 'ѵ': 'v',
};

export function parseUpiId(raw: string): UpiId | null {
  const id = raw.trim().replace(/^upi:/i, '').toLowerCase();
  if (!UPI_ID_RE.test(id)) return null;
  const at = id.lastIndexOf('@');
  return { raw, id, user: id.slice(0, at), host: id.slice(at + 1) };
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
}

/** "vallid", "valld", "vaild…": the start of the host is one edit away from "valid". */
function nearValid(host: string): boolean {
  if (host.length < 5) return false;
  return [4, 5, 6].some((n) => editDistance(host.slice(0, n), 'valid') <= 1);
}

function fold(s: string): string {
  return [...s.toLowerCase()].map((c) => CONFUSABLES[c] ?? c).join('');
}

export function classifyHandle(upi: UpiId): HandleClass {
  const m = VALID_RE.exec(upi.id);
  const bankOk = (b: string) =>
    (CONFIRMED_VALID_BANKS as readonly string[]).includes(b) || (PLAUSIBLE_VALID_BANKS as readonly string[]).includes(b);
  if (m && bankOk(m[3] ?? '')) {
    const suffix = m[2] as ValidSuffix;
    const bank = m[3] ?? '';
    return {
      kind: 'valid',
      suffix,
      intermediary: VALID_SUFFIXES[suffix],
      bank,
      bankConfirmed: (CONFIRMED_VALID_BANKS as readonly string[]).includes(bank),
    };
  }
  if (m) {
    return { kind: 'lookalike', why: `"@${upi.host}" is not a known @valid bank handle such as @validhdfc or @validicici` };
  }
  const host = fold(upi.host);
  if (host.startsWith('valid')) {
    return { kind: 'lookalike', why: 'starts with @valid but the part before @ lacks a SEBI suffix such as .brk or .mf' };
  }
  if (host.includes('valid') || /^v[a@4][li|][li|!]d/.test(host) || nearValid(host)) {
    return { kind: 'lookalike', why: `"@${upi.host}" imitates "@valid"` };
  }
  // Suffixes that are rarely initials; ".ia", ".ra" and ".dp" could be someone's name.
  if (/\.(?:brk|mf|pms|invit|reit|sreit|bti)$/.test(upi.user)) {
    return { kind: 'lookalike', why: 'uses a SEBI suffix with a bank handle that is not @valid' };
  }
  return { kind: 'ordinary' };
}

/** Finds UPI IDs inside free text. */
export function findUpiIds(text: string): UpiId[] {
  const out: UpiId[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}/g)) {
    const start = m.index ?? 0;
    const after = text.slice(start + m[0].length, start + m[0].length + 1);
    // Skip e-mail addresses (followed by ".com" etc.).
    if (after === '.' && /^\.[a-z]{2,}/i.test(text.slice(start + m[0].length))) continue;
    const p = parseUpiId(m[0]);
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      out.push(p);
    }
  }
  return out;
}
