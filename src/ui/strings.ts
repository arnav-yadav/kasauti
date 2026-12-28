/**
 * Interface copy in English, Hinglish and Hindi. Verdict and reason copy lives in core/copy.
 * DRAFT: a native Hindi speaker should review the hi and hinglish strings.
 */
import type { Lang } from '@/core';
import type { CheckSource } from '@/state/pending';

const S = {
  tab_check: { en: 'Check', hinglish: 'Check', hi: 'जाँचें' },
  tab_scan: { en: 'Scan & Pay', hinglish: 'Scan & Pay', hi: 'स्कैन और भुगतान' },
  tab_history: { en: 'History', hinglish: 'History', hi: 'इतिहास' },
  check_title: { en: 'Check before you pay', hinglish: 'Pay karne se pehle check karo', hi: 'भुगतान से पहले जाँचें' },
  check_hint: {
    en: 'Paste an investment message, a UPI ID or a UPI payment link.',
    hinglish: 'Investment message, UPI ID ya UPI payment link paste karo.',
    hi: 'निवेश वाला संदेश, UPI ID या UPI भुगतान लिंक पेस्ट करें।',
  },
  placeholder: {
    en: 'e.g. "Guaranteed 5% daily returns, pay to…"',
    hinglish: 'jaise "Guaranteed 5% daily return, pay karo…"',
    hi: 'जैसे "रोज़ 5% पक्का मुनाफ़ा, भुगतान करें…"',
  },
  paste: { en: 'Paste', hinglish: 'Paste', hi: 'पेस्ट करें' },
  clear: { en: 'Clear', hinglish: 'Clear', hi: 'मिटाएँ' },
  check: { en: 'Check', hinglish: 'Check karo', hi: 'जाँचें' },
  got_scammed: { en: 'Already paid a scammer?', hinglish: 'Scammer ko pay kar diya?', hi: 'ठग को भुगतान कर दिया?' },
  result: { en: 'Result', hinglish: 'Result', hi: 'नतीजा' },
  payee: { en: 'Money goes to', hinglish: 'Paisa jayega', hi: 'पैसा जाएगा' },
  camera_local: {
    en: 'The camera stays on this phone. Nothing is uploaded.',
    hinglish: 'Camera isi phone pe rehta hai. Kuch upload nahi hota.',
    hi: 'कैमरा इसी फ़ोन पर रहता है। कुछ भी अपलोड नहीं होता।',
  },
  story_cta: { en: 'How this scam works', hinglish: 'Yeh scam kaise chalta hai', hi: 'यह ठगी कैसे होती है' },
  story_cards: { en: '3 short cards', hinglish: '3 chhote cards', hi: '3 छोटे कार्ड' },
  story_next: { en: 'Next', hinglish: 'Aage', hi: 'आगे' },
  story_back: { en: 'Back', hinglish: 'Peeche', hi: 'पीछे' },
  story_done: { en: 'Done', hinglish: 'Ho gaya', hi: 'हो गया' },
  pause_label: { en: 'PAUSE', hinglish: 'RUKO', hi: 'रुकें' },
  pause_q: {
    en: 'Is someone telling you what to tap right now?',
    hinglish: 'Kya abhi koi aapko bata raha hai ki kya tap karna hai?',
    hi: 'क्या अभी कोई आपको बता रहा है कि क्या दबाना है?',
  },
  pause_hint: {
    en: 'On a call, a chat or a screen share.',
    hinglish: 'Call, chat ya screen share pe.',
    hi: 'कॉल, चैट या स्क्रीन शेयर पर।',
  },
  pause_yes: { en: 'Yes, someone is guiding me', hinglish: 'Haan, koi guide kar raha hai', hi: 'हाँ, कोई बता रहा है' },
  pause_no: { en: "No, I'm doing this myself", hinglish: 'Nahi, main khud kar raha hoon', hi: 'नहीं, मैं ख़ुद कर रहा/रही हूँ' },
  pause_stop_title: { en: 'Stop here', hinglish: 'Yahin ruk jao', hi: 'यहीं रुक जाएँ' },
  pause_stop_body: {
    en: 'Scammers stay on the line to guide every tap. Hang up first, then call 1930 from this phone.',
    hinglish: 'Scammer line pe rehkar har tap batate hain. Pehle call kaato, phir isi phone se 1930 pe call karo.',
    hi: 'ठग लाइन पर रहकर हर क़दम बताते हैं। पहले कॉल काटें, फिर इसी फ़ोन से 1930 पर कॉल करें।',
  },
  pause_call: { en: 'Call 1930', hinglish: '1930 call karo', hi: '1930 पर कॉल करें' },
  pause_continue: { en: 'Continue to UPI app', hinglish: 'UPI app pe jao', hi: 'UPI ऐप पर जाएँ' },
  pause_cancel: { en: "Don't pay", hinglish: 'Pay mat karo', hi: 'भुगतान न करें' },
  welcome_sub: { en: 'The touchstone for your payments', hinglish: 'Aapke payments ki kasauti', hi: 'आपके भुगतान की कसौटी' },
  welcome_1: {
    en: 'Paste an investment message or scan a UPI QR code before you pay.',
    hinglish: 'Pay karne se pehle investment message paste karo ya UPI QR scan karo.',
    hi: 'भुगतान से पहले निवेश वाला संदेश पेस्ट करें या UPI QR स्कैन करें।',
  },
  welcome_2: {
    en: 'You get one of three verdicts and the reasons. It never says "verified": confirm big payments on SEBI Check.',
    hinglish: 'Teen mein se ek verdict aur uski wajah milegi. Yeh kabhi "verified" nahi kehta: bade payment SEBI Check pe confirm karo.',
    hi: 'तीन में से एक नतीजा और उसकी वजह मिलेगी। यह कभी "verified" नहीं कहता: बड़े भुगतान SEBI Check पर पक्का करें।',
  },
  welcome_3: {
    en: 'Everything is checked on this phone. Messages are never saved or sent anywhere.',
    hinglish: 'Sab kuch isi phone pe check hota hai. Message kabhi save ya kahin bheja nahi jaata.',
    hi: 'सब कुछ इसी फ़ोन पर जाँचा जाता है। संदेश कभी सेव या कहीं भेजे नहीं जाते।',
  },
  welcome_start: { en: 'Start', hinglish: 'Shuru karo', hi: 'शुरू करें' },
  language: { en: 'Language', hinglish: 'Bhasha', hi: 'भाषा' },
  scan_title: { en: 'Scan a UPI QR code', hinglish: 'UPI QR scan karo', hi: 'UPI QR कोड स्कैन करें' },
  scan_hint: {
    en: 'Kasauti checks who gets the money before your UPI app opens.',
    hinglish: 'UPI app khulne se pehle Kasauti check karta hai ki paisa kisko ja raha hai.',
    hi: 'UPI ऐप खुलने से पहले Kasauti जाँचता है कि पैसा किसे जा रहा है।',
  },
  camera_needed: {
    en: 'Kasauti needs the camera to read QR codes. Nothing is recorded or sent.',
    hinglish: 'QR padhne ke liye camera chahiye. Kuch record ya send nahi hota.',
    hi: 'QR पढ़ने के लिए कैमरा चाहिए। कुछ भी रिकॉर्ड या भेजा नहीं जाता।',
  },
  allow_camera: { en: 'Allow camera', hinglish: 'Camera allow karo', hi: 'कैमरा की अनुमति दें' },
  not_upi_qr: {
    en: "That QR code isn't a UPI payment code.",
    hinglish: 'Yeh QR UPI payment code nahi hai.',
    hi: 'यह QR कोड UPI भुगतान कोड नहीं है।',
  },
  scan_again: { en: 'Scan again', hinglish: 'Phir scan karo', hi: 'फिर से स्कैन करें' },
  history_title: { en: 'Recent checks', hinglish: 'Recent checks', hi: 'हाल की जाँचें' },
  history_note: {
    en: 'Kept on this phone for 30 days. Only the verdict and UPI IDs are saved, never the message.',
    hinglish: 'Is phone pe 30 din tak rehta hai. Sirf verdict aur UPI ID save hote hain, message nahi.',
    hi: 'इस फ़ोन पर 30 दिन तक रहता है। सिर्फ़ नतीजा और UPI ID सहेजे जाते हैं, संदेश नहीं।',
  },
  past_title: { en: 'Past check', hinglish: 'Purana check', hi: 'पिछली जाँच' },
  past_note: {
    en: "This is the result from that day. The message wasn't saved, so it can't be shown. To check or pay again, paste the message or scan the QR code again.",
    hinglish: 'Yeh us din ka result hai. Message save nahi hua tha, isliye dikha nahi sakte. Phir se check ya pay karne ke liye message paste karo ya QR scan karo.',
    hi: 'यह उस दिन का नतीजा है। संदेश सेव नहीं हुआ था, इसलिए दिखाया नहीं जा सकता। फिर से जाँचने या भुगतान के लिए संदेश पेस्ट करें या QR स्कैन करें।',
  },
  past_gone: {
    en: 'This check is no longer in History.',
    hinglish: 'Yeh check ab History mein nahi hai.',
    hi: 'यह जाँच अब इतिहास में नहीं है।',
  },
  back_to_history: { en: 'Go to History', hinglish: 'History pe jao', hi: 'इतिहास पर जाएँ' },
  history_empty: { en: 'No checks yet.', hinglish: 'Abhi tak koi check nahi.', hi: 'अभी तक कोई जाँच नहीं।' },
  wipe: { en: 'Delete all', hinglish: 'Sab delete karo', hi: 'सब हटाएँ' },
  wipe_confirm: { en: 'Tap again to delete', hinglish: 'Delete ke liye phir tap karo', hi: 'हटाने के लिए फिर टैप करें' },
  from_qr: { en: 'QR code', hinglish: 'QR code', hi: 'QR कोड' },
  from_text: { en: 'Message', hinglish: 'Message', hi: 'संदेश' },
  from_share: { en: 'Shared message', hinglish: 'Share kiya message', hi: 'शेयर किया संदेश' },
  from_screenshot: { en: 'Screenshot', hinglish: 'Screenshot', hi: 'स्क्रीनशॉट' },
  share_reading: { en: 'Reading the screenshot…', hinglish: 'Screenshot padh rahe hain…', hi: 'स्क्रीनशॉट पढ़ रहे हैं…' },
  share_reading_hint: {
    en: 'On this phone. The image is not uploaded or kept.',
    hinglish: 'Isi phone pe. Image upload ya save nahi hoti.',
    hi: 'इसी फ़ोन पर। तस्वीर अपलोड या सेव नहीं होती।',
  },
  share_no_text: {
    en: 'We couldn\'t find any text in that screenshot. Try copying the message and pasting it on Check.',
    hinglish: 'Us screenshot me koi text nahi mila. Message copy karke Check pe paste karo.',
    hi: 'उस स्क्रीनशॉट में कोई लिखावट नहीं मिली। संदेश कॉपी करके जाँचें पर पेस्ट करें।',
  },
  share_no_ocr: {
    en: 'This version of Kasauti can\'t read screenshots. Copy the message and paste it on Check.',
    hinglish: 'Kasauti ka yeh version screenshot nahi padh sakta. Message copy karke Check pe paste karo.',
    hi: 'Kasauti का यह संस्करण स्क्रीनशॉट नहीं पढ़ सकता। संदेश कॉपी करके जाँचें पर पेस्ट करें।',
  },
  share_nothing: {
    en: 'Nothing was shared. Share a message or a screenshot to Kasauti from WhatsApp.',
    hinglish: 'Kuch share nahi hua. WhatsApp se message ya screenshot Kasauti ko share karo.',
    hi: 'कुछ शेयर नहीं हुआ। WhatsApp से संदेश या स्क्रीनशॉट Kasauti को शेयर करें।',
  },
  next_step: { en: 'What to do now', hinglish: 'Ab kya karein', hi: 'अब क्या करें' },
  ask_family: { en: 'Ask family', hinglish: 'Family se poochho', hi: 'परिवार से पूछें' },
  ask_preview: { en: 'This is what they will get', hinglish: 'Unhe yeh message jayega', hi: 'उन्हें यह संदेश जाएगा' },
  ask_share: { en: 'Share', hinglish: 'Share karo', hi: 'शेयर करें' },
  ask_copy: { en: 'Copy text', hinglish: 'Text copy karo', hi: 'टेक्स्ट कॉपी करें' },
  ask_hint: {
    en: "Show them the original in person or send a screenshot. Don't forward it: its links and numbers would still work.",
    hinglish: 'Asli message unhe saamne dikhao ya screenshot bhejo. Forward mat karo: uske link aur number tab bhi kaam karenge.',
    hi: 'असली संदेश उन्हें सामने दिखाएँ या स्क्रीनशॉट भेजें। फ़ॉरवर्ड न करें: उसके लिंक और नंबर तब भी काम करेंगे।',
  },
  not_sure_call: {
    en: 'Not sure? Call someone you trust before you pay.',
    hinglish: 'Pakka nahi pata? Pay karne se pehle kisi bharosemand insaan ko call karo.',
    hi: 'पक्का नहीं पता? भुगतान से पहले किसी भरोसेमंद व्यक्ति को कॉल करें।',
  },
  why: { en: 'Why', hinglish: 'Kyun', hi: 'क्यों' },
  listen: { en: 'Read aloud', hinglish: 'Sun lo', hi: 'सुनें' },
  stop: { en: 'Stop', hinglish: 'Ruko', hi: 'रोकें' },
  sebi_check: { en: 'SEBI Check ↗', hinglish: 'SEBI Check ↗', hi: 'SEBI Check ↗' },
  reg_label: { en: 'SEBI number in this message', hinglish: 'Is message mein SEBI number', hi: 'इस संदेश में SEBI नंबर' },
  reg_hint: {
    en: "Copy it, open SEBI's list and search for it. Use only the contact details SEBI shows.",
    hinglish: 'Copy karo, SEBI ki list kholo aur search karo. Sirf SEBI pe di gayi contact details use karo.',
    hi: 'इसे कॉपी करें, SEBI की सूची खोलें और खोजें। सिर्फ SEBI पर दिए गए संपर्क का इस्तेमाल करें।',
  },
  copy_number: { en: 'Copy number', hinglish: 'Number copy karo', hi: 'नंबर कॉपी करें' },
  copied: { en: 'Copied', hinglish: 'Copy ho gaya', hi: 'कॉपी हो गया' },
  sebi_list: { en: "SEBI's list ↗", hinglish: 'SEBI ki list ↗', hi: 'SEBI की सूची ↗' },
  pay_open: { en: 'Open UPI app', hinglish: 'UPI app kholo', hi: 'UPI ऐप खोलें' },
  pay_hold: {
    en: 'Hold for 3 s to pay anyway',
    hinglish: 'Phir bhi pay karna hai? 3 sec dabaye rakho',
    hi: 'फिर भी भुगतान? 3 सेकंड दबाए रखें',
  },
  pay_to: { en: 'Paying', hinglish: 'Pay kar rahe ho', hi: 'भुगतान' },
  no_upi_app: {
    en: "No UPI app opened. Pay from your UPI app only after checking.",
    hinglish: 'Koi UPI app nahi khula. Check karne ke baad hi UPI app se pay karo.',
    hi: 'कोई UPI ऐप नहीं खुला। जाँच के बाद ही UPI ऐप से भुगतान करें।',
  },
  done: { en: 'Done', hinglish: 'Done', hi: 'ठीक है' },
  nothing_to_check: {
    en: 'Nothing to check here. Paste a message or scan a QR code first.',
    hinglish: 'Yahan check karne ko kuch nahi hai. Pehle message paste karo ya QR scan karo.',
    hi: 'यहाँ जाँचने के लिए कुछ नहीं है। पहले संदेश पेस्ट करें या QR स्कैन करें।',
  },
  back_to_check: { en: 'Go to Check', hinglish: 'Check pe jao', hi: 'जाँच पर जाएँ' },
  disclaimer: {
    en: 'Independent tool, can be wrong. Not advice. Kasauti is not SEBI, NPCI, RBI or a bank.',
    hinglish: 'Independent tool hai, galat ho sakta hai. Advice nahi hai. Kasauti SEBI, NPCI, RBI ya bank nahi hai.',
    hi: 'स्वतंत्र टूल है, गलत हो सकता है। सलाह नहीं है। Kasauti SEBI, NPCI, RBI या बैंक नहीं है।',
  },
  help_title: { en: 'Paid a scammer? Act fast', hinglish: 'Scammer ko pay kiya? Jaldi karo', hi: 'ठग को भुगतान किया? तुरंत करें' },
  help_intro: {
    en: 'Report within hours. The sooner you report, the better the chance your bank can freeze the money.',
    hinglish: 'Kuch ghanton mein report karo. Jitni jaldi, utna zyada chance ki bank paisa rok sake.',
    hi: 'कुछ घंटों में शिकायत करें। जितनी जल्दी, उतनी ज़्यादा संभावना कि बैंक पैसा रोक सके।',
  },
  help_1930: { en: 'Call 1930 (cyber fraud helpline)', hinglish: '1930 call karo (cyber fraud helpline)', hi: '1930 पर कॉल करें (साइबर ठगी हेल्पलाइन)' },
  help_portal: { en: 'Report at cybercrime.gov.in', hinglish: 'cybercrime.gov.in pe report karo', hi: 'cybercrime.gov.in पर शिकायत करें' },
  help_chakshu: {
    en: 'Report the call or message on Sanchar Saathi (Chakshu)',
    hinglish: 'Call ya message Sanchar Saathi (Chakshu) pe report karo',
    hi: 'कॉल या संदेश की शिकायत संचार साथी (चक्षु) पर करें',
  },
  help_scores: {
    en: 'Complaint about a SEBI-registered firm: SEBI SCORES',
    hinglish: 'SEBI-registered firm ki complaint: SEBI SCORES',
    hi: 'SEBI-पंजीकृत कंपनी की शिकायत: SEBI SCORES',
  },
  help_sachet: {
    en: 'Unregistered scheme taking deposits: RBI Sachet',
    hinglish: 'Unregistered scheme deposit le rahi hai: RBI Sachet',
    hi: 'अपंजीकृत योजना जमा ले रही है: RBI सचेत',
  },
  help_bank: {
    en: 'Also call your bank and ask them to block the transaction.',
    hinglish: 'Apne bank ko bhi call karke transaction block karwao.',
    hi: 'अपने बैंक को भी कॉल करके लेन-देन रुकवाएँ।',
  },
  help_bank_number: {
    en: "Use the number on your card or in your bank's app, not one from a message or a web search.",
    hinglish: 'Card ya bank ke app wala number use karo, message ya web search wala nahi.',
    hi: 'कार्ड या बैंक के ऐप वाला नंबर इस्तेमाल करें, संदेश या वेब सर्च वाला नहीं।',
  },
} satisfies Record<string, Record<Lang, string>>;

export type StringKey = keyof typeof S;
export const t = (key: StringKey, lang: Lang): string => S[key][lang];

export const SOURCE_LABEL: Record<CheckSource, StringKey> = {
  text: 'from_text',
  qr: 'from_qr',
  share: 'from_share',
  screenshot: 'from_screenshot',
};

const LOCALE: Record<Lang, string> = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN' };
export const checkedAt = (at: number, lang: Lang): string =>
  new Date(at).toLocaleString(LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short' });

export const LANG_LABEL: Record<Lang, string> = { en: 'English', hinglish: 'Hinglish', hi: 'हिंदी' };
/** expo-speech voice language for each UI language. Hinglish is read by the Indian English voice. */
export const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN' };

export const LINKS = {
  sebiCheck: 'https://siportal.sebi.gov.in/intermediary/sebi-check',
  /** SEBI's list of registered intermediaries for each registration prefix (searchable on the page). */
  sebiList: {
    INA: 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=13',
    INH: 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=14',
    INP: 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=33',
    INZ: 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognisedFpi=yes&intmId=30',
  },
  cybercrime: 'https://cybercrime.gov.in',
  chakshu: 'https://sancharsaathi.gov.in/sfc/',
  scores: 'https://scores.sebi.gov.in',
  sachet: 'https://sachet.rbi.org.in',
} as const;
