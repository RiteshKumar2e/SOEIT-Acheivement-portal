package com.soeitdeveloper.soeitapp.data

import kotlinx.serialization.json.JsonObject

/** Every backend call the app makes, grouped by feature. Paths match the website's API layer. */
object Repo {

    // ── Auth ─────────────────────────────────────────────────────────────────────────────
    /** Returns the token and user, or throws. A 403 body carries `pendingApproval` for faculty awaiting approval. */
    suspend fun login(email: String, password: String): Pair<String, User> {
        val b = Api.post("/auth/login", mapOf("email" to email.trim(), "password" to password))
        val token = b.str("token") ?: throw ApiException("Sign-in failed. Please try again.")
        return token to User.from(b.obj("user") ?: JsonObject(emptyMap()))
    }

    suspend fun register(fields: Map<String, Any?>): String =
        Api.post("/auth/register", fields).str("message") ?: "OTP sent to your email."

    sealed interface OtpResult {
        data class SignedIn(val token: String, val user: User) : OtpResult
        data class PendingApproval(val message: String) : OtpResult
    }

    suspend fun verifyOtp(email: String, otp: String): OtpResult {
        val b = Api.post("/auth/verify-otp", mapOf("email" to email, "otp" to otp))
        if (b.bool("pendingApproval") == true) {
            return OtpResult.PendingApproval(b.str("message") ?: "Your faculty account is awaiting administrator approval.")
        }
        val token = b.str("token") ?: throw ApiException("Verification failed. Please try again.")
        return OtpResult.SignedIn(token, User.from(b.obj("user") ?: JsonObject(emptyMap())))
    }

    suspend fun resendOtp(email: String): String =
        Api.post("/auth/resend-otp", mapOf("email" to email)).str("message") ?: "A new OTP has been sent."

    suspend fun forgotPassword(email: String): String =
        Api.post("/auth/forgot-password", mapOf("email" to email.trim())).str("message")
            ?: "If that email is registered, a reset link has been sent."

    suspend fun profile(): User = User.from(Api.get("/auth/profile").obj("user") ?: throw ApiException("Could not load profile."))

    suspend fun updateProfile(fields: Map<String, Any?>, photo: Upload? = null): User {
        val b = Api.multipart("PUT", "/auth/profile", fields, listOfNotNull(photo))
        return User.from(b.obj("user") ?: throw ApiException("Could not save profile."))
    }

    suspend fun changePassword(current: String, new: String): String =
        Api.put("/auth/change-password", mapOf("currentPassword" to current, "newPassword" to new)).str("message")
            ?: "Password changed."

    suspend fun logout() { runCatching { Api.post("/auth/logout") } }

    // ── Achievements (student) ───────────────────────────────────────────────────────────
    suspend fun studentStats(): StudentStats = StudentStats.from(Api.get("/achievements/stats"))
    suspend fun activityCatalog(): List<ActivityEntry> = ActivityEntry.listFrom(Api.get("/achievements/guidelines"))

    suspend fun myAchievements(status: String? = null, page: Int = 1): Page<Achievement> {
        val b = Api.get("/achievements/my", mapOf("status" to status, "page" to page, "limit" to 20))
        return Page(b.dataList().map(Achievement::from), b.int("total") ?: 0, b.int("page") ?: page, b.int("pages") ?: 1)
    }

    suspend fun achievement(id: String): Achievement = Achievement.from(Api.get("/achievements/$id").obj("data") ?: throw ApiException("Not found."))

    suspend fun createAchievement(fields: Map<String, Any?>, files: List<Upload>): String =
        Api.multipart("POST", "/achievements", fields, files).str("message") ?: "Achievement submitted."

    suspend fun updateAchievement(id: String, fields: Map<String, Any?>, files: List<Upload>): String =
        Api.multipart("PUT", "/achievements/$id", fields, files).str("message") ?: "Achievement updated."

    suspend fun deleteAchievement(id: String) { Api.delete("/achievements/$id") }

    suspend fun portfolio(userId: String): Portfolio = Portfolio.from(Api.get("/achievements/portfolio/$userId"))

    // ── Admin / faculty ─────────────────────────────────────────────────────────────────
    suspend fun dashboard(): AdminStats = AdminStats.from(Api.get("/admin/dashboard"))

    suspend fun pendingAchievements(page: Int = 1, search: String? = null): Page<Achievement> {
        val b = Api.get("/admin/achievements/pending", mapOf("page" to page, "limit" to 20, "search" to search))
        return Page(b.dataList().map(Achievement::from), b.int("total") ?: 0, b.int("page") ?: page, b.int("pages") ?: 1)
    }

    suspend fun allAchievements(status: String?, category: String?, search: String?, page: Int = 1): Page<Achievement> {
        val b = Api.get("/admin/achievements", mapOf("status" to status, "category" to category, "search" to search, "page" to page, "limit" to 20))
        return Page(b.dataList().map(Achievement::from), b.int("total") ?: 0, b.int("page") ?: page, b.int("pages") ?: 1)
    }

    suspend fun verify(id: String, approve: Boolean, remarks: String): String =
        Api.put("/admin/achievements/$id/verify", mapOf("action" to if (approve) "approved" else "rejected", "remarks" to remarks))
            .str("message") ?: if (approve) "Approved." else "Rejected."

    suspend fun students(search: String?, department: String?, batch: String?, semester: String?): List<User> =
        Api.get("/admin/students", mapOf("search" to search, "department" to department, "batch" to batch, "semester" to semester))
            .dataList().map(User::from)

    suspend fun faculty(search: String? = null): List<User> = Api.get("/admin/faculty", mapOf("search" to search)).dataList().map(User::from)

    suspend fun setUserActive(id: String, active: Boolean): String =
        Api.put("/admin/users/$id", mapOf("isActive" to active)).str("message") ?: "User updated."

    suspend fun deleteUsers(ids: List<String>): String = Api.delete("/admin/users", mapOf("ids" to ids)).str("message") ?: "Removed."

    suspend fun reports(): Reports = Reports.from(Api.get("/admin/reports"))

    // ── Courses ──────────────────────────────────────────────────────────────────────────
    suspend fun myCourses(): List<Course> = Api.get("/courses/my").dataList().map(Course::from)
    suspend fun addCourse(fields: Map<String, Any?>) { Api.post("/courses", fields) }
    suspend fun updateCourseProgress(id: String, progress: Int, status: String) {
        Api.put("/courses/$id/progress", mapOf("progress" to progress, "status" to status,
            "completionDate" to if (status == "Completed") isoDay(java.time.LocalDate.now()) else null))
    }
    suspend fun deleteCourse(id: String) { Api.delete("/courses/$id") }
    suspend fun allCourses(search: String?, department: String?, status: String?): List<Course> =
        Api.get("/courses", mapOf("search" to search, "department" to department, "status" to status)).dataList().map(Course::from)

    suspend fun myAssignments(): List<Assignment> = Api.get("/courses/assignments/my").dataList().map(Assignment::from)
    suspend fun assignments(): List<Assignment> = Api.get("/courses/assignments").dataList().map(Assignment::from)
    suspend fun assignCourse(fields: Map<String, Any?>) { Api.post("/courses/assignments", fields) }
    suspend fun deleteAssignment(id: String) { Api.delete("/courses/assignments/$id") }

    // ── Projects ─────────────────────────────────────────────────────────────────────────
    suspend fun myProjects(): List<Project> = Api.get("/projects/my").dataList().map(Project::from)
    suspend fun allProjects(search: String?): List<Project> = Api.get("/projects", mapOf("search" to search)).dataList().map(Project::from)
    suspend fun saveProject(id: String?, fields: Map<String, Any?>) { if (id == null) Api.post("/projects", fields) else Api.put("/projects/$id", fields) }
    suspend fun deleteProject(id: String) { Api.delete("/projects/$id") }

    // ── Internships ──────────────────────────────────────────────────────────────────────
    suspend fun myInternships(): List<Internship> = Api.get("/internships/my").dataList().map(Internship::from)
    suspend fun allInternships(search: String?): List<Internship> = Api.get("/internships", mapOf("search" to search)).dataList().map(Internship::from)
    suspend fun saveInternship(id: String?, fields: Map<String, Any?>) { if (id == null) Api.post("/internships", fields) else Api.put("/internships/$id", fields) }
    suspend fun deleteInternship(id: String) { Api.delete("/internships/$id") }

    suspend fun postings(): List<Posting> = Api.get("/internship-postings").dataList().map(Posting::from)
    suspend fun savePosting(id: String?, fields: Map<String, Any?>) { if (id == null) Api.post("/internship-postings", fields) else Api.put("/internship-postings/$id", fields) }
    suspend fun deletePosting(id: String) { Api.delete("/internship-postings/$id") }

    // ── Hackathons ───────────────────────────────────────────────────────────────────────
    suspend fun hackathons(): List<Hackathon> = Api.get("/hackathons").dataList().map(Hackathon::from)
    suspend fun upcomingHackathons(): List<Hackathon> = Api.get("/hackathons/upcoming", mapOf("limit" to 6)).dataList().map(Hackathon::from)
    suspend fun logHackathon(title: String, action: String = "visit") {
        runCatching { Api.post("/hackathons/activity", mapOf("hackathonTitle" to title, "actionType" to action)) }
    }
    suspend fun createHackathon(fields: Map<String, Any?>) { Api.post("/hackathons", fields) }
    suspend fun deleteHackathon(id: String) { Api.delete("/hackathons/$id") }
    suspend fun hackathonActivity(search: String?): List<HackathonActivity> =
        Api.get("/hackathons/applied", mapOf("search" to search)).dataList().map(HackathonActivity::from)

    // ── Events, notices, notifications, badges ──────────────────────────────────────────
    suspend fun events(): List<CampusEvent> = Api.get("/events").dataList().map(CampusEvent::from)
    suspend fun saveEvent(id: String?, fields: Map<String, Any?>) { if (id == null) Api.post("/events", fields) else Api.put("/events/$id", fields) }
    suspend fun deleteEvent(id: String) { Api.delete("/events/$id") }

    suspend fun notices(): List<Notice> = Api.get("/notices").dataList().map(Notice::from)
    suspend fun createNotice(fields: Map<String, Any?>) { Api.post("/notices", fields) }
    suspend fun deleteNotice(id: String) { Api.delete("/notices/$id") }

    suspend fun notifications(): List<AppNotification> = Api.get("/notifications").dataList().map(AppNotification::from)
    suspend fun markRead(id: String) { Api.put("/notifications/$id/read") }
    suspend fun markAllRead() { Api.put("/notifications/read-all") }
    suspend fun clearNotifications() { Api.delete("/notifications/clear-all") }

    /** Weekly badges a student has earned: (badge type, week start, points). */
    suspend fun studentBadges(studentId: String): List<Triple<String, String, Int>> =
        Api.get("/badges/student/$studentId").dataList().map {
            Triple(it.str("badge_type", "badgeType") ?: "Badge", it.str("week_start", "weekStart").orEmpty(), it.int("points_earned", "pointsEarned") ?: 0)
        }

    suspend fun leaderboard(): List<LeaderRow> = Api.get("/badges/leaderboard").dataList().map(LeaderRow::from)
}
