/**
 * Parses UPI payment URIs as found in QR codes, e.g.
 *   upi://pay?pa=abc.brk@validhdfc&pn=ABC%20Securities&am=500&cu=INR&tn=Margin&mc=6211
 * Field names follow NPCI's UPI linking specification (pa, pn, am, cu, tn, mc, tr, mode, …).
 */
import { parseUpiId, type UpiId } from './handle';

export interface UpiPayment {
  /** The original text, handed to the UPI app unchanged. */
  raw: string;
  payee: UpiId;
  payeeName?: string;
  amount?: number;
  currency?: string;
  note?: string;
  /** Merchant category code. @valid handles use 6211 (securities brokers). */
  mcc?: string;
  /** Every query field, lower-cased keys, decoded values. */
  fields: Record<string, string>;
}

export type ParseResult = { ok: true; payment: UpiPayment } | { ok: false; error: 'not_upi' | 'no_payee' | 'bad_payee' };

function decode(v: string): string {
  try {
    return decodeURIComponent(v.replace(/\+/g, ' ')).trim();
  } catch {
    return v.trim();
  }
}

export function parseUpiUri(text: string): ParseResult {
  const raw = text.trim();
  const m = /^upi:\/\/([a-z]+)\?(.*)$/is.exec(raw);
  if (!m) return { ok: false, error: 'not_upi' };
  const fields: Record<string, string> = {};
  for (const part of (m[2] ?? '').split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const k = (eq < 0 ? part : part.slice(0, eq)).toLowerCase();
    const v = eq < 0 ? '' : decode(part.slice(eq + 1));
    if (!(k in fields)) fields[k] = v;
  }
  const pa = fields['pa'];
  if (!pa) return { ok: false, error: 'no_payee' };
  const payee = parseUpiId(pa);
  if (!payee) return { ok: false, error: 'bad_payee' };
  const am = fields['am'] ? Number(fields['am']) : undefined;
  const payment: UpiPayment = { raw, payee, fields };
  if (fields['pn']) payment.payeeName = fields['pn'];
  if (am !== undefined && Number.isFinite(am) && am >= 0) payment.amount = am;
  if (fields['cu']) payment.currency = fields['cu'].toUpperCase();
  if (fields['tn']) payment.note = fields['tn'];
  if (fields['mc']) payment.mcc = fields['mc'];
  return { ok: true, payment };
}

export function findUpiUris(text: string): string[] {
  return [...text.matchAll(/upi:\/\/[a-z]+\?[^\s"'<>]+/gi)].map((m) => m[0]);
}
