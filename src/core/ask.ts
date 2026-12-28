/**
 * The text a user can send to family to ask for help before paying. It asks and never accuses,
 * because a red verdict can be wrong. It never carries the message, a UPI ID, a name, a number
 * or a link, and there is none for results a reader could take as "safe to pay".
 * DRAFT: a native Hindi speaker should review the hi and hinglish strings.
 */
import { VERDICT_COPY, type Lang } from './copy/reasons';
import type { ReasonKey } from './rules/rules';
import type { Verdict } from './verdict';

type L = Record<Lang, string>;

const NOT_VALID: L = {
  en: 'It looks like an investment payment, but the UPI ID is not a SEBI "@valid" one.',
  hinglish: 'Yeh investment payment lagta hai, par UPI ID SEBI ki "@valid" ID nahi hai.',
  hi: 'यह निवेश का भुगतान लगता है, पर UPI ID SEBI की "@valid" ID नहीं है।',
};

/** Reasons family can understand without seeing the message. Others are left out of the text. */
export const ASK_REASONS: Partial<Record<ReasonKey, L>> = {
  digital_arrest: {
    en: 'It threatens arrest and asks for money.',
    hinglish: 'Isme arrest ki dhamki dekar paise maange ja rahe hain.',
    hi: 'इसमें गिरफ्तारी की धमकी देकर पैसे माँगे जा रहे हैं।',
  },
  task_scam: {
    en: 'It offers easy money for small online tasks.',
    hinglish: 'Isme chhote online task ke badle aasaan paise ka offer hai.',
    hi: 'इसमें छोटे ऑनलाइन टास्क के बदले आसान पैसे का ऑफर है।',
  },
  asks_secret: {
    en: 'It asks for an OTP, PIN or password.',
    hinglish: 'Isme OTP, PIN ya password maanga ja raha hai.',
    hi: 'इसमें OTP, PIN या पासवर्ड माँगा जा रहा है।',
  },
  remote_access: {
    en: 'It wants to see or control my phone.',
    hinglish: 'Isme mera phone dekhne ya control karne ko bola ja raha hai.',
    hi: 'इसमें मेरा फ़ोन देखने या चलाने की अनुमति माँगी जा रही है।',
  },
  guaranteed_returns: {
    en: 'It promises fixed or guaranteed returns.',
    hinglish: 'Isme pakke return ka vaada hai.',
    hi: 'इसमें पक्के रिटर्न का वादा है।',
  },
  high_return_rate: {
    en: 'It promises returns that no lawful investment pays.',
    hinglish: 'Isme itne return ka vaada hai jo koi legal investment nahi deta.',
    hi: 'इसमें इतने रिटर्न का वादा है जो कोई वैध निवेश नहीं देता।',
  },
  fee_before_withdrawal: {
    en: 'It asks for a fee before money can be withdrawn.',
    hinglish: 'Isme paisa nikaalne se pehle fee maangi ja rahi hai.',
    hi: 'इसमें पैसा निकालने से पहले फीस माँगी जा रही है।',
  },
  recovery_fee: {
    en: 'It offers to recover lost money, for a fee.',
    hinglish: 'Isme dooba paisa wapas dilane ke liye fee maangi ja rahi hai.',
    hi: 'इसमें डूबा पैसा वापस दिलाने के लिए फीस माँगी जा रही है।',
  },
  prize_fee: {
    en: 'It says I won something but must pay to claim it.',
    hinglish: 'Isme inaam jeetne ki baat hai, par lene ke liye pay karna hai.',
    hi: 'इसमें इनाम जीतने की बात है, पर पाने के लिए भुगतान करना है।',
  },
  lookalike_handle: {
    en: 'The UPI ID imitates an official SEBI "@valid" one.',
    hinglish: 'UPI ID SEBI ki asli "@valid" ID ki nakal lagti hai.',
    hi: 'UPI ID SEBI की असली "@valid" ID की नकल लगती है।',
  },
  investment_payee_not_valid: NOT_VALID,
  securities_mcc_not_valid: NOT_VALID,
  not_valid_handle: NOT_VALID,
  apk_link: {
    en: 'It wants me to install an app from outside the Play Store.',
    hinglish: 'Isme Play Store ke bahar se app install karne ko bola ja raha hai.',
    hi: 'इसमें Play Store के बाहर से ऐप इंस्टॉल करने को कहा जा रहा है।',
  },
  kyc_threat: {
    en: 'It says my account will stop unless I act through the message.',
    hinglish: 'Isme account band hone ka darr dikhaya ja raha hai.',
    hi: 'इसमें खाता बंद होने का डर दिखाया जा रहा है।',
  },
  broker_impersonation: {
    en: 'It uses a known broker\'s name to offer tips or special deals.',
    hinglish: 'Isme jaane-maane broker ke naam se tips ya special deal di ja rahi hai.',
    hi: 'इसमें जाने-माने ब्रोकर के नाम से टिप्स या खास डील दी जा रही है।',
  },
  brand_link: {
    en: "It has a link that uses a known company's name but may not be theirs.",
    hinglish: 'Isme ek link hai jisme jaani-maani company ka naam hai, par woh unka nahi ho sakta hai.',
    hi: 'इसमें एक लिंक है जिसमें जानी-मानी कंपनी का नाम है, पर हो सकता है वह उनका न हो।',
  },
  secrecy: {
    en: 'It tells me to keep it quiet or stay on the call.',
    hinglish: 'Isme kisi ko na batane ya call na kaatne ko bola ja raha hai.',
    hi: 'इसमें किसी को न बताने या कॉल न काटने को कहा जा रहा है।',
  },
  institutional_account: {
    en: 'It offers a special "institutional" account or guaranteed IPO shares.',
    hinglish: 'Isme special "institutional" account ya pakke IPO shares ka offer hai.',
    hi: 'इसमें खास "संस्थागत" खाते या पक्के IPO शेयर का ऑफर है।',
  },
  celebrity_pitch: {
    en: 'It uses a famous person\'s name to sell an investment.',
    hinglish: 'Isme kisi famous insaan ke naam se investment becha ja raha hai.',
    hi: 'इसमें किसी जानी-मानी हस्ती के नाम से निवेश बेचा जा रहा है।',
  },
  tips_group: {
    en: 'It invites me to an investment tips group.',
    hinglish: 'Isme investment tips group mein bulaya ja raha hai.',
    hi: 'इसमें निवेश टिप्स वाले ग्रुप में बुलाया जा रहा है।',
  },
  urgency: {
    en: 'It pushes me to act fast.',
    hinglish: 'Isme jaldi karne ka pressure hai.',
    hi: 'इसमें जल्दी करने का दबाव है।',
  },
};

const LINES = {
  red_message: {
    en: 'I got a message that may be a scam.',
    hinglish: 'Mujhe ek message aaya hai jo scam ho sakta hai.',
    hi: 'मुझे एक संदेश आया है जो ठगी हो सकता है।',
  },
  red_payment: {
    en: 'I got a payment request that may be a scam.',
    hinglish: 'Mujhe ek payment request aayi hai jo scam ho sakti hai.',
    hi: 'मुझे भुगतान का एक अनुरोध आया है जो ठगी हो सकता है।',
  },
  amber_message: {
    en: "I got a message and I'm not sure about it.",
    hinglish: 'Mujhe ek message aaya hai aur uspe bharosa nahi ho raha.',
    hi: 'मुझे एक संदेश आया है और उस पर भरोसा नहीं हो रहा।',
  },
  amber_payment: {
    en: "I got a payment request and I'm not sure about it.",
    hinglish: 'Mujhe ek payment request aayi hai aur uspe bharosa nahi ho raha.',
    hi: 'मुझे भुगतान का एक अनुरोध आया है और उस पर भरोसा नहीं हो रहा।',
  },
  red_says: {
    en: 'Kasauti, a scam-checking app, says:',
    hinglish: 'Scam check karne wala app Kasauti kehta hai:',
    hi: 'ठगी जाँचने वाला ऐप Kasauti कहता है:',
  },
  amber_says: {
    en: "Kasauti, a scam-checking app, found a warning sign, but can't say if it's a scam.",
    hinglish: 'Scam check karne wale app Kasauti ko warning sign mila hai, par woh pakka nahi keh sakta ki yeh scam hai.',
    hi: 'ठगी जाँचने वाले ऐप Kasauti को चेतावनी का संकेत मिला है, पर वह पक्का नहीं कह सकता कि यह ठगी है।',
  },
  why: { en: 'Why:', hinglish: 'Kyun:', hi: 'क्यों:' },
  call: {
    en: 'Please call me before I pay or reply.',
    hinglish: 'Mere pay ya reply karne se pehle mujhe call karo.',
    hi: 'मेरे भुगतान करने या जवाब देने से पहले मुझे कॉल करें।',
  },
  paid: {
    en: 'If money has already gone, call 1930 now.',
    hinglish: 'Agar paisa ja chuka hai, to abhi 1930 pe call karo.',
    hi: 'अगर पैसा जा चुका है, तो अभी 1930 पर कॉल करें।',
  },
} satisfies Record<string, L>;

export function askFamilyText(v: Verdict, lang: Lang): string | undefined {
  const red = v.kind === 'likely_scam';
  if (!red && v.doubt !== 'warnings') return undefined;
  const what = v.payment ? 'payment' : 'message';
  const why = v.reasons.map((r) => ASK_REASONS[r.key]?.[lang]).find(Boolean);
  return [
    LINES[`${red ? 'red' : 'amber'}_${what}`][lang],
    red ? `${LINES.red_says[lang]} ${VERDICT_COPY.likely_scam_title[lang]}${lang === 'hi' ? '।' : '.'}` : LINES.amber_says[lang],
    why && `${LINES.why[lang]} ${why}`,
    LINES.call[lang],
    red && LINES.paid[lang],
  ]
    .filter(Boolean)
    .join('\n');
}
