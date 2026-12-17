package com.soeitdeveloper.soeitapp.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Badge
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material.icons.outlined.People
import androidx.compose.material.icons.outlined.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.User
import com.soeitdeveloper.soeitapp.data.formatDate
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.Avatar
import com.soeitdeveloper.soeitapp.ui.components.BarList
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.InfoLine
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.Pill
import com.soeitdeveloper.soeitapp.ui.components.SectionTitle
import com.soeitdeveloper.soeitapp.ui.components.StatCard
import com.soeitdeveloper.soeitapp.ui.components.StatusPill
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.theme.Brand

// ── Students ───────────────────────────────────────────────────────────────────────────

@Composable
fun StudentsScreen(nav: AppNav) {
    val isAdmin = nav.user.role == Role.ADMIN
    var search by rememberSaveable { mutableStateOf("") }
    var department by rememberSaveable { mutableStateOf("") }
    var batch by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q, department, batch) {
        Repo.students(q.ifEmpty { null }, department.ifEmpty { null }, batch.ifEmpty { null }, null)
    }
    var removing by remember { mutableStateOf<User?>(null) }
    var deactivating by remember { mutableStateOf<User?>(null) }
    val run = rememberAction()

    LoadableList(state, header = {
        item { SearchBox(search, { search = it }, "Search name, email or enrollment") }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                DropdownField(department, listOf("") + Catalog.ALL_DEPARTMENTS, { department = it; batch = "" }, "Department", Modifier.weight(1f),
                    optionLabel = { it.ifEmpty { "All departments" } })
                DropdownField(batch, listOf("") + Catalog.batchOptions(department.ifEmpty { null }), { batch = it }, "Batch", Modifier.weight(1f),
                    optionLabel = { it.ifEmpty { "All batches" } })
            }
        }
    }) { list ->
        if (list.isEmpty()) item { EmptyBox("No students found", "Try a different search or filter.", Icons.Outlined.People) }
        else item { Text("${list.size} student${if (list.size == 1) "" else "s"}", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
        items(list, key = { it.id }) { s ->
            var menu by remember { mutableStateOf(false) }
            AppCard(onClick = { nav.go(Routes.portfolio(s.id)) }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Avatar(s.name, s.profileImage, size = 46.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(s.name, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(listOfNotNull(s.enrollmentNo, s.department).joinToString(" · "), style = MaterialTheme.typography.bodySmall, color = Brand.Navy)
                        Text(listOfNotNull(s.batch?.let { "Batch $it" }, s.semester?.let { "Sem $it" }, s.section?.let { "Sec $it" }).joinToString(" · "),
                            style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                    }
                    if (isAdmin) Box {
                        IconButton(onClick = { menu = true }) { Icon(Icons.Outlined.MoreVert, "More") }
                        DropdownMenu(menu, { menu = false }) {
                            DropdownMenuItem(text = { Text("View portfolio") }, onClick = { menu = false; nav.go(Routes.portfolio(s.id)) })
                            DropdownMenuItem(text = { Text("Deactivate account") }, onClick = { menu = false; deactivating = s })
                            DropdownMenuItem(text = { Text("Delete student", color = Brand.Danger) }, onClick = { menu = false; removing = s })
                        }
                    }
                }
                s.counts?.let { c ->
                    Row(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Pill("${c.points} pts", Brand.Navy, Brand.Sky)
                        Pill("${c.approved} approved", Brand.Success, Brand.SuccessBg)
                        if (c.pending > 0) Pill("${c.pending} pending", Brand.Warning, Brand.WarningBg)
                        if (s.profilePublic) Pill("Public", Brand.Gold, Brand.GoldLight)
                    }
                }
            }
        }
    }
    deactivating?.let { s ->
        ConfirmDialog("Deactivate ${s.name}?", "They will not be able to sign in until an admin activates the account again.", "Deactivate",
            onConfirm = { run({ Repo.setUserActive(s.id, false); "${s.name} deactivated" }) { ok -> if (ok) state.reload() } }, onDismiss = { deactivating = null })
    }
    removing?.let { s ->
        ConfirmDialog("Delete ${s.name}?", "This permanently removes the student and their records. This cannot be undone.",
            onConfirm = { run({ Repo.deleteUsers(listOf(s.id)); "${s.name} deleted" }) { ok -> if (ok) state.reload() } }, onDismiss = { removing = null })
    }
}

// ── Faculty (admin) ────────────────────────────────────────────────────────────────────

@Composable
fun FacultyScreen(nav: AppNav) {
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q) { Repo.faculty(q.ifEmpty { null }) }
    var toggling by remember { mutableStateOf<Pair<User, Boolean>?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current

    LoadableList(state, header = { item { SearchBox(search, { search = it }, "Search name or email") } }) { list ->
        val pending = list.filter { it.isPendingFaculty }
        val others = list - pending.toSet()
        if (list.isEmpty()) item { EmptyBox("No faculty found", null, Icons.Outlined.School) }
        if (pending.isNotEmpty()) {
            item { SectionTitle("Awaiting approval (${pending.size})") }
            items(pending, key = { "p" + it.id }) { f ->
                FacultyCard(f, onEmail = { context.openLink("mailto:${f.email}", toast) }) {
                    Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        OutlinedButton(onClick = { toggling = f to false }, modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Brand.Danger)) { Text("Decline") }
                        Button(onClick = { run({ Repo.setUserActive(f.id, true); "${f.name} approved" }) { ok -> if (ok) state.reload() } },
                            modifier = Modifier.weight(1f), colors = ButtonDefaults.buttonColors(containerColor = Brand.Success)) { Text("Approve") }
                    }
                }
            }
            item { SectionTitle("All faculty") }
        }
        items(others, key = { it.id }) { f ->
            FacultyCard(f, onEmail = { context.openLink("mailto:${f.email}", toast) }) {
                Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    StatusPill(if (f.isActive) "Active" else "Inactive")
                    Spacer(Modifier.weight(1f))
                    if (f.isActive) OutlinedButton(onClick = { toggling = f to false }) { Text("Deactivate") }
                    else Button(onClick = { run({ Repo.setUserActive(f.id, true); "${f.name} activated" }) { ok -> if (ok) state.reload() } }) { Text("Activate") }
                }
            }
        }
    }
    toggling?.let { (f, _) ->
        ConfirmDialog(if (f.isPendingFaculty) "Decline ${f.name}?" else "Deactivate ${f.name}?",
            if (f.isPendingFaculty) "This deletes the registration. They can register again if it was a mistake."
            else "They will not be able to sign in until the account is activated again.",
            if (f.isPendingFaculty) "Decline" else "Deactivate",
            onConfirm = {
                if (f.isPendingFaculty) run({ Repo.deleteUsers(listOf(f.id)); "Registration declined" }) { ok -> if (ok) state.reload() }
                else run({ Repo.setUserActive(f.id, false); "${f.name} deactivated" }) { ok -> if (ok) state.reload() }
            },
            onDismiss = { toggling = null })
    }
}

@Composable
private fun FacultyCard(f: User, onEmail: () -> Unit, actions: @Composable () -> Unit) {
    AppCard {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Avatar(f.name, f.profileImage, size = 46.dp)
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(f.name, style = MaterialTheme.typography.titleSmall)
                Text(f.department ?: "—", style = MaterialTheme.typography.bodySmall, color = Brand.Navy)
            }
            IconButton(onClick = onEmail) { Icon(Icons.Outlined.Email, "Email ${f.name}", tint = Brand.Slate500) }
        }
        InfoLine(Icons.Outlined.Email, f.email)
        f.enrollmentNo?.let { InfoLine(Icons.Outlined.Badge, it) }
        f.createdAt?.let { Text("Registered ${formatDate(it)}", style = MaterialTheme.typography.bodySmall, color = Brand.Slate400, modifier = Modifier.padding(top = 4.dp)) }
        actions()
    }
}

// ── Reports ────────────────────────────────────────────────────────────────────────────

@Composable
fun ReportsScreen(nav: AppNav) {
    val state = rememberLoadable { Pair(Repo.reports(), Repo.dashboard()) }
    LoadableList(state) { (r, d) ->
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                StatCard("Approved", d.approved.toString(), Icons.Outlined.School, Brand.Success, Modifier.weight(1f))
                StatCard("Students", d.students.toString(), Icons.Outlined.People, Brand.Navy, Modifier.weight(1f))
            }
        }
        item {
            val totalPoints = r.categories.sumOf { it.points }
            AppCard {
                Text("Approved achievements by category", style = MaterialTheme.typography.titleMedium)
                if (totalPoints > 0) Text("$totalPoints points awarded in total", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                Spacer(Modifier.height(6.dp))
                BarList(r.categories.sortedByDescending { it.count }.map { it.label to it.count })
            }
        }
        item {
            AppCard {
                Text("By level", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                BarList(r.levels.sortedBy { it.label }.map { it.label to it.count }, Brand.Gold)
            }
        }
        item {
            AppCard {
                Text("By department", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                BarList(r.departments.sortedByDescending { it.count }.map { it.label to it.count }, Brand.Success)
            }
        }
        item { SectionTitle("Top performers") }
        if (r.top.isEmpty()) item { EmptyBox("No approved points yet") }
        items(r.top.take(20).withIndex().toList(), key = { it.value.id }) { (i, t) ->
            AppCard(onClick = { nav.go(Routes.portfolio(t.id)) }) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("#${i + 1}", style = MaterialTheme.typography.titleMedium, color = if (i < 3) Brand.Gold else Brand.Slate500, modifier = Modifier.width(40.dp))
                    Avatar(t.name, null, size = 40.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(t.name, style = MaterialTheme.typography.titleSmall)
                        Text("${t.department ?: "—"} · ${t.count} approved", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                    }
                    Text("${t.points} pts", style = MaterialTheme.typography.titleSmall, color = Brand.Navy)
                }
            }
        }
    }
}
