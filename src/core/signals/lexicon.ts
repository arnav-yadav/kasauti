/**
 * Phrase patterns per signal, matched against normalize()d text (lower case, no nukta).
 * English, Hinglish (Latin script) and Hindi (Devanagari) side by side.
 * Patterns are regex sources; `term()` adds Unicode-aware word boundaries, because
 * JavaScript's \b does not work for Devanagari.
 */

const L = '[\\p{L}\\p{M}\\p{N}]';
export function term(source: string): RegExp {
  return new RegExp(`(?<!${L})(?:${source})(?!${L})`, 'gu');
}

const MONEY_WORDS = 'returns?|profits?|income|payouts?|earnings?|munafa|munafe|labh|kamai|मुनाफा|मुनाफे|रिटर्न|लाभ|कमाई|आमदनी';

const BROKERS =
  'zerodha|groww|upstox|angel ?(?:one|broking)|sharekhan|motilal oswal|5 ?paisa|dhan|icici ?(?:direct|securities)|hdfc ?(?:sky|securities)|kotak ?(?:securities|neo)|axis ?(?:direct|securities)|sbi ?(?:securities|mutual fund)|nuvama|iifl|geojit';
const BROKERS_HI = 'जेरोधा|ज़ेरोधा|ग्रो|अपस्टॉक्स|एंजेल वन|शेयरखान|मोतीलाल ओसवाल';

export const LEXICON = {
  investmentContext: [
    'invest(?:ment|ments|ing|or|ors)?|trading|trader|traders|trade',
    'stocks?|shares?|share ?market|stock ?market|sensex|nifty|bank ?nifty|ipos?|pre-ipo',
    'crypto|bitcoin|usdt|forex|mutual ?funds?|sips?|portfolio|intraday|options|f&o|futures|demat',
    'returns|profits?|nivesh|munafa|munafe|share ?bazaa?r',
    'tgt|stop ?loss|algo|trading bot|listing gains?|otc desk|platform (?:pe|par|me)|प्लेटफॉर्म|प्रॉफिट|स्टॉक|मार्केट',
    'निवेश|शेयर|शेयर ?बाजार|मुनाफा|मुनाफे|रिटर्न|ट्रेडिंग|म्यूचुअल ?फंड|आईपीओ|क्रिप्टो',
  ],
  guaranteedReturns: [
    `guarante+d? (?:${MONEY_WORDS})`,
    `assured (?:${MONEY_WORDS})`,
    `fixed (?:daily|weekly|monthly) (?:${MONEY_WORDS})`,
    `(?:${MONEY_WORDS}) (?:are |is )?guarante+d`,
    'risk[- ]?free (?:investment|returns?|trading|profits?|income)',
    '(?:no|zero) (?:loss|risk)(?: guarantee)?',
    '100 ?% (?:safe|profit|guarante+d?|returns?|sure)',
    'double (?:your )?(?:money|investment|capital|amount)',
    '(?:money|paisa|paise|amount|investment) (?:double|dugna|doguna)',
    'sure[- ]?shot|पक्का अलॉटमेंट',
    '(?:guarante+d?|assured|pakka|100 ?%) (?:ipo )?allotment|गारंटी(?:ड)? (?:आईपीओ )?अलॉटमेंट|allotment (?:is )?(?:guarante+d?|pakka|confirmed)|अलॉटमेंट (?:पक्का|गारंटी\\S*)',
    '0 loss|loss[- ]?proof|(?:loss|risk) (?:ka|ki|of) (?:0|zero) chance|(?:0|zero) chance of loss',
    '\\d{2,3} ?% (?:accuracy|accurate|success rate|hit rate|strike rate)|never fails?|kabhi (?:galat|fail) nahi|कभी गलत नहीं',
    'paisa wapas guarantee|money[- ]back guarantee|डबल (?:राशि|पैसा|पैसे|रकम)|double (?:amount|raashi|rashi)',
    'fix(?:ed)? (?:daily |weekly |monthly )?(?:income|kamai)',
    'written guarantee|guarantee (?:dunga|denge|deta|dete)|stamp paper',
    '[2-9] ?x (?:milega|milenge|returns?|profits?|wapas|pakka|guarante+d?)|(?:milega|milenge|wapas) [2-9] ?x',
    'double (?:in|within) \\d+|paisa double|पैसा डबल|डबल स्कीम|money doubling',
    `pakk[ae] (?:${MONEY_WORDS})`,
    `guarante+ (?:wala|wale|se) (?:${MONEY_WORDS})`,
    'loss (?:nahi|nahin|nhi) (?:hoga|hota|hogi)',
    '(?:koi|zero) (?:risk|loss) (?:nahi|nahin|nhi)',
    `गारंटी(?: से| वाला| वाले|ड)? (?:${MONEY_WORDS})`,
    `पक्क[ाे] (?:${MONEY_WORDS})`,
    `(?:${MONEY_WORDS}|upper circuits?|circuits?) (?:pakk[aei]|guarante+d?|पक्का|पक्के)`,
    '\\d+ ?% (?:assured|guarante+d|pakka)|never lost|loss hua to (?:main|hum|mai)',
    'पैसा दोगुना|दोगुना (?:पैसा|मुनाफा|रिटर्न)',
    '(?:कोई )?(?:नुकसान|घाटा|जोखिम) नहीं',
  ],
  urgency: [
    '(?:today|tonight) only|only (?:today|tonight)',
    'last (?:chance|day|date|few (?:slots|seats|hours))',
    'limited (?:slots|seats|time|offer|period|spots)',
    'only \\d+ (?:slots|seats|spots|places) (?:left|remaining)',
    'hurry(?: up)?|act now|urgent(?:ly)?|immediately|right now|asap',
    'within \\d+ ?(?:mins?|minutes|hours?|hrs?)',
    'offer (?:ends|closing|closes) (?:today|soon|tonight)',
    'jaldi|turant|fatafat',
    'abhi (?:join|pay|invest|karo|kare|karein|kariye|transfer|bhejo)',
    'aaj hi|sirf aaj|last (?:mauka|chance)',
    'der (?:mat|na) (?:karo|kariye|karein)',
    'जल्दी|तुरंत|फटाफट|आज ही|सिर्फ आज|आखिरी मौका|सीमित (?:सीट|सीटें|समय)',
  ],
  feeBeforeWithdrawal: [
    '(?:pay|deposit|clear|submit|transfer)(?: the| your)? (?:\\S+ )?(?:tax|taxes|fees?|charges?|gst|tds|commission|security deposit|margin)\\b.{0,50}(?:withdraw|withdrawal|release|unlock|unfreeze|payout|redeem|credit)',
    'to (?:withdraw|unlock|release) (?:your )?(?:funds?|money|profits?|amount).{0,40}(?:pay|deposit)',
    '(?:to|for) (?:withdraw|unlock|release)\\S*.{0,60}(?:pay|deposit|clear)\\b.{0,40}(?:tax|fees?|charges?|gst|tds|deposit)',
    '(?:withdraw|withdrawal|nikal|nikaal)\\S*.{0,40}(?:se pehle|se pahle|ke liye|karne ke liye).{0,40}(?:tax|fee|charge|paise|amount|gst|tds)',
    '(?:tax|fee|charge|charges|gst|tds).{0,30}(?:pehle|pahle) (?:bharo|bhariye|bharna|jama|pay|do|dijiye|karo)',
    '(?:टैक्स|फीस|शुल्क|कर).{0,30}पहले (?:जमा|भरें|भरो|दें|करें)',
  ],
  /**
   * Said by scammers and by genuine banks and brokers (IPO money blocked, login locked, ATM charges).
   * Counts as a withdrawal-fee scam only together with moneyDemand.
   */
  heldMoney: [
    '(?:withdraw(?:al)?|unlock|release|unfreeze|activation|exit) (?:fee|fees|charges?|tax|amount)',
    '(?:account|funds?|wallet|profit|amount|withdrawal) (?:is |are |has been |have been |got )?(?:frozen|freezed|blocked|locked|on hold)',
    // Not "account block ho gaya": families say that about a real bank account.
    '(?:account|wallet|withdrawal) (?:freeze|hold)',
    '(?:regulatory|under|legal) hold|withdrawal is stuck|unfreezing (?:fee|charge)|paisa (?:atka|phasa|fasa)',
    'निकासी.{0,40}(?:शुल्क|फीस|टैक्स|कर)',
    '(?:खाता|खाते|पैसा|पैसे|फंड|शेयर|यूनिट|राशि|रकम)(?: \\S+){0,2} (?:फ्रीज|ब्लॉक|बंद|अटक\\S*|होल्ड)',
  ],
  /** The sender wants money moved now. "Do not pay anyone" does not count. */
  moneyDemand: [
    `(?<!(?:not|never|n't)(?: [^\\s.,!?;]+){0,3} )(?:pay|deposit|transfer|send|submit|remit)(?: [^\\s.!?]+){0,4}? (?:(?:₹|rs\\.?|inr) ?\\d[\\d,.]*|\\d[\\d,.]{2,}|money|funds?|amount|penalty|tax|taxes|fees?|charges?|gst|deposit|margin)`,
    '(?:charge|fee|penalty|amount)(?: \\S+){0,4} payable|top ?up the|\\b(?:rtgs|neft|imps) (?:karo|karein|kariye|now)',
    '(?:bhej|de|jama kar) (?:do|dena|dijiye)|(?:pe|par) (?:dalo|daalo|karo|bhejna)',
    '(?:must|has to|have to|needs? to|should) be (?:paid|deposited)',
    '(?<!(?:documents?|papers|form|kyc) )(?:jama|pay|transfer) (?:karo|kare|karein|kariye|kijiye|karna|karni|kar do)|bharo|bhariye|bharna|bhejo|bhejiye|bhejein|dena (?:hoga|padega)',
    // Submitting papers is not a payment.
    '(?<!(?:दस्तावेज|कागज|कागजात|फॉर्म|केवाईसी|kyc|डॉक्यूमेंट|documents?) )(?:जमा|भुगतान|ट्रांसफर) (?:करें|करो|कीजिए|करना|कराएं)|भेजें|भेजो|भेजिए|भेजना होगा|दें|देना होगा|देने होंगे|भरना होगा',
  ],
  kyc: ['(?:e-?|re-?|c-?)?kyc|(?:pan|aadhaa?r|nominee) (?:update|updation|link|linking|verification)|केवाईसी|ई-केवाईसी'],
  /** What happens "unless you act": the account stops working. */
  accountThreat: [
    'block(?:ed|age)?|suspend(?:ed)?|suspension|frozen|freeze|deactivat\\S*|restricted|terminated|(?:account|a/c|demat|wallet) (?:will be |shall be )?closed|band ho\\S*',
    'ब्लॉक|फ्रीज|सस्पेंड|निलंबित|बंद (?:हो|कर)\\S*',
  ],
  /** Lets a stranger see or control the phone. */
  remoteAccess: ['any ?desk|team ?viewer|quick ?support|rust ?desk|air ?droid|screen ?shar(?:e|ing)|स्क्रीन शेयर|एनीडेस्क'],
  /** Keeping the victim away from anyone who could stop them. */
  secrecy: [
    "(?:don't|do not|never) (?:tell|inform|discuss)|keep (?:this|it) (?:secret|confidential|between us)|this is confidential|(?:don't|do not) call (?:the )?(?:branch|bank|police)",
    'kisi ko (?:mat|na|nahi|bataya|bhi mat)|kisi se (?:charcha|baat) (?:mat|na)|(?:group|ghar) (?:me|mein|pe) mat (?:bol|bata)\\S*|(?:phone|call) mat (?:kaat|kat)\\S*',
    'किसी (?:को|से)(?: \\S+){0,2} (?:न|मत|ना) (?:करें|बताएं|बताना|करना)|फोन मत काट\\S*',
  ],
  /** Where the message wants you to act: a link, a caller or an app. */
  actHere: [
    'click|tap (?:here|on|the)|links?|link pe|call (?:now|us|me|on|karo|karein)|whatsapp (?:us|me|on|karo)|install|download',
    '(?:\\+?91[ -]?)?[6-9]\\d{4} ?\\d{5}',
    'लिंक|क्लिक|कॉल कर\\S*|डाउनलोड|इंस्टॉल',
  ],
  /** Someone speaking as a known broker, not just mentioning one. */
  brokerClaim: [
    `(?:${BROKERS}) (?:ka|ki) (?:naya|nayi)`,
    `(?:from|with|at|of|behalf of) (?:the )?(?:${BROKERS})`,
    `(?:${BROKERS}) (?:\\S+ )?(?:research|official|support|team|advisory|desk|vip|premium|customer care|helpdesk|analyst|expert|manager|executive)`,
    `(?:${BROKERS}) (?:se|ki taraf se|से|की तरफ से|की ओर से)`,
    `(?:${BROKERS_HI}) (?:से|की तरफ से|की ओर से|टीम|रिसर्च|सपोर्ट)`,
  ],
  /** Paid "tasks": likes, reviews and ratings. */
  taskJob: [
    '(?:like|likes|liking|subscribe|subscribing|follow|review|reviews|reviewing|rate|rating|ratings)\\b.{0,30}(?:youtube|instagram|google|maps?|hotels?|restaurants?|videos?|channels?|products?|movies?)',
    '(?:youtube|instagram|google|maps?|hotels?|videos?)\\b.{0,20}(?:like|likes|subscribe|follow|review|reviews|rating|ratings)',
    '(?:prepaid|premium|merchant|daily|online|telegram|paid) tasks?|tasks? (?:complete|poora|pura) (?:karo|karke|karein)',
    '(?:वीडियो|यूट्यूब|रिव्यू|रेटिंग).{0,20}(?:लाइक|सब्सक्राइब|रिव्यू|करके)|टास्क',
  ],
  easyJob: ['work from home|part[- ]?time (?:job|work)|online (?:job|work)|data entry|typing (?:work|job|project)|ghar baithe|bharti|recruitment|vacancy|direct joining|घर बैठे|पार्ट ?टाइम|भर्ती'],
  earn: [
    'earn\\S*|salary|income|commission|per day|daily|kamao|kamaye|kamaiye|kama sakte|roz|payout|bonus|joining letter',
    'कमाएं|कमाओ|कमाइए|कमाई|वेतन|सैलरी|रोज|रोजाना|महीने के|नियुक्ति पत्र',
  ],
  /** Money first, before any work or pay. "No registration fee" does not count. */
  payFirst: [
    '(?<!(?:no|without|zero|bina) (?:\\S+ )?)(?:registration|joining|training|activation|security|refundable|processing) (?:fee|fees|charges?|deposit|amount)',
    '(?:pay|deposit|recharge)\\b.{0,40}(?:to |for )?(?:unlock|start|continue|activate|next|prepaid|task|level)',
    'prepaid tasks?|top ?up|penalty (?:bharo|pay|jama)|(?:put|dalne|daalne|dalo|lagao)\\b.{0,30}(?:get back|wapas|milta|milega)',
    '(?:registration|uniform|token|training|kit)(?: \\S+){0,6} (?:pehle|pahle|advance)|(?:level|task) (?:kholne|unlock)',
    '(?:रजिस्ट्रेशन|डिलीवरी|ट्रेनिंग) (?:फीस|शुल्क|चार्ज)|(?:फीस|शुल्क|राशि) जमा|टोकन (?:दें|राशि|भेजें)',
  ],
  authority: [
    'cbi|enforcement directorate|ed (?:officer|notice|office|department|se)|trai|inspector|sho|customs|narcotics|ncb|crime branch|cyber (?:crime|cell|police)|police',
    'सीबीआई|प्रवर्तन निदेशालय|कस्टम|नारकोटिक्स|क्राइम ब्रांच|साइबर (?:क्राइम|सेल)|पुलिस',
  ],
  arrestThreat: [
    // Bare "fir" is Hinglish for "then", so only clear police uses count.
    'digital arrest|arrest(?:ed)?|warrant|money laundering|jail|hawala|mdma|drugs|(?:rape|police) case|case (?:me|mein) pakda',
    'avoid (?:an )?fir|fir (?:ready|registered|darj|lodged|hogi|no)|police clearance|(?:numbers?|sim) (?:\\S+ ){0,4}disconnected',
    'giraftar\\S*|डिजिटल अरेस्ट|गिरफ्तार\\S*|वारंट|मनी लॉन्ड्रिंग|जेल',
  ],
  tipsGroup: [
    '(?:vip|premium|private|exclusive|elite|insider) (?:group|channel|club|community|batch|membership|members|calls)',
    '(?:stock|share|trading|market) study group|study group|स्टडी ग्रुप|paid members|dm for premium|insider signals?',
    '(?:join|joining)\\b.{0,30}(?:telegram|whatsapp|wa) (?:group|channel)',
    '(?:stock|share|trading|intraday|options?|f&o|ipo|crypto|nifty|banknifty) (?:tips|calls|signals)',
    'insider (?:tips|news|info|information)',
    'multibagger|jackpot (?:stock|call|tips?)',
    'group (?:join|joint) (?:karo|kare|karein|kariye|kijiye)',
    'tips (?:milenge|denge|dete|milte)|(?:calls|tips|signals) (?:group|channel)|vip desk',
    '(?:वीआईपी|प्रीमियम) ग्रुप|ग्रुप (?:में )?(?:जुड़ें|जुड़िए|ज्वाइन)|टिप्स',
  ],
  institutionalAccount: [
    'institutional (?:app|calls|account|trading account|accounts|investor account|trading)',
    '(?:fpi|fii|qib) (?:account|quota|privileges?|trading)',
    'institutional (?:quota|slot|slots|license|licence)',
    '(?:block|otc) (?:deals?|trades?|trading)',
    '(?:guarante+d?|assured|confirmed) (?:ipo )?allotment',
    '(?:ipo|stocks?|shares?) at (?:a )?discount(?:ed)?(?: price)?',
    'pre-?ipo (?:shares|allotment|offer)',
    'संस्थागत (?:खाता|खाते|खातों|अकाउंट)',
  ],
  appDownload: [
    '(?:download|install)\\b.{0,30}(?:app|apk|application)',
    '(?:app|apk) (?:download|install) (?:karo|kare|karein|kijiye|link)',
    'ऐप (?:डाउनलोड|इंस्टॉल)',
  ],
  paymentAsk: [
    '(?:pay|send|transfer|deposit)\\b.{0,40}(?:upi|account|a/c|gpay|google pay|phonepe|paytm|qr|number)',
    '(?:paise|paisa|amount|payment)\\s+(?:bhejo|bhejiye|bhejein|transfer karo|daalo|jama karo|kar do)',
    'भुगतान करें|पैसे भेजें|जमा करें',
  ],
} satisfies Record<string, string[]>;

export type LexiconKey = keyof typeof LEXICON;

/** Public figures whose names are used in investment-scam ads (full names only: "Tata" alone is a fund house). */
export const PUBLIC_FIGURES: { name: string; patterns: string[] }[] = [
  { name: 'Mukesh Ambani', patterns: ['mukesh ambani', 'मुकेश अंबानी'] },
  { name: 'Anant Ambani', patterns: ['anant ambani', 'अनंत अंबानी'] },
  { name: 'Ratan Tata', patterns: ['ratan tata', 'रतन टाटा'] },
  { name: 'N. R. Narayana Murthy', patterns: ['narayana? murthy', 'नारायण मूर्ति'] },
  { name: 'Sudha Murty', patterns: ['sudha murth?y', 'सुधा मूर्ति'] },
  { name: 'Gautam Adani', patterns: ['gautam adani', 'गौतम अडानी'] },
  { name: 'Azim Premji', patterns: ['azim premji', 'अजीम प्रेमजी'] },
  { name: 'Nirmala Sitharaman', patterns: ['nirmala sitharaman', 'निर्मला सीतारमण'] },
  { name: 'Narendra Modi', patterns: ['narendra modi', 'pm modi', 'नरेंद्र मोदी', 'पीएम मोदी'] },
  { name: 'Raghuram Rajan', patterns: ['raghuram rajan', 'रघुराम राजन'] },
  { name: 'Rakesh Jhunjhunwala', patterns: ['rakesh jhunjhunwala', 'राकेश झुनझुनवाला'] },
  { name: 'Radhakishan Damani', patterns: ['radhakishan damani', 'राधाकिशन दमानी'] },
  { name: 'Vijay Kedia', patterns: ['vijay kedia', 'विजय केडिया'] },
  { name: 'Nithin Kamath', patterns: ['nithin kamath', 'नितिन कामत'] },
  { name: 'Nikhil Kamath', patterns: ['nikhil kamath', 'निखिल कामत'] },
  { name: 'Virat Kohli', patterns: ['virat kohli', 'विराट कोहली'] },
  { name: 'Sachin Tendulkar', patterns: ['sachin tendulkar', 'सचिन तेंदुलकर'] },
  { name: 'MS Dhoni', patterns: ['m\\.? ?s\\.? dhoni', 'mahendra singh dhoni', 'महेंद्र सिंह धोनी'] },
  { name: 'Shah Rukh Khan', patterns: ['shah ?rukh khan', 'शाहरुख खान'] },
  { name: 'Amitabh Bachchan', patterns: ['amitabh bachchan', 'अमिताभ बच्चन'] },
  { name: 'Akshay Kumar', patterns: ['akshay kumar', 'अक्षय कुमार'] },
  { name: 'Elon Musk', patterns: ['elon musk', 'एलन मस्क'] },
  { name: 'Warren Buffett', patterns: ['warren buff?ett', 'वॉरेन बफेट'] },
];

/** Payee names that say "this is an investment business". */
export const INVESTMENT_PAYEE_NAME =
  /(?<![a-z])(?:securities|capital|broking|brokers?|stock ?brokers?|investments?|wealth|finserv|trading|traders|stocks?|shares?|advisory|advisors?|advisers?|research|asset management|markets?|equity|equities|demat|ipo|portfolio|mutual fund|amc)(?![a-z])/i;

export const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.ly', 'cutt.ly', 'rb.gy', 'is.gd', 'shorturl.at', 'goo.gl', 'tiny.cc', 's.id', 'ow.ly'];
export const GROUP_INVITE_HOSTS = ['t.me', 'telegram.me', 'chat.whatsapp.com'];
