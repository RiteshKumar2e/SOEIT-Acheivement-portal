package com.soeitdeveloper.soeitapp.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material.icons.outlined.Business
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Event
import androidx.compose.material.icons.outlined.Language
import androidx.compose.material.icons.outlined.Link
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.outlined.Payments
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.automirrored.outlined.TrendingUp
import androidx.compose.material.icons.outlined.Work
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.Course
import com.soeitdeveloper.soeitapp.data.Internship
import com.soeitdeveloper.soeitapp.data.Posting
import com.soeitdeveloper.soeitapp.data.Project
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.formatDate
import com.soeitdeveloper.soeitapp.data.parseDate
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.AppField
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.DateField
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.FormSheet
import com.soeitdeveloper.soeitapp.ui.components.InfoLine
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.Pill
import com.soeitdeveloper.soeitapp.ui.components.SectionTitle
import com.soeitdeveloper.soeitapp.ui.components.StatusPill
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.components.userMessage
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.launch
import java.time.LocalDate

/** A form held as a map of field name → text, with per-field errors. */
class FormState(initial: Map<String, String> = emptyMap()) {
    val values = mutableStateMapOf<String, String>().apply { putAll(initial) }
    var errors by mutableStateOf(mapOf<String, String>())
    operator fun get(k: String) = values[k].orEmpty()
    fun set(k: String, v: String) { values[k] = v; errors = errors - k }
    fun require(vararg pairs: Pair<String, String>): Boolean {
        errors = pairs.filter { get(it.first).isBlank() }.associate { it.first to it.second }
        return errors.isEmpty()
    }
    fun trimmed(k: String): String? = get(k).trim().ifEmpty { null }
}

/** Runs a save or delete, shows the outcome, then calls [done] with true on success or false on failure. */
@Composable
fun rememberAction(): (suspend () -> String?, (Boolean) -> Unit) -> Unit {
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    return { block, done ->
        scope.launch {
            val ok = try { block()?.let(toast); true } catch (e: Exception) { toast(e.userMessage()); false }
            done(ok)
        }
    }
}

@Composable
fun AddFab(label: String, onClick: () -> Unit) {
    Box(Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.BottomEnd) {
        ExtendedFloatingActionButton(onClick = onClick, icon = { Icon(Icons.Outlined.Add, null) }, text = { Text(label) },
            containerColor = Brand.Navy, contentColor = androidx.compose.ui.graphics.Color.White)
    }
}

@Composable
private fun CardActions(onEdit: (() -> Unit)?, onDelete: (() -> Unit)?) {
    Row {
        if (onEdit != null) IconButton(onClick = onEdit) { Icon(Icons.Outlined.Edit, "Edit", tint = Brand.Slate500) }
        if (onDelete != null) IconButton(onClick = onDelete) { Icon(Icons.Outlined.DeleteOutline, "Delete", tint = Brand.Danger) }
    }
}

/** Shows the student a record belongs to, for staff screens. */
@Composable
private fun StudentLine(name: String?, extra: String?) {
    if (name == null) return
    Text(listOfNotNull(name, extra).joinToString(" · "), style = MaterialTheme.typography.bodySmall, color = Brand.Navy,
        maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 2.dp))
}

// ── Courses ────────────────────────────────────────────────────────────────────────────

@Composable
fun CoursesScreen(nav: AppNav) {
    val student = nav.user.role == Role.STUDENT
    var search by rememberSaveable { mutableStateOf("") }
    var statusFilter by rememberSaveable { mutableStateOf<String?>(null) }
    val q = debounced(search)
    val state = rememberLoadable(q, statusFilter) {
        if (student) Pair(Repo.myCourses(), runCatching { Repo.myAssignments() }.getOrDefault(emptyList()))
        else Pair(Repo.allCourses(q.ifEmpty { null }, null, statusFilter), emptyList())
    }
    var editing by remember { mutableStateOf<Course?>(null) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<Course?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current

    Box {
        LoadableList(state, header = {
            if (!student) {
                item { SearchBox(search, { search = it }, "Search student or course") }
                item { ChipRow(listOf(null to "All", "Ongoing" to "Ongoing", "Completed" to "Completed"), statusFilter) { statusFilter = it } }
            }
        }) { (courses, assigned) ->
            if (assigned.isNotEmpty()) {
                item { SectionTitle("Assigned by faculty") }
                items(assigned, key = { "a" + it.id }) { a ->
                    AppCard(onClick = a.courseLink?.let { link -> { context.openLink(link, toast) } }) {
                        Text(a.courseName, style = MaterialTheme.typography.titleSmall)
                        Text(a.subject, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                        if (!a.description.isNullOrBlank()) Text(a.description, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 4.dp))
                        a.facultyName?.let { InfoLine(Icons.Outlined.Person, "Assigned by $it") }
                        if (!a.courseLink.isNullOrBlank()) InfoLine(Icons.Outlined.Link, "Open course")
                    }
                }
                item { SectionTitle(if (student) "My courses" else "Courses") }
            }
            if (courses.isEmpty()) item {
                EmptyBox(if (student) "No courses yet" else "No courses found",
                    if (student) "Add the online courses you are taking to track progress." else "Students' online courses will appear here.",
                    Icons.AutoMirrored.Outlined.MenuBook, if (student) "Add course" else null, if (student) ({ adding = true }) else null)
            }
            items(courses, key = { it.id }) { c ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(c.courseName, style = MaterialTheme.typography.titleSmall)
                            if (!student) StudentLine(c.studentName, listOfNotNull(c.enrollmentNo, c.department).joinToString(" · ").ifEmpty { null })
                            Text(listOfNotNull(c.platform, c.category).joinToString(" · "), style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                        }
                        StatusPill(c.status)
                    }
                    Spacer(Modifier.height(10.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        LinearProgressIndicator(progress = { c.progress / 100f }, modifier = Modifier.weight(1f).height(8.dp).clip(RoundedCornerShape(50)),
                            color = if (c.status == "Completed") Brand.Success else Brand.Navy, trackColor = Brand.Slate100, strokeCap = StrokeCap.Round, drawStopIndicator = {})
                        Spacer(Modifier.width(10.dp))
                        Text("${c.progress}%", style = MaterialTheme.typography.labelLarge)
                    }
                    if (!c.skills.isNullOrBlank()) InfoLine(Icons.AutoMirrored.Outlined.TrendingUp, "Skills: ${c.skills}")
                    if (!c.expectedCompletion.isNullOrBlank()) InfoLine(Icons.Outlined.Event, "Target: ${formatDate(c.expectedCompletion)}")
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (!c.courseLink.isNullOrBlank()) TextButton(onClick = { context.openLink(c.courseLink, toast) }) { Text("Open course") }
                        Spacer(Modifier.weight(1f))
                        if (student) {
                            TextButton(onClick = { editing = c }) { Text("Update progress") }
                            IconButton(onClick = { deleting = c }) { Icon(Icons.Outlined.DeleteOutline, "Delete", tint = Brand.Danger) }
                        }
                    }
                }
            }
        }
        if (student) AddFab("Add course") { adding = true }
    }

    if (adding) CourseForm(onDismiss = { adding = false }, onSaved = { adding = false; state.reload() })
    editing?.let { c ->
        var progress by remember(c.id) { mutableFloatStateOf(c.progress.toFloat()) }
        var saving by remember { mutableStateOf(false) }
        AlertDialog(
            onDismissRequest = { editing = null },
            title = { Text("Update progress") },
            text = {
                Column {
                    Text(c.courseName, style = MaterialTheme.typography.titleSmall)
                    Spacer(Modifier.height(12.dp))
                    Text("${progress.toInt()}% complete", style = MaterialTheme.typography.headlineSmall, color = Brand.Navy)
                    Slider(progress, { progress = it }, valueRange = 0f..100f, steps = 19)
                    Text(if (progress >= 100f) "Marked as completed." else "Set to 100% when you finish.", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                }
            },
            confirmButton = {
                Button(enabled = !saving, onClick = {
                    saving = true
                    val p = progress.toInt()
                    run({ Repo.updateCourseProgress(c.id, p, if (p >= 100) "Completed" else "Ongoing"); "Progress saved" }) { ok -> saving = false; if (ok) { editing = null; state.reload() } }
                }) { Text(if (saving) "Saving…" else "Save") }
            },
            dismissButton = { TextButton(onClick = { editing = null }) { Text("Cancel") } },
        )
    }
    deleting?.let { c ->
        ConfirmDialog("Delete course?", "“${c.courseName}” will be removed from your record.",
            onConfirm = { run({ Repo.deleteCourse(c.id); "Course deleted" }) { ok -> if (ok) state.reload() } }, onDismiss = { deleting = null })
    }
}

@Composable
private fun CourseForm(onDismiss: () -> Unit, onSaved: () -> Unit) {
    val f = remember { FormState(mapOf("status" to "Ongoing", "startDate" to LocalDate.now().toString())) }
    var saving by remember { mutableStateOf(false) }
    val run = rememberAction()
    FormSheet("Add course", saving, onDismiss, onSave = {
        if (!f.require("courseName" to "Course name is required", "platform" to "Choose a platform", "category" to "Choose a category")) return@FormSheet
        val progress = f["progress"].toIntOrNull()?.coerceIn(0, 100) ?: 0
        saving = true
        run({
            Repo.addCourse(mapOf(
                "courseName" to f.trimmed("courseName"), "platform" to f["platform"], "category" to f["category"],
                "status" to if (progress >= 100) "Completed" else f["status"], "progress" to progress,
                "startDate" to f.trimmed("startDate"), "expectedCompletionDate" to f.trimmed("expected"),
                "skillsToBeLearnt" to f.trimmed("skills"), "courseLink" to f.trimmed("link"),
            )); "Course added"
        }) { ok -> saving = false; if (ok) { onSaved() } }
    }) {
        AppField(f["courseName"], { f.set("courseName", it) }, "Course name", error = f.errors["courseName"])
        DropdownField(f["platform"], Catalog.COURSE_PLATFORMS, { f.set("platform", it) }, "Platform", error = f.errors["platform"])
        DropdownField(f["category"], Catalog.COURSE_CATEGORIES, { f.set("category", it) }, "Category", error = f.errors["category"])
        AppField(f["progress"], { f.set("progress", it.filter(Char::isDigit).take(3)) }, "Progress % (optional)", keyboardType = KeyboardType.Number)
        DateField(f["startDate"], { f.set("startDate", it) }, "Start date")
        DateField(f["expected"], { f.set("expected", it) }, "Expected completion (optional)")
        AppField(f["skills"], { f.set("skills", it) }, "Skills you will learn (optional)")
        AppField(f["link"], { f.set("link", it) }, "Course link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
    }
}

// ── Course assignments (faculty/admin) ─────────────────────────────────────────────────

@Composable
fun AssignmentsScreen(nav: AppNav) {
    val state = rememberLoadable { Repo.assignments() }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<String?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current
    Box {
        LoadableList(state) { list ->
            item {
                Text("Assign a course to a department and semester. Students in that cohort see it on their Courses screen.",
                    style = MaterialTheme.typography.bodyMedium, color = Brand.Slate500)
            }
            if (list.isEmpty()) item { EmptyBox("No assignments yet", "Courses you assign to a cohort appear here.", Icons.Outlined.School) }
            items(list, key = { it.id }) { a ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(a.courseName, style = MaterialTheme.typography.titleSmall)
                            Text(a.subject, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                        }
                        CardActions(null) { deleting = a.id }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.padding(top = 6.dp)) {
                        a.department?.let { Pill(it, Brand.Navy, Brand.Sky) }
                        a.semester?.let { Pill("Sem $it", Brand.Navy, Brand.Sky) }
                    }
                    if (!a.description.isNullOrBlank()) Text(a.description, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 6.dp))
                    a.facultyName?.let { InfoLine(Icons.Outlined.Person, "By $it · ${formatDate(a.createdAt)}") }
                    if (!a.courseLink.isNullOrBlank()) TextButton(onClick = { context.openLink(a.courseLink, toast) }) { Text("Open course link") }
                }
            }
        }
        AddFab("Assign course") { adding = true }
    }
    if (adding) {
        val f = remember { FormState() }
        var saving by remember { mutableStateOf(false) }
        FormSheet("Assign course", saving, { adding = false }, onSave = {
            if (!f.require("courseName" to "Course name is required", "subject" to "Subject is required",
                    "department" to "Choose a department", "semester" to "Choose a semester")) return@FormSheet
            saving = true
            run({
                Repo.assignCourse(mapOf("courseName" to f.trimmed("courseName"), "subject" to f.trimmed("subject"),
                    "description" to f.trimmed("description"), "courseLink" to f.trimmed("link"),
                    "department" to f["department"], "semester" to f["semester"])); "Course assigned"
            }) { ok -> saving = false; if (ok) { adding = false; state.reload() } }
        }, saveLabel = "Assign") {
            AppField(f["courseName"], { f.set("courseName", it) }, "Course name", error = f.errors["courseName"])
            AppField(f["subject"], { f.set("subject", it) }, "Subject", error = f.errors["subject"])
            DropdownField(f["department"], Catalog.ALL_DEPARTMENTS, { f.set("department", it) }, "Department", error = f.errors["department"])
            DropdownField(f["semester"], (1..8).map { it.toString() }, { f.set("semester", it) }, "Semester", error = f.errors["semester"])
            AppField(f["description"], { f.set("description", it) }, "Description (optional)", singleLine = false, minLines = 2)
            AppField(f["link"], { f.set("link", it) }, "Course link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        }
    }
    deleting?.let { id ->
        ConfirmDialog("Remove assignment?", "Students will no longer see this course.",
            onConfirm = { run({ Repo.deleteAssignment(id); "Assignment removed" }) { ok -> if (ok) state.reload() } }, onDismiss = { deleting = null })
    }
}

// ── Projects ───────────────────────────────────────────────────────────────────────────

@Composable
fun ProjectsScreen(nav: AppNav) {
    val student = nav.user.role == Role.STUDENT
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q) {
        if (student) Repo.myProjects()
        else Repo.allProjects(null).filter { p -> q.isEmpty() || listOfNotNull(p.title, p.studentName, p.techStack).any { it.contains(q, true) } }
    }
    var editing by remember { mutableStateOf<Project?>(null) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<Project?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current

    Box {
        LoadableList(state, header = { if (!student) item { SearchBox(search, { search = it }, "Search project, student or tech") } }) { list ->
            if (list.isEmpty()) item {
                EmptyBox(if (student) "No projects yet" else "No projects found",
                    if (student) "Showcase what you have built. Projects appear on your portfolio." else null,
                    Icons.Outlined.Code, if (student) "Add project" else null, if (student) ({ adding = true }) else null)
            }
            items(list, key = { it.id }) { p ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(p.title, style = MaterialTheme.typography.titleSmall)
                            if (!student) StudentLine(p.studentName, p.department)
                        }
                        StatusPill(p.status)
                    }
                    if (p.description.isNotBlank()) Text(p.description, style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 4, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 6.dp))
                    if (!p.techStack.isNullOrBlank()) InfoLine(Icons.Outlined.Code, p.techStack, maxLines = 2)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (!p.githubLink.isNullOrBlank()) TextButton(onClick = { context.openLink(p.githubLink, toast) }) { Text("GitHub") }
                        if (!p.liveLink.isNullOrBlank()) TextButton(onClick = { context.openLink(p.liveLink, toast) }) { Text("Live demo") }
                        Spacer(Modifier.weight(1f))
                        if (student) CardActions({ editing = p }) { deleting = p }
                    }
                }
            }
        }
        if (student) AddFab("Add project") { adding = true }
    }
    if (adding || editing != null) ProjectForm(editing, onDismiss = { adding = false; editing = null }, onSaved = { adding = false; editing = null; state.reload() })
    deleting?.let { p ->
        ConfirmDialog("Delete project?", "“${p.title}” will be removed.", onConfirm = { run({ Repo.deleteProject(p.id); "Project deleted" }) { ok -> if (ok) state.reload() } },
            onDismiss = { deleting = null })
    }
}

@Composable
private fun ProjectForm(p: Project?, onDismiss: () -> Unit, onSaved: () -> Unit) {
    val f = remember(p?.id) {
        FormState(mapOf("title" to p?.title.orEmpty(), "description" to p?.description.orEmpty(), "github" to p?.githubLink.orEmpty(),
            "live" to p?.liveLink.orEmpty(), "tech" to p?.techStack.orEmpty(), "status" to (p?.status ?: "Completed")))
    }
    var saving by remember { mutableStateOf(false) }
    val run = rememberAction()
    FormSheet(if (p == null) "Add project" else "Edit project", saving, onDismiss, onSave = {
        if (!f.require("title" to "Title is required", "description" to "Describe the project")) return@FormSheet
        saving = true
        run({
            Repo.saveProject(p?.id, mapOf("title" to f.trimmed("title"), "description" to f.trimmed("description"),
                "githubLink" to f.trimmed("github"), "liveLink" to f.trimmed("live"), "techStack" to f.trimmed("tech"), "status" to f["status"]))
            if (p == null) "Project added" else "Project updated"
        }) { ok -> saving = false; if (ok) { onSaved() } }
    }) {
        AppField(f["title"], { f.set("title", it) }, "Project title", error = f.errors["title"])
        AppField(f["description"], { f.set("description", it) }, "Description", error = f.errors["description"], singleLine = false, minLines = 3)
        AppField(f["tech"], { f.set("tech", it) }, "Tech stack", placeholder = "React, Node.js, MongoDB")
        AppField(f["github"], { f.set("github", it) }, "GitHub link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        AppField(f["live"], { f.set("live", it) }, "Live link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        DropdownField(f["status"], Catalog.PROJECT_STATUS, { f.set("status", it) }, "Status")
    }
}

// ── Internships (student records / staff monitoring) ───────────────────────────────────

@Composable
fun InternshipsScreen(nav: AppNav) {
    val student = nav.user.role == Role.STUDENT
    var search by rememberSaveable { mutableStateOf("") }
    val q = debounced(search)
    val state = rememberLoadable(q) {
        if (student) Repo.myInternships()
        else Repo.allInternships(q.ifEmpty { null }).filter { i -> q.isEmpty() || listOfNotNull(i.companyName, i.role, i.studentName, i.enrollmentNo).any { it.contains(q, true) } }
    }
    var editing by remember { mutableStateOf<Internship?>(null) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<Internship?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current

    Box {
        LoadableList(state, header = { if (!student) item { SearchBox(search, { search = it }, "Search company, role or student") } }) { list ->
            if (list.isEmpty()) item {
                EmptyBox(if (student) "No internships yet" else "No internships found",
                    if (student) "Add internships you have done or are doing now." else null,
                    Icons.Outlined.Work, if (student) "Add internship" else null, if (student) ({ adding = true }) else null)
            }
            items(list, key = { it.id }) { i ->
                AppCard {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(Modifier.weight(1f)) {
                            Text(i.role, style = MaterialTheme.typography.titleSmall)
                            Text(i.companyName, style = MaterialTheme.typography.bodyMedium, color = Brand.Navy)
                            if (!student) StudentLine(i.studentName, listOfNotNull(i.enrollmentNo, i.department).joinToString(" · ").ifEmpty { null })
                        }
                        StatusPill(i.status)
                    }
                    InfoLine(Icons.Outlined.Schedule, "${formatDate(i.startDate)} – ${if (i.endDate.isNullOrBlank()) "Present" else formatDate(i.endDate)}")
                    val where = listOfNotNull(i.location, i.internshipType).joinToString(" · ")
                    if (where.isNotEmpty()) InfoLine(Icons.Outlined.LocationOn, where)
                    if (!i.description.isNullOrBlank()) Text(i.description, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 4, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 6.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (!i.certificateUrl.isNullOrBlank()) TextButton(onClick = { context.openLink(i.certificateUrl, toast) }) { Text("Certificate") }
                        Spacer(Modifier.weight(1f))
                        if (student) CardActions({ editing = i }) { deleting = i }
                    }
                }
            }
        }
        if (student) AddFab("Add internship") { adding = true }
    }
    if (adding || editing != null) InternshipForm(editing, onDismiss = { adding = false; editing = null }, onSaved = { adding = false; editing = null; state.reload() })
    deleting?.let { i ->
        ConfirmDialog("Delete internship?", "${i.role} at ${i.companyName} will be removed.",
            onConfirm = { run({ Repo.deleteInternship(i.id); "Internship deleted" }) { ok -> if (ok) state.reload() } }, onDismiss = { deleting = null })
    }
}

@Composable
private fun InternshipForm(i: Internship?, onDismiss: () -> Unit, onSaved: () -> Unit) {
    fun day(v: String?) = parseDate(v)?.toLocalDate()?.toString().orEmpty()
    val f = remember(i?.id) {
        FormState(mapOf("company" to i?.companyName.orEmpty(), "role" to i?.role.orEmpty(), "start" to day(i?.startDate), "end" to day(i?.endDate),
            "status" to (i?.status ?: "Ongoing"), "description" to i?.description.orEmpty(), "certificate" to i?.certificateUrl.orEmpty(),
            "location" to i?.location.orEmpty(), "type" to i?.internshipType.orEmpty()))
    }
    var saving by remember { mutableStateOf(false) }
    val run = rememberAction()
    FormSheet(if (i == null) "Add internship" else "Edit internship", saving, onDismiss, onSave = {
        if (!f.require("company" to "Company is required", "role" to "Role is required", "start" to "Choose the start date")) return@FormSheet
        if (f["status"] == "Completed" && f["end"].isBlank()) { f.errors = mapOf("end" to "Choose the end date"); return@FormSheet }
        saving = true
        run({
            Repo.saveInternship(i?.id, mapOf("companyName" to f.trimmed("company"), "role" to f.trimmed("role"), "startDate" to f.trimmed("start"),
                "endDate" to f.trimmed("end"), "status" to f["status"], "description" to f.trimmed("description"),
                "certificateUrl" to f.trimmed("certificate"), "location" to f.trimmed("location"), "internshipType" to f.trimmed("type")))
            if (i == null) "Internship added" else "Internship updated"
        }) { ok -> saving = false; if (ok) { onSaved() } }
    }) {
        AppField(f["company"], { f.set("company", it) }, "Company / organisation", error = f.errors["company"])
        AppField(f["role"], { f.set("role", it) }, "Role", error = f.errors["role"], placeholder = "e.g. Software Development Intern")
        DropdownField(f["status"], Catalog.INTERNSHIP_STATUS, { f.set("status", it) }, "Status")
        DateField(f["start"], { f.set("start", it) }, "Start date", error = f.errors["start"], allowFuture = false)
        DateField(f["end"], { f.set("end", it) }, if (f["status"] == "Completed") "End date" else "End date (optional)", error = f.errors["end"])
        AppField(f["location"], { f.set("location", it) }, "Location (optional)")
        DropdownField(f["type"], Catalog.INTERNSHIP_TYPES, { f.set("type", it) }, "Type (optional)")
        AppField(f["description"], { f.set("description", it) }, "What did you work on? (optional)", singleLine = false, minLines = 3)
        AppField(f["certificate"], { f.set("certificate", it) }, "Certificate link (optional)", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
    }
}

// ── Internship opportunities (student view of postings) ────────────────────────────────

@Composable
private fun PostingCard(p: Posting, onApply: (() -> Unit)?, actions: (@Composable () -> Unit)? = null) {
    AppCard {
        Row(verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(1f)) {
                Text(p.role, style = MaterialTheme.typography.titleSmall)
                Text(p.companyName, style = MaterialTheme.typography.bodyMedium, color = Brand.Navy)
            }
            val closed = p.deadline?.let { parseDate(it)?.toLocalDate()?.isBefore(LocalDate.now()) } == true
            if (closed) StatusPill("Closed") else if (p.deadline != null) Pill("Open", Brand.Success, Brand.SuccessBg)
        }
        if (!p.location.isNullOrBlank()) InfoLine(Icons.Outlined.LocationOn, p.location)
        if (!p.stipend.isNullOrBlank()) InfoLine(Icons.Outlined.Payments, p.stipend)
        if (!p.deadline.isNullOrBlank()) InfoLine(Icons.Outlined.Event, "Apply by ${formatDate(p.deadline)}")
        if (!p.description.isNullOrBlank()) Text(p.description, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 6.dp))
        if (!p.requirements.isNullOrBlank()) {
            Text("Requirements", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 8.dp))
            Text(p.requirements, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        p.creatorName?.let { InfoLine(Icons.Outlined.Person, "Posted by $it · ${formatDate(p.createdAt)}") }
        Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            if (onApply != null && !p.applyLink.isNullOrBlank()) Button(onClick = onApply) {
                Icon(Icons.Outlined.Language, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Apply")
            }
            Spacer(Modifier.weight(1f))
            actions?.invoke()
        }
    }
}

@Composable
fun OpportunitiesScreen(nav: AppNav) {
    var search by rememberSaveable { mutableStateOf("") }
    val state = rememberLoadable { Repo.postings() }
    val context = LocalContext.current
    val toast = LocalToast.current
    LoadableList(state, header = { item { SearchBox(search, { search = it }, "Search company, role or location") } }) { all ->
        val list = all.filter { p -> search.isBlank() || listOfNotNull(p.companyName, p.role, p.location).any { it.contains(search.trim(), true) } }
        if (list.isEmpty()) item {
            EmptyBox(if (all.isEmpty()) "No openings right now" else "No matching openings",
                if (all.isEmpty()) "Internships posted by faculty will appear here. Check back soon." else "Try a different search.", Icons.Outlined.Business)
        }
        items(list, key = { it.id }) { p -> PostingCard(p, onApply = { context.openLink(p.applyLink, toast) }) }
    }
}

// ── Internship postings (faculty/admin manage) ─────────────────────────────────────────

@Composable
fun PostingsScreen(nav: AppNav) {
    val state = rememberLoadable { Repo.postings() }
    var editing by remember { mutableStateOf<Posting?>(null) }
    var adding by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf<Posting?>(null) }
    val run = rememberAction()
    val context = LocalContext.current
    val toast = LocalToast.current
    Box {
        LoadableList(state) { list ->
            if (list.isEmpty()) item { EmptyBox("No postings yet", "Post an internship opening and every student is notified.", Icons.Outlined.Business, "Post opening") { adding = true } }
            items(list, key = { it.id }) { p ->
                PostingCard(p, onApply = { context.openLink(p.applyLink, toast) }) { CardActions({ editing = p }) { deleting = p } }
            }
        }
        AddFab("Post opening") { adding = true }
    }
    if (adding || editing != null) {
        val p = editing
        val f = remember(p?.id, adding) {
            FormState(mapOf("company" to p?.companyName.orEmpty(), "role" to p?.role.orEmpty(), "location" to p?.location.orEmpty(),
                "stipend" to p?.stipend.orEmpty(), "deadline" to (parseDate(p?.deadline)?.toLocalDate()?.toString() ?: ""),
                "description" to p?.description.orEmpty(), "requirements" to p?.requirements.orEmpty(), "link" to p?.applyLink.orEmpty()))
        }
        var saving by remember { mutableStateOf(false) }
        FormSheet(if (p == null) "Post internship opening" else "Edit opening", saving, { adding = false; editing = null }, onSave = {
            if (!f.require("company" to "Company is required", "role" to "Role is required", "link" to "Add the application link")) return@FormSheet
            saving = true
            run({
                Repo.savePosting(p?.id, mapOf("companyName" to f.trimmed("company"), "role" to f.trimmed("role"), "location" to f.trimmed("location"),
                    "stipend" to f.trimmed("stipend"), "deadline" to f.trimmed("deadline"), "description" to f.trimmed("description"),
                    "requirements" to f.trimmed("requirements"), "applyLink" to f.trimmed("link")))
                if (p == null) "Opening posted. Students have been notified." else "Opening updated"
            }) { ok -> saving = false; if (ok) { adding = false; editing = null; state.reload() } }
        }, saveLabel = if (p == null) "Post" else "Save") {
            AppField(f["company"], { f.set("company", it) }, "Company", error = f.errors["company"])
            AppField(f["role"], { f.set("role", it) }, "Role", error = f.errors["role"])
            AppField(f["location"], { f.set("location", it) }, "Location", placeholder = "Remote / City")
            AppField(f["stipend"], { f.set("stipend", it) }, "Stipend (optional)", placeholder = "₹10,000 / month")
            DateField(f["deadline"], { f.set("deadline", it) }, "Apply by (optional)")
            AppField(f["description"], { f.set("description", it) }, "Description", singleLine = false, minLines = 3)
            AppField(f["requirements"], { f.set("requirements", it) }, "Requirements (optional)", singleLine = false, minLines = 2)
            AppField(f["link"], { f.set("link", it) }, "Application link", error = f.errors["link"], keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        }
    }
    deleting?.let { p ->
        ConfirmDialog("Remove opening?", "${p.role} at ${p.companyName} will no longer be shown to students.",
            onConfirm = { run({ Repo.deletePosting(p.id); "Opening removed" }) { ok -> if (ok) state.reload() } }, onDismiss = { deleting = null })
    }
}
