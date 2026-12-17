package com.soeitdeveloper.soeitapp.ui.components

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.core.net.toUri
import android.util.LruCache
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CloudOff
import androidx.compose.material.icons.outlined.Inbox
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soeitdeveloper.soeitapp.data.Api
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Request

// ── Screen states ──────────────────────────────────────────────────────────────────────

@Composable
fun LoadingBox(modifier: Modifier = Modifier, text: String = "Loading…") {
    Column(modifier.fillMaxSize().padding(32.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        CircularProgressIndicator(strokeWidth = 3.dp)
        Spacer(Modifier.height(14.dp))
        Text(text, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
fun MessageBox(
    icon: ImageVector,
    title: String,
    modifier: Modifier = Modifier,
    message: String? = null,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null,
) {
    Column(modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 48.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(72.dp).clip(CircleShape).background(Brand.Slate100), contentAlignment = Alignment.Center) {
            Icon(icon, null, Modifier.size(34.dp), tint = Brand.Slate500)
        }
        Spacer(Modifier.height(16.dp))
        Text(title, style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center)
        if (message != null) {
            Spacer(Modifier.height(6.dp))
            Text(message, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
        }
        if (actionLabel != null && onAction != null) {
            Spacer(Modifier.height(18.dp))
            Button(onClick = onAction) { Text(actionLabel) }
        }
    }
}

@Composable
fun ErrorBox(message: String, onRetry: () -> Unit, modifier: Modifier = Modifier) =
    MessageBox(Icons.Outlined.CloudOff, "Couldn't load", modifier, message, "Try again", onRetry)

@Composable
fun EmptyBox(title: String, message: String? = null, icon: ImageVector = Icons.Outlined.Inbox, actionLabel: String? = null, onAction: (() -> Unit)? = null) =
    MessageBox(icon, title, Modifier, message, actionLabel, onAction)

/**
 * The standard body of a list screen: loading, error, then a pull-to-refresh list.
 * [content] gets the loaded data and fills a LazyColumn.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun <T> LoadableList(
    state: Loadable<T>,
    modifier: Modifier = Modifier,
    header: (LazyListScope.() -> Unit)? = null,
    content: LazyListScope.(T) -> Unit,
) {
    val data = state.data
    when {
        data == null && state.loading -> LoadingBox(modifier)
        data == null -> ErrorBox(state.error ?: "Something went wrong.", { state.reload(false) }, modifier)
        else -> PullToRefreshBox(isRefreshing = state.refreshing, onRefresh = { state.reload() }, modifier = modifier.fillMaxSize()) {
            LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 96.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                header?.invoke(this)
                content(data)
            }
        }
    }
}

// ── Cards and labels ───────────────────────────────────────────────────────────────────

@Composable
fun AppCard(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    val colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    val border = BorderStroke(1.dp, Brand.Slate200)
    if (onClick != null) {
        Card(onClick = onClick, modifier = modifier.fillMaxWidth(), colors = colors, border = border, shape = MaterialTheme.shapes.medium) {
            Column(Modifier.padding(16.dp), content = content)
        }
    } else {
        Card(modifier = modifier.fillMaxWidth(), colors = colors, border = border, shape = MaterialTheme.shapes.medium) {
            Column(Modifier.padding(16.dp), content = content)
        }
    }
}

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier, action: String? = null, onAction: (() -> Unit)? = null) {
    Row(modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(text, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
        if (action != null && onAction != null) TextButton(onClick = onAction) { Text(action) }
    }
}

@Composable
fun Pill(text: String, fg: Color, bg: Color, modifier: Modifier = Modifier) {
    Surface(color = bg, shape = RoundedCornerShape(50), modifier = modifier) {
        Text(text, color = fg, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, maxLines = 1,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
    }
}

@Composable
fun StatusPill(status: String, modifier: Modifier = Modifier) {
    val s = status.lowercase()
    val (fg, bg) = when (s) {
        "approved", "completed", "active", "verified" -> Brand.Success to Brand.SuccessBg
        "pending", "ongoing" -> Brand.Warning to Brand.WarningBg
        "rejected", "inactive", "urgent" -> Brand.Danger to Brand.DangerBg
        "high" -> Brand.Warning to Brand.WarningBg
        else -> Brand.Info to Brand.InfoBg
    }
    Pill(status.replaceFirstChar { it.uppercase() }, fg, bg, modifier)
}

@Composable
fun StatCard(label: String, value: String, icon: ImageVector, tint: Color, modifier: Modifier = Modifier, onClick: (() -> Unit)? = null) {
    AppCard(modifier, onClick) {
        Box(Modifier.size(38.dp).clip(RoundedCornerShape(10.dp)).background(tint.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = tint, modifier = Modifier.size(20.dp))
        }
        Spacer(Modifier.height(12.dp))
        Text(value, style = MaterialTheme.typography.headlineSmall)
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

/** A row of icon + text used inside cards for details like dates and places. */
@Composable
fun InfoLine(icon: ImageVector, text: String, modifier: Modifier = Modifier, maxLines: Int = 1) {
    Row(modifier.padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, Modifier.size(15.dp), tint = Brand.Slate500)
        Spacer(Modifier.width(6.dp))
        Text(text, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = maxLines, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun ProgressRow(label: String, value: Int, max: Int, color: Color = MaterialTheme.colorScheme.primary, valueText: String = "$value / $max") {
    Column(Modifier.fillMaxWidth().padding(vertical = 6.dp)) {
        Row(Modifier.fillMaxWidth()) {
            Text(label, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(valueText, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        }
        Spacer(Modifier.height(6.dp))
        LinearProgressIndicator(
            progress = { if (max <= 0) 0f else (value.toFloat() / max).coerceIn(0f, 1f) },
            modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)),
            color = color, trackColor = Brand.Slate100, strokeCap = StrokeCap.Round,
            drawStopIndicator = {},
        )
    }
}

/** Horizontal bars for report breakdowns. */
@Composable
fun BarList(items: List<Pair<String, Int>>, color: Color = MaterialTheme.colorScheme.primary) {
    val max = items.maxOfOrNull { it.second }?.coerceAtLeast(1) ?: 1
    if (items.isEmpty()) {
        Text("No data yet.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    items.forEach { (label, count) -> ProgressRow(label, count, max, color, count.toString()) }
}

// ── People and images ──────────────────────────────────────────────────────────────────

private val imageCache = LruCache<String, Bitmap>(24)

/** Loads a picture from the portal (profile photos are served by the API). */
@Composable
fun RemoteImage(url: String?, modifier: Modifier = Modifier, contentScale: ContentScale = ContentScale.Crop, fallback: @Composable () -> Unit) {
    val full = Api.fileUrl(url)
    val bitmap by produceState(initialValue = full?.let { imageCache.get(it) }, full) {
        if (full == null || value != null) return@produceState
        value = withContext(Dispatchers.IO) {
            runCatching {
                Api.http.newCall(Request.Builder().url(full).build()).execute().use { r ->
                    if (!r.isSuccessful) return@use null
                    val bytes = r.body?.bytes() ?: return@use null
                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
                    var sample = 1
                    while (bounds.outWidth / (sample * 2) >= 512) sample *= 2
                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample })
                }
            }.getOrNull()?.also { imageCache.put(full, it) }
        }
    }
    val b = bitmap
    if (b != null) Image(b.asImageBitmap(), null, modifier, contentScale = contentScale) else Box(modifier) { fallback() }
}

@Composable
fun Avatar(name: String, imageUrl: String?, modifier: Modifier = Modifier, size: Dp = 44.dp) {
    val initials = name.split(' ').filter { it.isNotBlank() }.take(2).joinToString("") { it.take(1) }.uppercase().ifEmpty { "U" }
    val m = modifier.size(size).clip(CircleShape)
    RemoteImage(imageUrl, m) {
        Box(Modifier.fillMaxSize().background(Brand.Sky), contentAlignment = Alignment.Center) {
            Text(initials, color = Brand.Navy, fontWeight = FontWeight.Bold, fontSize = (size.value * 0.36f).sp)
        }
    }
}

// ── Dialogs ────────────────────────────────────────────────────────────────────────────

@Composable
fun ConfirmDialog(
    title: String,
    message: String,
    confirmLabel: String = "Delete",
    destructive: Boolean = true,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = { Text(message) },
        confirmButton = {
            Button(
                onClick = { onConfirm(); onDismiss() },
                colors = if (destructive) ButtonDefaults.buttonColors(containerColor = Brand.Danger) else ButtonDefaults.buttonColors(),
            ) { Text(confirmLabel) }
        },
        dismissButton = { OutlinedButton(onClick = onDismiss) { Text("Cancel") } },
    )
}

// ── Links ──────────────────────────────────────────────────────────────────────────────

/** Opens a web link, file or email in the right app. Adds https:// to bare links like "github.com/x". */
fun Context.openLink(raw: String?, toast: (String) -> Unit = {}) {
    if (raw.isNullOrBlank()) { toast("No link available"); return }
    val link = raw.trim().let {
        when {
            it.startsWith("/") -> Api.fileUrl(it)!!
            it.startsWith("mailto:") || it.startsWith("tel:") || it.contains("://") -> it
            else -> "https://$it"
        }
    }
    try {
        startActivity(Intent(Intent.ACTION_VIEW, link.toUri()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (_: ActivityNotFoundException) {
        toast("No app found to open this link")
    }
}

fun Context.shareText(text: String) {
    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
    startActivity(Intent.createChooser(send, "Share via").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
}
