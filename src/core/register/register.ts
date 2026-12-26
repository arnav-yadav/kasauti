/**
 * Lookups in a snapshot of SEBI's register of intermediaries.
 *
 * No real SEBI data ships until SEBI gives permission (docs/PLAN.md, M2 step 4). Until then the app
 * passes no register and quoted numbers get the plain `registration_check` note. Tests use a made-up
 * register whose numbers are all 9s.
 *
 * "Found" is never evidence of safety: scammers quote real advisers' numbers. Only the negative
 * results carry weight: cancelled or suspended, a different name, and (weakly) not found.
 */
import type { Extraction } from '../signals/extract';
import type { Reason } from '../rules/rules';

/** `inactive` covers cancelled, surrendered, suspended and expired registrations. */
export type RegisterStatus = 'active' | 'inactive';

export interface RegisterEntry {
  reg: string;
  name: string;
  status: RegisterStatus;
}

/** The bundled file: compact rows, one per registration number. */
export interface RegisterFile {
  format: 1;
  /** The "as on" date of SEBI's lists, YYYY-MM-DD. */
  asOf: string;
  source: string;
  rows: [reg: string, name: string, status: 'a' | 'i'][];
}

export interface SebiRegister {
  asOf: string;
  entries: ReadonlyMap<string, RegisterEntry>;
}

/** After this the snapshot is too old to treat "not found" as a warning. */
export const REGISTER_STALE_DAYS = 90;

const REG_RE = /^IN[AHZP]\d{9}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Validates a register file. Throws on anything malformed, so a bad file can't produce verdicts. */
export function loadRegister(file: RegisterFile): SebiRegister {
  if (file.format !== 1) throw new Error(`Unknown register format ${String(file.format)}`);
  if (!DATE_RE.test(file.asOf)) throw new Error(`Bad register date ${file.asOf}`);
  const entries = new Map<string, RegisterEntry>();
  for (const [reg, name, status] of file.rows) {
    if (!REG_RE.test(reg)) throw new Error(`Bad registration number ${reg}`);
    if (!name.trim()) throw new Error(`No name for ${reg}`);
    if (status !== 'a' && status !== 'i') throw new Error(`Bad status for ${reg}`);
    const prev = entries.get(reg);
    // A number listed both as active and as cancelled: trust the cancellation.
    if (prev && prev.status === 'inactive') continue;
    entries.set(reg, { reg, name: name.trim(), status: status === 'a' ? 'active' : 'inactive' });
  }
  return { asOf: file.asOf, entries };
}

// Words that say nothing about who someone is: titles, company suffixes and scam-message filler.
const NAME_STOP = new Set(
  (
    'sebi registered registration reg regd number research analyst analysts investment investments adviser advisor ' +
    'advisers advisors advisory pvt private ltd limited llp the and for india indian securities capital financial ' +
    'finance services wealth broking broker brokers stock stocks share shares market markets trading trader team mr ' +
    'mrs miss shri smt sir madam official group call whatsapp telegram join contact mobile phone dear hello hi ' +
    'premium free tips tip intraday option options nifty banknifty profit profits daily weekly monthly ina inh inz inp'
  ).split(' '),
);

function nameTokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .split(' ')
    .filter((w) => w.length >= 3 && !NAME_STOP.has(w));
}

// Two or more capitalised words in a row ("Ravi Kumar", "Alpha Wealth Advisors").
const CAPS_RUN = /[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)+/g;
const WINDOW = 80;

/**
 * The name a message gives for the holder of `reg`, if it gives one that isn't the registered name.
 * Looks only near where the number appears, and only at Latin capitalised names.
 */
function claimedOtherName(x: Extraction, reg: string, registered: string): string | undefined {
  const own = new Set(nameTokens(registered));
  if (!own.size) return undefined;
  const msg = nameTokens(x.input);
  if (msg.some((w) => own.has(w))) return undefined; // the registered name appears: no mismatch
  const digits = reg.slice(3);
  const at = x.input.toLowerCase().replace(/o/g, '0').search(new RegExp(digits.split('').join('[\\s-]?')));
  if (at < 0) return undefined;
  const near = x.input.slice(Math.max(0, at - WINDOW), at + reg.length + WINDOW);
  for (const m of near.matchAll(CAPS_RUN)) {
    const words = m[0].split(/\s+/).filter((w) => nameTokens(w).length);
    if (words.length) return words.join(' ');
  }
  return undefined;
}

function daysBetween(asOf: string, now: number): number {
  return (now - Date.parse(`${asOf}T00:00:00Z`)) / 86_400_000;
}

const r = (key: Reason['key'], severity: Reason['severity'], weight: number, slots: Record<string, string>): Reason => ({
  key,
  severity,
  weight,
  slots,
});

/** What the register says about each well-formed SEBI number the message quotes. */
export function registerReasons(x: Extraction, register: SebiRegister | undefined, now = Date.now()): Reason[] {
  if (!register) return [];
  const stale = daysBetween(register.asOf, now) > REGISTER_STALE_DAYS;
  const seen = new Set<string>();
  const out: Reason[] = [];
  for (const s of x.signals) {
    if (s.kind !== 'registration_number' || !s.wellFormed || seen.has(s.value)) continue;
    seen.add(s.value);
    const slots = { number: s.value, asOf: register.asOf };
    const e = register.entries.get(s.value);
    if (!e) {
      out.push(stale ? r('register_not_found_old', 'info', 0, slots) : r('register_not_found', 'warn', 1, slots));
      continue;
    }
    if (e.status === 'inactive') {
      out.push(r('register_inactive', 'warn', 3, { ...slots, name: e.name }));
      continue;
    }
    const claimed = claimedOtherName(x, e.reg, e.name);
    out.push(
      claimed
        ? r('register_name_mismatch', 'warn', 3, { ...slots, name: e.name, claimed })
        : r('register_found', 'info', 0, { ...slots, name: e.name }),
    );
  }
  return out;
}
