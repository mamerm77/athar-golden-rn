// Athar Android app-widget scaffold (original code, UNVERIFIED — needs dev build).
package com.athar.golden

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews

class AtharPrayerWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        val prefs = context.getSharedPreferences("athar-widget", Context.MODE_PRIVATE)
        val nextPrayer = prefs.getString("nextPrayer", "ATHAR Prayer") ?: "ATHAR Prayer"
        val khatmah = prefs.getString("khatmahProgress", "Khatmah") ?: "Khatmah"
        for (id in ids) {
            val views = RemoteViews(context.packageName, R.layout.athar_prayer_widget)
            views.setTextViewText(R.id.athar_next_prayer, nextPrayer)
            views.setTextViewText(R.id.athar_khatmah, khatmah)
            manager.updateAppWidget(id, views)
        }
    }
}
