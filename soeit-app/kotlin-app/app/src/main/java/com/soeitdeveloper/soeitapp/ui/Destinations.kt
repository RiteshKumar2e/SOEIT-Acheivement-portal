package com.soeitdeveloper.soeitapp.ui

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Assignment
import androidx.compose.material.icons.outlined.Analytics
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Campaign
import androidx.compose.material.icons.outlined.CloudUpload
import androidx.compose.material.icons.outlined.Code
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.Leaderboard
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.People
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.Terminal
import androidx.compose.material.icons.outlined.TravelExplore
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material.icons.outlined.Work
import androidx.compose.material.icons.outlined.WorkOutline
import androidx.compose.material.icons.outlined.Star
import androidx.compose.ui.graphics.vector.ImageVector
import com.soeitdeveloper.soeitapp.data.Role

/** A screen inside the signed-in app. [route] is the navigation route; [title] shows in the top bar. */
enum class Dest(val route: String, val title: String, val icon: ImageVector) {
    Home("home", "Dashboard", Icons.Outlined.Dashboard),
    Achievements("achievements", "My Achievements", Icons.Outlined.EmojiEvents),
    Upload("upload", "Upload Achievement", Icons.Outlined.CloudUpload),
    Courses("courses", "Courses", Icons.AutoMirrored.Outlined.MenuBook),
    Projects("projects", "Projects", Icons.Outlined.Code),
    Internships("internships", "Internships", Icons.Outlined.Work),
    Opportunities("opportunities", "Internship Opportunities", Icons.Outlined.TravelExplore),
    Hackathons("hackathons", "Hackathons", Icons.Outlined.Terminal),
    Events("events", "Campus Events", Icons.Outlined.CalendarMonth),
    Notices("notices", "Notices", Icons.Outlined.Campaign),
    Notifications("notifications", "Notifications", Icons.Outlined.Notifications),
    Leaderboard("leaderboard", "Leaderboard", Icons.Outlined.Leaderboard),
    Profile("profile", "My Profile", Icons.Outlined.Person),
    Verify("verify", "Verify Achievements", Icons.Outlined.VerifiedUser),
    AllAchievements("all-achievements", "All Achievements", Icons.Outlined.EmojiEvents),
    Students("students", "Student Directory", Icons.Outlined.People),
    Faculty("faculty", "Faculty Registry", Icons.Outlined.School),
    Reports("reports", "Reports & Analytics", Icons.Outlined.Analytics),
    Postings("postings", "Internship Postings", Icons.Outlined.WorkOutline),
    Assignments("assignments", "Course Assignments", Icons.AutoMirrored.Outlined.Assignment),
    MyPortfolio("my-portfolio", "My Portfolio", Icons.Outlined.Star),
    ;

    companion object {
        fun of(route: String?): Dest? = entries.firstOrNull { route == it.route || route?.startsWith(it.route + "?") == true }
    }
}

/** Detail routes with arguments. */
object Routes {
    const val ACHIEVEMENT = "achievement/{id}"
    fun achievement(id: String) = "achievement/$id"
    const val EDIT_ACHIEVEMENT = "edit-achievement/{id}"
    fun editAchievement(id: String) = "edit-achievement/$id"
    const val PORTFOLIO = "portfolio/{userId}"
    fun portfolio(userId: String) = "portfolio/$userId"
}

data class MenuSection(val title: String, val items: List<Dest>)

fun drawerMenu(role: Role): List<MenuSection> = when (role) {
    Role.STUDENT -> listOf(
        MenuSection("Main", listOf(Dest.Home, Dest.Events, Dest.Notices, Dest.Notifications)),
        MenuSection("Achievements", listOf(Dest.Achievements, Dest.Upload, Dest.Leaderboard, Dest.MyPortfolio)),
        MenuSection("Academic", listOf(Dest.Courses, Dest.Projects)),
        MenuSection("Career & Talent", listOf(Dest.Internships, Dest.Opportunities, Dest.Hackathons)),
    )
    Role.FACULTY -> listOf(
        MenuSection("Main", listOf(Dest.Home, Dest.Events, Dest.Notices, Dest.Notifications)),
        MenuSection("Achievements", listOf(Dest.Verify, Dest.AllAchievements, Dest.Leaderboard)),
        MenuSection("Academic", listOf(Dest.Students, Dest.Courses, Dest.Assignments, Dest.Projects)),
        MenuSection("Resources", listOf(Dest.Postings, Dest.Internships, Dest.Hackathons)),
        MenuSection("Analytics", listOf(Dest.Reports)),
    )
    Role.ADMIN -> listOf(
        MenuSection("System Admin", listOf(Dest.Home, Dest.Events, Dest.Notices, Dest.Notifications)),
        MenuSection("Verification", listOf(Dest.Verify, Dest.AllAchievements, Dest.Leaderboard)),
        MenuSection("User Management", listOf(Dest.Students, Dest.Faculty)),
        MenuSection("Academic", listOf(Dest.Courses, Dest.Assignments, Dest.Projects)),
        MenuSection("Resources", listOf(Dest.Postings, Dest.Internships, Dest.Hackathons)),
        MenuSection("Institution", listOf(Dest.Reports)),
    )
}

fun bottomTabs(role: Role): List<Dest> = when (role) {
    Role.STUDENT -> listOf(Dest.Home, Dest.Achievements, Dest.Upload, Dest.Opportunities, Dest.Profile)
    Role.FACULTY -> listOf(Dest.Home, Dest.Verify, Dest.Students, Dest.Events, Dest.Profile)
    Role.ADMIN -> listOf(Dest.Home, Dest.Verify, Dest.Students, Dest.Faculty, Dest.Profile)
}

/** Short labels for the bottom bar. */
val Dest.tabLabel: String get() = when (this) {
    Dest.Home -> "Home"; Dest.Achievements -> "Achievements"; Dest.Upload -> "Upload"; Dest.Opportunities -> "Jobs"
    Dest.Profile -> "Profile"; Dest.Verify -> "Verify"; Dest.Students -> "Students"; Dest.Events -> "Events"
    Dest.Faculty -> "Faculty"; else -> title
}

/** Top-bar title, which differs by role for shared screens. */
fun Dest.titleFor(role: Role): String = when {
    this == Dest.Courses && role != Role.STUDENT -> "Course Monitoring"
    this == Dest.Projects && role != Role.STUDENT -> "Project Monitoring"
    this == Dest.Internships && role != Role.STUDENT -> "Internship Monitoring"
    this == Dest.Hackathons && role != Role.STUDENT -> "Hackathon Control"
    this == Dest.Courses -> "My Courses"
    this == Dest.Projects -> "My Projects"
    this == Dest.Internships -> "My Internships"
    else -> title
}
