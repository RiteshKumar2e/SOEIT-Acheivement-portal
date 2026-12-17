package com.soeitdeveloper.soeitapp.data

import android.content.Context
import androidx.core.content.edit
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.JsonObject

/**
 * The signed-in user. Kept in the app's private storage so the user stays signed in
 * between launches; cleared on sign-out or when the server says the session expired.
 */
class Session(context: Context) {
    private val prefs = context.getSharedPreferences("soeit_session", Context.MODE_PRIVATE)

    private val _user = MutableStateFlow<User?>(null)
    val user: StateFlow<User?> = _user.asStateFlow()

    init {
        val token = prefs.getString(KEY_TOKEN, null)
        val userJson = prefs.getString(KEY_USER, null)
        if (token != null && userJson != null) {
            val parsed = runCatching { Api.json.parseToJsonElement(userJson) as JsonObject }.getOrNull()
            if (parsed != null) {
                Api.token = token
                _user.value = User.from(parsed)
            }
        }
        Api.onSessionExpired = { clear() }
    }

    fun signIn(token: String, user: User) {
        Api.token = token
        prefs.edit { putString(KEY_TOKEN, token); putString(KEY_USER, user.raw.toString()) }
        _user.value = user
    }

    fun update(user: User) {
        prefs.edit { putString(KEY_USER, user.raw.toString()) }
        _user.value = user
    }

    fun clear() {
        Api.token = null
        prefs.edit { clear() }
        _user.value = null
    }

    private companion object {
        const val KEY_TOKEN = "soeit_token"
        const val KEY_USER = "soeit_user"
    }
}
