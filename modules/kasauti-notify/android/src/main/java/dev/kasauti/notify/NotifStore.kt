package dev.kasauti.notify

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** Which apps Kasauti listens to, and the on-phone store for the logging-only test build. */
object NotifStore {
  /** UPI apps. Everything they post is a candidate. */
  val UPI_APPS = linkedMapOf(
    "com.google.android.apps.nbu.paisa.user" to "Google Pay",
    "com.phonepe.app" to "PhonePe",
    "net.one97.paytm" to "Paytm",
    "in.org.npci.upiapp" to "BHIM",
    "com.dreamplug.androidapp" to "CRED",
    "in.amazon.mShop.android.shopping" to "Amazon Pay",
  )

  /** SMS apps. Only notifications from bank-style senders are kept. */
  val SMS_APPS = linkedMapOf(
    "com.google.android.apps.messaging" to "Google Messages",
    "com.android.mms" to "Messages",
    "com.samsung.android.messaging" to "Samsung Messages",
  )

  /** DLT sender IDs such as AD-HDFCBK or JM-SBIUPI-S. Contact names and phone numbers don't match. */
  private val BANK_SENDER = Regex("^[A-Z]{2}-[A-Z0-9]{4,9}(-[A-Z])?$")

  fun isBankSender(title: String?): Boolean = title != null && BANK_SENDER.matches(title.trim())

  private const val PREFS = "kasauti.notify"
  private const val MAX_ENTRIES = 300
  private val lock = Any()

  fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun isLogging(ctx: Context) = prefs(ctx).getBoolean("logging", false)

  fun setLogging(ctx: Context, on: Boolean) {
    prefs(ctx).edit().putBoolean("logging", on).apply()
  }

  private fun logFile(ctx: Context) = File(ctx.filesDir, "kasauti-notification-log.json")

  fun readLog(ctx: Context): JSONArray = synchronized(lock) {
    val f = logFile(ctx)
    if (!f.exists()) return JSONArray()
    try { JSONArray(f.readText()) } catch (e: Exception) { JSONArray() }
  }

  /** Adds an entry unless the same text was logged recently (apps re-post notifications as they update). */
  fun append(ctx: Context, entry: JSONObject) = synchronized(lock) {
    val log = readLog(ctx)
    val sig = signature(entry)
    for (i in maxOf(0, log.length() - 50) until log.length()) {
      if (signature(log.getJSONObject(i)) == sig) return
    }
    log.put(entry)
    val trimmed = if (log.length() > MAX_ENTRIES) {
      JSONArray().also { out -> for (i in log.length() - MAX_ENTRIES until log.length()) out.put(log.get(i)) }
    } else log
    logFile(ctx).writeText(trimmed.toString())
  }

  private fun signature(e: JSONObject) =
    listOf("pkg", "title", "text", "bigText").joinToString("\u0000") { e.optString(it) }

  fun clear(ctx: Context) = synchronized(lock) {
    logFile(ctx).delete()
    prefs(ctx).edit().remove("droppedSms").remove("otherApps").apply()
  }

  fun markSeen(ctx: Context) {
    prefs(ctx).edit().putLong("lastSeenAt", System.currentTimeMillis()).apply()
  }

  fun countDroppedSms(ctx: Context) {
    val p = prefs(ctx)
    p.edit().putInt("droppedSms", p.getInt("droppedSms", 0) + 1).apply()
  }

  /** Package names only (never content), to find which SMS app this phone uses. */
  fun countOtherApp(ctx: Context, pkg: String) = synchronized(lock) {
    val p = prefs(ctx)
    val o = try { JSONObject(p.getString("otherApps", "{}") ?: "{}") } catch (e: Exception) { JSONObject() }
    o.put(pkg, o.optInt(pkg, 0) + 1)
    p.edit().putString("otherApps", o.toString()).apply()
  }
}
