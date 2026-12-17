package com.soeitdeveloper.soeitapp.ui.auth

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Badge
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.HourglassTop
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.MarkEmailRead
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Star
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soeitdeveloper.soeitapp.R
import com.soeitdeveloper.soeitapp.data.ApiException
import com.soeitdeveloper.soeitapp.data.Catalog
import com.soeitdeveloper.soeitapp.data.Repo
import com.soeitdeveloper.soeitapp.data.Session
import com.soeitdeveloper.soeitapp.ui.components.AppField
import com.soeitdeveloper.soeitapp.ui.components.DropdownField
import com.soeitdeveloper.soeitapp.ui.components.LocalToast
import com.soeitdeveloper.soeitapp.ui.components.PasswordField
import com.soeitdeveloper.soeitapp.ui.components.PrimaryButton
import com.soeitdeveloper.soeitapp.ui.components.openLink
import com.soeitdeveloper.soeitapp.ui.components.userMessage
import com.soeitdeveloper.soeitapp.ui.theme.Brand
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private sealed interface AuthStep {
    data object Welcome : AuthStep
    data object Login : AuthStep
    data object Register : AuthStep
    data class Otp(val email: String) : AuthStep
    data object Forgot : AuthStep
    data class Pending(val message: String) : AuthStep
}

@Composable
fun AuthFlow(session: Session) {
    // Saved as text so the current step survives rotation and the app being sent to the background.
    var step by rememberSaveable(stateSaver = androidx.compose.runtime.saveable.Saver<AuthStep, String>(
        save = { when (it) {
            AuthStep.Welcome -> "w"; AuthStep.Login -> "l"; AuthStep.Register -> "r"; AuthStep.Forgot -> "f"
            is AuthStep.Otp -> "o:" + it.email; is AuthStep.Pending -> "p:" + it.message
        } },
        restore = { when {
            it == "l" -> AuthStep.Login; it == "r" -> AuthStep.Register; it == "f" -> AuthStep.Forgot
            it.startsWith("o:") -> AuthStep.Otp(it.drop(2)); it.startsWith("p:") -> AuthStep.Pending(it.drop(2))
            else -> AuthStep.Welcome
        } },
    )) { mutableStateOf<AuthStep>(AuthStep.Welcome) }
    BackHandler(enabled = step != AuthStep.Welcome) {
        step = when (step) { is AuthStep.Otp -> AuthStep.Register; else -> AuthStep.Welcome }
    }
    when (val s = step) {
        AuthStep.Welcome -> WelcomeScreen(onSignIn = { step = AuthStep.Login }, onRegister = { step = AuthStep.Register })
        AuthStep.Login -> LoginScreen(
            session,
            onBack = { step = AuthStep.Welcome },
            onRegister = { step = AuthStep.Register },
            onForgot = { step = AuthStep.Forgot },
            onPending = { step = AuthStep.Pending(it) },
        )
        AuthStep.Register -> RegisterScreen(onBack = { step = AuthStep.Welcome }, onSignIn = { step = AuthStep.Login }, onOtpSent = { step = AuthStep.Otp(it) })
        is AuthStep.Otp -> OtpScreen(session, s.email, onBack = { step = AuthStep.Register }, onPending = { step = AuthStep.Pending(it) })
        AuthStep.Forgot -> ForgotScreen(onBack = { step = AuthStep.Login })
        is AuthStep.Pending -> PendingScreen(s.message, onDone = { step = AuthStep.Login })
    }
}

// ── Shared layout ──────────────────────────────────────────────────────────────────────

@Composable
private fun AuthPage(title: String, subtitle: String, onBack: (() -> Unit)?, content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    Column(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).statusBarsPadding().navigationBarsPadding().imePadding()
            .verticalScroll(rememberScrollState()),
    ) {
        Row(Modifier.fillMaxWidth().padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
            if (onBack != null) IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back") }
        }
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp).widthIn(max = 520.dp).align(Alignment.CenterHorizontally)) {
            UniversityLogo(Modifier.align(Alignment.CenterHorizontally))
            Spacer(Modifier.height(28.dp))
            Text(title, style = MaterialTheme.typography.headlineMedium, color = Brand.Navy)
            Spacer(Modifier.height(6.dp))
            Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(24.dp))
            content()
            Spacer(Modifier.height(32.dp))
        }
    }
}

@Composable
private fun UniversityLogo(modifier: Modifier = Modifier) {
    Surface(color = Color.White, shape = RoundedCornerShape(12.dp), modifier = modifier.border(1.dp, Brand.Slate200, RoundedCornerShape(12.dp))) {
        Image(
            painterResource(R.drawable.aju_logo), "Arka Jain University",
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp).width(260.dp).height(52.dp), contentScale = ContentScale.Fit,
        )
    }
}

@Composable
private fun ErrorBanner(message: String?) {
    if (message == null) return
    Surface(color = Brand.DangerBg, shape = MaterialTheme.shapes.small, modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
        Text(message, color = Brand.Danger, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(12.dp))
    }
}

// ── Welcome ────────────────────────────────────────────────────────────────────────────

@Composable
private fun WelcomeScreen(onSignIn: () -> Unit, onRegister: () -> Unit) {
    val context = androidx.compose.ui.platform.LocalContext.current
    Column(
        Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Brand.NavyLight, Brand.Navy, Brand.NavyDeep)))
            .statusBarsPadding().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(24.dp),
    ) {
        Spacer(Modifier.height(16.dp))
        UniversityLogo(Modifier.align(Alignment.CenterHorizontally))
        Spacer(Modifier.height(40.dp))
        Text("SCHOOL OF ENGINEERING & IT", color = Color(0xFFE0B84C), style = MaterialTheme.typography.labelSmall)
        Spacer(Modifier.height(10.dp))
        Text("Every achievement,\nverified and in one place.", color = Color.White, style = MaterialTheme.typography.headlineLarge, lineHeight = 40.sp)
        Spacer(Modifier.height(12.dp))
        Text(
            "Upload certificates, get them verified by faculty, track your activity points and share a portfolio you can be proud of.",
            color = Color.White.copy(alpha = 0.8f), style = MaterialTheme.typography.bodyLarge,
        )
        Spacer(Modifier.height(28.dp))
        Feature(Icons.Outlined.EmojiEvents, "Track activity points", "See progress toward the 100 points needed, with 40 in years 1–2.")
        Feature(Icons.Outlined.VerifiedUser, "Faculty verification", "Every submission is checked and approved by SOEIT faculty.")
        Feature(Icons.Outlined.Star, "Opt-in portfolio", "Make your portfolio public only when you are ready.")
        Spacer(Modifier.height(32.dp))
        PrimaryButton("Sign In", onSignIn)
        Spacer(Modifier.height(12.dp))
        OutlinedButton(
            onClick = onRegister, modifier = Modifier.fillMaxWidth().height(52.dp), shape = MaterialTheme.shapes.small,
            border = androidx.compose.foundation.BorderStroke(1.dp, Color.White.copy(alpha = 0.5f)),
        ) { Text("Create an account", color = Color.White) }
        Spacer(Modifier.height(16.dp))
        TextButton(onClick = { context.openLink("https://soeit-acheivement-portal.vercel.app") }, modifier = Modifier.align(Alignment.CenterHorizontally)) {
            Text("Open the website", color = Color.White.copy(alpha = 0.8f))
        }
    }
}

@Composable
private fun Feature(icon: ImageVector, title: String, body: String) {
    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.Top) {
        Box(Modifier.size(40.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.1f)), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Color(0xFFE0B84C), modifier = Modifier.size(22.dp))
        }
        Spacer(Modifier.width(14.dp))
        Column {
            Text(title, color = Color.White, style = MaterialTheme.typography.titleSmall)
            Text(body, color = Color.White.copy(alpha = 0.7f), style = MaterialTheme.typography.bodyMedium)
        }
    }
}

// ── Login ──────────────────────────────────────────────────────────────────────────────

@Composable
private fun LoginScreen(session: Session, onBack: () -> Unit, onRegister: () -> Unit, onForgot: () -> Unit, onPending: (String) -> Unit) {
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var fieldErrors by remember { mutableStateOf(mapOf<String, String>()) }
    val scope = rememberCoroutineScope()

    fun submit() {
        val e = buildMap {
            if (email.isBlank()) put("email", "Enter your email or enrollment number")
            if (password.isEmpty()) put("password", "Enter your password")
        }
        fieldErrors = e
        if (e.isNotEmpty() || loading) return
        loading = true; error = null
        scope.launch {
            try {
                val (token, user) = Repo.login(email, password)
                session.signIn(token, user)
            } catch (ex: ApiException) {
                if (ex.status == 403 && ex.body?.get("pendingApproval")?.toString() == "true") onPending(ex.message)
                else error = ex.message
            } catch (ex: Exception) {
                error = ex.userMessage()
            } finally { loading = false }
        }
    }

    AuthPage("Welcome back", "Sign in with your university email or enrollment number.", onBack) {
        ErrorBanner(error)
        AppField(email, { email = it; fieldErrors = fieldErrors - "email" }, "Email or Enrollment No.", leading = Icons.Outlined.Email,
            error = fieldErrors["email"], keyboardType = KeyboardType.Email, capitalization = KeyboardCapitalization.None,
            placeholder = "name@arkajainuniversity.ac.in")
        PasswordField(password, { password = it; fieldErrors = fieldErrors - "password" }, "Password", leading = Icons.Outlined.Lock,
            error = fieldErrors["password"], onDone = { submit() })
        TextButton(onClick = onForgot, modifier = Modifier.align(Alignment.End)) { Text("Forgot password?") }
        Spacer(Modifier.height(8.dp))
        PrimaryButton("Sign In", { submit() }, loading = loading)
        Spacer(Modifier.height(10.dp))
        if (loading) Text("The server can take up to a minute to wake up the first time.", style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(16.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
            Text("New here?", color = MaterialTheme.colorScheme.onSurfaceVariant)
            TextButton(onClick = onRegister) { Text("Create an account") }
        }
    }
}

// ── Register ───────────────────────────────────────────────────────────────────────────

@Composable
private fun RegisterScreen(onBack: () -> Unit, onSignIn: () -> Unit, onOtpSent: (String) -> Unit) {
    var role by rememberSaveable { mutableStateOf("student") }
    // Kept across rotation so a half-filled form is not lost.
    val f = rememberSaveable(saver = androidx.compose.runtime.saveable.Saver<androidx.compose.runtime.snapshots.SnapshotStateMap<String, String>, HashMap<String, String>>(
        save = { HashMap(it) }, restore = { m -> mutableStateMapOf<String, String>().apply { putAll(m) } })) { mutableStateMapOf() }
    var errors by remember { mutableStateOf(mapOf<String, String>()) }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    val isFaculty = role == "faculty"
    fun v(k: String) = f[k].orEmpty()
    fun set(k: String, value: String) { f[k] = value; errors = errors - k }

    fun validate(): Boolean {
        val e = mutableMapOf<String, String>()
        if (v("name").isBlank()) e["name"] = "Name is required"
        val email = v("email").trim()
        when {
            email.isEmpty() -> e["email"] = "Email is required"
            !Catalog.EMAIL.matches(email) -> e["email"] = "Invalid email format"
            !isFaculty && !email.lowercase().endsWith("@arkajainuniversity.ac.in") -> e["email"] = "Use your university email (@arkajainuniversity.ac.in)"
        }
        Catalog.passwordProblem(v("password"))?.let { e["password"] = it }
        if (v("confirm") != v("password")) e["confirm"] = "Passwords do not match"
        if (v("department").isEmpty()) e["department"] = "Department is required"
        val id = v("enrollmentNo").trim()
        if (id.isEmpty()) e["enrollmentNo"] = if (isFaculty) "Employee ID is required" else "Enrollment No. is required"
        else if (!isFaculty && !id.uppercase().startsWith("AJU/")) e["enrollmentNo"] = "Enrollment No. must start with AJU/"
        else if (isFaculty && !id.uppercase().startsWith("ARKA/AJU/")) e["enrollmentNo"] = "Employee ID must start with ARKA/AJU/"
        if (!isFaculty && v("batch").isEmpty()) e["batch"] = "Please select your batch"
        errors = e
        return e.isEmpty()
    }

    fun submit() {
        if (loading || !validate()) return
        loading = true; error = null
        scope.launch {
            try {
                val body = buildMap<String, Any?> {
                    put("name", v("name").trim()); put("email", v("email").trim().lowercase()); put("password", v("password"))
                    put("department", v("department")); put("enrollmentNo", v("enrollmentNo").trim().uppercase()); put("role", role)
                    if (!isFaculty) { put("batch", v("batch")); put("semester", v("semester").ifEmpty { null }); put("section", v("section").ifEmpty { null }) }
                }
                toast(Repo.register(body))
                onOtpSent(v("email").trim().lowercase())
            } catch (ex: Exception) { error = ex.userMessage() } finally { loading = false }
        }
    }

    AuthPage("Create your account", "Register with your official details. We'll email you a 6-digit code to verify.", onBack) {
        SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
            listOf("student" to "Student", "faculty" to "Faculty").forEachIndexed { i, (value, label) ->
                SegmentedButton(selected = role == value, onClick = { role = value; errors = emptyMap(); f.remove("department") },
                    shape = SegmentedButtonDefaults.itemShape(i, 2)) { Text(label) }
            }
        }
        if (isFaculty) {
            Surface(color = Brand.GoldLight, shape = MaterialTheme.shapes.small, modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                Row(Modifier.padding(12.dp)) {
                    Icon(Icons.Outlined.HourglassTop, null, tint = Brand.Warning, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(10.dp))
                    Text("Faculty accounts are reviewed by an administrator. You can sign in once your account is approved.",
                        style = MaterialTheme.typography.bodySmall, color = Color(0xFF5C4708))
                }
            }
        }
        ErrorBanner(error)
        AppField(v("name"), { set("name", it) }, "Full name", leading = Icons.Outlined.Person, error = errors["name"], capitalization = KeyboardCapitalization.Words)
        AppField(v("email"), { set("email", it) }, if (isFaculty) "Email" else "University email", leading = Icons.Outlined.Email,
            error = errors["email"], keyboardType = KeyboardType.Email, capitalization = KeyboardCapitalization.None,
            placeholder = if (isFaculty) null else "name@arkajainuniversity.ac.in")
        AppField(v("enrollmentNo"), { set("enrollmentNo", it) }, if (isFaculty) "Employee ID" else "Enrollment No.", leading = Icons.Outlined.Badge,
            error = errors["enrollmentNo"], capitalization = KeyboardCapitalization.Characters,
            placeholder = if (isFaculty) "ARKA/AJU/1234" else "AJU/221403")
        DropdownField(v("department"), if (isFaculty) Catalog.FACULTY_DEPARTMENTS else Catalog.ALL_DEPARTMENTS,
            { set("department", it); f.remove("batch"); f.remove("semester") }, "Department", error = errors["department"])
        if (!isFaculty) {
            DropdownField(v("batch"), Catalog.batchOptions(v("department").ifEmpty { null }), { set("batch", it) }, "Batch", error = errors["batch"])
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DropdownField(v("semester"), Catalog.semesterOptions(v("department").ifEmpty { null }), { set("semester", it) }, "Semester", Modifier.weight(1f))
                DropdownField(v("section"), Catalog.SECTIONS, { set("section", it) }, "Section", Modifier.weight(1f))
            }
        }
        PasswordField(v("password"), { set("password", it) }, "Password", error = errors["password"], leading = Icons.Outlined.Lock, imeAction = ImeAction.Next,
            supporting = "8+ characters with upper and lower case, a number and a symbol")
        PasswordField(v("confirm"), { set("confirm", it) }, "Confirm password", error = errors["confirm"], leading = Icons.Outlined.Lock, onDone = { submit() })
        Spacer(Modifier.height(12.dp))
        PrimaryButton("Send verification code", { submit() }, loading = loading)
        Spacer(Modifier.height(12.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
            Text("Already registered?", color = MaterialTheme.colorScheme.onSurfaceVariant)
            TextButton(onClick = onSignIn) { Text("Sign in") }
        }
    }
}

// ── OTP ────────────────────────────────────────────────────────────────────────────────

@Composable
private fun OtpScreen(session: Session, email: String, onBack: () -> Unit, onPending: (String) -> Unit) {
    var code by rememberSaveable { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var wait by remember { mutableIntStateOf(60) }
    val scope = rememberCoroutineScope()
    val toast = LocalToast.current
    val focus = remember { FocusRequester() }

    LaunchedEffect(wait) { if (wait > 0) { delay(1000); wait-- } }
    LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }

    fun verify() {
        if (code.length != 6 || loading) { if (code.length != 6) error = "Enter the 6-digit code"; return }
        loading = true; error = null
        scope.launch {
            try {
                when (val r = Repo.verifyOtp(email, code)) {
                    is Repo.OtpResult.SignedIn -> session.signIn(r.token, r.user)
                    is Repo.OtpResult.PendingApproval -> onPending(r.message)
                }
            } catch (ex: Exception) { error = ex.userMessage() } finally { loading = false }
        }
    }

    AuthPage("Verify your email", "Enter the 6-digit code sent to $email. It is valid for 10 minutes.", onBack) {
        ErrorBanner(error)
        BasicTextField(
            value = code,
            onValueChange = { v -> val d = v.filter(Char::isDigit).take(6); code = d; error = null; if (d.length == 6) verify() },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done),
            modifier = Modifier.focusRequester(focus).fillMaxWidth(),
            textStyle = TextStyle(color = Color.Transparent),
            decorationBox = {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    repeat(6) { i ->
                        val ch = code.getOrNull(i)?.toString() ?: ""
                        val active = i == code.length
                        Box(
                            Modifier.weight(1f).height(56.dp).clip(RoundedCornerShape(10.dp)).background(Color.White)
                                .border(if (active) 2.dp else 1.dp, if (active) Brand.Navy else Brand.Slate200, RoundedCornerShape(10.dp)),
                            contentAlignment = Alignment.Center,
                        ) { Text(ch, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Brand.Navy) }
                    }
                }
            },
        )
        Spacer(Modifier.height(24.dp))
        PrimaryButton("Verify & continue", { verify() }, loading = loading, icon = Icons.Outlined.MarkEmailRead)
        Spacer(Modifier.height(12.dp))
        TextButton(
            enabled = wait == 0,
            onClick = {
                scope.launch {
                    try { toast(Repo.resendOtp(email)); wait = 60 } catch (ex: Exception) { error = ex.userMessage() }
                }
            },
            modifier = Modifier.align(Alignment.CenterHorizontally),
        ) { Text(if (wait > 0) "Resend code in ${wait}s" else "Resend code") }
    }
}

// ── Forgot password ────────────────────────────────────────────────────────────────────

@Composable
private fun ForgotScreen(onBack: () -> Unit) {
    var email by rememberSaveable { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var sent by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    AuthPage("Reset your password", "Enter your registered email. We'll send a link to set a new password.", onBack) {
        val done = sent
        if (done != null) {
            Surface(color = Brand.SuccessBg, shape = MaterialTheme.shapes.small, modifier = Modifier.fillMaxWidth()) {
                Row(Modifier.padding(14.dp)) {
                    Icon(Icons.Outlined.CheckCircle, null, tint = Brand.Success)
                    Spacer(Modifier.width(10.dp))
                    Text("$done\n\nOpen the link in your email to choose a new password, then sign in here.", color = Brand.Success)
                }
            }
            Spacer(Modifier.height(20.dp))
            PrimaryButton("Back to sign in", onBack)
        } else {
        ErrorBanner(error)
        AppField(email, { email = it; error = null }, "Email", leading = Icons.Outlined.Email, keyboardType = KeyboardType.Email,
            capitalization = KeyboardCapitalization.None, imeAction = ImeAction.Done)
        Spacer(Modifier.height(12.dp))
        PrimaryButton("Send reset link", {
            if (!Catalog.EMAIL.matches(email.trim())) { error = "Enter a valid email"; return@PrimaryButton }
            loading = true
            scope.launch {
                try { sent = Repo.forgotPassword(email) } catch (ex: Exception) { error = ex.userMessage() } finally { loading = false }
            }
        }, loading = loading)
        }
    }
}

// ── Faculty awaiting approval ──────────────────────────────────────────────────────────

@Composable
private fun PendingScreen(message: String, onDone: () -> Unit) {
    AuthPage("Awaiting approval", "Your faculty account has been created.", null) {
        Surface(color = Brand.GoldLight, shape = MaterialTheme.shapes.medium, modifier = Modifier.fillMaxWidth()) {
            Column(Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Outlined.HourglassTop, null, tint = Brand.Warning, modifier = Modifier.size(40.dp))
                Spacer(Modifier.height(12.dp))
                Text(message, textAlign = TextAlign.Center, color = Color(0xFF5C4708))
                Spacer(Modifier.height(8.dp))
                Text("An administrator will review it. Try signing in again later.", textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.bodySmall, color = Color(0xFF5C4708))
            }
        }
        Spacer(Modifier.height(20.dp))
        PrimaryButton("Back to sign in", onDone)
    }
}
