/**
 * Recent checks, on this phone only. Privacy rule: store the verdict, payee UPI IDs and the
 * fired reason keys, never the message text.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Doubt, ReasonKey, Severity, Verdict, VerdictKind } from '@/core';

import type { CheckSource } from './pending';

export interface HistoryItem {
  id: string;
  at: number;
  source: CheckSource;
  kind: VerdictKind;
  /** Missing on checks saved before the "Can't tell" split. */
  doubt?: Doubt;
  payees: string[];
  amount?: number;
  reasons: ReasonKey[];
  /** How serious each reason was, in the same order. Missing on checks saved before History could be opened. */
  severities?: Severity[];
}

const KEY = 'kasauti.history.v1';
export const MAX_ITEMS = 20;
export const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function prune(items: HistoryItem[], now = Date.now()): HistoryItem[] {
  return items
    .filter((i) => now - i.at < MAX_AGE_MS)
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_ITEMS);
}

export function toItem(v: Verdict, source: HistoryItem['source'], now = Date.now()): HistoryItem {
  const item: HistoryItem = {
    id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at: now,
    source,
    kind: v.kind,
    payees: [...new Set(v.payees.map((p) => p.upi.id))],
    reasons: v.reasons.map((r) => r.key),
    severities: v.reasons.map((r) => r.severity),
  };
  if (v.doubt) item.doubt = v.doubt;
  if (v.payment?.amount !== undefined) item.amount = v.payment.amount;
  return item;
}

export async function loadHistory(): Promise<HistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const items = raw ? (JSON.parse(raw) as HistoryItem[]) : [];
    return prune(Array.isArray(items) ? items : []);
  } catch {
    return [];
  }
}

export async function addHistory(item: HistoryItem): Promise<void> {
  const items = await loadHistory();
  await AsyncStorage.setItem(KEY, JSON.stringify(prune([item, ...items])));
}

export async function wipeHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
