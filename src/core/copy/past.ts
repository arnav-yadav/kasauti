/**
 * Reason copy for a check reopened from History. History keeps which rules fired, never the words
 * that set them off, so these sentences can't quote the message.
 * DRAFT: a native Hindi speaker should review the hi and hinglish strings.
 */
import type { ReasonKey } from '../rules/rules';
import { REASON_COPY, type Lang } from './reasons';

/** Only where dropping the bracketed quote from REASON_COPY isn't enough. {payee} is still known. */
const PAST: Partial<Record<ReasonKey, Record<Lang, string>>> = {
  valid_handle: {
    en: '{payee} is a well-formed SEBI "@valid" UPI ID.',
    hinglish: '{payee} ek sahi SEBI "@valid" UPI ID hai.',
    hi: '{payee} एक सही SEBI "@valid" UPI ID है।',
  },
  valid_bank_unconfirmed: {
    en: 'The bank part of the "@valid" ID is not one we have seen in SEBI documents. Confirm on SEBI Check.',
    hinglish: '"@valid" ID ka bank wala hissa humne SEBI documents mein nahi dekha. SEBI Check pe confirm karo.',
    hi: '"@valid" ID का बैंक वाला हिस्सा हमने SEBI दस्तावेज़ों में नहीं देखा। SEBI Check पर पुष्टि करें।',
  },
  kyc_threat: {
    en: "It says your account will stop unless you act through this message. Update KYC only in the company's own app, website or branch.",
    hinglish: 'Isme account band hone ka darr dikhaya ja raha hai. KYC sirf company ke apne app, website ya branch mein update karo.',
    hi: 'इसमें खाता बंद होने का डर दिखाया जा रहा है। KYC सिर्फ कंपनी के अपने ऐप, वेबसाइट या शाखा में अपडेट करें।',
  },
  brand_link: {
    en: "A link in it uses a known company's name, but isn't an address of that company we know. Type the official address yourself or use the app.",
    hinglish: 'Isme ek link mein jaani-maani company ka naam hai, par yeh us company ka woh address nahi hai jo hum jaante hain. Official address khud type karo ya app use karo.',
    hi: 'इसके एक लिंक में जानी-मानी कंपनी का नाम है, पर यह उस कंपनी का वह पता नहीं है जिसे हम जानते हैं। आधिकारिक पता खुद टाइप करें या ऐप इस्तेमाल करें।',
  },
  risky_link: {
    en: 'A link in it has an ending that throwaway scam sites often use.',
    hinglish: 'Isme ek link ki ending aisi hai jo scam sites aksar use karti hain.',
    hi: 'इसके एक लिंक के आखिर का हिस्सा ऐसा है जो ठगी वाली साइटें अक्सर इस्तेमाल करती हैं।',
  },
  investment_payee_not_valid: {
    en: 'The payee sounds like an investment business, but {payee} is not a SEBI "@valid" ID. Registered brokers and funds collect through @valid IDs.',
    hinglish: 'Payee ka naam investment business jaisa hai, par {payee} SEBI "@valid" ID nahi hai. Registered broker aur fund @valid ID se hi paise lete hain.',
    hi: 'पाने वाले का नाम निवेश कंपनी जैसा है, पर {payee} SEBI "@valid" ID नहीं है। रजिस्टर्ड ब्रोकर और फंड @valid ID से ही पैसे लेते हैं।',
  },
  mcc_mismatch: {
    en: 'This QR\'s merchant code is not the one SEBI "@valid" IDs use (6211).',
    hinglish: 'Is QR ka merchant code woh nahi hai jo SEBI "@valid" ID use karti hai (6211).',
    hi: 'इस QR का मर्चेंट कोड वह नहीं है जो SEBI "@valid" ID इस्तेमाल करती है (6211)।',
  },
  high_return_rate: {
    en: 'It promises returns that no lawful investment pays.',
    hinglish: 'Isme itne return ka vaada hai jo koi legal investment nahi deta.',
    hi: 'इसमें इतने रिटर्न का वादा है जो कोई वैध निवेश नहीं देता।',
  },
  celebrity_pitch: {
    en: "It uses a public figure's name to sell an investment. Public figures don't recommend trades in ads or chat groups.",
    hinglish: 'Kisi famous insaan ke naam se investment becha ja raha hai. Famous log ads ya groups mein trade tips nahi dete.',
    hi: 'किसी जानी-मानी हस्ती के नाम से निवेश बेचा जा रहा है। जानी-मानी हस्तियाँ विज्ञापनों या ग्रुप में ट्रेड टिप्स नहीं देतीं।',
  },
  registration_malformed: {
    en: 'The SEBI registration number in it is not in a valid format.',
    hinglish: 'Isme diya SEBI registration number sahi format mein nahi hai.',
    hi: 'इसमें दिया SEBI रजिस्ट्रेशन नंबर सही फॉर्मेट में नहीं है।',
  },
  registration_check: {
    en: "It quotes a SEBI registration number. The format is right; look it up on SEBI's website to be sure.",
    hinglish: 'Isme SEBI registration number likha hai. Format sahi hai; SEBI ki website pe check karo.',
    hi: 'इसमें SEBI रजिस्ट्रेशन नंबर लिखा है। फॉर्मेट सही है; SEBI की वेबसाइट पर जाँचें।',
  },
  register_found: {
    en: "The SEBI number in it was in SEBI's register. Scammers copy real numbers, so contact the firm only through the details on SEBI's website.",
    hinglish: 'Isme diya number SEBI ke register mein tha. Scammer asli number copy karte hain, isliye firm se sirf SEBI ki website pe di gayi details se contact karo.',
    hi: 'इसमें दिया नंबर SEBI के रजिस्टर में था। ठग असली नंबर कॉपी करते हैं, इसलिए कंपनी से सिर्फ SEBI की वेबसाइट पर दी गई जानकारी से संपर्क करें।',
  },
  register_inactive: {
    en: "SEBI's register showed the number in it as no longer active. Don't deal with anyone using it.",
    hinglish: 'SEBI ke register mein yeh number active nahi tha. Is number wale kisi se bhi deal mat karo.',
    hi: 'SEBI के रजिस्टर में यह नंबर सक्रिय नहीं था। इस नंबर वाले किसी से लेन-देन न करें।',
  },
  register_name_mismatch: {
    en: "In SEBI's register, the number in it belonged to someone else. Scammers borrow real advisers' numbers.",
    hinglish: 'SEBI ke register mein yeh number kisi aur ka tha. Scammer asli advisers ke number use karte hain.',
    hi: 'SEBI के रजिस्टर में यह नंबर किसी और का था। ठग असली सलाहकारों के नंबर इस्तेमाल करते हैं।',
  },
  register_not_found: {
    en: "The SEBI number in it was not in SEBI's register. Check it on SEBI's website before you pay.",
    hinglish: 'Isme diya number SEBI ke register mein nahi tha. Pay karne se pehle SEBI ki website pe check karo.',
    hi: 'इसमें दिया नंबर SEBI के रजिस्टर में नहीं था। भुगतान से पहले SEBI की वेबसाइट पर जाँचें।',
  },
  register_not_found_old: {
    en: "The SEBI number in it was not in Kasauti's copy of SEBI's register, which may have been out of date. Check it on SEBI's website.",
    hinglish: 'Isme diya number Kasauti ke paas SEBI register ki copy mein nahi tha, jo purani ho sakti thi. SEBI ki website pe check karo.',
    hi: 'इसमें दिया नंबर कसौटी के पास SEBI रजिस्टर की कॉपी में नहीं था, जो पुरानी हो सकती थी। SEBI की वेबसाइट पर जाँचें।',
  },
  journey_pitch: {
    en: 'In the two weeks before this, you had checked an investment pitch (a tips group or big returns). Scams often start that way and end with a payment like this one.',
    hinglish: 'Isse pehle ke do hafton mein aapne ek investment pitch check kiya tha (tips group ya bada return). Scam aksar aise shuru hote hain aur aise hi payment pe khatam hote hain.',
    hi: 'इससे पहले के दो हफ़्तों में आपने निवेश का लालच देने वाला संदेश जाँचा था (टिप्स ग्रुप या बड़ा मुनाफ़ा)। ठगी अक्सर ऐसे शुरू होती है और ऐसे ही भुगतान पर ख़त्म होती है।',
  },
  journey_same_payee: {
    en: '{payee} was also in a message you had checked in the two weeks before this, and that message showed scam signs.',
    hinglish: '{payee} isse pehle ke do hafton mein check kiye ek message mein bhi tha, aur us message mein scam ke sign the.',
    hi: '{payee} इससे पहले के दो हफ़्तों में जाँचे गए एक संदेश में भी था, और उस संदेश में ठगी के संकेत थे।',
  },
};

/** Stands in for {payee} when a check had several UPI IDs, as History doesn't say which ones a rule meant. "At least", so the others never sound cleared. */
const ONE_OF: Record<Lang, string> = {
  en: 'at least one of these UPI IDs',
  hinglish: 'inme se kam se kam ek UPI ID',
  hi: 'इनमें से कम से कम एक UPI ID',
};

/** A bracket holding quoted words, a link or an IFSC code: ' ("{phrase}")', ' ({url})', ' (IFSC {ifsc})'. */
const QUOTE = /\s*\([^()]*\{(?:phrase|url|ifsc)\}[^()]*\)/g;

export function pastReason(key: ReasonKey, payees: readonly string[], lang: Lang): string {
  const template = PAST[key]?.[lang] ?? REASON_COPY[key][lang].replace(QUOTE, '');
  // Replacer functions, because an ID could contain "$&".
  if (payees.length === 1) return template.replace(/\{payee\}/g, () => payees[0]!);
  const text = template.replace(/\{payee\}/g, () => ONE_OF[lang]);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
