/**
 * Warnings about scams quote the scam's own words ("SEBI warns: beware of guaranteed returns").
 * `withoutWarnings` removes the warned-about part of each sentence, so only what the sender
 * says for themselves is matched. The rest of the message is still checked, so putting
 * "beware of fakes" in front of a pitch does not hide the pitch.
 *
 * Input is normalize()d text.
 */
import { term } from './lexicon';

/** English: the cue comes first, and what follows it is the warning. */
const CUE_BEFORE = term(
  [
    'beware',
    '(?:sebi|rbi|nse|bse|police|bank) (?:warns?|cautions?|advises?|alerts?)',
    '(?:be|stay) (?:cautious|alert|careful|wary|vigilant)',
    "(?:don't|do not|never) (?:fall for|trust|believe|respond to|deal with|entertain)",
    'stay away from',
    '(?:cannot|can not|can\'t|not allowed to|not permitted to|no one can|nobody can) (?:offer|promise|guarantee|assure|give)',
    'police never',
    '(?:nobody|no one)(?: \\S+){0,6} (?:asks?|calls?|arrests?|demands?)',
    '(?:will|do|does) (?:never|not) (?:ask|call|arrest|demand)',
    'if (?:someone|anyone|a caller|you (?:get|receive) (?:a )?(?:call|message))',
    'scammers|fraudsters',
  ].join('|'),
);
/** Hindi and Hinglish: the cue comes last, and what leads up to it is the warning. */
const CUE_AFTER = term(
  'se (?:savdhan|saavdhan|bachein|bache|bacho|satark)|(?:par|pe|pr) (?:bharosa|vishwas|yakeen) (?:na|mat)|ke jhanse (?:mein|me) (?:na|mat)|से (?:सावधान|बचें|बचिए|सतर्क)|पर (?:भरोसा|विश्वास|यकीन) न|के झांसे में न',
);
/** The sender starts talking about themselves again: the warning is over. */
const PITCH_RESUMES = /,? (?:but |lekin |par )?(?:we|we're|our|hum|hamar[aei]|हम|हमार[ाेी]|join)(?![\p{L}\p{M}\p{N}])/u;

export function withoutWarnings(text: string): string {
  return text
    .split(/(?<=[.!?।])(?=\s|$)/u)
    .map((sentence) => {
      CUE_BEFORE.lastIndex = 0;
      const before = CUE_BEFORE.exec(sentence);
      if (before) {
        const tail = sentence.slice(before.index);
        const resumes = PITCH_RESUMES.exec(tail);
        return sentence.slice(0, before.index) + (resumes ? tail.slice(resumes.index) : '');
      }
      CUE_AFTER.lastIndex = 0;
      const after = CUE_AFTER.exec(sentence);
      if (after) {
        // Only back to the last comma, so "guaranteed profit, beware of fakes" keeps its pitch.
        const start = sentence.lastIndexOf(',', after.index) + 1;
        return sentence.slice(0, start) + sentence.slice(after.index + after[0].length);
      }
      return sentence;
    })
    .join('');
}
