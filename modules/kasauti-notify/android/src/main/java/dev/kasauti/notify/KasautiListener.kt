package dev.kasauti.notify

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import org.json.JSONObject

/**
 * Logging-only stage: keeps allow-listed payment notifications on the phone, and only while
 * logging is switched on in the test build. Everything else is dropped without reading its text.
 */
class KasautiListener : NotificationListenerService() {
  override fun onNotificationPosted(sbn: StatusBarNotification) {
    val ctx = applicationContext
    val pkg = sbn.packageName ?: return
    if (pkg == ctx.packageName) return
    if (!NotifStore.isLogging(ctx)) return

    val isUpi = pkg in NotifStore.UPI_APPS
    val isSms = pkg in NotifStore.SMS_APPS
    if (!isUpi && !isSms) {
      NotifStore.countOtherApp(ctx, pkg)
      return
    }
    val n = sbn.notification ?: return
    if (n.flags and Notification.FLAG_GROUP_SUMMARY != 0) return
    val extras = n.extras ?: return
    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()
    if (isSms && !NotifStore.isBankSender(title)) {
      NotifStore.countDroppedSms(ctx)
      return
    }
    NotifStore.markSeen(ctx)
    val lines = extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)?.joinToString("\n")
    val entry = JSONObject()
      .put("at", sbn.postTime)
      .put("pkg", pkg)
      .put("app", NotifStore.UPI_APPS[pkg] ?: NotifStore.SMS_APPS[pkg])
      .put("title", title)
      .put("text", extras.getCharSequence(Notification.EXTRA_TEXT)?.toString())
      .put("bigText", extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString())
      .put("subText", extras.getCharSequence(Notification.EXTRA_SUB_TEXT)?.toString())
      .put("lines", lines)
      .put("category", n.category)
    NotifStore.append(ctx, entry)
  }

  override fun onListenerConnected() {
    NotifStore.prefs(applicationContext).edit()
      .putLong("connectedAt", System.currentTimeMillis()).apply()
  }
}
