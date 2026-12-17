package com.soeitdeveloper.soeitapp.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Same palette as the website: official navy with academic gold.
object Brand {
    val Navy = Color(0xFF002147)
    val NavyDeep = Color(0xFF001228)
    val NavyLight = Color(0xFF003366)
    val Gold = Color(0xFFB38B1A)
    val GoldLight = Color(0xFFFDF6E3)
    val Sky = Color(0xFFE0EFFE)

    val Slate50 = Color(0xFFF8FAFC)
    val Slate100 = Color(0xFFF1F5F9)
    val Slate200 = Color(0xFFE2E8F0)
    val Slate400 = Color(0xFF94A3B8)
    val Slate500 = Color(0xFF64748B)
    val Slate600 = Color(0xFF475569)
    val Slate700 = Color(0xFF334155)
    val Slate900 = Color(0xFF0F172A)

    val Success = Color(0xFF15803D)
    val SuccessBg = Color(0xFFDCFCE7)
    val Warning = Color(0xFFB45309)
    val WarningBg = Color(0xFFFEF3C7)
    val Danger = Color(0xFFB91C1C)
    val DangerBg = Color(0xFFFEE2E2)
    val Info = Color(0xFF1D4ED8)
    val InfoBg = Color(0xFFDBEAFE)
}

private val colors = lightColorScheme(
    primary = Brand.Navy,
    onPrimary = Color.White,
    primaryContainer = Brand.Sky,
    onPrimaryContainer = Brand.Navy,
    secondary = Brand.Gold,
    onSecondary = Color.White,
    secondaryContainer = Brand.GoldLight,
    onSecondaryContainer = Color(0xFF5C4708),
    tertiary = Brand.NavyLight,
    background = Brand.Slate50,
    onBackground = Brand.Slate900,
    surface = Color.White,
    onSurface = Brand.Slate900,
    surfaceVariant = Brand.Slate100,
    onSurfaceVariant = Brand.Slate600,
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = Brand.Slate50,
    surfaceContainer = Brand.Slate100,
    surfaceContainerHigh = Brand.Slate100,
    surfaceContainerHighest = Brand.Slate200,
    outline = Color(0xFFCBD5E1),
    outlineVariant = Brand.Slate200,
    error = Brand.Danger,
    errorContainer = Brand.DangerBg,
)

private val base = Typography()
private val type = Typography(
    headlineLarge = base.headlineLarge.copy(fontWeight = FontWeight.Bold, letterSpacing = (-0.5).sp),
    headlineMedium = base.headlineMedium.copy(fontWeight = FontWeight.Bold, letterSpacing = (-0.25).sp),
    headlineSmall = base.headlineSmall.copy(fontWeight = FontWeight.Bold),
    titleLarge = base.titleLarge.copy(fontWeight = FontWeight.Bold),
    titleMedium = base.titleMedium.copy(fontWeight = FontWeight.SemiBold),
    titleSmall = base.titleSmall.copy(fontWeight = FontWeight.SemiBold),
    labelLarge = base.labelLarge.copy(fontWeight = FontWeight.SemiBold),
    labelSmall = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.6.sp),
)

private val shapes = Shapes(
    extraSmall = RoundedCornerShape(6.dp),
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun SoeitTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = colors, typography = type, shapes = shapes, content = content)
}
