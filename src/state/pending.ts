/**
 * Hands a message from Check or Scan to the Verdict screen in memory. Only a short id goes in
 * the route, so message text never lands in a URL (browser history on web) and is not
 * re-decoded by the router (which breaks "5% daily" and %20 inside UPI links).
 */
/** Where a check came from: typed or pasted, a scanned QR, a shared message, or a shared screenshot. */
export type CheckSource = 'text' | 'qr' | 'share' | 'screenshot';

export interface PendingCheck {
  input: string;
  source: CheckSource;
  /** Set once the check is saved to History, so reopening it neither saves it again nor counts it in its own journey. */
  historyId?: string;
}

const store = new Map<string, PendingCheck>();
let n = 0;

export function stash(check: PendingCheck): string {
  const id = `c${++n}`;
  store.set(id, check);
  // Keep only the last few, so a long session does not hold every message.
  for (const k of [...store.keys()].slice(0, -5)) store.delete(k);
  return id;
}

export function peek(id: string | undefined): PendingCheck | undefined {
  return id ? store.get(id) : undefined;
}

export function markSaved(id: string | undefined, historyId: string) {
  const p = id ? store.get(id) : undefined;
  if (p) p.historyId = historyId;
}
