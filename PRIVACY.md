# Privacy

Kasauti checks messages and payment details that are often private, so it is built to keep them on your phone. This page says exactly what the app reads, what it keeps and what it sends. It describes the app as it is in this repository today (milestone 1, plus sharing into Kasauti on Android from milestone 2).

**In short:** there is no Kasauti server, no account, no analytics and no tracking. Messages are checked on your phone and are never saved.

## What Kasauti reads

| What | When | Where it goes |
|---|---|---|
| Text you paste or type on Check | When you tap Check | Checked on the phone by the rules engine. Not saved. |
| Your clipboard | Only when you tap **Paste** | Copied into the text box. Nothing is read in the background. |
| A SEBI registration number in a result | Only when you tap **Copy number** | Written to your clipboard so you can search SEBI's list. Kasauti doesn't read it back. |
| The camera | Only on Scan & Pay, after you allow it, and only while that tab is open | QR codes are decoded on the phone. No photos or video are kept. |
| A scanned UPI QR code | When the camera sees one | Checked on the phone. If you choose to pay, the payment link is passed to your UPI app. |
| A message you share to Kasauti (Android) | When you pick Kasauti in another app's share menu | Checked on the phone like a pasted message. Not saved. Shared links are **not** opened or fetched. |
| A screenshot you share to Kasauti (Android) | When you share an image to Kasauti | Its text is read on the phone by Google's ML Kit text recognizer, using a model bundled in the app. The text is then checked like a message. The image is not copied, uploaded or kept, and the share is cleared once it has been read. |

Kasauti does not read your SMS, notifications, contacts, location, photo library or other apps. It only sees what you choose to share to it. Reading your own payment notifications is a planned, opt-in feature for Android (milestone 2); this page will be updated before it ships.

## What Kasauti keeps on your phone

| What | Why | How long |
|---|---|---|
| Your language choice | So the app opens in your language | Until you change it or uninstall |
| Whether you have seen the welcome screen | So it only shows once | Until you uninstall |
| History of recent checks: the verdict, the date and time, whether it came from a message or a QR code, the UPI IDs found, the amount (from a payment link) the names of the rules that fired and how serious each was. Opening a past check shows this again, without the message | So you can look back at what you checked | 30 days, and at most 20 checks. **Delete all** on the History tab removes it at once. |

**History also links your checks.** If a payment you check goes to a UPI ID that was in an earlier scam message, or follows an investment pitch you checked in the last two weeks, the verdict says so. This uses only the History above (times, rule names and UPI IDs) and nothing new is stored. **Delete all** clears it too.

**The message text itself is never stored**, not in history and not anywhere else. Between screens it is held in memory only, and it is never put in a URL, so on the web version it does not end up in your browser history.

This data stays in the app's own storage on your phone (or in your browser's site storage on the web version). Kasauti never uploads it.

## What leaves your phone

Only what you choose to open:

- **Links you tap**, such as SEBI Check, cybercrime.gov.in, Chakshu, SEBI SCORES and RBI Sachet, open in your browser. Those sites have their own privacy policies.
- **Ask family** opens your phone's share menu (or copies the text) with a short message asking someone to call you. It says what Kasauti found and at most one reason. It never includes the message you checked, a UPI ID, a name or an amount, and you see the exact text first. The app you pick then handles it.
- **"Call 1930"** opens your phone's dialler.
- **Paying** hands the UPI payment link to the UPI app you pick. Kasauti does not see or handle the payment after that.
- **Read aloud** uses your phone's built-in text-to-speech. Kasauti passes the verdict text to it; depending on the speech engine your phone uses, the engine may process that text itself.

Kasauti's own code makes no network requests. Its fonts are bundled with the app.

**Google ML Kit (Android, screenshot reading).** The text recognizer runs entirely on the phone, and the image and its text are not sent anywhere. Google's ML Kit terms say the library itself may contact Google to send usage and performance metrics (such as device and app details and how long recognition took) and to check for updates. See [ML Kit's data disclosure](https://developers.google.com/ml-kit/android-data-disclosure).

## The web version

The web build is a static site, published at https://arnav-yadav.github.io/kasauti/ on GitHub Pages. GitHub, as the host, can see ordinary web-server logs (such as your IP address and the pages loaded), as with any website; see [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). The app adds no analytics or cookies, and checks still run in your browser.

## Developer tools

When you run Kasauti from source in development (for example with `npx expo start` and Expo Go), your phone connects to your own development server on your computer. That is part of the Expo developer tooling, not something the app does once built.

**Notification log (test builds only).** Builds made with the `logging` EAS profile add a test screen for planning payment alerts. It does nothing until you grant Kasauti notification access in Android settings **and** tap Start logging. While logging is on, Kasauti saves the full text of notifications from Google Pay, PhonePe, Paytm, BHIM, CRED and Amazon Pay, and of SMS notifications from bank-style senders (such as `AD-HDFCBK`), in the app's private storage on the phone. Other SMS are counted but not read or saved. For other apps, only the app's package name and a count are kept. Nothing is uploaded; the log leaves the phone only if you tap Export and pick where to send it. Clear log deletes it. Regular builds don't include this screen.

## Children

Kasauti is not aimed at children and collects no personal accounts or profiles from anyone.

## Changes

If what the app reads, keeps or sends changes, this page will change in the same commit. The history of this file on GitHub shows every change.

## Questions

Open an issue on the [GitHub repository](https://github.com/arnav-yadav/kasauti/issues).
