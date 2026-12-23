/**
 * Hands a message from Check or Scan to the Verdict screen in memory. Only a short id goes in
 * the route, so message text never lands in a URL (browser history on web) and is not
 * re-decoded by the router (which breaks "5% daily" and %20 inside UPI links).
 */
export interface PendingCheck {
  input: string;
  source: 'text' | 'qr';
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
