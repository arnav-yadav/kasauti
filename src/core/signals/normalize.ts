const DEVANAGARI_DIGITS = '०१२३४५६७८९';

/**
 * Makes pasted messages comparable: Unicode NFKC (folds fancy fonts like 𝐆𝐔𝐀𝐑𝐀𝐍𝐓𝐄𝐄𝐃),
 * lower case, Devanagari digits to ASCII, no nukta, no zero-width characters, straight quotes,
 * stretched letters collapsed ("jaldiiii" -> "jaldi"), single spaces.
 */
export function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
    .replace(/[‘’‛`´]/g, "'")
    .replace(/[“”„]/g, '"')
    // Nukta dropped so "मुनाफ़ा" and "मुनाफा" match the same pattern.
    .replace(/\u093C/g, '')
    .toLowerCase()
    .replace(/(\p{L})\1{2,}/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
