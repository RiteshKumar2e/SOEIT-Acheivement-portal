package com.soeitdeveloper.soeitapp.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.outlined.Menu
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.School
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Role
import com.soeitdeveloper.soeitapp.data.Session
import com.soeitdeveloper.soeitapp.data.User
import com.soeitdeveloper.soeitapp.ui.auth.AuthFlow
import com.soeitdeveloper.soeitapp.ui.components.Avatar
import com.soeitdeveloper.soeitapp.ui.components.ConfirmDialog
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.screens.AchievementDetailScreen
import com.soeitdeveloper.soeitapp.ui.screens.AllAchievementsScreen
import com.soeitdeveloper.soeitapp.ui.screens.AssignmentsScreen
import com.soeitdeveloper.soeitapp.ui.screens.CoursesScreen
import com.soeitdeveloper.soeitapp.ui.screens.EventsScreen
import com.soeitdeveloper.soeitapp.ui.screens.FacultyScreen
import com.soeitdeveloper.soeitapp.ui.screens.HackathonsScreen
import com.soeitdeveloper.soeitapp.ui.screens.InternshipsScreen
import com.soeitdeveloper.soeitapp.ui.screens.LeaderboardScreen
import com.soeitdeveloper.soeitapp.ui.screens.MyAchievementsScreen
import com.soeitdeveloper.soeitapp.ui.screens.NoticesScreen
import com.soeitdeveloper.soeitapp.ui.screens.NotificationsScreen
import com.soeitdeveloper.soeitapp.ui.screens.OpportunitiesScreen
import com.soeitdeveloper.soeitapp.ui.screens.PortfolioScreen
import com.soeitdeveloper.soeitapp.ui.screens.PostingsScreen
import com.soeitdeveloper.soeitapp.ui.screens.ProfileScreen
import com.soeitdeveloper.soeitapp.ui.screens.ProjectsScreen
import com.soeitdeveloper.soeitapp.ui.screens.ReportsScreen
import com.soeitdeveloper.soeitapp.ui.screens.StaffDashboard
import com.soeitdeveloper.soeitapp.ui.screens.StudentDashboard
import com.soeitdeveloper.soeitapp.ui.screens.StudentsScreen
import com.soeitdeveloper.soeitapp.ui.screens.UploadAchievementScreen
import com.soeitdeveloper.soeitapp.ui.screens.VerifyScreen
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.launch

/** Everything a screen needs to move around the app and talk to the session. */
class AppNav(val controller: NavHostController, val session: Session, val user: User) {
    fun go(route: String) = controller.navigate(route) { launchSingleTop = true }

    /** Switches to a top-level screen, clearing anything opened on top of the previous one. */
    fun top(dest: Dest) = controller.navigate(dest.route) {
        popUpTo(Dest.Home.route) { saveState = true }
        launchSingleTop = true
        restoreState = true
    }

    fun back() { if (!controller.popBackStack()) top(Dest.Home) }
}

@Composable
fun SoeitApp(session: Session) {
    val user by session.user.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val toast: (String) -> Unit = { msg -> scope.launch { snackbar.currentSnackbarData?.dismiss(); snackbar.showSnackbar(msg) } }

    CompositionLocalProvider(LocalToast provides toast) {
        Box(Modifier.fillMaxSize()) {
            AnimatedContent(targetState = user?.id, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "session") { id ->
                val u = user
                if (id == null || u == null) AuthFlow(session) else MainShell(session, u)
            }
            SnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(bottom = 88.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MainShell(session: Session, user: User) {
    val controller = rememberNavController()
    val nav = remember(controller, user) { AppNav(controller, session, user) }
    val drawer = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val entry by controller.currentBackStackEntryAsState()
    val route = entry?.destination?.route
    val dest = Dest.of(route)
    val tabs = remember(user.role) { bottomTabs(user.role) }
    val isTop = dest != null
    var unread by remember { mutableIntStateOf(0) }
    var confirmLogout by remember { mutableStateOf(false) }

    // Refresh the profile once per launch, and the unread count whenever the user moves between screens.
    LaunchedEffect(user.id) { runCatching { Repo.profile() }.getOrNull()?.let { if (it.id == user.id) session.update(it) } }
    LaunchedEffect(route) { runCatching { Repo.notifications() }.getOrNull()?.let { list -> unread = list.count { !it.isRead } } }

    androidx.activity.compose.BackHandler(enabled = drawer.isOpen) { scope.launch { drawer.close() } }

    val title = when {
        dest != null -> dest.titleFor(user.role)
        route == Routes.ACHIEVEMENT -> "Achievement"
        route == Routes.EDIT_ACHIEVEMENT -> "Edit Achievement"
        route == Routes.PORTFOLIO -> "Portfolio"
        else -> ""
    }

    ModalNavigationDrawer(
        drawerState = drawer,
        gesturesEnabled = isTop,
        drawerContent = {
            DrawerContent(user, dest, onSelect = { d -> scope.launch { drawer.close() }; nav.top(d) },
                onLogout = { scope.launch { drawer.close() }; confirmLogout = true })
        },
    ) {
        Scaffold(
            topBar = {
                CenterAlignedTopAppBar(
                    title = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.Bold) },
                    navigationIcon = {
                        if (isTop) IconButton(onClick = { scope.launch { drawer.open() } }) { Icon(Icons.Outlined.Menu, "Open menu") }
                        else IconButton(onClick = { nav.back() }) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") }
                    },
                    actions = {
                        if (dest != Dest.Notifications) IconButton(onClick = { nav.top(Dest.Notifications) }) {
                            BadgedBox(badge = { if (unread > 0) Badge { Text(if (unread > 99) "99+" else unread.toString()) } }) {
                                Icon(Icons.Outlined.Notifications, "Notifications")
                            }
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface),
                )
            },
            bottomBar = {
                if (dest in tabs) NavigationBar(containerColor = MaterialTheme.colorScheme.surface, tonalElevation = 0.dp) {
                    tabs.forEach { tab ->
                        NavigationBarItem(
                            selected = dest == tab,
                            onClick = { nav.top(tab) },
                            icon = { Icon(tab.icon, null) },
                            label = { Text(tab.tabLabel, maxLines = 1) },
                            colors = NavigationBarItemDefaults.colors(indicatorColor = Brand.Sky, selectedIconColor = Brand.Navy, selectedTextColor = Brand.Navy),
                        )
                    }
                }
            },
            containerColor = MaterialTheme.colorScheme.background,
        ) { padding ->
            Box(Modifier.padding(padding)) { AppNavHost(nav, user) }
        }
    }

    if (confirmLogout) ConfirmDialog(
        title = "Sign out?", message = "You will need to sign in again to use the portal.", confirmLabel = "Sign out",
        onConfirm = { scope.launch { Repo.logout(); session.clear() } }, onDismiss = { confirmLogout = false },
    )
}

@Composable
private fun AppNavHost(nav: AppNav, user: User) {
    val staff = user.role != Role.STUDENT
    NavHost(nav.controller, startDestination = Dest.Home.route) {
        composable(Dest.Home.route) { if (staff) StaffDashboard(nav) else StudentDashboard(nav) }
        composable(Dest.Achievements.route) { MyAchievementsScreen(nav) }
        composable(Dest.Upload.route) { UploadAchievementScreen(nav, editId = null) }
        composable(Routes.EDIT_ACHIEVEMENT, listOf(navArgument("id") { type = NavType.StringType })) {
            UploadAchievementScreen(nav, editId = it.arguments?.getString("id"))
        }
        composable(Routes.ACHIEVEMENT, listOf(navArgument("id") { type = NavType.StringType })) {
            AchievementDetailScreen(nav, it.arguments?.getString("id").orEmpty())
        }
        composable(Dest.Courses.route) { CoursesScreen(nav) }
        composable(Dest.Projects.route) { ProjectsScreen(nav) }
        composable(Dest.Internships.route) { InternshipsScreen(nav) }
        composable(Dest.Opportunities.route) { OpportunitiesScreen(nav) }
        composable(Dest.Hackathons.route) { HackathonsScreen(nav) }
        composable(Dest.Events.route) { EventsScreen(nav) }
        composable(Dest.Notices.route) { NoticesScreen(nav) }
        composable(Dest.Notifications.route) { NotificationsScreen(nav) }
        composable(Dest.Leaderboard.route) { LeaderboardScreen(nav) }
        composable(Dest.Profile.route) { ProfileScreen(nav) }
        composable(Dest.MyPortfolio.route) { PortfolioScreen(nav, user.id) }
        composable(Routes.PORTFOLIO, listOf(navArgument("userId") { type = NavType.StringType })) {
            PortfolioScreen(nav, it.arguments?.getString("userId").orEmpty())
        }
        composable(Dest.Verify.route) { VerifyScreen(nav) }
        composable(Dest.AllAchievements.route) { AllAchievementsScreen(nav) }
        composable(Dest.Students.route) { StudentsScreen(nav) }
        composable(Dest.Faculty.route) { FacultyScreen(nav) }
        composable(Dest.Reports.route) { ReportsScreen(nav) }
        composable(Dest.Postings.route) { PostingsScreen(nav) }
        composable(Dest.Assignments.route) { AssignmentsScreen(nav) }
    }
}

@Composable
private fun DrawerContent(user: User, current: Dest?, onSelect: (Dest) -> Unit, onLogout: () -> Unit) {
    ModalDrawerSheet(drawerContainerColor = MaterialTheme.colorScheme.surface, modifier = Modifier.width(310.dp)) {
        Column(Modifier.fillMaxSize()) {
            // Header in the portal's navy.
            Column(Modifier.fillMaxWidth().background(Brand.Navy).statusBarsPadding().padding(20.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(40.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) {
                        Icon(Icons.Outlined.School, null, tint = Color.White)
                    }
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text("SOEIT Portal", color = Color.White, style = MaterialTheme.typography.titleMedium)
                        Text("Achievement Portal · AJU", color = Color.White.copy(alpha = 0.7f), style = MaterialTheme.typography.bodySmall)
                    }
                }
                Spacer(Modifier.height(20.dp))
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.08f))
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Avatar(user.name, user.profileImage, size = 44.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(user.name, color = Color.White, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(
                            listOfNotNull(user.role.label, user.department).joinToString(" · "),
                            color = Color.White.copy(alpha = 0.7f), style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 8.dp)) {
                NavigationDrawerItem(
                    label = { Text("My Profile") }, icon = { Icon(Dest.Profile.icon, null) },
                    selected = current == Dest.Profile, onClick = { onSelect(Dest.Profile) },
                    colors = NavigationDrawerItemDefaults.colors(selectedContainerColor = Brand.Sky),
                )
                drawerMenu(user.role).forEach { section ->
                    Text(section.title.uppercase(), style = MaterialTheme.typography.labelSmall, color = Brand.Slate400,
                        modifier = Modifier.padding(start = 16.dp, top = 18.dp, bottom = 6.dp))
                    section.items.forEach { d ->
                        NavigationDrawerItem(
                            label = { Text(d.titleFor(user.role)) }, icon = { Icon(d.icon, null) },
                            selected = current == d, onClick = { onSelect(d) },
                            colors = NavigationDrawerItemDefaults.colors(selectedContainerColor = Brand.Sky, selectedIconColor = Brand.Navy, selectedTextColor = Brand.Navy),
                        )
                    }
                }
            }
            HorizontalDivider(color = Brand.Slate200)
            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                NavigationDrawerItem(
                    label = { Text("Sign out", color = Brand.Danger) },
                    icon = { Icon(Icons.AutoMirrored.Outlined.Logout, null, tint = Brand.Danger) },
                    selected = false, onClick = onLogout,
                )
                Text("SOEIT Portal v2.0 · Arka Jain University", style = MaterialTheme.typography.bodySmall, color = Brand.Slate400,
                    modifier = Modifier.padding(start = 16.dp, bottom = 8.dp))
            }
        }
    }
}
