package com.soeitdeveloper.soeitapp.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Cancel
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.HourglassTop
import androidx.compose.material.icons.outlined.People
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.User
import com.soeitdeveloper.soeitapp.ui.AppNav
import com.soeitdeveloper.soeitapp.ui.Dest
import com.soeitdeveloper.soeitapp.ui.Routes
import com.soeitdeveloper.soeitapp.ui.components.AppCard
import com.soeitdeveloper.soeitapp.ui.components.BarList
import com.soeitdeveloper.soeitapp.ui.components.EmptyBox
import com.soeitdeveloper.soeitapp.ui.components.LoadableList
import com.soeitdeveloper.soeitapp.ui.components.ProgressRow
import com.soeitdeveloper.soeitapp.ui.components.SectionTitle
import com.soeitdeveloper.soeitapp.ui.components.StatCard
import com.soeitdeveloper.soeitapp.ui.components.rememberLoadable
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import java.time.LocalTime

private fun greeting(): String = when (LocalTime.now().hour) { in 5..11 -> "Good morning"; in 12..16 -> "Good afternoon"; else -> "Good evening" }

@Composable
private fun HeroCard(user: User, line: String, extra: (@Composable () -> Unit)? = null) {
    Box(
        Modifier.fillMaxWidth().clip(MaterialTheme.shapes.large)
            .background(Brush.linearGradient(listOf(Brand.NavyLight, Brand.Navy, Brand.NavyDeep))).padding(20.dp),
    ) {
        Column {
            Text(greeting().uppercase(), color = Color(0xFFE0B84C), style = MaterialTheme.typography.labelSmall)
            Spacer(Modifier.height(4.dp))
            Text(user.name, color = Color.White, style = MaterialTheme.typography.headlineSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Spacer(Modifier.height(4.dp))
            Text(line, color = Color.White.copy(alpha = 0.75f), style = MaterialTheme.typography.bodyMedium)
            extra?.let { Spacer(Modifier.height(16.dp)); it() }
        }
    }
}

@Composable
private fun StatGrid(cards: List<@Composable (Modifier) -> Unit>) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        cards.chunked(2).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { it(Modifier.weight(1f)) }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun QuickActions(nav: AppNav, items: List<Dest>) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items.chunked(4).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { d ->
                    Column(
                        Modifier.weight(1f).clip(MaterialTheme.shapes.medium).clickable { nav.top(d) }
                            .background(MaterialTheme.colorScheme.surface).padding(vertical = 12.dp, horizontal = 4.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Box(Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(Brand.Sky), contentAlignment = Alignment.Center) {
                            Icon(d.icon, null, tint = Brand.Navy, modifier = Modifier.size(22.dp))
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(d.shortLabel, style = MaterialTheme.typography.labelMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
                repeat(4 - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

private val Dest.shortLabel: String get() = when (this) {
    Dest.Upload -> "Upload"; Dest.Courses -> "Courses"; Dest.Projects -> "Projects"; Dest.Internships -> "Internships"
    Dest.Opportunities -> "Openings"; Dest.Hackathons -> "Hackathons"; Dest.Events -> "Events"; Dest.Leaderboard -> "Leaders"
    Dest.Notices -> "Notices"; Dest.Verify -> "Verify"; Dest.Students -> "Students"; Dest.Reports -> "Reports"
    Dest.Postings -> "Postings"; Dest.Faculty -> "Faculty"; Dest.Assignments -> "Assign"; Dest.AllAchievements -> "All"
    Dest.MyPortfolio -> "Portfolio"; else -> title
}

// ── Student ────────────────────────────────────────────────────────────────────────────

@Composable
fun StudentDashboard(nav: AppNav) {
    val user = nav.user
    val state = rememberLoadable { Repo.studentStats() }
    LoadableList(state) { s ->
        item {
            HeroCard(user, listOfNotNull(user.department, user.batch?.let { "Batch $it" }, user.semester?.let { "Sem $it" }).joinToString(" · ").ifEmpty { "Student" }) {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(s.totalPoints.toString(), color = Color.White, style = MaterialTheme.typography.headlineLarge)
                    Spacer(Modifier.width(6.dp))
                    Text("activity points", color = Color.White.copy(alpha = 0.75f), modifier = Modifier.padding(bottom = 6.dp))
                    Spacer(Modifier.weight(1f))
                    Surface(color = if (s.fullyCompliant || s.qualified) Brand.SuccessBg else Color.White.copy(alpha = 0.12f), shape = RoundedCornerShape(50)) {
                        val badgeLabel = when {
                            s.fullyCompliant -> "Compliant"
                            s.qualified -> "Points met"
                            else -> "In progress"
                        }
                        Text(badgeLabel, color = if (s.fullyCompliant || s.qualified) Brand.Success else Color.White,
                            style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
                    }
                }
            }
        }
        if (!user.profilePublic) item {
            Surface(color = Brand.GoldLight, shape = MaterialTheme.shapes.medium, onClick = { nav.top(Dest.Profile) }) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Visibility, null, tint = Brand.Gold)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text("Your portfolio is private", style = MaterialTheme.typography.titleSmall)
                        Text("Turn on “Public portfolio” in your profile to share it with recruiters.", style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, tint = Brand.Gold)
                }
            }
        }
        item {
            StatGrid(listOf<@Composable (Modifier) -> Unit>(
                { m -> StatCard("Total submitted", s.all.toString(), Icons.Outlined.EmojiEvents, Brand.Navy, m) { nav.top(Dest.Achievements) } },
                { m -> StatCard("Approved", s.approved.toString(), Icons.Outlined.CheckCircle, Brand.Success, m) { nav.top(Dest.Achievements) } },
                { m -> StatCard("Pending review", s.pending.toString(), Icons.Outlined.HourglassTop, Brand.Warning, m) { nav.top(Dest.Achievements) } },
                { m -> StatCard("Rejected", s.rejected.toString(), Icons.Outlined.Cancel, Brand.Danger, m) { nav.top(Dest.Achievements) } },
            ))
        }
        item {
            AppCard {
                Text("Activity points progress", style = MaterialTheme.typography.titleMedium)
                Text(
                    if (s.remainingTo100 > 0) "Approved points under the AJU activity-points scheme · ${s.remainingTo100} pts remaining to 100."
                    else "Approved points under the AJU activity-points scheme · 100-point requirement met.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(8.dp))
                ProgressRow("Total points", s.totalPoints, s.pointsRequired, Brand.Navy)
                ProgressRow("Years 1–2 points", s.year12Points, s.year12Required, Brand.Gold)
                ProgressRow("Years 3–4 points", s.year34Points, (s.pointsRequired - s.year12Required).coerceAtLeast(1), Brand.Success)
                ProgressRow("Section A mandatory (${s.sectionA.points}/35 pts)", s.sectionA.completedCount, s.sectionA.totalMandatory, Brand.NavyLight)
            }
        }
        item { SectionTitle("Quick actions") }
        item { QuickActions(nav, listOf(Dest.Upload, Dest.Courses, Dest.Projects, Dest.Internships, Dest.Opportunities, Dest.Hackathons, Dest.Events, Dest.MyPortfolio)) }
        if (s.byCategory.isNotEmpty()) item {
            AppCard {
                Text("By category", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                BarList(s.byCategory.sortedByDescending { it.count }.map { it.label to it.count })
            }
        }
        item { SectionTitle("Recent activity", action = "View all", onAction = { nav.top(Dest.Achievements) }) }
        if (s.recent.isEmpty()) item {
            EmptyBox("No achievements yet", "Upload your first certificate to start earning points.", actionLabel = "Upload now", onAction = { nav.top(Dest.Upload) })
        }
        items(s.recent, key = { it.id }) { a -> AchievementRow(a) { nav.go(Routes.achievement(a.id)) } }
    }
}

// ── Faculty and admin ──────────────────────────────────────────────────────────────────

@Composable
fun StaffDashboard(nav: AppNav) {
    val user = nav.user
    val isAdmin = user.role == Role.ADMIN
    val state = rememberLoadable { Repo.dashboard() }
    LoadableList(state) { s ->
        item { HeroCard(user, if (isAdmin) "System administrator" else listOfNotNull("Faculty", user.department).joinToString(" · ")) }
        if (s.pending > 0) item {
            Surface(color = Brand.WarningBg, shape = MaterialTheme.shapes.medium, onClick = { nav.top(Dest.Verify) }) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.HourglassTop, null, tint = Brand.Warning)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text("${s.pending} achievement${if (s.pending == 1) "" else "s"} waiting for review", style = MaterialTheme.typography.titleSmall)
                        Text("Tap to verify submissions.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, tint = Brand.Warning)
                }
            }
        }
        item {
            StatGrid(buildList<@Composable (Modifier) -> Unit> {
                add { m -> StatCard("Students", s.students.toString(), Icons.Outlined.People, Brand.Navy, m) { nav.top(Dest.Students) } }
                if (isAdmin) add { m -> StatCard("Faculty", s.faculty.toString(), Icons.Outlined.School, Brand.NavyLight, m) { nav.top(Dest.Faculty) } }
                add { m -> StatCard("Achievements", s.total.toString(), Icons.Outlined.EmojiEvents, Brand.Gold, m) { nav.top(Dest.AllAchievements) } }
                add { m -> StatCard("Pending", s.pending.toString(), Icons.Outlined.HourglassTop, Brand.Warning, m) { nav.top(Dest.Verify) } }
                add { m -> StatCard("Approved", s.approved.toString(), Icons.Outlined.CheckCircle, Brand.Success, m) { nav.top(Dest.AllAchievements) } }
                add { m -> StatCard("Rejected", s.rejected.toString(), Icons.Outlined.Cancel, Brand.Danger, m) { nav.top(Dest.AllAchievements) } }
            })
        }
        item { SectionTitle("Quick actions") }
        item {
            QuickActions(nav, if (isAdmin) listOf(Dest.Verify, Dest.Students, Dest.Faculty, Dest.Reports, Dest.Notices, Dest.Events, Dest.Postings, Dest.Hackathons)
            else listOf(Dest.Verify, Dest.Students, Dest.Reports, Dest.Notices, Dest.Events, Dest.Postings, Dest.Assignments, Dest.Hackathons))
        }
        if (s.byCategory.isNotEmpty()) item {
            AppCard {
                Text("Achievements by category", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                BarList(s.byCategory.sortedByDescending { it.count }.map { it.label to it.count })
            }
        }
        if (s.byDepartment.isNotEmpty()) item {
            AppCard {
                Text("By department", style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(6.dp))
                BarList(s.byDepartment.sortedByDescending { it.count }.map { it.label to it.count }, Brand.Gold)
            }
        }
        if (s.recent.isNotEmpty()) {
            item { SectionTitle("Latest submissions", action = "Review", onAction = { nav.top(Dest.Verify) }) }
            items(s.recent, key = { it.id }) { a -> AchievementRow(a, showStudent = true) { nav.go(Routes.achievement(a.id)) } }
        }
    }
}
