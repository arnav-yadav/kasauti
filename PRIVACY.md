# Privacy

Kasauti checks messages and payment details that are often private, so it is built to keep them on your phone. This page says exactly what the app reads, what it keeps and what it sends. It describes the app as it is in this repository today (milestone 1).

**In short:** there is no Kasauti server, no account, no analytics and no tracking. Messages are checked on your phone and are never saved.

## What Kasauti reads

| What | When | Where it goes |
|---|---|---|
| Text you paste or type on Check | When you tap Check | Checked on the phone by the rules engine. Not saved. |
| Your clipboard | Only when you tap **Paste** | Copied into the text box. Nothing is read in the background. |
| The camera | Only on Scan & Pay, after you allow it, and only while that tab is open | QR codes are decoded on the phone. No photos or video are kept. |
| A scanned UPI QR code | When the camera sees one | Checked on the phone. If you choose to pay, the payment link is passed to your UPI app. |

Kasauti does not read your SMS, notifications, contacts, location or other apps. Reading your own payment notifications is a planned, opt-in feature for Android (milestone 2); this page will be updated before it ships.

## What Kasauti keeps on your phone

| What | Why | How long |
|---|---|---|
| Your language choice | So the app opens in your language | Until you change it or uninstall |
| Whether you have seen the welcome screen | So it only shows once | Until you uninstall |
| History of recent checks: the verdict, the date and time, whether it came from a message or a QR code, the UPI IDs found, the amount (from a payment link) and the names of the rules that fired | So you can look back at what you checked | 30 days, and at most 20 checks. **Delete all** on the History tab removes it at once. |

**The message text itself is never stored**, not in history and not anywhere else. Between screens it is held in memory only, and it is never put in a URL, so on the web version it does not end up in your browser history.

This data stays in the app's own storage on your phone (or in your browser's site storage on the web version). Kasauti never uploads it.

## What leaves your phone

Only what you choose to open:

- **Links you tap**, such as SEBI Check, cybercrime.gov.in, Chakshu, SEBI SCORES and RBI Sachet, open in your browser. Those sites have their own privacy policies.
- **"Call 1930"** opens your phone's dialler.
- **Paying** hands the UPI payment link to the UPI app you pick. Kasauti does not see or handle the payment after that.
- **Read aloud** uses your phone's built-in text-to-speech. Kasauti passes the verdict text to it; depending on the speech engine your phone uses, the engine may process that text itself.

The app makes no network requests of its own. Its fonts are bundled with the app.

## The web version

The web build is a static site, published at https://arnav-yadav.github.io/kasauti/ on GitHub Pages. GitHub, as the host, can see ordinary web-server logs (such as your IP address and the pages loaded), as with any website; see [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). The app adds no analytics or cookies, and checks still run in your browser.

## Developer tools

When you run Kasauti from source in development (for example with `npx expo start` and Expo Go), your phone connects to your own development server on your computer. That is part of the Expo developer tooling, not something the app does once built.

## Children

Kasauti is not aimed at children and collects no personal accounts or profiles from anyone.

## Changes

If what the app reads, keeps or sends changes, this page will change in the same commit. The history of this file on GitHub shows every change.

## Questions

Open an issue on the [GitHub repository](https://github.com/arnav-yadav/kasauti/issues).
