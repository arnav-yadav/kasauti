/**
 * Golden set: labelled examples the engine must keep getting right. A regression gate, not an
 * accuracy claim. Scam texts are modelled on patterns in SEBI/NSE investor advisories and news
 * reports; names, numbers and IDs are made up.
 *
 * expect:
 *   'likely_scam'          must be flagged
 *   'matches_sebi_format'  must be green
 *   'cant_tell'            must be amber
 *   'not_scam'             amber or green, never red (genuine messages)
 */
import type { VerdictKind } from '../verdict';

export type Expect = VerdictKind | 'not_scam';
export interface Case {
  id: string;
  lang: 'en' | 'hinglish' | 'hi';
  label: 'scam' | 'legit' | 'unsure';
  expect: Expect;
  input: string;
}

export const GOLDEN: Case[] = [
  // ---- Scams: English
  { id: 's-en-1', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Join our VIP stock tips group on Telegram. Guaranteed returns of 5% daily. Limited seats!' },
  { id: 's-en-2', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Your profit of Rs 8,45,000 is ready. To withdraw, pay the 18% tax of Rs 1,52,100 first to unlock your funds.' },
  { id: 's-en-3', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Mukesh Ambani reveals his secret investment platform. Invest Rs 21,000 and earn 3 lakh per month. Register now: bit.ly/ambani-invest' },
  { id: 's-en-4', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Get an institutional trading account with guaranteed IPO allotment and block trades at a discount. Deposit margin to rajesh.fin@okaxis' },
  { id: 's-en-5', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Download our trading app from https://capitalx-pro.com/app/capitalx.apk and start investing with Rs 10,000.' },
  { id: 's-en-6', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Pay your margin money to brokerage.brk@vaIidhdfc to activate your demat account.' },
  { id: 's-en-7', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Your account is frozen due to suspicious trading. Deposit a security deposit of Rs 50,000 to release your profits.' },
  { id: 's-en-8', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Risk-free investment! Double your money in 30 days. Only 3 slots left, hurry.' },
  { id: 's-en-9', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'SEBI registered advisor (Reg no INH12345). 100% sure-shot intraday calls. Pay subscription to tips.guru@ybl' },
  { id: 's-en-10', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Ratan Tata personally recommends this AI trading bot. Invest now and earn 40% weekly returns.' },
  { id: 's-en-11', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Welcome to the Elite Investors Club. Today\'s multibagger call: buy now before 2 pm. Transfer Rs 25,000 to our account, IFSC HDFC0001234, A/c 50100234567890.' },
  { id: 's-en-12', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'upi://pay?pa=goldcrest.capital@ybl&pn=Goldcrest%20Capital%20Securities&am=50000&cu=INR&tn=IPO%20allotment' },
  { id: 's-en-13', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Congratulations! Your withdrawal of Rs 2.4 lakh is approved. Clear the GST fee of Rs 43,000 for the payout to be credited.' },
  { id: 's-en-14', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Pre-IPO shares at discounted price available only today. Pay to preipo.deals@okhdfcbank' },
  { id: 's-en-15', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Our FPI account gives you QIB quota in every IPO. Minimum investment 1 lakh, assured returns.' },
  { id: 's-en-16', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Pay the account opening fee to apex.brk@okicici for your premium trading membership.' },

  // ---- Scams: Hinglish
  { id: 's-hg-1', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Bhai pakka profit wala stock hai, 10 din mein paisa double. Jaldi invest karo, group join karo.' },
  { id: 's-hg-2', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Sir aapka munafa 6 lakh ho gaya hai. Withdraw karne ke liye pehle 15% tax bharna hoga, abhi pay karo.' },
  { id: 's-hg-3', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Rozana 2% return guaranteed hai, koi risk nahi. VIP group mein abhi join karo.' },
  { id: 's-hg-4', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Nirmala Sitharaman ji ki nayi scheme: 21000 invest karo aur har mahine 1 lakh kamao. Link: tinyurl.com/sarkari-yojana' },
  { id: 's-hg-5', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Aapka account freeze ho gaya hai. Unfreeze charges 25,000 pehle jama karo, fir withdrawal hoga.' },
  { id: 's-hg-6', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Institutional account khulwao, block deal mein discount pe share milenge. Paise is UPI pe bhejo: sharma.trades@ybl' },
  { id: 's-hg-7', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'App download karo is link se aur trading shuru karo: https://trade-king.in/download/tradeking.apk. Pehla trade free!' },
  { id: 's-hg-8', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Pakka 300% return, loss nahi hoga. Sirf aaj ka offer hai.' },
  { id: 's-hg-9', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Margin money is ID pe daalo: abc@validhdfc, yeh SEBI verified hai.' },
  { id: 's-hg-10', lang: 'hinglish', label: 'scam', expect: 'likely_scam', input: 'Stock tips milenge daily, premium group fees 5000 pay karo is number pe 9876543210@paytm. Guarantee wala profit hai.' },

  // ---- Scams: Hindi
  { id: 's-hi-1', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'गारंटी वाला मुनाफा! सिर्फ 10 दिन में पैसा दोगुना। आज ही वीआईपी ग्रुप में जुड़ें।' },
  { id: 's-hi-2', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'आपका मुनाफा 4,80,000 रुपये है। निकासी के लिए पहले 12% टैक्स जमा करें।' },
  { id: 's-hi-3', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'रोज 3% रिटर्न, कोई जोखिम नहीं। तुरंत निवेश करें।' },
  { id: 's-hi-4', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'मुकेश अंबानी की नई निवेश योजना: 21,000 लगाइए और हर महीने 2 लाख कमाइए। अभी रजिस्टर करें: bit.ly/reliance-nivesh' },
  { id: 's-hi-5', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'आपका खाता फ्रीज हो गया है। पैसा निकालने के लिए शुल्क पहले जमा करें।' },
  { id: 's-hi-6', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'संस्थागत खाता खोलें और IPO में पक्का अलॉटमेंट पाएं। भुगतान करें: ipo.allot@ybl' },
  { id: 's-hi-7', lang: 'hi', label: 'scam', expect: 'likely_scam', input: 'पक्का मुनाफा, ५०% रिटर्न हर महीने। जल्दी करें, सीमित सीटें।' },

  // ---- Legit / green
  { id: 'l-en-1', lang: 'en', label: 'legit', expect: 'matches_sebi_format', input: 'abc.brk@validhdfc' },
  { id: 'l-en-2', lang: 'en', label: 'legit', expect: 'matches_sebi_format', input: 'upi://pay?pa=zenfunds.mf@validicici&pn=Zen%20Mutual%20Fund&am=5000&cu=INR&mc=6211&tn=SIP' },
  { id: 'l-en-3', lang: 'en', label: 'legit', expect: 'matches_sebi_format', input: 'To add funds to your trading account, pay only to our verified UPI ID northstar.brk@validhdfc. Look for the green thumbs-up in your UPI app.' },
  { id: 'l-en-4', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Your SIP of Rs 5,000 in Zen Flexi Cap Fund is due on 5 Jan. Mutual fund investments are subject to market risks; read all scheme documents carefully.' },
  { id: 'l-en-5', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Rs 10,000 debited from A/c XX1234 for transfer to NORTHSTAR BROKING on 22-12-26. Not you? Call 1800-XXX-XXXX.' },
  { id: 'l-en-6', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Your contract note for trades executed on 22 Dec is available in the console. Brokerage charges have been deducted.' },
  { id: 'l-en-7', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Reminder: SEBI never asks you to pay to personal UPI IDs. Verify payees on SEBI Check before investing.' },
  { id: 'l-en-8', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Market update: Nifty closed 0.8% higher today, led by bank stocks.' },
  { id: 'l-en-9', lang: 'en', label: 'legit', expect: 'not_scam', input: 'Your fixed deposit of Rs 1,00,000 has matured. Interest at 7.1% per annum has been credited.' },
  { id: 'l-en-10', lang: 'en', label: 'legit', expect: 'matches_sebi_format', input: 'upi://pay?pa=ravi-advisory.ia@validhdfc&pn=Ravi%20Advisory&am=2000&cu=INR' },

  // ---- Legit: Hinglish / Hindi
  { id: 'l-hg-1', lang: 'hinglish', label: 'legit', expect: 'not_scam', input: 'Mummy ko 2000 bhej dena, unka UPI hai sunita@oksbi' },
  { id: 'l-hg-2', lang: 'hinglish', label: 'legit', expect: 'not_scam', input: 'Kal SIP ka paisa katega, account mein balance rakhna.' },
  { id: 'l-hi-1', lang: 'hi', label: 'legit', expect: 'not_scam', input: 'आपके खाते से 5,000 रुपये म्यूचुअल फंड SIP के लिए कटे हैं।' },
  { id: 'l-hi-2', lang: 'hi', label: 'legit', expect: 'not_scam', input: 'किराया 12,000 रुपये इस UPI पर भेज दीजिए: sharma.house@ybl' },

  // ---- Ordinary payments: amber, never red
  { id: 'u-1', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'upi://pay?pa=sharma.kirana@ybl&pn=Sharma%20Kirana&am=240&cu=INR' },
  { id: 'u-2', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'ravi.kumar@oksbi' },
  { id: 'u-3', lang: 'en', label: 'unsure', expect: 'cant_tell', input: '9876543210@paytm' },
  { id: 'u-4', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'upi://pay?pa=cafe.coffee@okaxis&pn=Brew%20House&am=180' },
  { id: 'u-5', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'Hi, is this the right number for the plumber?' },
  { id: 'u-6', lang: 'hinglish', label: 'unsure', expect: 'cant_tell', input: 'Bhai kal milte hai, 7 baje.' },
  { id: 'u-7', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'I want to invest in mutual funds. Which app should I use?' },

  // ---- Investment context + ordinary payee: warn, and together with any other sign, red
  { id: 'u-8', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'For the stock investment, send the money to amit.p@okhdfcbank' },
  { id: 's-mix-1', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'For the stock investment, send the money to amit.p@okhdfcbank immediately, offer closes tonight.' },
  { id: 'u-9', lang: 'en', label: 'unsure', expect: 'cant_tell', input: 'upi://pay?pa=abc.brk@validhdfc&pn=ABC&mc=5411&am=90000' },
  { id: 's-mix-3', lang: 'en', label: 'scam', expect: 'likely_scam', input: 'Virat Kohli invested in this crypto app. Join our telegram group: t.me/cryptokings' },
];
