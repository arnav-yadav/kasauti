/**
 * "How this scam works": short story cards, picked from the verdict's reasons.
 * DRAFT: a native Hindi speaker should review the hi and hinglish copy.
 */
import type { Lang, ReasonKey } from '@/core';

type L = Record<Lang, string>;

export interface StoryCard {
  title: L;
  body: L;
  /** Optional mock of what the victim sees, drawn inside the card. */
  exhibit?: { label: L; big: string; sub?: string; tag: L };
}

export type StoryKind = 'fake_profits' | 'recovery' | 'prize' | 'fake_id';

export const STORY_NAME: Record<StoryKind, L> = {
  fake_profits: { en: 'Fake profits', hinglish: 'Nakli munafa', hi: 'नकली मुनाफ़ा' },
  recovery: { en: 'Recovery fee', hinglish: 'Recovery fee', hi: 'रिकवरी फ़ीस' },
  prize: { en: 'Prize fee', hinglish: 'Inaam ki fee', hi: 'इनाम की फ़ीस' },
  fake_id: { en: 'Fake SEBI ID', hinglish: 'Nakli SEBI ID', hi: 'नकली SEBI ID' },
};

const ONLY_ON_SCREEN: L = { en: 'ONLY ON SCREEN', hinglish: 'SIRF SCREEN PE', hi: 'सिर्फ़ स्क्रीन पर' };

export const STORIES: Record<StoryKind, StoryCard[]> = {
  fake_profits: [
    {
      title: {
        en: 'First they show you big profits',
        hinglish: 'Pehle nakli munafa dikhate hain',
        hi: 'पहले बड़ा मुनाफ़ा दिखाते हैं',
      },
      body: {
        en: 'A group or app shows lakhs of profit. They typed that number themselves; the money never existed.',
        hinglish: 'Group ya app pe lakhon ka profit dikhta hai. Woh number unhone khud likha hai; asli paisa kabhi tha hi nahi.',
        hi: 'ग्रुप या ऐप पर लाखों का मुनाफ़ा दिखता है। वह नंबर उन्होंने ख़ुद लिखा है; असली पैसा कभी था ही नहीं।',
      },
      exhibit: {
        label: { en: 'Trading app · Portfolio', hinglish: 'Trading app · Portfolio', hi: 'ट्रेडिंग ऐप · पोर्टफ़ोलियो' },
        big: '₹6,40,000',
        sub: '+ ₹5,76,000',
        tag: ONLY_ON_SCREEN,
      },
    },
    {
      title: {
        en: 'Then they ask for a fee to withdraw',
        hinglish: 'Phir withdraw ke liye fee maangte hain',
        hi: 'फिर निकालने के लिए फ़ीस माँगते हैं',
      },
      body: {
        en: '"Tax", "unlock fee", "VIP upgrade". A real broker takes charges from your balance; it never asks you to pay first.',
        hinglish: '"Tax", "unlock fee", "VIP upgrade". Asli broker charges balance se kaatta hai; pehle pay karne ko kabhi nahi kehta.',
        hi: '"टैक्स", "अनलॉक फ़ीस", "VIP अपग्रेड"। असली ब्रोकर शुल्क बैलेंस से काटता है; पहले भुगतान करने को कभी नहीं कहता।',
      },
      exhibit: {
        label: { en: 'Withdrawal on hold', hinglish: 'Withdrawal ruka hua', hi: 'निकासी रुकी हुई' },
        big: '₹38,400',
        sub: 'tax 6%',
        tag: { en: 'PAY FIRST', hinglish: 'PEHLE PAY KARO', hi: 'पहले भुगतान' },
      },
    },
    {
      title: {
        en: 'The money never comes back',
        hinglish: 'Paisa kabhi wapas nahi aata',
        hi: 'पैसा कभी वापस नहीं आता',
      },
      body: {
        en: 'Every payment unlocks a new fee. Stop paying, keep the chats as proof and report at 1930 or cybercrime.gov.in.',
        hinglish: 'Har payment ke baad nayi fee. Pay karna band karo, chats proof ke liye rakho, 1930 ya cybercrime.gov.in pe report karo.',
        hi: 'हर भुगतान के बाद नई फ़ीस। भुगतान बंद करें, चैट सबूत के लिए रखें, 1930 या cybercrime.gov.in पर शिकायत करें।',
      },
    },
  ],
  recovery: [
    {
      title: {
        en: 'Someone offers to recover your lost money',
        hinglish: 'Koi aapka dooba paisa wapas dilane ki baat karta hai',
        hi: 'कोई आपका डूबा पैसा वापस दिलाने की बात करता है',
      },
      body: {
        en: 'They often call right after a scam, posing as a lawyer, police or a "recovery agency".',
        hinglish: 'Aksar scam ke turant baad call aata hai: lawyer, police ya "recovery agency" ban kar.',
        hi: 'अक्सर ठगी के तुरंत बाद कॉल आता है: वकील, पुलिस या "रिकवरी एजेंसी" बनकर।',
      },
    },
    {
      title: {
        en: 'They need a fee before releasing it',
        hinglish: 'Paisa chhodne se pehle fee maangte hain',
        hi: 'पैसा छुड़ाने से पहले फ़ीस माँगते हैं',
      },
      body: {
        en: 'Police and courts never charge you to return stolen money.',
        hinglish: 'Police aur court chori ka paisa lautane ke liye kabhi fee nahi lete.',
        hi: 'पुलिस और अदालत चोरी का पैसा लौटाने के लिए कभी फ़ीस नहीं लेते।',
      },
      exhibit: {
        label: { en: 'Refund approved', hinglish: 'Refund approved', hi: 'रिफ़ंड मंज़ूर' },
        big: '₹2,10,000',
        sub: 'fee ₹9,500',
        tag: { en: 'PAY FIRST', hinglish: 'PEHLE PAY KARO', hi: 'पहले भुगतान' },
      },
    },
    {
      title: {
        en: 'It is the same scam, a second time',
        hinglish: 'Yeh wahi scam hai, doosri baar',
        hi: 'यह वही ठगी है, दूसरी बार',
      },
      body: {
        en: 'Recover money only through 1930, cybercrime.gov.in and your bank. They are free.',
        hinglish: 'Paisa sirf 1930, cybercrime.gov.in aur apne bank se wapas milta hai. Yeh free hai.',
        hi: 'पैसा सिर्फ़ 1930, cybercrime.gov.in और अपने बैंक से वापस मिलता है। यह मुफ़्त है।',
      },
    },
  ],
  prize: [
    {
      title: { en: 'You have "won" something', hinglish: 'Aap kuch "jeet" gaye ho', hi: 'आपने कुछ "जीता" है' },
      body: {
        en: 'A lottery, a lucky draw or bonus shares you never entered for.',
        hinglish: 'Lottery, lucky draw ya bonus shares, jiske liye aapne kabhi apply hi nahi kiya.',
        hi: 'लॉटरी, लकी ड्रॉ या बोनस शेयर, जिसके लिए आपने कभी आवेदन ही नहीं किया।',
      },
    },
    {
      title: { en: 'To claim it, you pay first', hinglish: 'Claim karne ke liye pehle pay karo', hi: 'पाने के लिए पहले भुगतान करें' },
      body: {
        en: 'A "processing fee" or "GST". Real prizes deduct tax from the prize; they never collect it from you.',
        hinglish: '"Processing fee" ya "GST". Asli inaam me tax inaam se katta hai; aapse alag se nahi liya jaata.',
        hi: '"प्रोसेसिंग फ़ीस" या "GST"। असली इनाम में टैक्स इनाम से कटता है; आपसे अलग से नहीं लिया जाता।',
      },
      exhibit: {
        label: { en: 'Lucky draw winner', hinglish: 'Lucky draw winner', hi: 'लकी ड्रॉ विजेता' },
        big: '₹25,00,000',
        sub: 'GST ₹4,999',
        tag: { en: 'PAY FIRST', hinglish: 'PEHLE PAY KARO', hi: 'पहले भुगतान' },
      },
    },
    {
      title: { en: 'There is no prize', hinglish: 'Koi inaam hai hi nahi', hi: 'कोई इनाम है ही नहीं' },
      body: {
        en: 'After the fee comes another fee. Do not pay; report the number at chakshu (sancharsaathi.gov.in).',
        hinglish: 'Fee ke baad aur fee aayegi. Pay mat karo; number ko Chakshu (sancharsaathi.gov.in) pe report karo.',
        hi: 'फ़ीस के बाद और फ़ीस आएगी। भुगतान न करें; नंबर को चक्षु (sancharsaathi.gov.in) पर रिपोर्ट करें।',
      },
    },
  ],
  fake_id: [
    {
      title: {
        en: 'Registered brokers have a special UPI ID',
        hinglish: 'Registered broker ki ek khaas UPI ID hoti hai',
        hi: 'रजिस्टर्ड ब्रोकर की एक ख़ास UPI ID होती है',
      },
      body: {
        en: 'SEBI gives them IDs ending in @valid plus the bank, like name.brk@validhdfc.',
        hinglish: 'SEBI unhe @valid aur bank wali ID deta hai, jaise name.brk@validhdfc.',
        hi: 'SEBI उन्हें @valid और बैंक वाली ID देता है, जैसे name.brk@validhdfc।',
      },
      exhibit: { label: { en: 'Real', hinglish: 'Asli', hi: 'असली' }, big: 'name.brk@validhdfc', tag: { en: 'SEBI FORMAT', hinglish: 'SEBI FORMAT', hi: 'SEBI फ़ॉर्मेट' } },
    },
    {
      title: {
        en: 'Scammers make IDs that look almost the same',
        hinglish: 'Scammer lagbhag same dikhne wali ID banate hain',
        hi: 'ठग लगभग वैसी ही दिखने वाली ID बनाते हैं',
      },
      body: {
        en: 'One extra letter, a missing dot, or "valid" in the wrong place.',
        hinglish: 'Ek extra letter, ek dot kam, ya "valid" galat jagah pe.',
        hi: 'एक अक्षर ज़्यादा, एक बिंदु कम, या "valid" ग़लत जगह पर।',
      },
      exhibit: { label: { en: 'Fake', hinglish: 'Nakli', hi: 'नकली' }, big: 'name.brk@validhdfcc', tag: { en: 'ONE EXTRA C', hinglish: 'EK EXTRA C', hi: 'एक C ज़्यादा' } },
    },
    {
      title: {
        en: 'Check the name before you pay',
        hinglish: 'Pay karne se pehle naam check karo',
        hi: 'भुगतान से पहले नाम जाँचें',
      },
      body: {
        en: 'Look up the broker on SEBI Check. If the name or ID does not match, do not pay.',
        hinglish: 'Broker ko SEBI Check pe dhoondo. Naam ya ID match na ho to pay mat karo.',
        hi: 'ब्रोकर को SEBI Check पर खोजें। नाम या ID मेल न खाए तो भुगतान न करें।',
      },
    },
  ],
};

const TRIGGERS: [StoryKind, ReasonKey[]][] = [
  ['recovery', ['recovery_fee']],
  ['prize', ['prize_fee']],
  ['fake_id', ['lookalike_handle', 'mcc_mismatch', 'securities_mcc_not_valid']],
  [
    'fake_profits',
    [
      'fee_before_withdrawal',
      'guaranteed_returns',
      'high_return_rate',
      'tips_group',
      'institutional_account',
      'celebrity_pitch',
      'app_download',
      'apk_link',
      'journey_pitch',
      'journey_same_payee',
    ],
  ],
];

/** The story that best explains these reasons, or undefined. */
export function storyFor(reasons: { key: ReasonKey }[]): StoryKind | undefined {
  const keys = new Set(reasons.map((r) => r.key));
  return TRIGGERS.find(([, ks]) => ks.some((k) => keys.has(k)))?.[0];
}

export function isStoryKind(s: unknown): s is StoryKind {
  return typeof s === 'string' && s in STORIES;
}
