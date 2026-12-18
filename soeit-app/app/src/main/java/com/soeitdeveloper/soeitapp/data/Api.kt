package com.soeitdeveloper.soeitapp.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.IOException
import java.net.SocketTimeoutException
import java.net.UnknownHostException
import java.util.concurrent.TimeUnit

/** A request that failed. [message] is always safe to show to the user. */
class ApiException(
    override val message: String,
    val status: Int = 0,
    val body: JsonObject? = null,
) : Exception(message)

/** A file picked on the phone, ready to send as multipart form data. */
class Upload(val field: String, val fileName: String, val mimeType: String, val bytes: ByteArray)

/**
 * Talks to the same backend as the website, so the app and the portal always show the same data.
 * Every call runs on the IO dispatcher and returns the parsed JSON body.
 */
object Api {
    const val HOST = "https://soeit-acheivement-portal-backend.vercel.app"
    private const val BASE = "$HOST/api"

    @Volatile var token: String? = null

    /** Called when the server rejects a saved session, so the app can sign the user out. */
    @Volatile var onSessionExpired: (() -> Unit)? = null

    val json = Json { ignoreUnknownKeys = true; isLenient = true }

    // The server sleeps on the free Render plan and can take close to a minute to wake up.
    val http: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(90, TimeUnit.SECONDS)
        .writeTimeout(90, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    private val JSON_TYPE = "application/json; charset=utf-8".toMediaType()

    /** Turns a relative file path from the API ("/api/achievements/files/x") into a full link. */
    fun fileUrl(path: String?): String? {
        if (path.isNullOrBlank()) return null
        if (path.startsWith("http://") || path.startsWith("https://")) return path
        return HOST + (if (path.startsWith("/")) path else "/$path")
    }

    suspend fun get(path: String, query: Map<String, Any?> = emptyMap()): JsonObject {
        val url = (BASE + path).toHttpUrl().newBuilder().apply {
            query.forEach { (k, v) -> if (v != null && v.toString().isNotBlank()) addQueryParameter(k, v.toString()) }
        }.build()
        return execute(Request.Builder().url(url).get())
    }

    suspend fun post(path: String, body: Map<String, Any?> = emptyMap()) =
        execute(Request.Builder().url(BASE + path).post(body.toJsonBody()))

    suspend fun put(path: String, body: Map<String, Any?> = emptyMap()) =
        execute(Request.Builder().url(BASE + path).put(body.toJsonBody()))

    suspend fun delete(path: String, body: Map<String, Any?>? = null) =
        execute(Request.Builder().url(BASE + path).let { if (body != null) it.delete(body.toJsonBody()) else it.delete() })

    /** Multipart POST or PUT, used for achievement proofs and the profile photo. */
    suspend fun multipart(method: String, path: String, fields: Map<String, Any?>, files: List<Upload>): JsonObject {
        val form = MultipartBody.Builder().setType(MultipartBody.FORM)
        fields.forEach { (k, v) -> if (v != null) form.addFormDataPart(k, v.toString()) }
        files.forEach { f -> form.addFormDataPart(f.field, f.fileName, f.bytes.toRequestBody(f.mimeType.toMediaType())) }
        val body = form.build()
        return execute(Request.Builder().url(BASE + path).method(method, body))
    }

    private fun Map<String, Any?>.toJsonBody(): RequestBody =
        JsonObject(mapValues { (_, v) -> v.toJsonElement() }).toString().toRequestBody(JSON_TYPE)

    private fun Any?.toJsonElement(): JsonElement = when (this) {
        null -> JsonNull
        is JsonElement -> this
        is Boolean -> JsonPrimitive(this)
        is Number -> JsonPrimitive(this)
        is Map<*, *> -> JsonObject(entries.associate { it.key.toString() to it.value.toJsonElement() })
        is Iterable<*> -> JsonArray(map { it.toJsonElement() })
        else -> JsonPrimitive(toString())
    }

    private suspend fun execute(builder: Request.Builder): JsonObject = withContext(Dispatchers.IO) {
        val sentToken = token
        sentToken?.let { builder.header("Authorization", "Bearer $it") }
        builder.header("Accept", "application/json")
        val request = builder.build()
        try {
            http.newCall(request).execute().use { response ->
                val text = response.body?.string().orEmpty()
                val parsed = runCatching { json.parseToJsonElement(text) as? JsonObject }.getOrNull()
                if (response.isSuccessful) return@withContext parsed ?: JsonObject(emptyMap())

                val serverMessage = parsed?.str("message")
                if (response.code == 401 && sentToken != null && !request.url.encodedPath.endsWith("/auth/login")) {
                    onSessionExpired?.invoke()
                    throw ApiException("Your session has expired. Please sign in again.", 401, parsed)
                }
                throw ApiException(
                    serverMessage ?: when (response.code) {
                        403 -> "You do not have permission to do this."
                        404 -> "Not found."
                        413 -> "The file is too large. Each file can be up to 5 MB."
                        in 500..599 -> "The server had a problem. Please try again."
                        else -> "Request failed (${response.code})."
                    },
                    response.code, parsed,
                )
            }
        } catch (e: ApiException) {
            throw e
        } catch (e: SocketTimeoutException) {
            throw ApiException("The server is taking too long to respond. It may be waking up; please try again in a moment.")
        } catch (e: UnknownHostException) {
            throw ApiException("No internet connection. Check your network and try again.")
        } catch (e: IOException) {
            throw ApiException("Could not reach the server. Check your connection and try again.")
        }
    }
}
