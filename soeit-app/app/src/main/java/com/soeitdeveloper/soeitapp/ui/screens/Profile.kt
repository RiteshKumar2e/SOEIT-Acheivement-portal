package com.soeitdeveloper.soeitapp.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.outlined.Badge
import androidx.compose.material.icons.outlined.CameraAlt
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.Language
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Phone
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Star
import androidx.compose.material.icons.outlined.Work
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.User
import com.soeitdeveloper.soeitapp.data.formatDate
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Dest
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.AppField
import com.soeitdeveloper.soeitapp.ui.components.Avatar
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.FormSheet
import com.soeitdeveloper.soeitapp.ui.components.InfoLine
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.PasswordField
import com.soeitdeveloper.soeitapp.ui.components.Pill
import com.soeitdeveloper.soeitapp.ui.components.SectionTitle
import com.soeitdeveloper.soeitapp.ui.components.StatusPill
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.readUpload
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.components.shareText
import com.soeitdeveloper.soeitapp.ui.components.userMessage
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.launch

private const val WEBSITE = "https://soeit-acheivement-portal.vercel.app"
fun portfolioLink(userId: String) = "$WEBSITE/portfolio/$userId"

@Composable
fun ProfileScreen(nav: AppNav) {
    val live by nav.session.user.collectAsStateWithLifecycle()
    val u = live ?: nav.user
    val context = LocalContext.current
    val toast = LocalToast.current
    val scope = rememberCoroutineScope()
    var editing by remember { mutableStateOf(false) }
    var changingPassword by remember { mutableStateOf(false) }
    var uploadingPhoto by remember { mutableStateOf(false) }
    var savingPublic by remember { mutableStateOf(false) }
    var confirmLogout by remember { mutableStateOf(false) }
    val student = u.role == Role.STUDENT

    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        if (uri == null) return@rememberLauncherForActivityResult
        val upload = context.readUpload(uri, "profileImage").getOrElse { toast(it.message ?: "Could not use this photo"); return@rememberLauncherForActivityResult }
        uploadingPhoto = true
        scope.launch {
            try { nav.session.update(Repo.updateProfile(emptyMap(), upload)); toast("Photo updated") }
            catch (e: Exception) { toast(e.userMessage()) } finally { uploadingPhoto = false }
        }
    }

    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        AppCard {
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                Box {
                    Avatar(u.name, u.profileImage, size = 96.dp)
                    Surface(
                        onClick = { photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        shape = CircleShape, color = Brand.Navy, modifier = Modifier.align(Alignment.BottomEnd).size(34.dp).border(2.dp, Color.White, CircleShape),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            if (uploadingPhoto) androidx.compose.material3.CircularProgressIndicator(Modifier.size(16.dp), color = Color.White, strokeWidth = 2.dp)
                            else Icon(Icons.Outlined.CameraAlt, "Change photo", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                    }
                }
                Spacer(Modifier.height(12.dp))
                Text(u.name, style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
                Text(listOfNotNull(u.role.label, u.department).joinToString(" · "), color = Brand.Slate500)
                if (!u.bio.isNullOrBlank()) Text(u.bio, style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 8.dp))
                Spacer(Modifier.height(12.dp))
                OutlinedButton(onClick = { editing = true }) { Icon(Icons.Outlined.Edit, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Edit profile") }
            }
        }

        if (student) AppCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.Star, null, tint = Brand.Gold)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text("Public portfolio", style = MaterialTheme.typography.titleSmall)
                    Text(if (u.profilePublic) "Anyone with the link can see your approved work. Contact details stay hidden."
                        else "Only you, faculty and admins can see your portfolio.", style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                }
                Switch(u.profilePublic, enabled = !savingPublic, onCheckedChange = { on ->
                    savingPublic = true
                    scope.launch {
                        try { nav.session.update(Repo.updateProfile(mapOf("profilePublic" to on))); toast(if (on) "Portfolio is now public" else "Portfolio is now private") }
                        catch (e: Exception) { toast(e.userMessage()) } finally { savingPublic = false }
                    }
                })
            }
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { nav.top(Dest.MyPortfolio) }, modifier = Modifier.weight(1f)) { Text("View") }
                OutlinedButton(onClick = {
                    if (!u.profilePublic) toast("Make your portfolio public first") else context.shareText("My SOEIT achievement portfolio: ${portfolioLink(u.id)}")
                }, modifier = Modifier.weight(1f)) { Icon(Icons.Outlined.Share, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Share") }
            }
        }

        AppCard {
            Text("Account", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(4.dp))
            InfoLine(Icons.Outlined.Email, u.email)
            u.enrollmentNo?.let { InfoLine(Icons.Outlined.Badge, (if (u.role == Role.STUDENT) "Enrollment " else "ID ") + it) }
            if (!u.phone.isNullOrBlank()) InfoLine(Icons.Outlined.Phone, u.phone)
            if (student) InfoLine(Icons.Outlined.School, listOfNotNull(u.batch?.let { "Batch $it" }, u.semester?.let { "Semester $it" }, u.section?.let { "Section $it" })
                .joinToString(" · ").ifEmpty { "Add batch and semester in Edit profile" })
            u.createdAt?.let { InfoLine(Icons.Outlined.Work, "Member since ${formatDate(it)}") }
        }

        val links = listOfNotNull(u.linkedIn?.let { Triple("LinkedIn", it, Icons.Outlined.Work) }, u.github?.let { Triple("GitHub", it, Icons.Outlined.Code) },
            u.portfolio?.let { Triple("Website", it, Icons.Outlined.Language) })
        if (links.isNotEmpty()) AppCard {
            Text("Links", style = MaterialTheme.typography.titleMedium)
            links.forEach { (label, url, icon) -> LinkRow(icon, label, url) { context.openLink(url, toast) } }
        }

        if (student) AppCard {
            Text("Education", style = MaterialTheme.typography.titleMedium)
            EduRow("University", u.universityName, u.universityCgpa?.let { "CGPA $it" })
            EduRow("Class 12", u.edu12thSchool, listOfNotNull(u.edu12thYear, u.edu12thPercent?.let { "$it%" }).joinToString(" · ").ifEmpty { null })
            EduRow("Class 10", u.edu10thSchool, listOfNotNull(u.edu10thYear, u.edu10thPercent?.let { "$it%" }).joinToString(" · ").ifEmpty { null })
            if (!u.skills.isNullOrBlank()) {
                Text("Skills", style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 10.dp))
                FlowPills(u.skills.split(',').map { it.trim() }.filter { it.isNotEmpty() })
            }
        }

        AppCard {
            SettingRow(Icons.Outlined.Lock, "Change password") { changingPassword = true }
            HorizontalDivider(color = Brand.Slate100)
            SettingRow(Icons.Outlined.Language, "Open the website") { context.openLink(WEBSITE, toast) }
            HorizontalDivider(color = Brand.Slate100)
            SettingRow(Icons.Outlined.Email, "Contact SOEIT support") { context.openLink("mailto:soeit@arkajainuniversity.ac.in?subject=SOEIT%20Portal%20app%20support", toast) }
            HorizontalDivider(color = Brand.Slate100)
            SettingRow(Icons.AutoMirrored.Outlined.Logout, "Sign out", Brand.Danger) { confirmLogout = true }
        }
        Text("SOEIT Portal · v2.0 · Built by Ritesh Kumar & Gourav Kumar Pandey", style = MaterialTheme.typography.bodySmall,
            color = Brand.Slate400, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp))
    }

    if (editing) EditProfileSheet(u, onDismiss = { editing = false }, onSaved = { nav.session.update(it); editing = false })
    if (changingPassword) ChangePasswordSheet(onDismiss = { changingPassword = false })
    if (confirmLogout) ConfirmDialog("Sign out?", "You will need to sign in again to use the portal.", "Sign out",
        onConfirm = { scope.launch { Repo.logout(); nav.session.clear() } }, onDismiss = { confirmLogout = false })
}

@Composable
private fun LinkRow(icon: ImageVector, label: String, url: String, onClick: () -> Unit) {
    Surface(onClick = onClick, color = Color.Transparent) {
        Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, tint = Brand.Navy, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(label, style = MaterialTheme.typography.labelLarge)
                Text(url, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable
private fun EduRow(label: String, title: String?, detail: String?) {
    Column(Modifier.padding(top = 8.dp)) {
        Text(label, style = MaterialTheme.typography.labelLarge, color = Brand.Slate500)
        Text(title ?: "Not added", style = MaterialTheme.typography.bodyMedium, color = if (title == null) Brand.Slate400 else MaterialTheme.colorScheme.onSurface)
        detail?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500) }
    }
}

@Composable
fun FlowPills(items: List<String>) {
    androidx.compose.foundation.layout.FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier.padding(top = 6.dp)) {
        items.forEach { Pill(it, Brand.Navy, Brand.Sky) }
    }
}

@Composable
private fun SettingRow(icon: ImageVector, label: String, color: Color = MaterialTheme.colorScheme.onSurface, onClick: () -> Unit) {
    Surface(onClick = onClick, color = Color.Transparent) {
        Row(Modifier.fillMaxWidth().padding(vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, tint = if (color == Brand.Danger) color else Brand.Slate500)
            Spacer(Modifier.width(14.dp))
            Text(label, color = color, style = MaterialTheme.typography.bodyLarge)
        }
    }
}

@Composable
private fun EditProfileSheet(u: User, onDismiss: () -> Unit, onSaved: (User) -> Unit) {
    val student = u.role == Role.STUDENT
    val f = remember(u.id) {
        FormState(mapOf("name" to u.name, "phone" to u.phone.orEmpty(), "bio" to u.bio.orEmpty(), "batch" to u.batch.orEmpty(),
            "semester" to u.semester?.toString().orEmpty(), "section" to u.section.orEmpty(), "linkedIn" to u.linkedIn.orEmpty(),
            "github" to u.github.orEmpty(), "portfolio" to u.portfolio.orEmpty(), "skills" to u.skills.orEmpty(),
            "universityCgpa" to u.universityCgpa.orEmpty(), "edu12thSchool" to u.edu12thSchool.orEmpty(), "edu12thYear" to u.edu12thYear.orEmpty(),
            "edu12thPercent" to u.edu12thPercent.orEmpty(), "edu10thSchool" to u.edu10thSchool.orEmpty(), "edu10thYear" to u.edu10thYear.orEmpty(),
            "edu10thPercent" to u.edu10thPercent.orEmpty()))
    }
    var saving by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    FormSheet("Edit profile", saving, onDismiss, onSave = {
        if (!f.require("name" to "Name is required")) return@FormSheet
        if (f["phone"].isNotBlank() && !Regex("""^\+?[\d\s-]{7,15}$""").matches(f["phone"].trim())) { f.errors = mapOf("phone" to "Enter a valid phone number"); return@FormSheet }
        saving = true
        scope.launch {
            try {
                val keys = mutableListOf("name", "phone", "bio", "linkedIn", "github", "portfolio")
                if (student) keys += listOf("batch", "semester", "section", "skills", "universityCgpa", "edu12thSchool", "edu12thYear", "edu12thPercent",
                    "edu10thSchool", "edu10thYear", "edu10thPercent")
                // Empty text clears a field; the server stores it as given.
                onSaved(Repo.updateProfile(keys.associateWith { f[it].trim() }))
                toast("Profile saved")
            } catch (e: Exception) { toast(e.userMessage()) } finally { saving = false }
        }
    }) {
        AppField(f["name"], { f.set("name", it) }, "Full name", error = f.errors["name"], capitalization = KeyboardCapitalization.Words)
        AppField(f["phone"], { f.set("phone", it) }, "Phone", error = f.errors["phone"], keyboardType = KeyboardType.Phone)
        AppField(f["bio"], { f.set("bio", it) }, "About you", singleLine = false, minLines = 2)
        if (student) {
            SectionTitle("Academic")
            DropdownField(f["batch"], Catalog.batchOptions(u.department), { f.set("batch", it) }, "Batch")
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DropdownField(f["semester"], Catalog.semesterOptions(u.department), { f.set("semester", it) }, "Semester", Modifier.weight(1f))
                DropdownField(f["section"], Catalog.SECTIONS, { f.set("section", it) }, "Section", Modifier.weight(1f))
            }
            AppField(f["universityCgpa"], { f.set("universityCgpa", it) }, "University CGPA", keyboardType = KeyboardType.Decimal)
            AppField(f["skills"], { f.set("skills", it) }, "Skills", supporting = "Separate with commas")
            SectionTitle("Class 12")
            AppField(f["edu12thSchool"], { f.set("edu12thSchool", it) }, "School")
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                AppField(f["edu12thYear"], { f.set("edu12thYear", it.filter(Char::isDigit).take(4)) }, "Year", Modifier.weight(1f), keyboardType = KeyboardType.Number)
                AppField(f["edu12thPercent"], { f.set("edu12thPercent", it) }, "Percent", Modifier.weight(1f), keyboardType = KeyboardType.Decimal)
            }
            SectionTitle("Class 10")
            AppField(f["edu10thSchool"], { f.set("edu10thSchool", it) }, "School")
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                AppField(f["edu10thYear"], { f.set("edu10thYear", it.filter(Char::isDigit).take(4)) }, "Year", Modifier.weight(1f), keyboardType = KeyboardType.Number)
                AppField(f["edu10thPercent"], { f.set("edu10thPercent", it) }, "Percent", Modifier.weight(1f), keyboardType = KeyboardType.Decimal)
            }
        }
        SectionTitle("Links")
        AppField(f["linkedIn"], { f.set("linkedIn", it) }, "LinkedIn", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        AppField(f["github"], { f.set("github", it) }, "GitHub", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None)
        AppField(f["portfolio"], { f.set("portfolio", it) }, "Website", keyboardType = KeyboardType.Uri, capitalization = KeyboardCapitalization.None, imeAction = ImeAction.Done)
    }
}

@Composable
private fun ChangePasswordSheet(onDismiss: () -> Unit) {
    val f = remember { FormState() }
    var saving by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    FormSheet("Change password", saving, onDismiss, onSave = {
        val e = mutableMapOf<String, String>()
        if (f["current"].isEmpty()) e["current"] = "Enter your current password"
        Catalog.passwordProblem(f["new"])?.let { e["new"] = it }
        if (f["confirm"] != f["new"]) e["confirm"] = "Passwords do not match"
        f.errors = e
        if (e.isNotEmpty()) return@FormSheet
        saving = true
        scope.launch {
            try { toast(Repo.changePassword(f["current"], f["new"])); onDismiss() }
            catch (ex: Exception) { toast(ex.userMessage()) } finally { saving = false }
        }
    }, saveLabel = "Update") {
        PasswordField(f["current"], { f.set("current", it) }, "Current password", error = f.errors["current"], imeAction = ImeAction.Next)
        PasswordField(f["new"], { f.set("new", it) }, "New password", error = f.errors["new"], imeAction = ImeAction.Next,
            supporting = "8+ characters with upper and lower case, a number and a symbol")
        PasswordField(f["confirm"], { f.set("confirm", it) }, "Confirm new password", error = f.errors["confirm"])
    }
}

// ── Portfolio ──────────────────────────────────────────────────────────────────────────

@Composable
fun PortfolioScreen(nav: AppNav, userId: String) {
    val state = rememberLoadable(userId) { Repo.portfolio(userId) to runCatching { Repo.studentBadges(userId) }.getOrDefault(emptyList()) }
    val context = LocalContext.current
    val toast = LocalToast.current
    val isOwn = userId == nav.user.id

    LoadableList(state) { (p, badges) ->
        val s = p.student
        item {
            AppCard {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    Avatar(s.name, s.profileImage, size = 84.dp)
                    Spacer(Modifier.height(10.dp))
                    Text(s.name, style = MaterialTheme.typography.titleLarge)
                    Text(listOfNotNull(s.department, s.batch?.let { "Batch $it" }).joinToString(" · "), color = Brand.Slate500)
                    s.enrollmentNo?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = Brand.Slate400) }
                    if (!s.bio.isNullOrBlank()) Text(s.bio, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 8.dp))
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                        PortfolioStat(p.totalPoints.toString(), "Points")
                        PortfolioStat(p.achievements.size.toString(), "Achievements")
                        PortfolioStat(p.projects.size.toString(), "Projects")
                        PortfolioStat(p.courses.size.toString(), "Courses")
                    }
                    if (isOwn) {
                        Spacer(Modifier.height(12.dp))
                        if (s.profilePublic) OutlinedButton(onClick = { context.shareText("My SOEIT achievement portfolio: ${portfolioLink(s.id)}") }) {
                            Icon(Icons.Outlined.Share, null, Modifier.size(18.dp)); Spacer(Modifier.width(6.dp)); Text("Share portfolio link")
                        } else Surface(color = Brand.GoldLight, shape = MaterialTheme.shapes.small, onClick = { nav.top(Dest.Profile) }) {
                            Text("Private — only you, faculty and admins can see this. Tap to change in Profile.", style = MaterialTheme.typography.bodySmall,
                                modifier = Modifier.padding(10.dp), textAlign = TextAlign.Center)
                        }
                    }
                    val links = listOfNotNull(s.linkedIn?.let { "LinkedIn" to it }, s.github?.let { "GitHub" to it }, s.portfolio?.let { "Website" to it })
                    if (links.isNotEmpty()) Row {
                        links.forEach { (label, url) -> TextButton(onClick = { context.openLink(url, toast) }) { Text(label) } }
                    }
                }
            }
        }
        if (badges.isNotEmpty()) item {
            AppCard {
                Text("Weekly badges", style = MaterialTheme.typography.titleMedium)
                FlowPills(badges.map { (type, week, pts) -> "$type · ${formatDate(week)} · $pts pts" })
            }
        }
        if (!s.skills.isNullOrBlank()) item {
            AppCard { Text("Skills", style = MaterialTheme.typography.titleMedium); FlowPills(s.skills.split(',').map { it.trim() }.filter { it.isNotEmpty() }) }
        }
        item { SectionTitle("Achievements (${p.achievements.size})") }
        if (p.achievements.isEmpty()) item { EmptyBox("No approved achievements yet") }
        items(p.achievements.size) { i ->
            val a = p.achievements[i]
            AchievementRow(a, onClick = { if (isOwn || nav.user.role != Role.STUDENT) nav.go(Routes.achievement(a.id)) })
        }
        if (p.projects.isNotEmpty()) {
            item { SectionTitle("Projects") }
            items(p.projects.size) { i ->
                val pr = p.projects[i]
                AppCard {
                    Row { Text(pr.title, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f)); StatusPill(pr.status) }
                    if (pr.description.isNotBlank()) Text(pr.description, style = MaterialTheme.typography.bodyMedium, color = Brand.Slate600, maxLines = 3, overflow = TextOverflow.Ellipsis)
                    pr.techStack?.let { InfoLine(Icons.Outlined.Code, it) }
                    Row {
                        pr.githubLink?.let { TextButton(onClick = { context.openLink(it, toast) }) { Text("GitHub") } }
                        pr.liveLink?.let { TextButton(onClick = { context.openLink(it, toast) }) { Text("Live demo") } }
                    }
                }
            }
        }
        if (p.internships.isNotEmpty()) {
            item { SectionTitle("Internships") }
            items(p.internships.size) { i ->
                val it = p.internships[i]
                AppCard {
                    Row { Text(it.role, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f)); StatusPill(it.status) }
                    Text(it.companyName, color = Brand.Navy)
                    InfoLine(Icons.Outlined.Work, "${formatDate(it.startDate)} – ${if (it.endDate.isNullOrBlank()) "Present" else formatDate(it.endDate)}")
                }
            }
        }
        if (p.courses.isNotEmpty()) {
            item { SectionTitle("Courses") }
            items(p.courses.size) { i ->
                val c = p.courses[i]
                AppCard {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(c.courseName, style = MaterialTheme.typography.titleSmall)
                            Text(c.platform, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
                        }
                        Text("${c.progress}%", style = MaterialTheme.typography.titleSmall, color = if (c.status == "Completed") Brand.Success else Brand.Navy)
                    }
                }
            }
        }
    }
}

@Composable
private fun PortfolioStat(value: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, style = MaterialTheme.typography.titleLarge, color = Brand.Navy)
        Text(label, style = MaterialTheme.typography.bodySmall, color = Brand.Slate500)
    }
}
