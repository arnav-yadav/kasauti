# Kasauti build plan

Agreed on 23 Dec 2026 after three rounds of planning. Kasauti started as an iQOO Builders Cup 2026 idea and is now a personal project. One person builds it.

## What it is

Kasauti checks an investment payment before you pay. You paste a message or scan a UPI QR code. Kasauti gives one of three verdicts and says why, in English, हिंदी or Hinglish. Rules decide the verdict. A language model, added later, can only add evidence to the rules.

| Verdict | Meaning | Look |
|---|---|---|
| Matches SEBI format | The payee is a well-formed SEBI `@valid` UPI ID (later: also found in the bundled SEBI register, with its date) and nothing else is wrong | green, shield icon |
| Can't tell | Nothing proves it is safe. This is not a "safe" verdict | amber; `!` with warning signs (same 3 s hold as red), `?` otherwise |
| Likely scam | One or more serious warning signs | red, stop icon, "Don't pay yet", hold for 3 s to continue |

Kasauti never says "verified". No public list of `@valid` IDs exists, and SEBI Check has no API, so every verdict links to SEBI Check for the final answer.

## Platform

- One Expo (React Native) codebase in TypeScript strict mode.
- **Android:** the full app. **Web:** the checker. **iOS:** the checker only, as best effort.
- **Test devices:** Realme 7 (Android) for the full app and the ₹1 QR test; iPhone 17 for the checker in Expo Go.
- **Node:** Expo SDK 58 needs Node 22.13+ or 24.3+.

## Milestones

| | Scope | Runs in | Done when |
|---|---|---|---|
| **M1** | Rules engine in `core/`; Check (paste text or a UPI ID); Scan & Pay (scan a QR, check it, pause, hand off to the UPI app); History; three languages; web export | Expo Go and the web | Golden set passes (≥ 90% of scams flagged, no genuine message flagged); app runs in Expo Go and as a web export; ₹1 QR test on the Realme 7 works |
| **M2** | Share a message from WhatsApp into Kasauti; journey record (risk rises over several steps); experimental reading of payment notifications; bundled SEBI register, if SEBI gives permission | Development build (EAS cloud) | A shared message gets a verdict on the phone; a 3-step scripted sequence raises the risk |
| **M3** | On-device language model (react-native-executorch, Qwen3 0.6B or 1.7B) that only adds evidence | Development build | The model adds evidence in under 3 s on the phone; golden-set recall improves with no new false alarms |

## Architecture

> **As built:** everything lives under `src/`. The screens are in `src/app/`, the engine in `src/core/`, and state in `src/state/`. `src/ui/` holds the theme, components, strings and story cards, in place of separate `components/`, `features/` and `theme/` folders. The README's project layout is current. The sketch below is the original plan.

```
app/            Expo Router screens (tabs: Check, Scan & Pay, History; Verdict screen)
components/     shared UI
features/       check, safepay, (M2) guardian
core/           pure TypeScript engine; no react-native imports (enforced by a lint rule)
  upi/          parse upi:// URIs and @valid handles
  signals/      phrase lists, normaliser, extractors -> typed signals
  rules/        rules as typed data: when -> weight or hard flag, reason key
  verdict/      signals + rules -> verdict and fired reasons
  copy/         reason templates in en / hi / hinglish
  __fixtures__/ golden set
data/           (M2) bundled lists with source and date; SOURCES.md
theme/          tokens
docs/           PLAN.md, idea.md (the original pitch)
```

- **Rules engine:** extractors turn text into signals, and rules turn signals into a verdict. A hard flag means Likely scam. A score separates Likely scam from Can't tell. The green verdict needs a valid payee and no flags.
- **Verdict screen:** shows which rules fired.
- **Explanations:** template strings with slots in three languages. A missing translation fails CI.
- **Storage:** AsyncStorage in M1 (settings and the last 20 checks); expo-sqlite in M2.
- **State:** React state and context. Zustand only if the M2 journey record needs it.

## Facts the rules use (checked 23 Dec 2026)

- **`@valid` handle format:** `<name>.<suffix>@valid<bank>`. The 10 suffixes are brk, bti, dp, ra, ia, invit, mf, pms, sreit and reit (SEBI circular of 11 Jun 2025; live since 1 Oct 2025). The handle is NPCI-allocated, uses MCC 6211, and has a ₹5 lakh daily cap.
  - Only `validhdfc` and `validicici` are confirmed bank parts. Don't hard-code other banks.
- **A missing `@valid` is a warning, not proof.** It is still optional for investors, and many advisers don't have one yet.
- **SEBI registration number patterns:** INA (adviser), INH (research analyst), INZ (broker) and others.
- **Data use:**
  - SEBI material may be reused with permission (ask by email) and with credit.
  - NSE terms appear to forbid redistribution and scraping, so no NSE data is used.
  - M1 uses format rules only, so it needs no data and no permission.

## Testing

- jest-expo (Jest 30). `core/` gets fast unit tests.
- **Golden set:** about 60 labelled cases in English, Hinglish and Hindi.
  - It covers scam pitches, genuine broker messages, UPI URIs, and `@valid` and non-`@valid` handles.
  - It is a regression gate, not a public accuracy claim.
- React Native Testing Library smoke tests for the screens.
- **CI** (GitHub Actions): `tsc --noEmit`, eslint, jest, and the missing-translation check.

## Privacy

- Nothing leaves the phone. Only verdicts, payee handles and derived signals are stored. Full message text is stored only if the user saves a case.
- History is kept for 30 days and can be wiped with one tap.
- No analytics and no crash reporter.
- Family alerts are messages the user sends from the share sheet.
- Details go in `PRIVACY.md`.

## Safety copy

- **On every verdict:** "Independent tool, can be wrong. Not advice."
- **Full disclaimer:** Kasauti is not SEBI, NPCI, RBI or a bank.
- **A "Got scammed?" sheet:**
  - call 1930;
  - cybercrime.gov.in;
  - Sanchar Saathi Chakshu for calls and messages;
  - SEBI SCORES for a registered entity;
  - RBI Sachet for an unregistered scheme.
- No SEBI, NPCI, UPI or bank logos. Describe the `@valid` icon in words.

## Repo

- MIT licence for the code. Fonts and data keep their own licences.
- **Commits:** straight to `main`, under the owner's name only, with no co-author lines. Push only when the owner says so.
- **README:** rewritten for the app as built (25 Dec). The banner no longer claims on-device AI; that returns with M3. The original hackathon pitch is in the git history (commit 1ff7790) rather than `docs/idea.md`.
- **Web checker:** live at https://arnav-yadav.github.io/kasauti/. CI publishes it after every push to `main` that passes the checks.

## Design (decided 25 Dec 2026)

- **Direction: Stone.** A *kasauti* is the jeweller's black touchstone, so the app is the stone:
  - dark matte surfaces;
  - one gold streak as the only accent;
  - the verdict lands as a hallmark-style stamp;
  - square geometry (6 px cards, 4 px buttons).
  - Chosen over a CRED-like "Pop" direction to stay its own look. No BIS hallmark logo or look-alike, and no CRED branding.
- **Dark only for now**, at the owner's request ("more premium"). All colours live in `src/ui/theme.ts`, so a light mode can be added if testers find dark hard to read.
- **Type:** IBM Plex Sans Devanagari (it carries Latin, Devanagari and ₹ in one family) at 400/600, with IBM Plex Mono for amounts and UPI IDs.
- **Motion:**
  - the streak draws across the verdict card;
  - the stamp lands;
  - a streak sweeps the QR viewfinder;
  - pressed buttons sink onto a gold edge. Only the commit actions get this: Check, Open UPI app, Allow camera, Call 1930.
  - All of it is off when the phone's reduce-motion setting is on.
- **Still fixed:** verdicts always use colour + icon + words; type is at least 17 pt; tap targets are at least 48 dp.
- **Not built from the mockups:** the stone grain texture (needs an image asset).
- **Mockups:** Claude design canvas "Kasauti design directions" (Stone page) and the moodboard, both private to the owner.

## Open items

- Email SEBI for permission to bundle the intermediary lists (request drafted 26 Dec; the owner sends it through SEBI's feedback form).
- A native Hindi speaker should review the copy, including the pause screen and the story cards (`src/ui/stories.ts`).
- After phone testing, decide whether dark-only reads well for older users, or whether to add a light mode.
- Check whether `Linking.openURL("upi://…")` shows the app chooser on the Realme 7.
- Check whether UPI apps on iOS handle `upi://`.

## Progress and next steps

**Done (23 Dec 2026):**
- Expo SDK 58 project (Node 26), Jest 30 with jest-expo.
- `src/core/` rules engine:
  - UPI ID and `upi://` parsers.
  - `@valid` and look-alike detection, including handles one edit away from "valid" and SEBI suffixes on ordinary bank handles.
  - Phrase lists in English, Hinglish and Hindi.
  - Rules and verdicts.
  - Explanation copy in all three languages.
- 79 tests pass, including a 58-case golden set. Every scam case is caught, with no false alarms.
- **Caveat:** I wrote the golden set myself, so it is not an independent test.

**Done (second sitting, 23 Dec 2026):**
- **Independent probes.** Two separate agents wrote unseen messages without seeing the engine.
  - Probe 1 (100 messages): 44% of scams caught at first, 3 false alarms. After fixing general patterns: 92%, no false alarms.
  - Probe 2 (80 new messages, run blind after those fixes): **67.5% of scams caught (27/40), 1 false alarm**. This is the honest accuracy figure. After fixing again, all pass.
  - Both are now regression sets in `src/core/__fixtures__/`. The next accuracy claim needs a third blind probe.
  - Known limit: early "grooming" messages with no payment ask (a stranger's insider tip, a study-group invite) come out Can't tell. The M2 journey record is meant for these.
- **Engine fixes:** unknown bank after `@valid` (`@validhdfcbank`) is a look-alike; words inside UPI links (payee name, note) are read; "invest X, earn Y" promises, amounts in words, emoji separators and spaced-out letters; looser fee-before-withdrawal; recovery-fee and prize-fee scams; securities MCC 6211 on a non-@valid ID; bank FD "guaranteed" and a fund's past return no longer flagged.
- **Screens (plain styling):** Check, Scan & Pay, History (30 days, last 20, two-tap delete), Verdict (reasons, read aloud, SEBI Check, Safe Pay with a 3-second hold on Likely scam), "Got scammed?" sheet, language switch saved on the phone.
  - Message text goes to the Verdict screen in memory, never in the URL, so it can't leak into web history.
  - History stores verdict, UPI IDs and reason keys only, never the message.
- 85 tests pass (engine, golden set, both probes, 4 screen tests); typecheck and lint are clean; the web export builds and works in Chrome.
- Not done yet: the one onboarding screen; a localised header title; the phone tests.

**Done (third sitting, 25–26 Dec 2026):**
- **Design pass.** After the first four directions were rejected as generic, the work went to research (real fintech apps plus the inspiration list), then a moodboard, then Stone. Mockups of nine screens came first, and then the design was applied to the app. See the Design section above.
- **New screens:**
  - **Pause:** holding "pay anyway" on a Likely scam verdict no longer opens the UPI app. It asks *"Is someone telling you what to tap right now?"* "No" unlocks Continue. "Yes" hides Continue and shows "Stop here" with Call 1930.
  - **How this scam works:** four 3-card stories (fake profits, recovery fee, prize fee, fake SEBI ID), picked from the verdict's reasons, in all three languages. Some cards show a small mock of what the victim sees.
- **Repo, all pushed to GitHub** (owner's go-ahead each time):
  - README rewritten with screenshots;
  - banner taglines updated;
  - MIT `LICENSE`;
  - `PRIVACY.md` written from what the code actually does.
- **CI** (`.github/workflows/ci.yml`): typecheck, lint, tests and a web build on every push and pull request.
  - On a cold run the screen tests compile the whole app inside the test (about 2 minutes), so the config adds a 240 s test timeout, a cached Jest transform directory, and 2 workers. A cold run takes about 78 s.
- **GitHub Pages:** `app.config.js` sets `experiments.baseUrl` from `EXPO_BASE_URL`, used only by the Pages build. The live site was tested end to end, including the 3-second hold, the pause and the stories.
- 93 tests pass (engine, golden set, both probes, 7 screen-flow tests including first launch, story selection and copy coverage).
- **Still not done:**
  - a native Hindi speaker's review of the new pause, story and welcome copy;
  - anything on a real phone.

**Next, in order** (rough sizes; each is one sitting):
1. ~~**Independent probe**~~ (done, see above): a separate agent writes about 100 unseen messages (scam and genuine, three languages). Fix the misses without breaking the golden set, then repeat once.
2. ~~**Screens**~~ (done, plain styling; onboarding screen still to add):
   - Replace the template screens with Check, Scan & Pay, History and Verdict, plus the "Got scammed?" sheet and the language switch.
   - AsyncStorage history, with a 30-day limit and a wipe button.
   - Plain styling, so the design pass can restyle it.
3. **Try on phones (needs the owner):**
   - Expo Go on the iPhone 17 and the Realme 7.
   - The ₹1 QR test on the Realme 7.
   - Note what `openURL("upi://…")` does on each.
4. ~~**Design pass**~~ (done: Stone, applied 25 Dec; see the Design section). Original plan:
   - `mobile-app-ui-design` for layout;
   - `react-native-design` for implementation;
   - `impeccable` for critique and polish;
   - `design-taste-frontend` for the web build.
   - The owner picks one direction, which is then applied.
5. ~~**Repo**~~ (done 25–26 Dec, except the `core/` lint rule): README, `PRIVACY.md`, MIT `LICENSE`, CI and GitHub Pages, all pushed.
6. ~~**Small leftovers**~~ (done 26 Dec):
   - **Onboarding:** a welcome screen on first launch, with the language switch, three plain points (what to paste, never "verified", nothing leaves the phone) and Start. It shows once; the flag is saved on the phone.
   - **Localised header titles:** already done with the Stone pass (for example "नतीजा" on Verdict).
   - **`core/` lint rule:** `no-restricted-imports` in `eslint.config.js` blocks React, React Native, Expo and `@/` app imports in `src/core/`.
   - **Stone grain texture:** still waiting on phone testing, as planned.
7. **M2, step 1: share into Kasauti (started 26 Dec).** Decisions agreed with the owner:
   - **Android first.** The iOS share extension needs an App Group, which very likely needs a paid Apple Developer account, so it waits.
   - **Text, links and screenshots.**
   - **Straight to the verdict;** History marks it "Shared message" or "Screenshot".
   - **EAS cloud builds** on the owner's personal Expo account (`@arnavyadav02/kasauti`); `eas.json` has `development` and `preview` (standalone APK) profiles.

   Built:
   - `expo-sharing` (SDK 58, experimental) with Android share filters for `text/plain` and `image/*`. The share opens `kasauti://expo-sharing`, which is the route `src/app/expo-sharing.tsx`.
   - It reads the **raw** payloads only. Expo's `useIncomingShare` hook resolves them, which would fetch shared scam links over the network.
   - Screenshots are read by a local Expo module, `modules/kasauti-ocr` (Kotlin, ML Kit's bundled Devanagari model, which also reads Latin). It loads optionally, so Expo Go, the web build and the tests still work; without it the screen explains what to do instead.
   - The share is cleared after reading. The text then lives only in memory, like a pasted message.
   - `PRIVACY.md` covers sharing and ML Kit's own usage metrics.
   - 96 tests pass, including three share-flow tests (text, screenshot, no OCR).
   - Since `expo-dev-client` was added, use `npx expo start --go` to keep using Expo Go on the iPhone.

   - **First EAS build (26 Dec):** the preview APK built cleanly, including the Kotlin OCR module. It's 160 MB because a universal APK carries all four CPU types; a store build (AAB) splits them.

   Next: on the Realme 7, share a real WhatsApp message and screenshot (English and Hindi), and note OCR quality and speed. The logging APK includes the share flow too, so one install covers both tests.

   **M2, step 2: journey record (26 Dec).** Built in `src/core/journey.ts`, using only what History already keeps (time, reason keys, UPI IDs). Nothing new is stored, and Delete all clears it.
   - `journey_same_payee` (warn 3): the payee was in a message checked in the last 14 days that showed scam signs. Enough for Likely scam on its own.
   - `journey_pitch` (warn 2, or 3 after two or more pitches): paying a non-`@valid` ID after an investment pitch. One pitch shows a warning without flipping the verdict, so paying a friend isn't flagged.
   - Never applied to a well-formed `@valid` payee, or when the current message is itself the pitch.
   - The Verdict screen reads History before judging, and each check remembers its History entry, so reopening it neither saves it twice nor counts it in its own journey.
   - Done-criterion met in tests: a 3-step scripted sequence (tips group, then guaranteed returns, then a payment to an ordinary ID) goes from Can't tell to Likely scam.
   - Still to do in M2: reading payment notifications (opt-in, Android), and the SEBI register (waiting on SEBI's permission).

   **M2, step 3: payment alerts (planned 26 Dec, two rounds with a second-opinion agent).** Kasauti reads payment notifications on Android, only after the owner opts in, and warns when a payment goes to a UPI ID from a recent pitch. Decisions:
   - **Payments only.** UPI apps (Google Pay, PhonePe, Paytm, BHIM, CRED, Amazon Pay) and bank SMS in the Messages app. Never WhatsApp or Telegram; messages still come in only by sharing.
   - **Allow-list**, visible in Settings with a switch per app. Every other app's notifications are dropped unread. For the Messages app, Kotlin keeps only bank-style senders (`AD-HDFCBK`, `JM-SBIUPI-S`) and drops the rest before reading the text.
   - **Alerts only on risk:** (1) a payment to a UPI ID that was in a recent pitch; (2) a merchant payment request from an ID already flagged in History. No alerts for unknown IDs (almost every ID is unknown) and no "fee before withdrawal" (that's pitch wording, not payment wording).
   - **Wording:** payments have already gone, so the alert leads with "Don't send more", then call your bank and 1930. A payment request comes before the money moves, so it says "Don't approve this".
   - **Exact UPI IDs only.** No matching on payee names.
   - **Keeps nothing** from notifications that don't alert. An alert saves what History keeps (UPI ID, reason codes, time) plus a rough amount, marked "From a payment alert".
   - **Watch-list:** History holds only 20 items, so a separate small list keeps UPI IDs from pitch or flagged checks, each with an expiry (14 days). No message text. Delete all clears it.
   - **Where checking runs:** when History changes, JS writes the watch-list for Kotlin. Kotlin filters by app and sender, pulls out the UPI ID and amount, looks the ID up and posts the alert. Tapping the alert opens the app, which runs the full rules. No Headless JS; the rules stay in one place.
   - **Opt-in:** off by default; a Settings switch shows an explanation screen first (what it reads, what it ignores, nothing leaves the phone, how to turn off), then Android's access page. Never on first launch. Then a Realme battery checklist.
   - **Details:** ignore Kasauti's own notifications; one alert when the UPI app and bank SMS report the same payment; a health line ("Last payment notification seen: 2 days ago"); iPhone shows "Payment alerts are Android only".
   - **Play Store:** sideloaded APK for now. The explanation screen follows Play's prominent-disclosure rules anyway; paperwork waits.

   **Order of work, with a go/no-go gate:**
   1. **Logging-only build** (owner's phone only): the listener, allow-list and sender filter, saving the raw allow-listed notifications in app-private storage, with a log screen to read, export and clear them. Only in builds made with the `logging` EAS profile; never in a shared build.
   2. **A week of real payments** on the Realme 7.
   3. **Go/no-go:** (a) do real payment notifications contain the UPI ID, not only a name? (b) did the listener survive 7 days on ColorOS without reopening the app? If (a) fails, shelve the feature and move on to the SEBI register or the share flow.
   4. **Only if both pass:** watch-list, matching, alerts, explanation screen, battery checklist, privacy notes, tests.

   **Progress (26 Dec):**
   - **Step 1 built.** `modules/kasauti-notify` (Kotlin): a `NotificationListenerService`, the UPI-app allow-list, and the bank-sender filter for Google Messages, `com.android.mms` and Samsung Messages.
     - Other SMS are counted, not read. Other apps keep only the package name and a count, to find the Realme's real Messages package.
     - Repeat posts are saved once; at most 300 entries, in app-private storage.
   - **Log screen** (`src/app/notif-log.tsx`, English only): access state, logging switch, last payment notification, listener connected, the saved entries, Export (share menu) and Clear (two taps), plus the Realme battery steps.
     - It appears only when `EXPO_PUBLIC_NOTIF_LOG=1`, which only the `logging` EAS profile sets. Linked from Check, under "Got scammed?".
   - **Builds (26 Dec):** a preview APK with the journey record, and a `logging` APK, both built cleanly on EAS. The logging build proves the listener's Kotlin compiles.
   - `PRIVACY.md` describes the test log. 106 tests pass, including a log-screen test.
   - **Current logging APK (27 Dec, from `20facb4`):** EAS build `41317655`, on the owner's Expo account. No download link here, because this repo is public and logging builds are for the owner's phone only.
     - Has Copy number and the History fix. It replaces both earlier logging APKs (26 Dec, and 27 Dec from `c9b1d5d`), and should install over them and keep History and the log. Not yet tried on a phone.
   - **Guard:** regular builds turn notification logging off at launch, so installing one over a logging build stops the log.
   - **Waiting on the owner:** install the current logging APK on the Realme 7; grant access; set the battery options; Start logging; a week of real payments; then export the log for the go/no-go check.
   - **First thing to report:** whether "Listener connected" shows a time after access is granted. "Never" means Android didn't start the listener.
   **M2, step 4: SEBI register (planned 26 Dec with a research agent and a second-opinion agent).** SEBI's website policy allows reproduction only "after taking proper permission by sending a mail to us", so bundling the lists needs permission. The main risk is false reassurance: scam messages usually quote a *real* adviser's number, so "found" is what a scammer can always produce. The value is in the negative results. Decisions:
   - **Now, with no data:** when a message quotes a SEBI number, the verdict shows it with **Copy number** and a link to SEBI's own list for that prefix (INA → intmId 13, INH → 14, INP → 33, INZ → 30).
   - **Permission:** the owner sends the drafted request through SEBI's feedback form, asking for the reply by email. One follow-up after 4–6 weeks. Silence is not permission: then shelve it. Never fetch SEBI pages from users' phones instead.
   - **Before the reply, build only the engine:** number finding (spaces, dashes, O for 0), lookups, reasons and tests, against a made-up register whose numbers are all 9s. No new screens.
   - **Lists:** Investment Advisers, Research Analysts, stockbrokers (by INZ) and the cancelled/suspended list. PMS and DPs only if the same scraper handles them for free. No mutual funds.
   - **Fields:** name, registration number, status, and the list's "as on" date. No phone, email, address or contact person.
   - **How results count:** found is a note with weight 0 that never makes a verdict green, and always says to contact them only through SEBI's details. Inactive (cancelled, surrendered, suspended, expired) and a name mismatch are warnings of weight 3, on exact number matches only. Not found is weight 1 (never Likely scam on its own), and only a note once the snapshot is over 90 days old.
   - **No name search:** looking up "Ravi Kumar" finds the real adviser, and the impostor borrows the trust.
   - **Mistakes and terms:** a "Report a mistake" link (GitHub issue); fixes in the next release. The data carries SEBI's terms and credit in `data/SOURCES.md`, separate from MIT. No data in git before permission.
   - **Scraper:** the owner runs it by hand before each release, one page every 2 seconds, never from CI.

   **Progress (26 Dec):**
   - **Copy number** on the Verdict screen, with SEBI's list link per prefix, in three languages.
   - **Engine:** `src/core/register/register.ts` (`loadRegister`, `registerReasons`), five new reason keys with copy in three languages, and `checkWithJourney(input, past, now, register?)`. The app passes no register yet, so verdicts are unchanged.
   - Number finding now reads "INA 000 0123 45", dashes and the letter O for zero, without catching "in a 5000".
   - Name mismatch looks for capitalised Latin names within 80 characters of the number, and only when the registered name appears nowhere in the message.
   - Test register: `src/core/__fixtures__/register.ts` (all-9s numbers, invented names). 119 tests pass.
   - **Not built yet, on purpose:** the scraper's page-reading part. Writing it without looking at SEBI's real pages would be guesswork, so it waits until permission, when the pages can be studied. `data/sebi-register*.json` is in `.gitignore` as a guard.
   - **Waiting on the owner:** send the permission request to SEBI.
   - **Shipped (27 Dec):** pushed as `94f764f`; CI passed and the GitHub Pages site has Copy number. The current logging APK includes it; the 26 Dec preview APK doesn't.

   **Also done (27 Dec), pushed as `ad03334`, CI passed:**
   - **Walkthrough video** (about 89 s, silent, captioned), recorded from the web version: `docs/demo/walkthrough.mp4`, with a GIF preview in the README. It doesn't show the phone-only parts (sharing, screenshots, QR scanning); phone footage can be added later.
   - **History fix:** the screen no longer flashes "No checks yet" while saved checks load. It's on the live web version and in the current logging APK.
   - 120 tests pass.

   **Where M2 stands (27 Dec):**
   | Step | State | Next |
   |---|---|---|
   | 1. Share into Kasauti | Built; in both APKs | Owner tests on the Realme 7: a real WhatsApp message and screenshot, English and Hindi |
   | 2. Journey record | Built; in both APKs | Covered by the same phone test |
   | 3. Payment alerts | Current logging APK ready, not yet tried on a phone | Owner: a week of logging, then the go/no-go check |
   | 4. SEBI register | Copy number shipped; engine on test data | Owner sends the request to SEBI; the scraper and real data wait for permission |

   **Engine work (27–28 Dec):**
   - **Wrong colours fixed** (`b961547`): genuine bank and IPO notices no longer go red, and a scam message with an `@valid` ID no longer goes green.
   - **New scam families** (`28ed7f7`): digital arrest, pay-to-unlock jobs, fake KYC, OTP and screen-sharing requests, fake-brand links. Kasauti never calls a link safe.
   - **Blind results, first runs:** probe 3 caught 16 of 45 scams as red with 6 of 55 false reds. After the fixes, probe 4 caught 15 of 45 with 1 of 55 false. More rules cut false alarms but don't catch more new scams.

   **"Can't tell" split (28 Dec):** the verdict kind stays `cant_tell`; `doubt` says why.
   | Case | Stamp | Paying |
   |---|---|---|
   | Warning signs, below the red line | Warning signs | 3 s hold, then the pause |
   | Ordinary UPI ID, no warning signs | Unknown UPI ID | one tap |
   | No warning signs, no UPI ID | Can't tell | no payment to make |
   - Each has its own "What to do now" step, also read aloud. History shows the same stamp; older entries keep "Not verified".
   - An `@valid` ID next to a link or threat keeps "Not verified" and its own reason.

   **Small text model (planned 28 Dec with a second-opinion agent; not built).**
   - **Real messages first:** about 300 genuine and 100 scam (100 in total is a fine start), from the owner's phone and family who agree. They stay on the owner's computer, never in this repo. `scripts/clean_messages.py` replaces personal details, and the owner reads the result before it is used.
   - **Then** 600–800 varied practice messages, many as scam and genuine versions of the same situation. Near-duplicates are grouped, and a whole writer and scam family are held out.
   - **Model:** hashed words and letter groups with logistic regression, about 90 KB, run in plain TypeScript on the phone and the web.
   - **What it may do:** add an amber note, or turn a result red only together with another warning sign. Never red alone, never green, no percentages shown. `journey_pitch` doesn't count as the other sign at first.
   - **Pass mark, tested once on unseen real messages:** at most 1 extra false red and 6 unnecessary amber notes in 300 genuine; a red or a note on at least 15 percentage points more scams than the rules alone. Otherwise it is left out.
   - **Why real messages:** in the experiment the model alone caught 33 of 45 when trained on a similar AI-written set, and 23 of 45 without it.

   **Small fixes (28 Dec):** tab icons, drawn in the app (`src/ui/tab-icons.tsx`) because the icon package would add a 1 MB font; Help now puts "call your bank" right after 1930.

   **History opens (28 Dec):** tapping a check shows its result, reasons and next step as judged that day (`src/app/past.tsx`). History now also keeps how serious each reason was, still no message text, so the reasons use their own wording without quotes (`src/core/copy/past.ts`). No paying from there: the payment link isn't kept.

   **Ask family (28 Dec, planned with a second-opinion agent):** replaces the "family share card".
   - **It asks, it doesn't warn.** A red can be wrong, and a forwarded warning spreads the mistake. The text asks someone to call before the user pays.
   - **Plain text, not a picture,** through React Native's own Share, with Copy for browsers that have no share menu. A picture could pass for a certificate.
   - **Only on red and "Warning signs".** Any other shared result could be read as proof of safety. "Can't tell" shows "Call someone you trust before you pay" on screen instead.
   - **Never in it:** the message, UPI IDs, names, amounts or links. One reason, from its own list of sentences (`src/core/ask.ts`). Not on past checks.
   - **To test:** show both texts to 3–5 relatives and ask what they would do. If they wouldn't call, change the wording.

8. **Later (M2/M3):** see the milestones above.
