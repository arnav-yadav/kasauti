package dev.kasauti.notify

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.service.notification.NotificationListenerService
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject
import java.io.File

class KasautiNotifyModule : Module() {
  private val ctx: Context
    get() = appContext.reactContext ?: throw CodedException("ERR_NO_CONTEXT", "The app is not ready", null)

  private fun component() = ComponentName(ctx, KasautiListener::class.java)

  private fun granted(): Boolean {
    val enabled = Settings.Secure.getString(ctx.contentResolver, "enabled_notification_listeners") ?: return false
    val me = component()
    return enabled.split(":").mapNotNull { ComponentName.unflattenFromString(it) }.any { it == me }
  }

  override fun definition() = ModuleDefinition {
    Name("KasautiNotify")

    Function("getStatus") {
      val p = NotifStore.prefs(ctx)
      mapOf(
        "granted" to granted(),
        "logging" to NotifStore.isLogging(ctx),
        "lastSeenAt" to p.getLong("lastSeenAt", 0L).toDouble(),
        "connectedAt" to p.getLong("connectedAt", 0L).toDouble(),
        "droppedSms" to p.getInt("droppedSms", 0),
        "otherApps" to p.getString("otherApps", "{}"),
        "entries" to NotifStore.readLog(ctx).length(),
      )
    }

    Function("openAccessSettings") {
      val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      ctx.startActivity(intent)
    }

    Function("setLogging") { on: Boolean ->
      NotifStore.setLogging(ctx, on)
    }

    Function("requestRebind") {
      if (granted()) NotificationListenerService.requestRebind(component())
    }

    AsyncFunction("getLogAsync") {
      NotifStore.readLog(ctx).toString()
    }

    /** Writes a copy to the cache folder for the share sheet and returns its file:// URI. */
    AsyncFunction("exportLogAsync") {
      val out = File(ctx.cacheDir, "kasauti-notification-log.json")
      val wrapper = JSONObject().put("exportedAt", System.currentTimeMillis()).put("entries", NotifStore.readLog(ctx))
      out.writeText(wrapper.toString(2))
      "file://" + out.absolutePath
    }

    AsyncFunction("clearLogAsync") {
      NotifStore.clear(ctx)
      File(ctx.cacheDir, "kasauti-notification-log.json").delete()
    }
  }
}
