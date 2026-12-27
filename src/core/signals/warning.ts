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

/** News reports, public-interest notices and friends saying "don't put money in it". */
const REPORT = term(
  [
    'allegedly|the victim|victims|cheated|duped|an officer said|police said|arrested (?:\\S+ )?(?:men|people|persons|accused)',
    'issued in public interest|cybercrime\\.gov\\.in|sachet|(?:dial|call) 1930|fake (?:apps?|websites?|numbers?)',
    'aarop|khabar|akhbaar|ban lagaya|nakli (?:apps?|website|number|log)|paisa mat|mat (?:daal|laga|dena|bhej)\\S*|fas gaye|(?:scam|fraud) (?:hai|lag raha)',
    'की सलाह|शिकायत|ठगी के|आरोप|गिरफ्तार किए|फर्जी (?:ऐप|वेबसाइट|नंबर)',
  ].join('|'),
);
const ASKS_TO_REPLY = term(
  'reply|dm|join (?:now|karo|karein|us|our)|register (?:now|here)|invest (?:now|karo|karein)|whatsapp (?:me|us)|(?:\\+?91[ -]?)?[6-9]\\d{4} ?\\d{5}',
);

/** Someone describing a scam, with no way in the message to pay or reach the sender. */
export function isReport(text: string): boolean {
  REPORT.lastIndex = 0;
  ASKS_TO_REPLY.lastIndex = 0;
  return REPORT.test(text) && !ASKS_TO_REPLY.test(text);
}

const SECRET = 'otp|(?:upi |atm |login |t|m)?pin|cvv|ओटीपी|पिन|(?:id|login|net ?banking|नेट बैंकिंग|account)(?: \\S+){0,3} (?:password|पासवर्ड)|(?:password|पासवर्ड)(?: \\S+){0,3} (?:pin|otp|ओटीपी)';
const HAND_OVER =
  'share|send|tell|give|reply wit\\S*|read out|bata\\S*|bhej\\S*|de do|dena|dijiye|bharein|bharo|daalein|dalein|dalo|बताएं|बताइए|बता दें|भेजें|डालें|भरें|दें';
const SECRET_RE = term(SECRET);
const HAND_OVER_RE = term(HAND_OVER);
const NEGATED = term("not|never|don't|no one|nobody|mat|na|nahi|nahin|kabhi|kisi|न|ना|मत|नहीं|कभी|किसी");
/** Delivery and ride codes are meant to be read out. */
const HANDOVER_CODE = term('deliver\\S*|parcel|courier|order|ride|driver|captain|डिलीवरी');
const has = (re: RegExp, s: string) => ((re.lastIndex = 0), re.test(s));

/** "Tell us the OTP", but not "never share your OTP" or a delivery code. */
export function secretAsked(text: string): string | null {
  if (has(HANDOVER_CODE, text)) return null;
  for (const s of text.split(/(?<=[.!?।])(?=\s|$)/u)) {
    SECRET_RE.lastIndex = 0;
    const m = SECRET_RE.exec(s);
    if (m && has(HAND_OVER_RE, s) && !has(NEGATED, s)) return m[0];
  }
  return null;
}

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
