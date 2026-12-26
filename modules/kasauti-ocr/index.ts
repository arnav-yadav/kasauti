import { requireOptionalNativeModule } from 'expo';

type KasautiOcr = { recognizeAsync(uri: string): Promise<string> };

// Present only in Android builds of Kasauti; absent in Expo Go, on the web and in tests.
const native = requireOptionalNativeModule<KasautiOcr>('KasautiOcr');

export const ocrAvailable = native != null;

/** The text in the image at `uri` (a content:// or file:// URI), read on the phone. */
export async function recognizeText(uri: string): Promise<string> {
  if (!native) throw new Error('Text recognition is not available in this build');
  return native.recognizeAsync(uri);
}
