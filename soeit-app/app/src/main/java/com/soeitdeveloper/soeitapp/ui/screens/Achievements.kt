package com.soeitdeveloper.soeitapp.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.InsertDriveFile
import androidx.compose.material.icons.outlined.AttachFile
import androidx.compose.material.icons.outlined.Business
import androidx.compose.material.icons.outlined.Category
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.CloudUpload
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.Event
import androidx.compose.material.icons.outlined.Layers
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.Achievement
import com.soeitdeveloper.soeitapp.data.ActivityEntry
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.Page
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.Upload
import com.soeitdeveloper.soeitapp.data.formatDate
import com.soeitdeveloper.soeitapp.data.timeAgo
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Dest
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.AppField
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.DateField
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.ErrorBox
import com.soeitdeveloper.soeitapp.ui.components.InfoLine
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.LoadingBox
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.Pill
import com.soeitdeveloper.soeitapp.ui.components.PrimaryButton
import com.soeitdeveloper.soeitapp.ui.components.StatusPill
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.readUpload
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.components.userMessage
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.launch

// ── Shared pieces ──────────────────────────────────────────────────────────────────────

@Composable
fun AchievementRow(a: Achievement, showStudent: Boolean = false, onClick: () -> Unit) {
    AppCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.Top) {
            Box(Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(Brand.GoldLight), contentAlignment = Alignment.Center) {
                Icon(Icons.Outlined.EmojiEvents, null, tint = Brand.Gold)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(a.title, style = MaterialTheme.typography.titleSmall, maxLines = 2, overflow = TextOverflow.Ellipsis)
                if (showStudent && a.studentName != null) {
                    Text(listOfNotNull(a.studentName, a.studentEnrollment, a.studentDepartment).joinToString(" · "),
                        style = MaterialTheme.typography.bodySmall, color = Brand.Navy, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Text("${a.category} · ${a.level}", style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Spacer(Modifier.height(8.dp))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatusPill(a.status)
                    if (a.status == "approved") Pill("+${a.points} pts", Brand.Navy, Brand.Sky)
                    Spacer(Modifier.weight(1f))
                    Text(formatDate(a.date ?: a.createdAt), style = MaterialTheme.typography.bodySmall, color = Brand.Slate400)
                }
            }
        }
    }
}

@Composable
fun ChipRow(options: List<Pair<String?, String>>, selected: String?, onSelect: (String?) -> Unit) {
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        options.forEach { (value, label) ->
            FilterChip(
                selected = selected == value, onClick = { onSelect(value) }, label = { Text(label) },
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = Brand.Navy, selectedLabelColor = androidx.compose.ui.graphics.Color.White),
            )
        }
    }
}

@Composable
fun SearchBox(value: String, onChange: (String) -> Unit, placeholder: String) {
    OutlinedTextField(
        value = value, onValueChange = onChange, singleLine = true,
        placeholder = { Text(placeholder) }, leadingIcon = { Icon(Icons.Outlined.Search, null) },
        trailingIcon = { if (value.isNotEmpty()) IconButton(onClick = { onChange("") }) { Icon(Icons.Outlined.Close, "Clear") } },
        shape = RoundedCornerShape(50), modifier = Modifier.fillMaxWidth(),
        colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(unfocusedContainerColor = MaterialTheme.colorScheme.surface, focusedContainerColor = MaterialTheme.colorScheme.surface),
    )
}

/** Search text that only changes after typing pauses, so lists don't reload on every key. */
@Composable
fun debounced(text: String, ms: Long = 450): String {
    var value by remember { mutableStateOf(text) }
    LaunchedEffect(text) { kotlinx.coroutines.delay(ms); value = text.trim() }
    return value
}

/** Paged list state: keeps loaded pages and loads the next one on demand. */
private class Pager<T>(private val idOf: (T) -> String, private val load: suspend (Int) -> Page<T>) {
    val items = mutableStateListOf<T>()
    var page by mutableIntStateOf(0)
    var pages by mutableIntStateOf(1)
    var total by mutableIntStateOf(0)
    var loadingMore by mutableStateOf(false)
    suspend fun first(): List<T> { val p = load(1); items.clear(); items.addAll(p.items.distinctBy(idOf)); page = 1; pages = p.pages; total = p.total; return items.toList() }
    suspend fun more() {
        if (loadingMore || page >= pages) return
        loadingMore = true
        try {
            val p = load(page + 1)
            // Offset paging can repeat a row if new items arrived meanwhile; keep each id once.
            val seen = items.map(idOf).toHashSet()
            items.addAll(p.items.filter { seen.add(idOf(it)) })
            page = p.page; pages = p.pages
        } finally { loadingMore = false }
    }
}

private val STATUS_FILTERS = listOf(null to "All", "pending" to "Pending", "approved" to "Approved", "rejected" to "Rejected")

// ── Student: my achievements ───────────────────────────────────────────────────────────

@Composable
fun MyAchievementsScreen(nav: AppNav) {
    if (nav.user.role != Role.STUDENT) { AllAchievementsScreen(nav); return }
    var status by rememberSaveable { mutableStateOf<String?>(null) }
    val pager = remember(status) { Pager({ it.id }) { p -> Repo.myAchievements(status, p) } }
    val state = rememberLoadable(status) { pager.first() }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current

    LoadableList(state, header = {
        item { ChipRow(STATUS_FILTERS, status) { status = it } }
    }) {
        val list = pager.items
        if (list.isEmpty()) item {
            EmptyBox(if (status == null) "No achievements yet" else "Nothing ${status} here",
                "Certificates you upload appear here with their review status.", actionLabel = "Upload achievement", onAction = { nav.top(Dest.Upload) })
        }
        item { if (list.isNotEmpty()) Text("${pager.total} achievement${if (pager.total == 1) "" else "s"}", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
        items(list, key = { it.id }) { a -> AchievementRow(a) { nav.go(Routes.achievement(a.id)) } }
        if (pager.page < pager.pages) item {
            OutlinedButton(onClick = { scope.launch { runCatching { pager.more() }.onFailure { toast(it.userMessage()) } } },
                enabled = !pager.loadingMore, modifier = Modifier.fillMaxWidth()) { Text(if (pager.loadingMore) "Loading…" else "Load more") }
        }
    }
}

// ── Staff: all achievements ────────────────────────────────────────────────────────────

@Composable
fun AllAchievementsScreen(nav: AppNav) {
    var status by rememberSaveable { mutableStateOf<String?>(null) }
    var category by rememberSaveable { mutableStateOf<String?>(null) }
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val pager = remember(status, category, q) { Pager({ it.id }) { p -> Repo.allAchievements(status, category, q.ifEmpty { null }, p) } }
    val state = rememberLoadable(status, category, q) { pager.first() }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current

    LoadableList(state, header = {
        item { SearchBox(search, { search = it }, "Search title or student") }
        item { ChipRow(STATUS_FILTERS, status) { status = it } }
        item { ChipRow(listOf<Pair<String?, String>>(null to "All categories") + Catalog.ACHIEVEMENT_CATEGORIES.map { it to it }, category) { category = it } }
    }) {
        val list = pager.items
        if (list.isEmpty()) item { EmptyBox("No achievements found", "Try a different filter or search.") }
        else item { Text("${pager.total} result${if (pager.total == 1) "" else "s"}", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
        items(list, key = { it.id }) { a -> AchievementRow(a, showStudent = true) { nav.go(Routes.achievement(a.id)) } }
        if (pager.page < pager.pages) item {
            OutlinedButton(onClick = { scope.launch { runCatching { pager.more() }.onFailure { toast(it.userMessage()) } } },
                enabled = !pager.loadingMore, modifier = Modifier.fillMaxWidth()) { Text(if (pager.loadingMore) "Loading…" else "Load more") }
        }
    }
}

// ── Staff: verification queue ──────────────────────────────────────────────────────────

@Composable
fun VerifyScreen(nav: AppNav) {
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q) { Repo.pendingAchievements(search = q.ifEmpty { null }).items }
    var deciding by remember { mutableStateOf<Pair<Achievement, Boolean>?>(null) }

    LoadableList(state, header = { item { SearchBox(search, { search = it }, "Search title or student") } }) { list ->
        if (list.isEmpty()) item { EmptyBox("All caught up", "There are no achievements waiting for review.", Icons.Outlined.VerifiedUser) }
        else item { Text("${list.size} waiting for review", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
        items(list, key = { it.id }) { a ->
            AppCard(onClick = { nav.go(Routes.achievement(a.id)) }) {
                Text(a.title, style = MaterialTheme.typography.titleSmall)
                Text(listOfNotNull(a.studentName, a.studentEnrollment, a.studentDepartment).joinToString(" · "),
                    style = MaterialTheme.typography.bodySmall, color = Brand.Navy)
                InfoLine(Icons.Outlined.Category, "${a.category} · ${a.level}")
                InfoLine(Icons.Outlined.Event, "${formatDate(a.date)} · submitted ${timeAgo(a.createdAt)}")
                if (a.proofFiles.isNotEmpty()) InfoLine(Icons.Outlined.AttachFile, "${a.proofFiles.size} proof file${if (a.proofFiles.size == 1) "" else "s"}")
                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton(onClick = { deciding = a to false }, modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Brand.Danger)) {
                        Icon(Icons.Outlined.Close, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Reject")
                    }
                    Button(onClick = { deciding = a to true }, modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = Brand.Success)) {
                        Icon(Icons.Outlined.Check, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Approve")
                    }
                }
            }
        }
    }
    deciding?.let { (a, approve) -> VerifyDialog(a, approve, onDone = { deciding = null; state.reload() }, onDismiss = { deciding = null }) }
}

@Composable
fun VerifyDialog(a: Achievement, approve: Boolean, onDone: () -> Unit, onDismiss: () -> Unit) {
    var remarks by remember { mutableStateOf("") }
    var saving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    AlertDialog(
        onDismissRequest = { if (!saving) onDismiss() },
        title = { Text(if (approve) "Approve achievement?" else "Reject achievement?") },
        text = {
            Column {
                Text(a.title, style = MaterialTheme.typography.titleSmall)
                Text(a.studentName.orEmpty(), style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(remarks, { remarks = it; error = null }, label = { Text(if (approve) "Remarks (optional)" else "Reason for rejection") },
                    isError = error != null, supportingText = error?.let { { Text(it) } }, minLines = 2, modifier = Modifier.fillMaxWidth())
                if (approve) Text("Points are added automatically from the category and level.", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
            }
        },
        confirmButton = {
            Button(
                enabled = !saving,
                colors = ButtonDefaults.buttonColors(containerColor = if (approve) Brand.Success else Brand.Danger),
                onClick = {
                    if (!approve && remarks.isBlank()) { error = "Tell the student why, so they can fix it"; return@Button }
                    saving = true
                    scope.launch {
                        try { toast(Repo.verify(a.id, approve, remarks.trim())); onDone() }
                        catch (e: Exception) { error = e.userMessage() } finally { saving = false }
                    }
                },
            ) { Text(if (saving) "Saving…" else if (approve) "Approve" else "Reject") }
        },
        dismissButton = { TextButton(onClick = onDismiss, enabled = !saving) { Text("Cancel") } },
    )
}

// ── Detail ─────────────────────────────────────────────────────────────────────────────

@Composable
fun AchievementDetailScreen(nav: AppNav, id: String) {
    val state = rememberLoadable(id) { Repo.achievement(id) }
    val context = LocalContext.current
    val toast = LocalToast.current
    val scope = rememberCoroutineScope()
    var confirmDelete by remember { mutableStateOf(false) }
    var deciding by remember { mutableStateOf<Boolean?>(null) }
    val role = nav.user.role

    val a = state.data
    when {
        a == null && state.loading -> LoadingBox()
        a == null -> ErrorBox(state.error ?: "Not found", { state.reload(false) })
        else -> Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            AppCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    StatusPill(a.status)
                    if (a.status == "approved") { Spacer(Modifier.width(8.dp)); Pill("+${a.points} points", Brand.Navy, Brand.Sky) }
                }
                Spacer(Modifier.height(10.dp))
                Text(a.title, style = MaterialTheme.typography.titleLarge)
                if (!a.description.isNullOrBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Text(a.description, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Spacer(Modifier.height(10.dp))
                HorizontalDivider(color = Brand.Slate100)
                Spacer(Modifier.height(6.dp))
                if (a.studentName != null && role != Role.STUDENT) {
                    InfoLine(Icons.Outlined.Person, listOfNotNull(a.studentName, a.studentEnrollment, a.studentDepartment).joinToString(" · "))
                }
                InfoLine(Icons.Outlined.Category, a.category)
                InfoLine(Icons.Outlined.Layers, a.level)
                InfoLine(Icons.Outlined.Event, "Achieved on ${formatDate(a.date)}")
                if (!a.institution.isNullOrBlank()) InfoLine(Icons.Outlined.Business, a.institution)
                if (a.tags.isNotEmpty()) InfoLine(Icons.Outlined.Category, a.tags.joinToString(", "))
            }
            if (a.status != "pending" || !a.remarks.isNullOrBlank()) AppCard {
                Text("Verification", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                if (a.verifierName != null) InfoLine(Icons.Outlined.VerifiedUser, "By ${a.verifierName}${a.verifiedAt?.let { " · " + formatDate(it) } ?: ""}")
                if (!a.remarks.isNullOrBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Surface(color = if (a.status == "rejected") Brand.DangerBg else Brand.Slate100, shape = MaterialTheme.shapes.small, modifier = Modifier.fillMaxWidth()) {
                        Text(a.remarks, modifier = Modifier.padding(12.dp), color = if (a.status == "rejected") Brand.Danger else Brand.Slate700)
                    }
                } else if (a.status == "pending") Text("Waiting for faculty review.", color = Brand.Slate500)
            }
            AppCard {
                Text("Proof files", style = MaterialTheme.typography.titleMedium)
                if (a.proofFiles.isEmpty()) Text("No files attached.", color = Brand.Slate500, style = MaterialTheme.typography.bodyMedium)
                a.proofFiles.forEach { f ->
                    Row(
                        Modifier.fillMaxWidth().padding(top = 8.dp).clip(MaterialTheme.shapes.small).clickable { context.openLink(f.url, toast) }
                            .border(1.dp, Brand.Slate200, MaterialTheme.shapes.small).padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(Icons.AutoMirrored.Outlined.InsertDriveFile, null, tint = Brand.Navy)
                        Spacer(Modifier.width(10.dp))
                        Text(f.name, Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Icon(Icons.AutoMirrored.Outlined.OpenInNew, "Open", tint = Brand.Slate500, modifier = Modifier.size(18.dp))
                    }
                }
            }
            // Actions depend on who is looking and the review status.
            val isOwner = a.studentId == nav.user.id
            if (role != Role.STUDENT && a.status == "pending") Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(onClick = { deciding = false }, Modifier.weight(1f).height(50.dp), colors = ButtonDefaults.outlinedButtonColors(contentColor = Brand.Danger)) { Text("Reject") }
                Button(onClick = { deciding = true }, Modifier.weight(1f).height(50.dp), colors = ButtonDefaults.buttonColors(containerColor = Brand.Success)) { Text("Approve") }
            }
            if (isOwner && a.status != "approved") {
                PrimaryButton(if (a.status == "rejected") "Edit and resubmit" else "Edit", { nav.go(Routes.editAchievement(a.id)) }, icon = Icons.Outlined.Edit)
            }
            if ((isOwner && a.status != "approved") || role == Role.ADMIN) {
                OutlinedButton(onClick = { confirmDelete = true }, modifier = Modifier.fillMaxWidth().height(50.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Brand.Danger)) {
                    Icon(Icons.Outlined.DeleteOutline, null); Spacer(Modifier.width(6.dp)); Text("Delete")
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }

    if (confirmDelete) ConfirmDialog("Delete achievement?", "This removes the achievement and its proof files. This cannot be undone.",
        onConfirm = {
            scope.launch {
                try { Repo.deleteAchievement(id); toast("Achievement deleted"); nav.back() } catch (e: Exception) { toast(e.userMessage()) }
            }
        }, onDismiss = { confirmDelete = false })
    val d = deciding
    val loaded = state.data
    if (d != null && loaded != null) VerifyDialog(loaded, d, onDone = { deciding = null; state.reload() }, onDismiss = { deciding = null })
}

// ── Upload / edit ──────────────────────────────────────────────────────────────────────

@Composable
fun UploadAchievementScreen(nav: AppNav, editId: String?) {
    val context = LocalContext.current
    val toast = LocalToast.current
    val scope = rememberCoroutineScope()
    var title by rememberSaveable { mutableStateOf("") }
    var category by rememberSaveable { mutableStateOf("") }
    var level by rememberSaveable { mutableStateOf("") }
    var date by rememberSaveable { mutableStateOf("") }
    var institution by rememberSaveable { mutableStateOf("") }
    var description by rememberSaveable { mutableStateOf("") }
    var tags by rememberSaveable { mutableStateOf("") }
    var isPublic by rememberSaveable { mutableStateOf(true) }
    var activityCode by rememberSaveable { mutableStateOf("") }
    var durationHours by rememberSaveable { mutableStateOf("") }
    var durationWeeks by rememberSaveable { mutableStateOf("") }
    var prizePosition by rememberSaveable { mutableStateOf("") }
    var role by rememberSaveable { mutableStateOf("") }
    var catalog by remember { mutableStateOf(emptyList<ActivityEntry>()) }
    LaunchedEffect(Unit) { catalog = runCatching { Repo.activityCatalog() }.getOrDefault(emptyList()) }
    val activities = catalog.filter { it.segment == category }
    val activity = catalog.firstOrNull { it.code.toString() == activityCode }
    fun resetScoring() { activityCode = ""; durationHours = ""; durationWeeks = ""; prizePosition = ""; role = "" }
    val files = remember { mutableStateListOf<Upload>() }
    var existingFiles by remember { mutableIntStateOf(0) }
    var errors by remember { mutableStateOf(mapOf<String, String>()) }
    var saving by remember { mutableStateOf(false) }
    var loadingEdit by remember { mutableStateOf(editId != null) }

    if (nav.user.role != Role.STUDENT) {
        EmptyBox("Students only", "Only students can upload achievements.")
        return
    }

    LaunchedEffect(editId) {
        if (editId == null) return@LaunchedEffect
        try {
            val a = Repo.achievement(editId)
            title = a.title; category = a.category; level = a.level; date = a.date?.take(10).orEmpty()
            institution = a.institution.orEmpty(); description = a.description.orEmpty(); tags = a.tags.joinToString(", ")
            isPublic = a.isPublic; existingFiles = a.proofFiles.size
            activityCode = a.activityCode?.toString().orEmpty(); durationHours = a.durationHours.orEmpty()
            durationWeeks = a.durationWeeks.orEmpty(); prizePosition = a.prizePosition.orEmpty(); role = a.role.orEmpty()
        } catch (e: Exception) { toast(e.userMessage()) } finally { loadingEdit = false }
    }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris: List<Uri> ->
        uris.forEach { uri ->
            if (files.size >= 5) { toast("You can attach up to 5 files"); return@forEach }
            context.readUpload(uri, "proofFiles").onSuccess { files.add(it) }.onFailure { toast(it.message ?: "Could not attach file") }
        }
        errors = errors - "files"
    }

    fun submit() {
        val e = buildMap {
            if (title.isBlank()) put("title", "Title is required")
            if (category.isEmpty()) put("category", "Choose a category")
            if (level.isEmpty()) put("level", "Choose a level")
            if (date.isEmpty()) put("date", "Choose the date")
            if (description.isBlank()) put("description", "Add a short description")
            if (activities.isNotEmpty() && activity == null) put("activityCode", "Choose the official activity")
            if (activity?.needsHours == true && (durationHours.toDoubleOrNull() ?: 0.0) <= 0.0) put("durationHours", "Duration in hours is required")
            if (activity?.needsWeeks == true && (durationWeeks.toDoubleOrNull() ?: 0.0) <= 0.0) put("durationWeeks", "Duration in weeks is required")
            if (activity != null && activity.roles.isNotEmpty() && role.isEmpty()) put("role", "Choose your role")
            if (editId == null && files.isEmpty()) put("files", "Attach at least one certificate or proof")
        }
        errors = e
        if (e.isNotEmpty()) { toast("Please fix the highlighted fields"); return }
        saving = true
        scope.launch {
            try {
                val fields = mapOf("title" to title.trim(), "category" to category, "level" to level, "date" to date,
                    "institution" to institution.trim(), "description" to description.trim(), "tags" to tags.trim(), "isPublic" to isPublic,
                    "activityCode" to activity?.code, "durationHours" to durationHours.takeIf { activity?.needsHours == true && it.isNotBlank() },
                    "durationWeeks" to durationWeeks.takeIf { activity?.needsWeeks == true && it.isNotBlank() },
                    "prizePosition" to prizePosition.takeIf { activity?.hasPrize == true && it.isNotBlank() },
                    "role" to role.takeIf { activity?.roles?.isNotEmpty() == true && it.isNotBlank() })
                val msg = if (editId == null) Repo.createAchievement(fields, files.toList()) else Repo.updateAchievement(editId, fields, files.toList())
                toast(msg)
                if (editId == null) nav.top(Dest.Achievements) else nav.back()
            } catch (ex: Exception) { toast(ex.userMessage()) } finally { saving = false }
        }
    }

    if (loadingEdit) { LoadingBox(); return }

    Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Surface(color = Brand.Sky, shape = MaterialTheme.shapes.medium, modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
            Text(
                if (editId == null) "Submit a certificate or proof. Faculty will review it and points are added once it is approved."
                else "Saving sends the achievement back for review.",
                modifier = Modifier.padding(14.dp), color = Brand.Navy, style = MaterialTheme.typography.bodyMedium,
            )
        }
        AppField(title, { title = it; errors = errors - "title" }, "Title", error = errors["title"], placeholder = "e.g. NPTEL certificate in Data Structures")
        DropdownField(category, Catalog.ACHIEVEMENT_CATEGORIES, { if (it != category) resetScoring(); category = it; errors = errors - "category" }, "Category", error = errors["category"])
        if (activities.isNotEmpty()) {
            DropdownField(activityCode, activities.map { it.code.toString() }, { if (it != activityCode) resetScoring(); activityCode = it; errors = errors - "activityCode" },
                "Official activity", error = errors["activityCode"],
                optionLabel = { c -> activities.firstOrNull { it.code.toString() == c }?.let { "${it.code}. ${it.name}" } ?: c })
            activity?.let { a ->
                Text((a.points?.let { "$it pts" } ?: "Points depend on level / role") + " · max ${a.maxLimit} pts for this activity" + (a.evidence?.let { " · Evidence: $it" } ?: ""),
                    style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
            }
        }
        if (activity?.needsHours == true) AppField(durationHours, { durationHours = it.filter { c -> c.isDigit() || c == '.' }; errors = errors - "durationHours" },
            "Duration (hours)", error = errors["durationHours"], placeholder = "At least ${activity.minDurationHours ?: 40} hours")
        if (activity?.needsWeeks == true) AppField(durationWeeks, { durationWeeks = it.filter { c -> c.isDigit() }; errors = errors - "durationWeeks" },
            "Duration (weeks)", error = errors["durationWeeks"], placeholder = "1 week = 10 pts, 2 weeks = 20 pts")
        if (activity?.hasPrize == true) DropdownField(prizePosition, listOf("", "1st", "2nd", "3rd"), { prizePosition = it }, "Prize / recognition",
            optionLabel = { mapOf("" to "Participation only", "1st" to "1st / Winner", "2nd" to "2nd / Runner-up", "3rd" to "3rd")[it] ?: it })
        if (activity != null && activity.roles.isNotEmpty()) DropdownField(role, activity.roles.keys.toList(), { role = it; errors = errors - "role" }, "Your role",
            error = errors["role"], optionLabel = { r -> r.split(" ").joinToString(" ") { w -> w.replaceFirstChar(Char::uppercase) } + " (${activity.roles[r]} pts)" })
        DropdownField(level, Catalog.LEVELS, { level = it; errors = errors - "level" }, "Level", error = errors["level"])
        DateField(date, { date = it; errors = errors - "date" }, "Date achieved", error = errors["date"], allowFuture = false)
        AppField(institution, { institution = it }, "Organised by (optional)", placeholder = "Institution or organiser")
        AppField(description, { description = it; errors = errors - "description" }, "Description", error = errors["description"], singleLine = false, minLines = 3)
        AppField(tags, { tags = it }, "Tags (optional)", supporting = "Separate with commas, e.g. python, ai")
        Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Show on my portfolio", style = MaterialTheme.typography.titleSmall)
                Text("Visible on your public portfolio once approved.", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
            }
            Switch(isPublic, { isPublic = it })
        }
        Text("Proof files", style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(top = 8.dp))
        if (editId != null && existingFiles > 0) Text("$existingFiles file${if (existingFiles == 1) "" else "s"} already attached. New files are added to them.",
            style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
        Surface(
            onClick = { picker.launch(arrayOf("image/jpeg", "image/png", "image/gif", "application/pdf", "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document")) },
            shape = MaterialTheme.shapes.medium, color = MaterialTheme.colorScheme.surface,
            modifier = Modifier.fillMaxWidth().padding(top = 6.dp)
                .border(1.5.dp, if (errors["files"] != null) Brand.Danger else Brand.Slate200, MaterialTheme.shapes.medium),
        ) {
            Column(Modifier.padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Outlined.CloudUpload, null, tint = Brand.Navy, modifier = Modifier.size(34.dp))
                Spacer(Modifier.height(6.dp))
                Text("Tap to attach files", style = MaterialTheme.typography.titleSmall)
                Text("JPG, PNG, GIF, PDF or Word · up to 5 files, 5 MB each", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
            }
        }
        errors["files"]?.let { Text(it, color = Brand.Danger, style = MaterialTheme.typography.bodySmall) }
        files.forEachIndexed { i, f ->
            Row(Modifier.fillMaxWidth().padding(top = 8.dp).clip(MaterialTheme.shapes.small).background(Brand.Slate100).padding(start = 12.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.AutoMirrored.Outlined.InsertDriveFile, null, tint = Brand.Navy, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Column(Modifier.weight(1f)) {
                    Text(f.fileName, maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.bodyMedium)
                    Text("%.1f MB".format(f.bytes.size / 1048576.0).let { if (f.bytes.size < 1048576) "${f.bytes.size / 1024} KB" else it },
                        style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                }
                IconButton(onClick = { files.removeAt(i) }) { Icon(Icons.Outlined.Close, "Remove") }
            }
        }
        Spacer(Modifier.height(16.dp))
        PrimaryButton(if (editId == null) "Submit for verification" else "Save and resubmit", { submit() }, loading = saving)
        if (saving) Text("Uploading… large files can take a moment.", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500,
            modifier = Modifier.padding(top = 8.dp).align(Alignment.CenterHorizontally))
        Spacer(Modifier.height(32.dp))
    }
}
