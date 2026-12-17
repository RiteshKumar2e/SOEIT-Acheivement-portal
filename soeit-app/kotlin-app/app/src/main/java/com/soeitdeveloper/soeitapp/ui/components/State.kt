package com.soeitdeveloper.soeitapp.ui.components

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.soeitdeveloper.soeitapp.data.ApiException
import kotlinx.coroutines.CancellationException

/** Shows a short message at the bottom of the screen. */
val LocalToast = compositionLocalOf<(String) -> Unit> { {} }

/** Data loaded from the API, with loading, error and pull-to-refresh state. */
@Stable
class Loadable<T> {
    var data by mutableStateOf<T?>(null)
        internal set
    var error by mutableStateOf<String?>(null)
        internal set
    var loading by mutableStateOf(true)
        internal set
    var refreshing by mutableStateOf(false)
        internal set
    internal var version by mutableIntStateOf(0)

    /** Loads again. With [silent] the current data stays on screen while it loads (pull to refresh). */
    fun reload(silent: Boolean = true) {
        if (silent && data != null) refreshing = true else loading = true
        version++
    }
}

/** Loads [block] when [keys] change or [Loadable.reload] is called. */
@Composable
fun <T> rememberLoadable(vararg keys: Any?, block: suspend () -> T): Loadable<T> {
    val state = remember { Loadable<T>() }
    LaunchedEffect(*keys, state.version) {
        if (state.data == null) state.loading = true
        try {
            state.data = block()
            state.error = null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            state.error = e.userMessage()
        } finally {
            state.loading = false
            state.refreshing = false
        }
    }
    return state
}

fun Throwable.userMessage(): String = when (this) {
    is ApiException -> message
    else -> message?.takeIf { it.isNotBlank() } ?: "Something went wrong. Please try again."
}
