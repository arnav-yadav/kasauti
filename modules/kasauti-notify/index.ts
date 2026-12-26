import { requireOptionalNativeModule } from 'expo';

export type NotifyStatus = {
  granted: boolean;
  logging: boolean;
  lastSeenAt: number;
  connectedAt: number;
  droppedSms: number;
  /** JSON object of package name to count, for apps that aren't on the allow-list. */
  otherApps: string;
  entries: number;
};

export type LogEntry = {
  at: number;
  pkg: string;
  app?: string;
  title?: string;
  text?: string;
  bigText?: string;
  subText?: string;
  lines?: string;
  category?: string;
};

type KasautiNotify = {
  getStatus(): NotifyStatus;
  openAccessSettings(): void;
  setLogging(on: boolean): void;
  requestRebind(): void;
  getLogAsync(): Promise<string>;
  exportLogAsync(): Promise<string>;
  clearLogAsync(): Promise<void>;
};

// Present only in Android builds of Kasauti; absent in Expo Go, on the web, on iPhone and in tests.
const native = requireOptionalNativeModule<KasautiNotify>('KasautiNotify');

export const notifyAvailable = native != null;

/** The logging-only test screen exists only in builds made with the `logging` EAS profile. */
export const notifLogEnabled = notifyAvailable && process.env.EXPO_PUBLIC_NOTIF_LOG === '1';

function need(): KasautiNotify {
  if (!native) throw new Error('Payment notification reading is not available in this build');
  return native;
}

export const getStatus = () => need().getStatus();
export const openAccessSettings = () => need().openAccessSettings();
export const setLogging = (on: boolean) => need().setLogging(on);
export const requestRebind = () => need().requestRebind();
export const exportLog = () => need().exportLogAsync();
export const clearLog = () => need().clearLogAsync();
export async function getLog(): Promise<LogEntry[]> {
  const raw = JSON.parse(await need().getLogAsync()) as LogEntry[];
  return raw.slice().reverse();
}
