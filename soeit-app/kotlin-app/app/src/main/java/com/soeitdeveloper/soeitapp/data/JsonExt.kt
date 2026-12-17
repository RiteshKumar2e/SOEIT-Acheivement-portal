package com.soeitdeveloper.soeitapp.data

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.doubleOrNull
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.OffsetDateTime
import java.time.YearMonth
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.Locale

// Tolerant readers: the API mixes snake_case rows, camelCase objects, numbers sent as text and nulls.

fun JsonObject.str(vararg keys: String): String? {
    for (k in keys) {
        val v = this[k]
        if (v is JsonPrimitive && v !is JsonNull) {
            val s = v.contentOrNull?.trim()
            if (!s.isNullOrEmpty() && s != "null") return s
        }
    }
    return null
}

fun JsonObject.int(vararg keys: String): Int? {
    for (k in keys) {
        val v = this[k] as? JsonPrimitive ?: continue
        v.doubleOrNull?.let { return it.toInt() }
        v.contentOrNull?.trim()?.toDoubleOrNull()?.let { return it.toInt() }
    }
    return null
}

fun JsonObject.bool(vararg keys: String): Boolean? {
    for (k in keys) {
        val v = this[k] as? JsonPrimitive ?: continue
        v.booleanOrNull?.let { return it }
        when (v.contentOrNull) { "1" -> return true; "0" -> return false }
    }
    return null
}

fun JsonObject.obj(key: String): JsonObject? = this[key] as? JsonObject
fun JsonObject.arr(key: String): JsonArray = this[key] as? JsonArray ?: JsonArray(emptyList())
fun JsonArray.objects(): List<JsonObject> = mapNotNull { it as? JsonObject }
fun JsonElement?.asObj(): JsonObject? = this as? JsonObject

/** The usual `{ success, data: [...] }` list payload. */
fun JsonObject.dataList(): List<JsonObject> = arr("data").objects()

// ── Dates ──────────────────────────────────────────────────────────────────────────────
// Seen from the API: "2026-04-21T11:24:51.000Z", "2026-05-12 17:43:37" (UTC), "2026-02-05", "2025-05", "Aug 2026".

private val dayFormat = DateTimeFormatter.ofPattern("d MMM yyyy", Locale.ENGLISH)
private val monthFormat = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH)
private val dateTimeFormat = DateTimeFormatter.ofPattern("d MMM yyyy, h:mm a", Locale.ENGLISH)

/** Parses an API date to local time, or null when it is not a recognised date. */
fun parseDate(raw: String?): LocalDateTime? {
    if (raw.isNullOrBlank()) return null
    val s = raw.trim()
    val zone = ZoneId.systemDefault()
    runCatching { return OffsetDateTime.parse(s).atZoneSameInstant(zone).toLocalDateTime() }
    runCatching {
        return LocalDateTime.parse(s.replace(' ', 'T').substringBefore('.')).atOffset(ZoneOffset.UTC)
            .atZoneSameInstant(zone).toLocalDateTime()
    }
    runCatching { return LocalDate.parse(s.take(10)).atStartOfDay() }
    runCatching { return YearMonth.parse(s.take(7)).atDay(1).atStartOfDay() }
    return null
}

/** "12 Mar 2026"; a month-only value shows as "Mar 2026"; unknown text is shown as it is. */
fun formatDate(raw: String?): String {
    if (raw.isNullOrBlank()) return "—"
    val d = parseDate(raw) ?: return raw
    return if (Regex("^\\d{4}-\\d{2}$").matches(raw.trim())) d.format(monthFormat) else d.format(dayFormat)
}

fun formatDateTime(raw: String?): String = parseDate(raw)?.format(dateTimeFormat) ?: (raw ?: "—")

/** "just now", "5 min ago", "3 h ago", "2 days ago", then the date. */
fun timeAgo(raw: String?): String {
    val d = parseDate(raw) ?: return ""
    val minutes = java.time.Duration.between(d, LocalDateTime.now()).toMinutes()
    return when {
        minutes < 1 -> "just now"
        minutes < 60 -> "$minutes min ago"
        minutes < 60 * 24 -> "${minutes / 60} h ago"
        minutes < 60 * 24 * 7 -> "${minutes / (60 * 24)} days ago"
        else -> d.format(dayFormat)
    }
}

/** yyyy-MM-dd for sending to the API. */
fun isoDay(date: LocalDate): String = date.toString()
