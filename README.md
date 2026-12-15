<p align="center">
  <img src="assets/hero.svg" alt="Kasauti: knows why you're paying, and pauses investment scams before the PIN" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/track-FinTech%20%26%20Commerce-238636?style=for-the-badge" alt="Track: FinTech and Commerce">
  <img src="https://img.shields.io/badge/AI-on--device%20NPU-1f6feb?style=for-the-badge" alt="On-device NPU AI">
  <img src="https://img.shields.io/badge/works-offline-8957e5?style=for-the-badge" alt="Works offline">
  <img src="https://img.shields.io/badge/platform-Android-3ddc84?style=for-the-badge&logo=android&logoColor=white" alt="Android">
  <img src="https://img.shields.io/badge/status-Round%201%20idea-f2cc60?style=for-the-badge" alt="Status: Round 1 idea">
</p>

<p align="center">
  <a href="#the-problem">Problem</a> ·
  <a href="#the-scam-chain-and-where-kasauti-steps-in">Scam chain</a> ·
  <a href="#what-kasauti-does">How it works</a> ·
  <a href="#what-the-phone-does">On the phone</a> ·
  <a href="#why-it-is-different">Why it's different</a> ·
  <a href="#feasibility">Feasibility</a>
</p>

> [!IMPORTANT]
> **Kasauti is the first thing on your phone that knows *why* you're paying.** It follows an investment scam across apps, from deepfake ad to "VIP tips" group to fake trading app, and **pauses the payment before the PIN** when investment money is about to go to a UPI handle that is not SEBI's `@valid`, or a bank account SEBI Check does not recognise.

<sub>iQOO Builders Cup 2026 · FinTech and Commerce track · Round 1 idea. No code yet: the prototype is built during the hackathon window.</sub>

## The problem

Indians lost around ₹20,000 crore to cyber fraud in 2025, and about three-quarters of it went to investment scams ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930)). Reported totals differ by source.

- **Who has it.** Mostly working adults: in I4C data for six months of 2025, 76% of investment-scam victims were aged 30–60 and 8.6% were over 60 ([Business Today](https://www.businesstoday.in/india/story/over-30000-indians-duped-in-investment-scams-bengaluru-delhi-ncr-hyderabad-worst-hit-499542-2025-10-25)).
- **How the money moves.** Small first deposits grow into large UPI, RTGS and IMPS transfers to rented mule accounts. One Thane resident made 21 transfers totalling ₹2.02 crore ([Free Press Journal](https://www.freepressjournal.in/mumbai/63-year-old-thane-resident-loses-2-crore-in-bogus-stock-market-app-fraud)).
- **Why current tools miss it.** The DoT Fraud Risk Indicator scores the payee's phone number, so fresh mule accounts pass ([Business Standard](https://www.business-standard.com/finance/news/govt-upi-apps-to-lay-real-time-digital-tripwire-for-every-payment-tap-125062601229_1.html)). Google's warning for finance apps fires only during calls with screen sharing ([Google](https://blog.google/security/android-expands-pilot-in-call-scam-protection-financial-apps/)). Scam detectors judge one message in one app. None knows why the user is paying.

## The scam chain and where Kasauti steps in

```mermaid
flowchart LR
    subgraph Scam["How the scam unfolds"]
        A["1. Deepfake ad<br/>A trusted face promises big returns"] --> B["2. VIP tips group<br/>WhatsApp or Telegram"]
        B --> C["3. Fake trading app<br/>Shows invented profits"]
        C --> D["4. Payment<br/>UPI or bank transfer to a mule account"]
        D --> E["5. More fees<br/>'Tax' and withdrawal fees, again and again"]
    end
    subgraph K["Kasauti on the phone: risk builds step by step"]
        KA["Reads the pitch<br/>Hinglish intent extraction on the NPU"]
        KB["Flags the group invite<br/>Adds to the private journey record"]
        KC["Checks the app against SEBI lists"]
        KD["Pauses before the PIN if not @valid<br/>or a bank account SEBI Check can't verify"]
        KE["Spots the rising-payment pattern<br/>from the user's own payment alerts"]
    end
    A -.-> KA
    B -.-> KB
    C -.-> KC
    D -.-> KD
    E -.-> KE
    style KD stroke-width:3px
```

> [!TIP]
> The scam needs every step to succeed, and Kasauti only has to break one. **The pause before payment is the step that saves the money.**

## What Kasauti does

Kasauti builds a private picture of why the user is paying, and rules decide when to pause. The on-device model reads and explains; it never decides alone.

**Three ways in**

1. **Safe Pay.** Scan a UPI QR or open a payment link, or enter an account number and IFSC, through Kasauti. It checks the payee, pauses if needed, then hands off to the user's UPI or bank app.
2. **Share to check.** Share any message, screenshot or link to Kasauti. No special permission.
3. **Guardian mode and SDK.** With consent, Kasauti reads the user's own bank SMS and payment notifications. Banks, brokers and UPI apps can call it before confirming a payment.

**Signals**

1. **Pitch intent.** A small language model on the NPU extracts, in Hindi, Hinglish and English: is this an investment, what returns are claimed, how urgent, whose name is used.
2. **Journey.** Ad, tips group and trading app are linked into one risk score that stays on the phone.
3. **Payment sequence.** New personal accounts, rising amounts and payments labelled "tax" or "withdrawal fee".
4. **Payee check.** SEBI's `@valid` handles for UPI ([SEBI](https://www.sebi.gov.in/sebi_data/attachdocs/oct-2025/1759322811695.pdf), [Groww](https://groww.in/blog/what-are-validated-upi-handles-and-sebi-check-tool)), and SEBI Check or cached lists for bank accounts.

**The pause.** When investment context meets an unregistered payee, Kasauti pauses before the PIN for UPI, or before the user confirms a bank transfer. It explains by voice in the user's language and offers a SEBI Check lookup. The user can continue after a short wait. An opt-in alert, with a short journey summary if agreed at setup, can go to a family member.

**Planned extras.** On-device matching of commonly impersonated Indian public figures, and guardian-mode reading of payment screens.

## What the phone does

Everything runs on the phone and works offline; only an alert the user approves leaves the device.

| Phone capability | Role in Kasauti |
| --- | --- |
| NPU | Runs the quantised language model for Hinglish intent extraction and explanations |
| Camera | Scans UPI QR codes for Safe Pay |
| Share sheet | Checks any message, image or link without permissions |
| On-device OCR | Reads text inside screenshots |
| SMS and notifications (guardian mode) | Reads the user's own payment alerts to spot the rising-payment pattern |
| Text-to-speech | Reads the explanation aloud |
| Local storage | Private journey record, cached SEBI and NSE lists |

## Why it is different

- **It knows why you're paying.** No other tool links the ad, the tips group, the app and the payment.
- **It uses SEBI's own rule.** Legitimate investment money goes to `@valid` handles or registered accounts, which gives a clear, explainable trigger.
- **It covers bank transfers, where the large sums go,** not just UPI.
- **It catches fresh mule accounts** through the payment pattern, where blocklists and phone-number scores miss them.
- **It does not try to spot deepfakes.** A perfect fake still fails the payee check.

## Feasibility

The core is rules plus cached lists, with one small on-device model, so it does not depend on any detector being right.

| Prototype day | What we build |
| --- | --- |
| 1 | Safe Pay (UPI QR, payment links, account and IFSC entry) and share-to-check with OCR |
| 2 | Hinglish intent extraction with a quantised model on the NPU |
| 3 | `@valid` and SEBI rules, cached lists, journey and payment-sequence risk |
| 4 | Pause screen, voice explanation, family alert; test guardian-mode screen reading |
| 5 | Evaluation, battery and heat profiling, demo video |

**How we will measure it.** Recreated scam and genuine finance messages, using fictional names and faces. We will report precision, recall, response time and battery use, and quote no numbers we have not measured.

## Impact and adoption

- **Who it protects.** Working adults who invest on their phones, and parents protected through guardian mode.
- **Who adopts it.** Cyber-fraud insurers, who pay these claims; brokers and mutual funds, as investor protection; banks and UPI apps through the SDK.
- **What changes.** A short pause and a plain explanation before the money leaves, instead of finding out after the "profits" stop.

## Limits we design around

<details>
<summary><b>Four platform and policy limits, and how Kasauti works around each</b></summary>
<br>

- **Other apps' payment screens may be hidden from us.** Safe Pay works without reading them; screen reading is a tested extra.
- **Sideloaded apps need "Allow restricted settings" for SMS, notification and accessibility access** ([Google](https://support.google.com/android/answer/12623953?hl=en)). Share-to-check and Safe Pay need none, and the SDK route avoids it.
- **`@valid` is mandatory for intermediaries, not for every payment.** A payee outside it is a risk signal, not proof.
- **Crypto purchases fall outside SEBI rules.** There, Kasauti relies on journey and payment-pattern risk.

</details>

> [!NOTE]
> Loss and victim figures come from news reports of I4C and NCRP data, and totals differ by source. No accuracy figures appear here because none have been measured yet.

---

<p align="center"><sub><b>Kasauti</b> (कसौटी): the touchstone used to test whether gold is real.</sub></p>
