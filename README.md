<p align="center">
  <img src="assets/hero.svg" alt="Kasauti: checks an investment payment before you pay" width="100%">
</p>

<p align="center">
  <a href="https://github.com/arnav-yadav/kasauti/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/arnav-yadav/kasauti/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status"></a>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/runs-on%20the%20phone-C8A04A?style=for-the-badge" alt="Runs on the phone">
  <img src="https://img.shields.io/badge/backend-none-17181A?style=for-the-badge" alt="No backend">
  <img src="https://img.shields.io/badge/languages-EN%20·%20हिंदी%20·%20Hinglish-8957e5?style=for-the-badge" alt="English, Hindi, Hinglish">
</p>

<p align="center">
  <b><a href="https://arnav-yadav.github.io/kasauti/">Try it in your browser →</a></b>
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> ·
  <a href="#how-it-decides">How it decides</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#accuracy-so-far">Accuracy</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

> [!IMPORTANT]
> **Kasauti checks an investment payment before you pay.** Paste a message or scan a UPI QR code, and it gives one of three verdicts, says why in English, हिंदी or Hinglish, and pauses the payment when the money is heading somewhere a registered broker or fund would never collect it.

Indians lost around ₹20,000 crore to cyber fraud in 2025, and about three-quarters of it went to investment scams ([ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930); totals differ by source). Since October 2025, SEBI-registered brokers and funds collect money through special `@valid` UPI IDs. Kasauti turns that rule, plus the usual scam script, into a check anyone can run in a few seconds.

<sub>A personal project, built solo. It started as an idea for the iQOO Builders Cup 2026. Status: milestone 1 (the checker) is built; not yet tested on a real phone.</sub>

## Walkthrough

<p align="center">
  <a href="docs/demo/walkthrough.mp4"><img src="docs/demo/preview.gif" width="100%" alt="Preview: a message promising guaranteed 40% returns is pasted into Kasauti, which answers Don't pay yet and lists the reasons"></a>
</p>

<p align="center">
  <b><a href="docs/demo/walkthrough.mp4">Watch the full walkthrough (90 s, no sound) →</a></b><br>
  <sub>Recorded from the web version. Messages, UPI IDs and numbers are made up.</sub>
</p>

## Screens

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/check.png" width="180" alt="Check screen with a pasted scam message"><br><sub>Check</sub></td>
    <td align="center"><img src="docs/screenshots/verdict-scam.png" width="180" alt="Likely scam verdict with reasons"><br><sub>Likely scam</sub></td>
    <td align="center"><img src="docs/screenshots/pause.png" width="180" alt="Pause screen asking if someone is guiding you"><br><sub>The pause</sub></td>
    <td align="center"><img src="docs/screenshots/story.png" width="180" alt="Story card explaining the fake profits scam"><br><sub>How this scam works</sub></td>
    <td align="center"><img src="docs/screenshots/verdict-hindi.png" width="180" alt="Matches SEBI format verdict in Hindi"><br><sub>हिंदी</sub></td>
  </tr>
</table>

<sub>Screenshots from the web build at phone size. Names, IDs and amounts are made up.</sub>

## What it does

- **Check.** Paste a WhatsApp or Telegram message, a UPI ID or a `upi://` payment link.
- **Share to Kasauti** (Android, in development). Share a message or a screenshot from WhatsApp straight to Kasauti. Screenshots are read on the phone, including Hindi, with Google's ML Kit.
- **Scan & Pay.** Scan a UPI QR code. Kasauti checks it before your UPI app opens, then hands off to it.
- **Three verdicts, with reasons.** Every verdict lists the rules that fired, in plain words.
- **Journey.** Scams run in steps: a tips group, then "guaranteed" returns, then a payment. Kasauti links your recent checks, so a payment to a UPI ID that appeared in an earlier scam message, or one that follows investment pitches, gets flagged even when the payment alone looks ordinary. It uses only what History already keeps.
- **A pause before paying past a scam verdict.** You hold a button for 3 seconds, then answer one question: *is someone telling you what to tap right now?* If yes, Kasauti stops there and offers 1930, the cyber-fraud helpline.
- **How this scam works.** Three short cards for the scam it spotted: fake profits, recovery fees, prize fees or a lookalike SEBI ID.
- **SEBI numbers.** When a message quotes a registration number (INA…, INH…, INZ…, INP…), even typed as "INA 000 0123 45", the result shows it with **Copy number** and a link to SEBI's own list to search it. Scammers often quote a real adviser's number, so use only the contact details SEBI shows.
- **Read aloud** in the chosen language, and a link to SEBI Check for the final word.
- **Already paid?** Steps for 1930, cybercrime.gov.in, Chakshu, SEBI SCORES and RBI Sachet.
- **Ask family.** On a red or "Warning signs" result, send a short text asking someone to call you before you pay. It never includes the message, a name or a UPI ID.
- **History** of the last 30 days, kept on the phone. Tap a check to see its result and reasons again; the message itself is never saved.

## How it decides

Rules decide, not a model. Extractors turn the text into typed signals; rules turn the signals into weighted reasons; the reasons give the verdict.

| Verdict | When | Look |
|---|---|---|
| **Likely scam** | A serious sign on its own (a lookalike `@valid` ID, a fee to withdraw or recover money), or enough warning signs together | Red stamp, "Don't pay yet", hold for 3 s, then the pause |
| **Can't tell** | Nothing proves it safe or a scam. This is not a "safe" verdict. It says which case it is and what to do next: *Warning signs*, *Unknown UPI ID*, or *Can't tell* | Amber stamp; with warning signs, the same 3 s hold and pause as red |
| **Matches SEBI format** | The payee is a well-formed `@valid` UPI ID and nothing else is wrong | Green stamp, gold streak |

**Across checks**, two more warnings come from the last 14 days of History: paying a UPI ID that was in an earlier scam message (enough on its own for *Likely scam*), and paying a non-`@valid` ID after investment pitches (one pitch adds a warning; two or more tip it to *Likely scam*). A well-formed `@valid` payee is never penalised this way.

**Signals it looks for** include guaranteed or impossible returns ("5% daily", "double in 30 days"), fees before a withdrawal, recovery and prize fees, "VIP tips" groups, institutional-account pitches, public-figure endorsements, APK links, borrowed brand names in links, fake KYC notices, "digital arrest" threats, paid-task jobs, requests for an OTP or screen sharing, urgency, and investment payees that are not `@valid`. It handles Hinglish, Devanagari, spaced-out letters and emoji noise.

**What the `@valid` check means.** The format is `<name>.<category>@valid<bank>`, for example `zenith.brk@validhdfc`, where `brk` means stock broker. Kasauti checks the format and spots lookalikes such as `@validhdfcc`. It cannot confirm that a firm is registered: there is no public list of `@valid` IDs and SEBI Check has no API. So **Kasauti never says "verified"**, and every verdict links to SEBI Check.

> [!NOTE]
> A missing `@valid` is a warning, not proof. It is still optional for investors to use, and many advisers don't have one yet.

## Privacy

- **Everything runs on the phone.** There is no backend, no account, no analytics and no network call from Kasauti's own code. The only links that open are the ones you tap (SEBI Check, cybercrime.gov.in and others). Shared links are never fetched. On Android, Google's ML Kit (used to read screenshots) may send Google usage metrics, but never the image or its text.
- **Messages are never stored.** History keeps the verdict, the UPI IDs and the amount, for 30 days and at most 20 checks. *Delete all* clears it.
- **Messages never go in a URL.** The checked text is handed between screens in memory, so it never lands in browser history on the web build.
- **The camera stays on the phone.** QR codes are decoded on the device.

The full details are in [PRIVACY.md](PRIVACY.md).

## Accuracy so far

I test against messages I didn't write, then fix the misses and keep them as regression tests.

| Test set | Messages | Result |
|---|---|---|
| Golden set (written with the rules) | 58 | All pass |
| Blind probe 1 (written by a separate agent) | 100 | 44% of scams caught at first, 3 false alarms; 92% and none after fixes |
| Blind probe 2 | 80 | 27 of 40 scams caught at first (67.5%), 1 false alarm |
| Blind probe 3 (harder, adds KYC, job and police scams) | 100 | 16 of 45 scams caught at first (36%), 6 false alarms |
| **Blind probe 4 (unseen until the run)** | **100** | **15 of 45 scams caught (33%), 1 false alarm** |

The honest number is probe 4's: **about one in three unseen scams gets a "Don't pay yet"**. Probes 3 and 4 were made harder on purpose and cover more kinds of scam than probe 2. A missed scam comes out as *Can't tell*, sometimes with a warning; none came out green. Adding rules cut false alarms but didn't catch more new scams, so the next step is a small on-device text model that works alongside the rules.

## Run it

Needs Node 22.13+ or 24.3+.

```bash
git clone https://github.com/arnav-yadav/kasauti.git
cd kasauti
npm install
npx expo start          # then scan the QR code with Expo Go (Android or iPhone)
npx expo start --web    # or open the checker in a browser
```

The web build is also published at **https://arnav-yadav.github.io/kasauti/** after every push to `main` that passes CI.

```bash
npm test                # 223 tests: rules engine, golden set, blind probes, screen flows
npm run typecheck
npm run lint
```

Scan & Pay needs a real phone with a camera and a UPI app installed. On iPhone, whether UPI apps accept `upi://` links from another app is not yet confirmed.

## Project layout

```
src/
  app/          Expo Router screens: Check, Scan & Pay, History, Verdict, Pause, Story, Help
  core/         the rules engine, pure TypeScript with no React Native imports
    upi/        upi:// links and @valid handle parsing
    signals/    normaliser, phrase lists, extractors
    rules/      rules as typed data, with weights and severities
    copy/       reason text in English, Hinglish and Hindi
    __fixtures__/  golden set and the blind probes
  state/        language, history and the in-memory hand-off between screens
  ui/           Stone theme, components, interface strings, story cards
docs/PLAN.md    the build plan and progress notes
```

**Design.** The theme is called Stone, after the name: a *kasauti* is the black touchstone a jeweller rubs gold on to test it. Dark matte surfaces stand for the stone, and one gold streak is the only accent colour. The verdict lands as a stamp, and buttons that commit you to something sink when pressed. Type is IBM Plex Sans Devanagari, which covers Latin, Devanagari and ₹ in one family, with IBM Plex Mono for amounts and UPI IDs.

## Roadmap

| | Scope | Status |
|---|---|---|
| **M1** | Rules engine, Check, Scan & Pay, the pause, story cards, history, three languages, web build | Built; phone testing next |
| **M2** | Share a message or screenshot straight from WhatsApp (Android); journey record so risk builds over several steps; reading your own payment notifications (Android, opt-in); bundled SEBI register if SEBI permits | Sharing and journey built, phone testing next; the rest planned |
| **M3** | A small on-device language model that can only *add* evidence to the rules, never decide alone | Planned |

## Limits

- It is an independent tool and can be wrong. It is not advice, and Kasauti is not SEBI, NPCI, RBI or a bank.
- The Hindi and Hinglish copy is a draft and still needs a native speaker's review.
- Crypto purchases fall outside SEBI's rules, so the `@valid` check does not apply to them.

> [!NOTE]
> Loss figures come from news reports of I4C and NCRP data, and totals differ by source. The `@valid` rule is from SEBI's circular of 11 June 2025, live since 1 October 2025.

Released under the [MIT licence](LICENSE).

---

<p align="center"><sub><b>Kasauti</b> (कसौटी): the touchstone used to test whether gold is real.</sub></p>
