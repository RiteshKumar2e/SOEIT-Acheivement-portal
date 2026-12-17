package com.soeitdeveloper.soeitapp.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Campaign
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.DoneAll
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.Event
import androidx.compose.material.icons.outlined.Groups
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.NotificationsNone
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Terminal
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.CampusEvent
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.FeaturedHackathons
import com.soeitdeveloper.soeitapp.data.Hackathon
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.formatDate
import com.soeitdeveloper.soeitapp.data.formatDateTime
import com.soeitdeveloper.soeitapp.data.isOpen
import com.soeitdeveloper.soeitapp.data.parseDate
import com.soeitdeveloper.soeitapp.data.timeAgo
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Dest
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.AppField
import com.soeitdeveloper.soeitapp.ui.components.Avatar
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.DateField
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.FormSheet
import com.soeitdeveloper.soeitapp.ui.components.InfoLine
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.Pill
import com.soeitdeveloper.soeitapp.ui.components.RemoteImage
import com.soeitdeveloper.soeitapp.ui.components.StatusPill
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.LocalDateTime

// ── Hackathons ─────────────────────────────────────────────────────────────────────────

@Composable
fun HackathonsScreen(nav: AppNav) {
    val staff = nav.user.role != Role.STUDENT
    var tab by rememberSaveable { mutableIntStateOf(0) }
    Column {
        if (staff) PrimaryTabRow(selectedTabIndex = tab, containerColor = MaterialTheme.colorScheme.surface) {
            Tab(tab == 0, { tab = 0 }, text = { Text("Competitions") })
            Tab(tab == 1, { tab = 1 }, text = { Text("Student activity") })
        }
        if (tab == 0 || !staff) HackathonList(nav, staff) else HackathonActivityList()
    }
}

@Composable
private fun HackathonList(nav: AppNav, staff: Boolean) {
    val state = rememberLoadable { Repo.hackathons() }
    var search by rememberSaveable { mutableStateOf("") }
    var type by rememberSaveable { mutableStateOf<String?>(null) }
    var openOnly by rememberSaveable { mutableStateOf(true) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<Hackathon?>(null) }
    val context = LocalContext.current
    val toast = LocalToast.current
    val scope = rememberCoroutineScope()
    val run = rememberAction()

    Box {
        LoadableList(state, header = {
            item { SearchBox(search, { search = it }, "Search competitions") }
        }) { db ->
            // Faculty-added competitions first, then the featured list (same as the website), without duplicates.
            val titles = db.map { it.title.lowercase() }.toSet()
            val all = db + FeaturedHackathons.all.filter { it.title.lowercase() !in titles }
            val types = all.mapNotNull { it.type }.distinct().sorted()
            item {
                ChipRow(listOf<Pair<String?, String>>(null to "All types") + types.map { it to it }, type) { type = it }
            }
            item {
                ChipRow(listOf("open" to "Open now", "all" to "Show closed too"), if (openOnly) "open" else "all") { openOnly = it == "open" }
            }
            val list = all.filter { h ->
                (type == null || h.type == type) && (!openOnly || h.isOpen) &&
                    (search.isBlank() || h.title.contains(search.trim(), true) || h.type?.contains(search.trim(), true) == true)
            }.sortedByDescending { it.isOpen }
            if (list.isEmpty()) item {
                EmptyBox(if (openOnly) "No open competitions" else "No competitions found",
                    if (openOnly) "Nothing is open right now. Turn on “Show closed too” to see past ones." else "Try a different search.", Icons.Outlined.Terminal)
            }
            items(list, key = { (it.id.ifEmpty { it.title }) }) { h ->
                AppCard {
                    Box(Modifier.fillMaxWidth().height(140.dp).clip(MaterialTheme.shapes.small)) {
                        RemoteImage(h.imageUrl, Modifier.fillMaxWidth().height(140.dp), ContentScale.Crop) {
                            Box(Modifier.fillMaxWidth().height(140.dp).background(Brand.Navy), contentAlignment = Alignment.Center) {
                                Icon(Icons.Outlined.Terminal, null, tint = Color.White, modifier = Modifier.size(40.dp))
                            }
                        }
                        Row(Modifier.padding(10.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (h.isOpen) Pill("Open", Brand.Success, Brand.SuccessBg) else Pill("Closed", Brand.Danger, Brand.DangerBg)
                            h.badge?.let { Pill(it, Brand.Navy, Color.White) }
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(h.title, style = MaterialTheme.typography.titleSmall)
                    h.type?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
                    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        h.prize?.let { InfoLine(Icons.Outlined.EmojiEvents, it) }
                        h.participants?.let { InfoLine(Icons.Outlined.Groups, it) }
                    }
                    h.deadline?.let { InfoLine(Icons.Outlined.Event, "Deadline: ${formatDate(it)}") }
                    Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Button(onClick = {
                            if (!staff) scope.launch { Repo.logHackathon(h.title, "enroll") }
                            context.openLink(h.link, toast)
                        }, enabled = !h.link.isNullOrBlank()) { Text(if (h.isOpen) "Participate" else "View details") }
                        Spacer(Modifier.weight(1f))
                        if (staff && h.id.isNotEmpty()) IconButton(onClick = { deleting = h }) { Icon(Icons.Outlined.DeleteOutline, "Delete", tint = Brand.Danger) }
                    }
                }
            }
        }
        if (staff) AddFab("Add competition") { adding = true }
    }
    if (adding) {
        val f = remember { FormState() }
        var saving by remember { mutableStateOf(false) }
        FormSheet("Add competition", saving, { adding = false }, onSave = {
            if (!f.require("title" to "Title is required", "type" to "Choose a type", "link" to "Add the official link", "deadline" to "Choose the deadline")) return@FormSheet
            saving = true
            run({
                Repo.createHackathon(mapOf("title" to f.trimmed("title"), "type" to f["type"], "img_url" to f.trimmed("img"),
                    "prize" to f.trimmed("prize"), "students_count" to f.trimmed("participants"), "deadline_date" to f.trimmed("deadline"),
                    "badge" to f.trimmed("badge"), "link" to f.trimmed("link")))
                "Competition added"
            }) { ok -> saving = false; if (ok) { adding = false; state.reload() } }
        }, saveLabel = "Add") {
            AppField(f["title"], { f.set("title", it) }, "Title", error = f.errors["title"])
            DropdownField(f["type"], Catalog.HACKATHON_TYPES + listOf("Govt of India", "AI / ML", "Women in Tech", "Web3", "Open Source"),
                { f.set("type", it) }, "Type", error = f.errors["type"])
            DateField(f["deadline"], { f.set("deadline", it) }, "Registration deadline", error = f.errors["deadline"])
            AppField(f["prize"], { f.set("prize", it) }, "Prize (optional)", placeholder = "₹50,000")
            AppField(f["participants"], { f.set("participants", it) }, "Expected participants (optional)", placeholder = "5k+")
            AppField(f["badge"], { f.set("badge", it) }, "Badge label (optional)", placeholder = "Featured")
            AppField(f["link"], { f.set("link", it) }, "Official link", error = f.errors["link"], keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
            AppField(f["img"], { f.set("img", it) }, "Image link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        }
    }
    deleting?.let { h ->
        ConfirmDialog("Delete competition?", "“${h.title}” will be removed for everyone.",
            onConfirm = { run({ Repo.deleteHackathon(h.id); "Competition deleted" }) { ok -> if (ok) state.reload() } }, onDismiss = { deleting = null })
    }
}

@Composable
private fun HackathonActivityList() {
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q) { Repo.hackathonActivity(q.ifEmpty { null }) }
    LoadableList(state, header = { item { SearchBox(search, { search = it }, "Search student or competition") } }) { list ->
        if (list.isEmpty()) item { EmptyBox("No activity yet", "When students open a competition from the app or website it shows here.", Icons.Outlined.Groups) }
        items(list, key = { it.id }) { a ->
            AppCard {
                Text(a.title, style = MaterialTheme.typography.titleSmall)
                Text(listOfNotNull(a.studentName, a.enrollmentNo, a.department).joinToString(" · "), style = MaterialTheme.typography.bodySmall, color = Brand.Navy)
                Row(Modifier.padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Pill(if (a.action == "enroll") "Participated" else "Viewed", Brand.Navy, Brand.Sky)
                    Spacer(Modifier.weight(1f))
                    Text(timeAgo(a.createdAt), style = MaterialTheme.typography.bodySmall, color = Brand.Slate400)
                }
            }
        }
    }
}

// ── Events ─────────────────────────────────────────────────────────────────────────────

@Composable
fun EventsScreen(nav: AppNav) {
    val staff = nav.user.role != Role.STUDENT
    val state = rememberLoadable { Repo.events() }
    var category by rememberSaveable { mutableStateOf<String?>(null) }
    var showPast by rememberSaveable { mutableStateOf(false) }
    var editing by remember { mutableStateOf<CampusEvent?>(null) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<CampusEvent?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current

    Box {
        LoadableList(state, header = {
            item { ChipRow(listOf<Pair<String?, String>>(null to "All") + Catalog.EVENT_CATEGORIES.map { it to it }, category) { category = it } }
            item { ChipRow(listOf("up" to "Upcoming", "past" to "Past"), if (showPast) "past" else "up") { showPast = it == "past" } }
        }) { all ->
            val today = LocalDate.now().atStartOfDay()
            val list = all.filter { e ->
                val d = parseDate(e.date)
                (category == null || e.category == category) && (if (showPast) d != null && d.isBefore(today) else d == null || !d.isBefore(today))
            }.sortedWith(compareBy<CampusEvent> { parseDate(it.date) ?: LocalDateTime.MAX }.let { if (showPast) it.reversed() else it })
            if (list.isEmpty()) item {
                EmptyBox(if (showPast) "No past events" else "No upcoming events",
                    if (staff) "Create an event and students are notified." else "New campus events will appear here.",
                    Icons.Outlined.CalendarMonth, if (staff) "Create event" else null, if (staff) ({ adding = true }) else null)
            }
            items(list, key = { it.id }) { e ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        val d = parseDate(e.date)
                        Column(Modifier.width(56.dp).clip(MaterialTheme.shapes.small).background(Brand.Sky).padding(vertical = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(d?.month?.name?.take(3) ?: "TBA", style = MaterialTheme.typography.labelSmall, color = Brand.Navy)
                            Text(d?.dayOfMonth?.toString() ?: "—", style = MaterialTheme.typography.titleLarge, color = Brand.Navy)
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Text(e.title, style = MaterialTheme.typography.titleSmall)
                            e.category?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = Brand.Gold, fontWeight = FontWeight.SemiBold) }
                            InfoLine(Icons.Outlined.Event, formatDateTime(e.date))
                            e.venue?.let { InfoLine(Icons.Outlined.LocationOn, it) }
                        }
                    }
                    if (!e.description.isNullOrBlank()) Text(e.description, style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 8.dp))
                    e.creatorName?.let { InfoLine(Icons.Outlined.Person, "By $it") }
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        if (!e.registrationLink.isNullOrBlank()) TextButton(onClick = { context.openLink(e.registrationLink, toast) }) { Text("Register") }
                        Spacer(Modifier.weight(1f))
                        if (staff) {
                            IconButton(onClick = { editing = e }) { Icon(Icons.Outlined.Edit, "Edit", tint = Brand.Slate500) }
                            IconButton(onClick = { deleting = e }) { Icon(Icons.Outlined.DeleteOutline, "Delete", tint = Brand.Danger) }
                        }
                    }
                }
            }
        }
        if (staff) AddFab("Create event") { adding = true }
    }
    if (adding || editing != null) {
        val e = editing
        val f = remember(e?.id, adding) {
            val d = parseDate(e?.date)
            FormState(mapOf("title" to e?.title.orEmpty(), "description" to e?.description.orEmpty(), "category" to (e?.category ?: ""),
                "date" to (d?.toLocalDate()?.toString() ?: ""), "time" to (d?.toLocalTime()?.toString()?.take(5) ?: "10:00"),
                "venue" to e?.venue.orEmpty(), "link" to e?.registrationLink.orEmpty()))
        }
        var saving by remember { mutableStateOf(false) }
        FormSheet(if (e == null) "Create event" else "Edit event", saving, { adding = false; editing = null }, onSave = {
            if (!f.require("title" to "Title is required", "category" to "Choose a category", "date" to "Choose the date", "venue" to "Add the venue")) return@FormSheet
            val time = Regex("""^([01]?\d|2[0-3]):([0-5]\d)$""").find(f["time"].trim())
            if (time == null) { f.errors = mapOf("time" to "Use 24-hour time, e.g. 14:30"); return@FormSheet }
            // Sent as a local date-time converted to UTC, so every device shows the same moment.
            val whenUtc = java.time.LocalDateTime.parse("${f["date"]}T${time.groupValues[1].padStart(2, '0')}:${time.groupValues[2]}")
                .atZone(java.time.ZoneId.systemDefault()).toInstant().toString()
            saving = true
            run({
                Repo.saveEvent(e?.id, mapOf("title" to f.trimmed("title"), "description" to f.trimmed("description"), "category" to f["category"],
                    "date" to whenUtc, "venue" to f.trimmed("venue"), "registrationLink" to f.trimmed("link")))
                if (e == null) "Event created. Students have been notified." else "Event updated"
            }) { ok -> saving = false; if (ok) { adding = false; editing = null; state.reload() } }
        }, saveLabel = if (e == null) "Create" else "Save") {
            AppField(f["title"], { f.set("title", it) }, "Event title", error = f.errors["title"])
            DropdownField(f["category"], Catalog.EVENT_CATEGORIES, { f.set("category", it) }, "Category", error = f.errors["category"])
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DateField(f["date"], { f.set("date", it) }, "Date", Modifier.weight(1.4f), error = f.errors["date"])
                AppField(f["time"], { f.set("time", it) }, "Time", Modifier.weight(1f), error = f.errors["time"], keyboardType = KeyboardType.Number, placeholder = "14:30")
            }
            AppField(f["venue"], { f.set("venue", it) }, "Venue", error = f.errors["venue"])
            AppField(f["description"], { f.set("description", it) }, "Description (optional)", singleLine = false, minLines = 3)
            AppField(f["link"], { f.set("link", it) }, "Registration link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        }
    }
    deleting?.let { e ->
        ConfirmDialog("Delete event?", "“${e.title}” will be removed.", onConfirm = { run({ Repo.deleteEvent(e.id); "Event deleted" }) { ok -> if (ok) state.reload() } },
            onDismiss = { deleting = null })
    }
}

// ── Notices ────────────────────────────────────────────────────────────────────────────

@Composable
fun NoticesScreen(nav: AppNav) {
    val staff = nav.user.role != Role.STUDENT
    val state = rememberLoadable { Repo.notices() }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<String?>(null) }
    val run = rememberAction()
    Box {
        LoadableList(state) { list ->
            if (list.isEmpty()) item {
                EmptyBox("No notices", if (staff) "Broadcast a notice to students. They get it as a notification too." else "Announcements from SOEIT will appear here.",
                    Icons.Outlined.Campaign, if (staff) "New notice" else null, if (staff) ({ adding = true }) else null)
            }
            items(list, key = { it.id }) { n ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(n.title, style = MaterialTheme.typography.titleSmall)
                            Text("${n.creatorName ?: "SOEIT"} · ${timeAgo(n.createdAt)}", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                        }
                        StatusPill(n.priority)
                    }
                    Text(n.content, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 8.dp))
                    if (staff) Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("For: ${if (n.targetBranch == "all") "All branches" else n.targetBranch} · ${if (n.targetSemester == "all") "All semesters" else "Sem ${n.targetSemester}"}",
                            style = MaterialTheme.typography.bodySmall, color = Brand.Slate500, modifier = Modifier.weight(1f))
                        IconButton(onClick = { deleting = n.id }) { Icon(Icons.Outlined.DeleteOutline, "Delete", tint = Brand.Danger) }
                    }
                }
            }
        }
        if (staff) AddFab("New notice") { adding = true }
    }
    if (adding) BroadcastNoticeSheet(onDismiss = { adding = false }, onSent = { adding = false; state.reload() })
    deleting?.let { id ->
        ConfirmDialog("Delete notice?", "Students will no longer see it.", onConfirm = { run({ Repo.deleteNotice(id); "Notice deleted" }) { ok -> if (ok) state.reload() } },
            onDismiss = { deleting = null })
    }
}

@Composable
fun BroadcastNoticeSheet(onDismiss: () -> Unit, onSent: () -> Unit) {
    val f = remember { FormState(mapOf("priority" to "Medium", "branch" to "all", "semester" to "all")) }
    var saving by remember { mutableStateOf(false) }
    val run = rememberAction()
    FormSheet("Broadcast notice", saving, onDismiss, onSave = {
        if (!f.require("title" to "Title is required", "content" to "Write the notice")) return@FormSheet
        saving = true
        run({
            Repo.createNotice(mapOf("title" to f.trimmed("title"), "content" to f.trimmed("content"), "priority" to f["priority"],
                "targetBranch" to f["branch"], "targetSemester" to f["semester"]))
            "Notice sent"
        }) { ok -> saving = false; if (ok) onSent() }
    }, saveLabel = "Send") {
        AppField(f["title"], { f.set("title", it) }, "Title", error = f.errors["title"])
        AppField(f["content"], { f.set("content", it) }, "Message", error = f.errors["content"], singleLine = false, minLines = 4)
        DropdownField(f["priority"], Catalog.NOTICE_PRIORITIES, { f.set("priority", it) }, "Priority")
        DropdownField(f["branch"], listOf("all") + Catalog.ALL_DEPARTMENTS, { f.set("branch", it) }, "Send to branch", optionLabel = { if (it == "all") "All branches" else it })
        DropdownField(f["semester"], listOf("all") + (1..8).map { it.toString() }, { f.set("semester", it) }, "Send to semester",
            optionLabel = { if (it == "all") "All semesters" else "Semester $it" })
    }
}

// ── Notifications ──────────────────────────────────────────────────────────────────────

@Composable
fun NotificationsScreen(nav: AppNav) {
    val state = rememberLoadable { Repo.notifications() }
    val run = rememberAction()
    var confirmClear by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    LoadableList(state, header = {
        val list = state.data.orEmpty()
        if (list.isNotEmpty()) item {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text("${list.count { !it.isRead }} unread", style = MaterialTheme.typography.bodyMedium, color = Brand.Slate500, modifier = Modifier.weight(1f))
                TextButton(onClick = { run({ Repo.markAllRead(); "All marked as read" }) { ok -> if (ok) state.reload() } }) {
                    Icon(Icons.Outlined.DoneAll, null, Modifier.size(18.dp)); Spacer(Modifier.width(4.dp)); Text("Mark all read")
                }
                TextButton(onClick = { confirmClear = true }) { Text("Clear", color = Brand.Danger) }
            }
        }
    }) { list ->
        if (list.isEmpty()) item { EmptyBox("You're all caught up", "Updates about your achievements, events and notices show up here.", Icons.Outlined.NotificationsNone) }
        items(list, key = { it.id }) { n ->
            Surface(
                onClick = {
                    if (!n.isRead) scope.launch { runCatching { Repo.markRead(n.id) }; state.reload() }
                    when (n.type) {
                        "achievement" -> nav.top(if (nav.user.role == Role.STUDENT) Dest.Achievements else Dest.Verify)
                        "event" -> nav.top(Dest.Events)
                        "notice" -> nav.top(Dest.Notices)
                        "internship" -> nav.top(if (nav.user.role == Role.STUDENT) Dest.Opportunities else Dest.Postings)
                    }
                },
                color = if (n.isRead) MaterialTheme.colorScheme.surface else Brand.Sky.copy(alpha = 0.5f),
                shape = MaterialTheme.shapes.medium,
            ) {
                Row(Modifier.padding(14.dp), verticalAlignment = Alignment.Top) {
                    Box(Modifier.size(38.dp).clip(CircleShape).background(if (n.isRead) Brand.Slate100 else Brand.Navy), contentAlignment = Alignment.Center) {
                        Icon(
                            when (n.type) { "achievement" -> Icons.Outlined.EmojiEvents; "event" -> Icons.Outlined.CalendarMonth; "notice" -> Icons.Outlined.Campaign; else -> Icons.Outlined.NotificationsNone },
                            null, tint = if (n.isRead) Brand.Slate500 else Color.White, modifier = Modifier.size(20.dp),
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(n.title, style = MaterialTheme.typography.titleSmall, fontWeight = if (n.isRead) FontWeight.Medium else FontWeight.Bold)
                        Text(n.message, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(timeAgo(n.createdAt), style = MaterialTheme.typography.bodySmall, color = Brand.Slate400, modifier = Modifier.padding(top = 4.dp))
                    }
                    if (!n.isRead) Box(Modifier.padding(top = 6.dp).size(8.dp).clip(CircleShape).background(Brand.Gold))
                }
            }
        }
    }
    if (confirmClear) ConfirmDialog("Clear all notifications?", "This removes every notification from your list.", "Clear",
        onConfirm = { run({ Repo.clearNotifications(); "Notifications cleared" }) { ok -> if (ok) state.reload() } }, onDismiss = { confirmClear = false })
}

// ── Leaderboard ────────────────────────────────────────────────────────────────────────

@Composable
fun LeaderboardScreen(nav: AppNav) {
    val state = rememberLoadable { Repo.leaderboard() }
    LoadableList(state, header = {
        item {
            Text("Top students by approved activity points (50+ points to appear). Bronze 50 · Silver 150 · Gold 300 · Platinum 500.",
                style = MaterialTheme.typography.bodyMedium, color = Brand.Slate500)
        }
    }) { list ->
        if (list.isEmpty()) item { EmptyBox("No one on the board yet", "Students appear here once they have 50 approved points.", Icons.Outlined.EmojiEvents) }
        items(list.withIndex().toList(), key = { it.value.id }) { (i, r) ->
            AppCard(onClick = if (nav.user.role != Role.STUDENT || r.id == nav.user.id) ({ nav.go(Routes.portfolio(r.id)) }) else null) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(32.dp).clip(CircleShape).background(if (i < 3) Brand.Gold else Brand.Slate100), contentAlignment = Alignment.Center) {
                        Text("${i + 1}", fontWeight = FontWeight.Bold, color = if (i < 3) Color.White else Brand.Slate600)
                    }
                    Spacer(Modifier.width(12.dp))
                    Avatar(r.name, r.profileImage, size = 42.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(r.name + if (r.id == nav.user.id) " (you)" else "", style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${r.department ?: "—"} · ${r.count} achievements", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text("${r.points}", style = MaterialTheme.typography.titleMedium, color = Brand.Navy)
                        Pill(r.badge, badgeColor(r.badge), badgeColor(r.badge).copy(alpha = 0.12f))
                    }
                }
            }
        }
    }
}

fun badgeColor(badge: String): Color = when (badge.lowercase()) {
    "platinum" -> Color(0xFF475569); "gold" -> Color(0xFFB38B1A); "silver" -> Color(0xFF64748B); "bronze" -> Color(0xFF9A3412); else -> Brand.Navy
}
