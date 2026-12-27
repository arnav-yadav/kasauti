/**
 * Verdict copy in English, Hinglish and Hindi. Slots in {braces}.
 * DRAFT: a native Hindi speaker should review the hi and hinglish strings.
 */
import type { ReasonKey } from '../rules/rules';
import type { Doubt, VerdictKind } from '../verdict';

export const LANGS = ['en', 'hinglish', 'hi'] as const;
export type Lang = (typeof LANGS)[number];

type Table<K extends string> = Record<K, Record<Lang, string>>;

export const VERDICT_COPY: Table<
  | `${VerdictKind}_title`
  | `${VerdictKind}_sub`
  | `${Doubt}_${'title' | 'sub' | 'next'}`
  | 'digital_arrest_sub'
  | 'task_scam_sub'
  | 'fake_notice_sub'
  | 'nothing_found'
> = {
  likely_scam_title: { en: "Don't pay yet", hinglish: 'Abhi pay mat karo', hi: 'अभी भुगतान न करें' },
  likely_scam_sub: {
    en: 'This looks like an investment scam.',
    hinglish: 'Yeh investment scam jaisa lag raha hai.',
    hi: 'यह निवेश ठगी जैसा लग रहा है।',
  },
  digital_arrest_sub: {
    en: 'This looks like a "digital arrest" scam. Hang up and call 1930.',
    hinglish: 'Yeh "digital arrest" scam jaisa lag raha hai. Call kaato aur 1930 pe call karo.',
    hi: 'यह "डिजिटल अरेस्ट" ठगी जैसा लग रहा है। कॉल काटें और 1930 पर कॉल करें।',
  },
  task_scam_sub: {
    en: 'This looks like a job or task scam.',
    hinglish: 'Yeh job ya task scam jaisa lag raha hai.',
    hi: 'यह नौकरी या टास्क वाली ठगी जैसा लग रहा है।',
  },
  fake_notice_sub: {
    en: "This looks like a fake notice. Don't open links or share codes; use the company's own app.",
    hinglish: 'Yeh nakli notice lag raha hai. Link mat kholo aur code share mat karo; company ka apna app use karo.',
    hi: 'यह नकली नोटिस लग रहा है। लिंक न खोलें और कोड न बताएं; कंपनी का अपना ऐप इस्तेमाल करें।',
  },
  cant_tell_title: { en: 'Not verified', hinglish: 'Verify nahi hua', hi: 'पुष्टि नहीं हुई' },
  cant_tell_sub: {
    en: "We couldn't confirm who gets this money. Check before paying.",
    hinglish: 'Paisa kisko ja raha hai, hum confirm nahi kar paaye. Pay karne se pehle check karo.',
    hi: 'पैसा किसे जा रहा है, हम पुष्टि नहीं कर पाए। भुगतान से पहले जाँच करें।',
  },
  warnings_title: { en: 'Warning signs', hinglish: 'Warning signs hain', hi: 'चेतावनी के संकेत' },
  warnings_sub: {
    en: "Something here looks wrong, but it's not enough to call it a scam.",
    hinglish: 'Yahan kuch gadbad lag raha hai, par ise scam kehne ke liye kaafi nahi hai.',
    hi: 'यहाँ कुछ गड़बड़ लग रही है, पर इसे ठगी कहने के लिए यह काफ़ी नहीं है।',
  },
  warnings_next: {
    en: "Don't pay or reply yet. First call the person or company on a number you already have, not one from this message.",
    hinglish: 'Abhi pay ya reply mat karo. Pehle us insaan ya company ko us number pe call karo jo aapke paas pehle se hai, is message wale number pe nahi.',
    hi: 'अभी भुगतान या जवाब न दें। पहले उस व्यक्ति या कंपनी को उस नंबर पर कॉल करें जो आपके पास पहले से है, इस संदेश वाले नंबर पर नहीं।',
  },
  ordinary_id_title: { en: 'Unknown UPI ID', hinglish: 'Anjaan UPI ID', hi: 'अनजान UPI ID' },
  ordinary_id_sub: {
    en: "Anyone can have a UPI ID like this. We can't tell who owns it.",
    hinglish: 'Aisi UPI ID koi bhi bana sakta hai. Yeh kiski hai, hum nahi bata sakte.',
    hi: 'ऐसी UPI ID कोई भी बना सकता है। यह किसकी है, हम नहीं बता सकते।',
  },
  ordinary_id_next: {
    en: "Before you enter your PIN, check the name your UPI app shows. If it isn't who you meant to pay, stop.",
    hinglish: 'PIN daalne se pehle UPI app mein dikh raha naam check karo. Agar aap kisi aur ko pay karna chahte the, to ruk jao.',
    hi: 'PIN डालने से पहले UPI ऐप में दिख रहा नाम जाँचें। अगर आप किसी और को भुगतान करना चाहते थे, तो रुक जाएँ।',
  },
  nothing_title: { en: "Can't tell", hinglish: 'Pata nahi chala', hi: 'पता नहीं चला' },
  nothing_sub: {
    en: "Nothing here proves it's safe or a scam.",
    hinglish: 'Yeh safe hai ya scam, yahan kuch bhi saabit nahi karta.',
    hi: 'यह सुरक्षित है या ठगी, यहाँ कुछ भी साबित नहीं करता।',
  },
  nothing_next: {
    en: 'If it asks for money, a code or an app install, first call the person or company on a number you already have.',
    hinglish: 'Agar yeh paisa, code ya app install maange, to pehle us insaan ya company ko us number pe call karo jo aapke paas pehle se hai.',
    hi: 'अगर इसमें पैसा, कोड या ऐप इंस्टॉल करने को कहा गया है, तो पहले उस व्यक्ति या कंपनी को उस नंबर पर कॉल करें जो आपके पास पहले से है।',
  },
  matches_sebi_format_title: {
    en: 'Matches SEBI format',
    hinglish: 'SEBI format se match',
    hi: 'SEBI फॉर्मेट से मेल खाता है',
  },
  matches_sebi_format_sub: {
    en: 'The UPI ID is a well-formed SEBI "@valid" ID. Confirm on SEBI Check before large payments.',
    hinglish: 'UPI ID sahi SEBI "@valid" format mein hai. Badi payment se pehle SEBI Check pe confirm karo.',
    hi: 'UPI ID सही SEBI "@valid" फॉर्मेट में है। बड़े भुगतान से पहले SEBI Check पर पुष्टि करें।',
  },
  nothing_found: {
    en: "We found no warning signs that we know of. That doesn't make it safe.",
    hinglish: 'Humein koi jaana-pehchaana warning sign nahi mila. Iska matlab safe nahi hai.',
    hi: 'हमें कोई जाना-पहचाना चेतावनी संकेत नहीं मिला। इसका मतलब सुरक्षित नहीं है।',
  },
};

export const REASON_COPY: Table<ReasonKey> = {
  valid_handle: {
    en: '{payee} is a well-formed SEBI "@valid" UPI ID for a {intermediary}.',
    hinglish: '{payee} ek sahi SEBI "@valid" UPI ID hai ({intermediary}).',
    hi: '{payee} एक सही SEBI "@valid" UPI ID है ({intermediary})।',
  },
  valid_bank_unconfirmed: {
    en: 'The bank part "{bank}" is not one we have seen in SEBI documents. Confirm on SEBI Check.',
    hinglish: 'Bank wala hissa "{bank}" humne SEBI documents mein nahi dekha. SEBI Check pe confirm karo.',
    hi: 'बैंक वाला हिस्सा "{bank}" हमने SEBI दस्तावेज़ों में नहीं देखा। SEBI Check पर पुष्टि करें।',
  },
  valid_format_only: {
    en: 'The UPI ID has the right format, but the message around it has a link, a threat or a "blocked account". Contact the company through its own app or website before paying.',
    hinglish: 'UPI ID ka format sahi hai, par message mein link, dhamki ya "account blocked" jaisi baat hai. Pay karne se pehle company ke apne app ya website se contact karo.',
    hi: 'UPI ID का फॉर्मेट सही है, पर संदेश में लिंक, धमकी या "खाता ब्लॉक" जैसी बात है। भुगतान से पहले कंपनी के अपने ऐप या वेबसाइट से संपर्क करें।',
  },
  digital_arrest: {
    en: 'It threatens arrest ("{phrase}") and asks for money. Police, CBI and courts never arrest anyone over a call or ask for money to clear a case.',
    hinglish: 'Isme arrest ki dhamki ("{phrase}") dekar paise maange ja rahe hain. Police, CBI ya court call pe arrest nahi karte aur case band karne ke paise nahi maangte.',
    hi: 'इसमें गिरफ्तारी की धमकी ("{phrase}") देकर पैसे माँगे जा रहे हैं। पुलिस, CBI या अदालत कॉल पर गिरफ्तार नहीं करते और केस बंद करने के पैसे नहीं माँगते।',
  },
  task_scam: {
    en: 'It offers easy money for small online tasks ("{phrase}"). These scams pay a little at first, then ask for bigger and bigger deposits.',
    hinglish: 'Chhote online task ke badle aasaan paise ka offer hai ("{phrase}"). Aise scam pehle thoda dete hain, phir bade deposit maangte hain.',
    hi: 'छोटे ऑनलाइन टास्क के बदले आसान पैसे का ऑफर है ("{phrase}")। ऐसी ठगी में पहले थोड़ा पैसा मिलता है, फिर बड़ी रकम जमा करने को कहा जाता है।',
  },
  kyc_threat: {
    en: 'It says your account will stop unless you act on "{phrase}" through this message. Update KYC only in the company\'s own app, website or branch.',
    hinglish: 'Isme "{phrase}" ke naam pe account band hone ka darr dikhaya ja raha hai. KYC sirf company ke apne app, website ya branch mein update karo.',
    hi: 'इसमें "{phrase}" के नाम पर खाता बंद होने का डर दिखाया जा रहा है। KYC सिर्फ कंपनी के अपने ऐप, वेबसाइट या शाखा में अपडेट करें।',
  },
  broker_impersonation: {
    en: 'It speaks as a known broker ("{phrase}") while inviting you to tips or special deals. Scammers often borrow broker names; ask the broker through its own app.',
    hinglish: 'Yeh jaane-maane broker ke naam se ("{phrase}") tips ya special deal de raha hai. Scammer aksar broker ka naam use karte hain; broker ke apne app se poochho.',
    hi: 'यह जाने-माने ब्रोकर के नाम से ("{phrase}") टिप्स या खास डील दे रहा है। ठग अक्सर ब्रोकर का नाम इस्तेमाल करते हैं; ब्रोकर के अपने ऐप से पूछें।',
  },
  asks_secret: {
    en: 'It asks for your OTP, PIN or password ("{phrase}"). No bank, broker or officer ever needs it.',
    hinglish: 'Isme aapka OTP, PIN ya password maanga ja raha hai ("{phrase}"). Kisi bank, broker ya officer ko iski zaroorat nahi hoti.',
    hi: 'इसमें आपका OTP, PIN या पासवर्ड माँगा जा रहा है ("{phrase}")। किसी बैंक, ब्रोकर या अधिकारी को इसकी ज़रूरत नहीं होती।',
  },
  remote_access: {
    en: 'It wants to see or control your phone ("{phrase}"). That lets a stranger read your OTPs and empty your account.',
    hinglish: 'Isme aapka phone dekhne ya control karne ko bola ja raha hai ("{phrase}"). Isse koi bhi aapke OTP padhkar account khaali kar sakta hai.',
    hi: 'इसमें आपका फ़ोन देखने या चलाने की अनुमति माँगी जा रही है ("{phrase}")। इससे कोई अनजान आपके OTP पढ़कर खाता खाली कर सकता है।',
  },
  secrecy: {
    en: 'It tells you to keep this quiet or stay on the call ("{phrase}"). Scammers do this so nobody can warn you.',
    hinglish: 'Isme kisi ko na batane ya call na kaatne ko bola ja raha hai ("{phrase}"). Scammer aisa isliye karte hain taaki koi aapko rok na sake.',
    hi: 'इसमें किसी को न बताने या कॉल न काटने को कहा जा रहा है ("{phrase}")। ठग ऐसा इसलिए करते हैं ताकि कोई आपको रोक न सके।',
  },
  brand_link: {
    en: 'The link {url} uses the name {brand}, but it isn\'t a {brand} address we know. Type the official address yourself or use the app.',
    hinglish: 'Link {url} mein {brand} ka naam hai, par yeh {brand} ka woh address nahi hai jo hum jaante hain. Official address khud type karo ya app use karo.',
    hi: 'लिंक {url} में {brand} का नाम है, पर यह {brand} का वह पता नहीं है जिसे हम जानते हैं। आधिकारिक पता खुद टाइप करें या ऐप इस्तेमाल करें।',
  },
  risky_link: {
    en: 'The link {url} has an ending that throwaway scam sites often use.',
    hinglish: 'Link {url} ki ending aisi hai jo scam sites aksar use karti hain.',
    hi: 'लिंक {url} के आखिर का हिस्सा ऐसा है जो ठगी वाली साइटें अक्सर इस्तेमाल करती हैं।',
  },
  lookalike_handle: {
    en: '{payee} imitates a SEBI "@valid" ID but is not one. Real ones look like name.brk@validhdfc.',
    hinglish: '{payee} SEBI "@valid" ID jaisa dikhta hai, par hai nahi. Asli ID aisi hoti hai: name.brk@validhdfc.',
    hi: '{payee} SEBI "@valid" ID जैसा दिखता है, पर है नहीं। असली ID ऐसी होती है: name.brk@validhdfc।',
  },
  investment_payee_not_valid: {
    en: '"{name}" sounds like an investment business, but {payee} is not a SEBI "@valid" ID. Registered brokers and funds collect through @valid IDs.',
    hinglish: '"{name}" investment business jaisa naam hai, par {payee} SEBI "@valid" ID nahi hai. Registered broker aur fund @valid ID se hi paise lete hain.',
    hi: '"{name}" निवेश कंपनी जैसा नाम है, पर {payee} SEBI "@valid" ID नहीं है। रजिस्टर्ड ब्रोकर और फंड @valid ID से ही पैसे लेते हैं।',
  },
  not_valid_handle: {
    en: '{payee} is not a SEBI "@valid" UPI ID. Registered brokers and funds collect money through @valid IDs.',
    hinglish: '{payee} SEBI ka "@valid" UPI ID nahi hai. Registered broker aur fund @valid ID se hi paise lete hain.',
    hi: '{payee} SEBI का "@valid" UPI ID नहीं है। रजिस्टर्ड ब्रोकर और फंड @valid ID से ही पैसे लेते हैं।',
  },
  not_valid_handle_neutral: {
    en: '{payee} is an ordinary UPI ID. Fine for friends and shops; if this is an investment, pay only to a SEBI "@valid" ID.',
    hinglish: '{payee} normal UPI ID hai. Dost ya dukaan ke liye theek hai; investment ho to sirf SEBI "@valid" ID pe pay karo.',
    hi: '{payee} सामान्य UPI ID है। दोस्त या दुकान के लिए ठीक है; निवेश हो तो सिर्फ SEBI "@valid" ID पर भुगतान करें।',
  },
  mcc_mismatch: {
    en: 'This QR uses merchant code {mcc}. SEBI "@valid" IDs use 6211.',
    hinglish: 'Is QR ka merchant code {mcc} hai. SEBI "@valid" ID 6211 use karti hai.',
    hi: 'इस QR का मर्चेंट कोड {mcc} है। SEBI "@valid" ID 6211 इस्तेमाल करती है।',
  },
  guaranteed_returns: {
    en: 'It promises fixed or guaranteed returns ("{phrase}"). Real investments can\'t guarantee profit.',
    hinglish: 'Isme pakka return ka vaada hai ("{phrase}"). Asli investment mein profit guaranteed nahi hota.',
    hi: 'इसमें पक्के रिटर्न का वादा है ("{phrase}")। असली निवेश में मुनाफा गारंटीड नहीं होता।',
  },
  high_return_rate: {
    en: 'It promises "{rate}". No lawful investment pays like that.',
    hinglish: 'Isme "{rate}" ka vaada hai. Koi legal investment itna nahi deta.',
    hi: 'इसमें "{rate}" का वादा है। कोई वैध निवेश इतना नहीं देता।',
  },
  fee_before_withdrawal: {
    en: 'It asks for a fee, tax or deposit before you can withdraw ("{phrase}"). Genuine platforms deduct charges; they don\'t ask you to pay first.',
    hinglish: 'Withdrawal se pehle fee/tax maanga ja raha hai ("{phrase}"). Asli platform charges kaat lete hain, pehle paise nahi maangte.',
    hi: 'निकासी से पहले फीस/टैक्स माँगा जा रहा है ("{phrase}")। असली प्लेटफॉर्म शुल्क काटते हैं, पहले पैसे नहीं माँगते।',
  },
  institutional_account: {
    en: 'It offers an "institutional", block-deal or guaranteed-IPO account ("{phrase}"). SEBI has warned that these offers are a common scam.',
    hinglish: 'Isme "institutional" account, block deal ya pakka IPO allotment ka offer hai ("{phrase}"). SEBI ne aise offers ke baare mein warning di hai.',
    hi: 'इसमें "संस्थागत" खाते, ब्लॉक डील या पक्के IPO अलॉटमेंट का ऑफर है ("{phrase}")। SEBI ने ऐसे ऑफर को लेकर चेतावनी दी है।',
  },
  celebrity_pitch: {
    en: "It uses {person}'s name to sell an investment. Public figures don't recommend trades in ads or chat groups.",
    hinglish: '{person} ke naam se investment becha ja raha hai. Famous log ads ya groups mein trade tips nahi dete.',
    hi: '{person} के नाम से निवेश बेचा जा रहा है। जानी-मानी हस्तियाँ विज्ञापनों या ग्रुप में ट्रेड टिप्स नहीं देतीं।',
  },
  tips_group: {
    en: 'It invites you to a tips or "VIP" group ("{phrase}"). Investment scams usually start there.',
    hinglish: 'Tips ya "VIP" group mein bulaya ja raha hai ("{phrase}"). Investment scam aksar yahin se shuru hote hain.',
    hi: 'टिप्स या "VIP" ग्रुप में बुलाया जा रहा है ("{phrase}")। निवेश ठगी अक्सर यहीं से शुरू होती है।',
  },
  urgency: {
    en: 'It pushes you to act fast ("{phrase}"). Scammers rush you so you don\'t check.',
    hinglish: 'Jaldi karne ka pressure hai ("{phrase}"). Scammer jaldi isliye karwate hain taaki aap check na karo.',
    hi: 'जल्दी करने का दबाव है ("{phrase}")। ठग जल्दी इसलिए करवाते हैं ताकि आप जाँच न करें।',
  },
  securities_mcc_not_valid: {
    en: 'This QR code says the payee is a securities broker, but {payee} is not a SEBI "@valid" ID. Brokers must collect through @valid IDs.',
    hinglish: 'QR ke hisaab se payee securities broker hai, par {payee} SEBI "@valid" ID nahi hai. Broker ko @valid ID se hi paise lene hote hain.',
    hi: 'QR के अनुसार पाने वाला सिक्योरिटीज़ ब्रोकर है, पर {payee} SEBI "@valid" ID नहीं है। ब्रोकर को @valid ID से ही पैसे लेने होते हैं।',
  },
  recovery_fee: {
    en: 'It offers to recover money you lost, for a fee ("{phrase}"). Police and banks never charge to recover scam money; this is a second scam.',
    hinglish: 'Dooba paisa wapas dilane ke liye fee maang rahe hain ("{phrase}"). Police aur bank iske liye fee nahi lete; yeh doosra scam hai.',
    hi: 'डूबा पैसा वापस दिलाने के लिए फीस माँगी जा रही है ("{phrase}")। पुलिस और बैंक इसके लिए फीस नहीं लेते; यह दूसरी ठगी है।',
  },
  prize_fee: {
    en: 'It says you won something but must pay to claim it ("{phrase}"). Real prizes and free shares never need a fee first.',
    hinglish: 'Inaam jeetne ki baat hai par claim karne ke liye pay karna hai ("{phrase}"). Asli inaam ya free shares ke liye pehle fee nahi lagti.',
    hi: 'इनाम जीतने की बात है पर पाने के लिए भुगतान माँगा है ("{phrase}")। असली इनाम या मुफ्त शेयर के लिए पहले फीस नहीं लगती।',
  },
  apk_link: {
    en: 'It links to an app file ({url}) instead of the Play Store. Fake trading apps spread this way.',
    hinglish: 'Isme Play Store ki jagah app file ka link hai ({url}). Nakli trading apps aise hi failte hain.',
    hi: 'इसमें Play Store की जगह ऐप फाइल का लिंक है ({url})। नकली ट्रेडिंग ऐप ऐसे ही फैलते हैं।',
  },
  short_link: {
    en: 'It uses a short link ({url}) that hides where it goes.',
    hinglish: 'Short link ({url}) hai, jo chhupata hai ki link kahan jaata hai.',
    hi: 'छोटा लिंक ({url}) है, जो छिपाता है कि लिंक कहाँ जाता है।',
  },
  app_download: {
    en: 'It asks you to install an app. Use only your broker\'s app from the official store.',
    hinglish: 'App install karne ko bola ja raha hai. Sirf official store se apne broker ka app use karo.',
    hi: 'ऐप इंस्टॉल करने को कहा जा रहा है। सिर्फ आधिकारिक स्टोर से अपने ब्रोकर का ऐप इस्तेमाल करें।',
  },
  bank_account: {
    en: 'It asks you to pay an investment into a bank account (IFSC {ifsc}). Check the account on SEBI Check first.',
    hinglish: 'Investment ka paisa bank account (IFSC {ifsc}) mein maanga ja raha hai. Pehle SEBI Check pe account check karo.',
    hi: 'निवेश का पैसा बैंक खाते (IFSC {ifsc}) में माँगा जा रहा है। पहले SEBI Check पर खाता जाँचें।',
  },
  registration_malformed: {
    en: '"{number}" is not a valid SEBI registration number format.',
    hinglish: '"{number}" SEBI registration number ka sahi format nahi hai.',
    hi: '"{number}" SEBI रजिस्ट्रेशन नंबर का सही फॉर्मेट नहीं है।',
  },
  journey_pitch: {
    en: 'In the last two weeks you checked an investment pitch (a tips group or big returns). Scams often start that way and end with a payment like this one.',
    hinglish: 'Pichhle do hafton mein aapne ek investment pitch check kiya tha (tips group ya bada return). Scam aksar aise shuru hote hain aur aise hi payment pe khatam hote hain.',
    hi: 'पिछले दो हफ़्तों में आपने निवेश का लालच देने वाला संदेश जाँचा था (टिप्स ग्रुप या बड़ा मुनाफ़ा)। ठगी अक्सर ऐसे शुरू होती है और ऐसे ही भुगतान पर ख़त्म होती है।',
  },
  journey_same_payee: {
    en: '{payee} was also in a message you checked in the last two weeks, and that message showed scam signs.',
    hinglish: '{payee} pichhle do hafton mein check kiye ek message mein bhi tha, aur us message mein scam ke sign the.',
    hi: '{payee} पिछले दो हफ़्तों में जाँचे गए एक संदेश में भी था, और उस संदेश में ठगी के संकेत थे।',
  },
  registration_check: {
    en: 'It quotes SEBI registration {number}. The format is right; look it up on SEBI\'s website to be sure.',
    hinglish: 'Isme SEBI registration {number} likha hai. Format sahi hai; SEBI ki website pe check karo.',
    hi: 'इसमें SEBI रजिस्ट्रेशन {number} लिखा है। फॉर्मेट सही है; SEBI की वेबसाइट पर जाँचें।',
  },
  register_found: {
    en: '{number} is in SEBI\'s register (as of {asOf}) for {name}. Scammers copy real numbers, so contact {name} only through the details on SEBI\'s website, never through this message.',
    hinglish: '{number} SEBI ke register mein ({asOf} tak) {name} ke naam pe hai. Scammer asli number copy karte hain, isliye {name} se sirf SEBI ki website pe di gayi details se contact karo, is message se nahi.',
    hi: '{number} SEBI के रजिस्टर में ({asOf} तक) {name} के नाम पर है। ठग असली नंबर कॉपी करते हैं, इसलिए {name} से सिर्फ SEBI की वेबसाइट पर दी गई जानकारी से संपर्क करें, इस संदेश से नहीं।',
  },
  register_inactive: {
    en: 'SEBI\'s register (as of {asOf}) shows {number} ({name}) as no longer active: cancelled, surrendered, suspended or expired. Don\'t deal with anyone using it.',
    hinglish: 'SEBI ke register ({asOf} tak) mein {number} ({name}) ab active nahi hai: cancel, surrender, suspend ya expire ho chuka hai. Is number wale kisi se bhi deal mat karo.',
    hi: 'SEBI के रजिस्टर ({asOf} तक) में {number} ({name}) अब सक्रिय नहीं है: रद्द, वापस, निलंबित या समाप्त हो चुका है। इस नंबर वाले किसी से लेन-देन न करें।',
  },
  register_name_mismatch: {
    en: 'In SEBI\'s register (as of {asOf}), {number} belongs to {name}, not "{claimed}". Scammers borrow real advisers\' numbers.',
    hinglish: 'SEBI ke register ({asOf} tak) mein {number} {name} ka hai, "{claimed}" ka nahi. Scammer asli advisers ke number use karte hain.',
    hi: 'SEBI के रजिस्टर ({asOf} तक) में {number} {name} का है, "{claimed}" का नहीं। ठग असली सलाहकारों के नंबर इस्तेमाल करते हैं।',
  },
  register_not_found: {
    en: '{number} is not in SEBI\'s register as of {asOf}. It may be newly registered, so check it on SEBI\'s website before you pay.',
    hinglish: '{number} {asOf} tak SEBI ke register mein nahi hai. Ho sakta hai naya ho, isliye pay karne se pehle SEBI ki website pe check karo.',
    hi: '{number} {asOf} तक SEBI के रजिस्टर में नहीं है। हो सकता है नया हो, इसलिए भुगतान से पहले SEBI की वेबसाइट पर जाँचें।',
  },
  register_not_found_old: {
    en: '{number} is not in Kasauti\'s copy of SEBI\'s register, but that copy is from {asOf} and may be out of date. Check it on SEBI\'s website.',
    hinglish: '{number} Kasauti ke paas SEBI register ki copy mein nahi hai, par woh copy {asOf} ki hai aur purani ho sakti hai. SEBI ki website pe check karo.',
    hi: '{number} कसौटी के पास SEBI रजिस्टर की कॉपी में नहीं है, पर वह कॉपी {asOf} की है और पुरानी हो सकती है। SEBI की वेबसाइट पर जाँचें।',
  },
};

export function fill(template: string, slots: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => slots[k] ?? `{${k}}`);
}
