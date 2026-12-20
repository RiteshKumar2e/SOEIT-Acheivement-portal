package com.soeitdeveloper.soeitapp.data

import kotlinx.serialization.json.JsonObject

enum class Role { STUDENT, FACULTY, ADMIN;
    companion object { fun of(v: String?) = when (v?.lowercase()) { "admin" -> ADMIN; "faculty" -> FACULTY; else -> STUDENT } }
    val label get() = name.lowercase().replaceFirstChar { it.uppercase() }
}

data class User(
    val id: String,
    val name: String,
    val email: String,
    val role: Role,
    val department: String?,
    val enrollmentNo: String?,
    val phone: String?,
    val bio: String?,
    val profileImage: String?,
    val batch: String?,
    val semester: Int?,
    val section: String?,
    val isActive: Boolean,
    val isVerified: Boolean,
    val profilePublic: Boolean,
    val linkedIn: String?,
    val github: String?,
    val portfolio: String?,
    val skills: String?,
    val universityName: String?,
    val universityCgpa: String?,
    val edu10thSchool: String?, val edu10thYear: String?, val edu10thPercent: String?,
    val edu12thSchool: String?, val edu12thYear: String?, val edu12thPercent: String?,
    val createdAt: String?,
    val counts: Counts?,
    val raw: JsonObject,
) {
    data class Counts(val total: Int, val approved: Int, val pending: Int, val points: Int)

    val initials: String get() = name.split(' ').filter { it.isNotBlank() }.take(2).joinToString("") { it.take(1) }.uppercase().ifEmpty { "U" }
    /** A faculty account that registered but is not yet approved by an admin. */
    val isPendingFaculty get() = role == Role.FACULTY && !isActive && !isVerified

    companion object {
        fun from(o: JsonObject) = User(
            id = o.str("id", "_id").orEmpty(),
            name = o.str("name") ?: "User",
            email = o.str("email").orEmpty(),
            role = Role.of(o.str("role")),
            department = o.str("department"),
            enrollmentNo = o.str("enrollmentNo", "enrollment_no", "studentId"),
            phone = o.str("phone"),
            bio = o.str("bio"),
            profileImage = o.str("profileImage", "profile_image"),
            batch = o.str("batch"),
            semester = o.int("semester"),
            section = o.str("section"),
            isActive = o.bool("isActive", "is_active") ?: true,
            isVerified = o.bool("isVerified", "is_verified") ?: false,
            profilePublic = o.bool("profilePublic", "profile_public") ?: false,
            linkedIn = o.str("linkedIn"),
            github = o.str("github"),
            portfolio = o.str("portfolio"),
            skills = o.str("skills"),
            universityName = o.str("universityName"),
            universityCgpa = o.str("universityCgpa"),
            edu10thSchool = o.str("edu10thSchool"), edu10thYear = o.str("edu10thYear"), edu10thPercent = o.str("edu10thPercent"),
            edu12thSchool = o.str("edu12thSchool"), edu12thYear = o.str("edu12thYear"), edu12thPercent = o.str("edu12thPercent"),
            createdAt = o.str("createdAt", "created_at"),
            counts = o.obj("achievementCounts")?.let {
                Counts(it.int("total") ?: 0, it.int("approved") ?: 0, it.int("pending") ?: 0, it.int("points") ?: 0)
            },
            raw = o,
        )
    }
}

data class ProofFile(val name: String, val url: String)

data class Achievement(
    val id: String,
    val title: String,
    val category: String,
    val description: String?,
    val level: String,
    val date: String?,
    val institution: String?,
    val status: String,
    val remarks: String?,
    val points: Int,
    val isPublic: Boolean,
    val tags: List<String>,
    val proofFiles: List<ProofFile>,
    val studentId: String?,
    val studentName: String?,
    val studentEnrollment: String?,
    val studentDepartment: String?,
    val verifierName: String?,
    val verifiedAt: String?,
    val createdAt: String?,
    val activityCode: Int? = null,
    val durationHours: String? = null,
    val durationWeeks: String? = null,
    val prizePosition: String? = null,
    val role: String? = null,
) {
    companion object {
        fun from(o: JsonObject): Achievement = base(o).copy(
            activityCode = o.int("activityCode"),
            durationHours = o.str("durationHours"),
            durationWeeks = o.str("durationWeeks"),
            prizePosition = o.str("prizePosition"),
            role = o.str("role"),
        )

        private fun base(o: JsonObject): Achievement {
            val student = o.obj("student")
            val files = o.arr("proofFiles").objects().mapNotNull { f ->
                val url = f.str("url") ?: return@mapNotNull null
                ProofFile(f.str("originalname", "filename") ?: "Proof file", url)
            }.ifEmpty { listOfNotNull(o.str("certificateUrl")?.let { ProofFile("Certificate", it) }) }
            return Achievement(
                id = o.str("id", "_id").orEmpty(),
                title = o.str("title") ?: "Untitled",
                category = o.str("category") ?: "Other",
                description = o.str("description"),
                level = o.str("level") ?: "—",
                date = o.str("date"),
                institution = o.str("institution"),
                status = (o.str("status") ?: "pending").lowercase(),
                remarks = o.str("remarks"),
                points = o.int("points") ?: 0,
                isPublic = o.bool("isPublic") ?: true,
                tags = o.arr("tags").mapNotNull { (it as? kotlinx.serialization.json.JsonPrimitive)?.content?.takeIf { s -> s.isNotBlank() } },
                proofFiles = files,
                studentId = o.str("studentId") ?: student?.str("id"),
                studentName = student?.str("name"),
                studentEnrollment = student?.str("enrollmentNo", "studentId"),
                studentDepartment = student?.str("department"),
                verifierName = o.obj("verifier")?.str("name"),
                verifiedAt = o.str("verifiedAt"),
                createdAt = o.str("createdAt"),
            )
        }
    }
}

data class CountItem(val label: String, val count: Int, val points: Int = 0)

fun List<JsonObject>.toCounts(): List<CountItem> = mapNotNull { o ->
    val label = o.str("_id") ?: return@mapNotNull null
    CountItem(label, o.int("count") ?: 0, o.int("points", "totalPoints") ?: 0)
}

data class SectionAStatus(
    val complete: Boolean,
    val completedCount: Int,
    val totalMandatory: Int,
    val points: Int,
)

data class StudentStats(
    val all: Int, val approved: Int, val pending: Int, val rejected: Int,
    val totalPoints: Int, val year12Points: Int, val year34Points: Int,
    val pointsRequired: Int, val year12Required: Int, val qualified: Boolean,
    val remainingTo100: Int, val remainingYear12: Int, val fullyCompliant: Boolean,
    val sectionA: SectionAStatus,
    val byCategory: List<CountItem>,
    val recent: List<Achievement>,
) {
    companion object {
        fun from(body: JsonObject): StudentStats {
            val s = body.obj("stats") ?: JsonObject(emptyMap())
            val totalPts = s.int("totalPoints") ?: 0
            val y12Pts = s.int("year1and2Points") ?: 0
            val reqTotal = s.int("pointsRequired") ?: 100
            val reqY12 = s.int("year12Required") ?: 40
            val secA = s.obj("sectionA")
            return StudentStats(
                all = s.int("all") ?: 0, approved = s.int("approved") ?: 0,
                pending = s.int("pending") ?: 0, rejected = s.int("rejected") ?: 0,
                totalPoints = totalPts,
                year12Points = y12Pts, year34Points = s.int("year3and4Points") ?: 0,
                pointsRequired = reqTotal, year12Required = reqY12,
                qualified = s.bool("isQualified") ?: false,
                remainingTo100 = s.int("remainingTo100") ?: (reqTotal - totalPts).coerceAtLeast(0),
                remainingYear12 = s.int("remainingYear12") ?: (reqY12 - y12Pts).coerceAtLeast(0),
                fullyCompliant = s.bool("isFullyCompliant") ?: false,
                sectionA = SectionAStatus(
                    complete = secA?.bool("complete") ?: false,
                    completedCount = secA?.int("completedCount") ?: 0,
                    totalMandatory = secA?.int("totalMandatory") ?: 5,
                    points = secA?.int("points") ?: 0,
                ),
                byCategory = s.arr("byCategory").objects().toCounts(),
                recent = body.arr("recentActivity").objects().map(Achievement::from),
            )
        }
    }
}

data class AdminStats(
    val students: Int, val faculty: Int, val total: Int, val pending: Int, val approved: Int, val rejected: Int,
    val byCategory: List<CountItem>, val byDepartment: List<CountItem>, val recent: List<Achievement>,
) {
    companion object {
        fun from(body: JsonObject): AdminStats {
            val s = body.obj("stats") ?: JsonObject(emptyMap())
            return AdminStats(
                s.int("totalStudents") ?: 0, s.int("totalFaculties") ?: 0, s.int("totalAchievements") ?: 0,
                s.int("pendingCount") ?: 0, s.int("approvedCount") ?: 0, s.int("rejectedCount") ?: 0,
                body.arr("byCategory").objects().toCounts(), body.arr("byDepartment").objects().toCounts(),
                body.arr("recentAchievements").objects().map(Achievement::from),
            )
        }
    }
}

data class TopPerformer(val id: String, val name: String, val department: String?, val points: Int, val count: Int)

data class Reports(
    val categories: List<CountItem>, val levels: List<CountItem>, val departments: List<CountItem>,
    val top: List<TopPerformer>,
) {
    companion object {
        fun from(b: JsonObject) = Reports(
            b.arr("categoryStats").objects().toCounts(), b.arr("levelStats").objects().toCounts(),
            b.arr("departmentStats").objects().toCounts(),
            b.arr("topPerformers").objects().map {
                TopPerformer(it.str("_id").orEmpty(), it.obj("student")?.str("name") ?: "Student",
                    it.obj("student")?.str("department"), it.int("totalPoints") ?: 0, it.int("achievementCount") ?: 0)
            }.sortedByDescending { it.points },
        )
    }
}

data class Course(
    val id: String, val courseName: String, val platform: String, val status: String, val progress: Int,
    val category: String?, val courseLink: String?, val startDate: String?, val expectedCompletion: String?,
    val skills: String?, val studentName: String?, val department: String?, val enrollmentNo: String?, val updatedAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = Course(
            id = o.str("id").orEmpty(),
            courseName = o.str("courseName", "course_name") ?: "Course",
            platform = o.str("platform") ?: "—",
            status = o.str("status") ?: "Ongoing",
            progress = (o.int("progress") ?: 0).coerceIn(0, 100),
            category = o.str("category"),
            courseLink = o.str("courseLink", "course_link"),
            startDate = o.str("startDate", "start_date"),
            expectedCompletion = o.str("expectedCompletionDate", "expected_completion_date"),
            skills = o.str("skillsToBeLearnt", "skills_to_be_learnt"),
            studentName = o.str("studentName", "student_name"),
            department = o.str("department"),
            enrollmentNo = o.str("enrollmentNo", "enrollment_no"),
            updatedAt = o.str("updatedAt", "updated_at", "lastSyncedAt"),
        )
    }
}

data class Assignment(
    val id: String, val courseName: String, val subject: String, val description: String?, val courseLink: String?,
    val department: String?, val semester: String?, val facultyName: String?, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = Assignment(
            o.str("id").orEmpty(), o.str("course_name", "courseName") ?: "Course", o.str("subject") ?: "",
            o.str("description"), o.str("course_link", "courseLink"), o.str("department"),
            o.str("semester"), o.str("faculty_name"), o.str("created_at", "createdAt"),
        )
    }
}

data class Project(
    val id: String, val title: String, val description: String, val githubLink: String?, val liveLink: String?,
    val techStack: String?, val status: String, val studentName: String?, val department: String?, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = Project(
            o.str("id", "_id").orEmpty(), o.str("title") ?: "Project", o.str("description").orEmpty(),
            o.str("githubLink", "github_link"), o.str("liveLink", "live_link"), o.str("techStack", "tech_stack"),
            o.str("status") ?: "Completed", o.obj("student")?.str("name"), o.obj("student")?.str("department"),
            o.str("createdAt", "created_at"),
        )
    }
}

data class Internship(
    val id: String, val companyName: String, val role: String, val startDate: String?, val endDate: String?,
    val status: String, val description: String?, val certificateUrl: String?, val location: String?,
    val internshipType: String?, val studentName: String?, val department: String?, val enrollmentNo: String?,
) {
    companion object {
        fun from(o: JsonObject) = Internship(
            o.str("id", "_id").orEmpty(), o.str("company_name", "companyName") ?: "Company", o.str("role") ?: "Intern",
            o.str("start_date", "startDate"), o.str("end_date", "endDate"), o.str("status") ?: "Ongoing",
            o.str("description"), o.str("certificate_url", "certificateUrl"), o.str("location"),
            o.str("internship_type", "internshipType"), o.str("student_name"), o.str("department"), o.str("enrollment_no"),
        )
    }
}

data class Posting(
    val id: String, val companyName: String, val role: String, val location: String?, val stipend: String?,
    val deadline: String?, val description: String?, val requirements: String?, val applyLink: String?,
    val creatorName: String?, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = Posting(
            o.str("id", "_id").orEmpty(), o.str("company_name", "companyName") ?: "Company", o.str("role") ?: "Role",
            o.str("location"), o.str("stipend"), o.str("deadline"), o.str("description"), o.str("requirements"),
            o.str("apply_link", "applyLink"), o.obj("creator")?.str("name") ?: o.str("creator_name"), o.str("created_at", "createdAt"),
        )
    }
}

data class Hackathon(
    val id: String, val title: String, val type: String?, val imageUrl: String?, val prize: String?,
    val participants: String?, val deadline: String?, val badge: String?, val link: String?,
) {
    companion object {
        fun from(o: JsonObject) = Hackathon(
            o.str("id").orEmpty(), o.str("title") ?: "Hackathon", o.str("type"), o.str("img_url", "img"), o.str("prize"),
            o.str("students_count", "participants"), o.str("deadline_date", "deadline"), o.str("badge"), o.str("link"),
        )
    }
}

private val MONTHS = listOf("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")

/** Last day a competition is open, from "2026-08-31", "Aug 2026" or "Aug – Sept 2026" (same rule as the server). */
fun deadlineEnd(value: String?): java.time.LocalDate? {
    if (value.isNullOrBlank()) return null
    val text = value.trim()
    Regex("""^(\d{4})-(\d{2})-(\d{2})""").find(text)?.let { return runCatching { java.time.LocalDate.parse(it.value) }.getOrNull() }
    val year = Regex("""(\d{4})(?!.*\d{4})""").find(text)?.groupValues?.get(1)?.toInt() ?: return null
    val month = Regex("[a-z]{3,}").findAll(text.lowercase()).map { MONTHS.indexOf(it.value.take(3)) }.lastOrNull { it >= 0 } ?: return null
    return java.time.YearMonth.of(year, month + 1).atEndOfMonth()
}

val Hackathon.isOpen: Boolean get() = deadlineEnd(deadline)?.let { !it.isBefore(java.time.LocalDate.now()) } ?: true

data class HackathonActivity(
    val id: String, val title: String, val action: String, val studentName: String?, val department: String?,
    val enrollmentNo: String?, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = HackathonActivity(
            o.str("id").orEmpty(), o.str("hackathon_title") ?: "Hackathon", o.str("action_type") ?: "visit",
            o.str("student_name"), o.str("department"), o.str("enrollment_no"), o.str("created_at"),
        )
    }
}

data class CampusEvent(
    val id: String, val title: String, val description: String?, val category: String?, val date: String?,
    val venue: String?, val registrationLink: String?, val creatorName: String?, val creatorId: String?,
) {
    companion object {
        fun from(o: JsonObject) = CampusEvent(
            o.str("id", "_id").orEmpty(), o.str("title") ?: "Event", o.str("description"), o.str("category"),
            o.str("date"), o.str("venue"), o.str("registrationLink"),
            o.obj("createdBy")?.str("name"), o.obj("createdBy")?.str("id") ?: o.str("createdBy"),
        )
    }
}

data class Notice(
    val id: String, val title: String, val content: String, val priority: String,
    val targetSemester: String, val targetBranch: String, val creatorName: String?, val creatorId: String?, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = Notice(
            o.str("id", "_id").orEmpty(), o.str("title") ?: "Notice", o.str("content").orEmpty(),
            o.str("priority") ?: "Medium", o.str("targetSemester") ?: "all", o.str("targetBranch") ?: "all",
            o.obj("createdBy")?.str("name"), o.obj("createdBy")?.str("id") ?: o.str("createdBy"), o.str("createdAt"),
        )
    }
}

data class AppNotification(
    val id: String, val type: String, val title: String, val message: String, val isRead: Boolean, val createdAt: String?,
) {
    companion object {
        fun from(o: JsonObject) = AppNotification(
            o.str("id", "_id").orEmpty(), o.str("type") ?: "info", o.str("title") ?: "Notification",
            o.str("message").orEmpty(), o.bool("isRead") ?: false, o.str("createdAt"),
        )
    }
}

data class LeaderRow(
    val id: String, val name: String, val department: String?, val profileImage: String?,
    val points: Int, val count: Int, val badge: String,
) {
    companion object {
        fun from(o: JsonObject) = LeaderRow(
            o.str("id", "student_id").orEmpty(), o.str("name") ?: "Student", o.str("department"),
            o.str("profile_image"), o.int("points_earned") ?: 0, o.int("achievement_count") ?: 0, o.str("badge_type") ?: "None",
        )
    }
}

data class Portfolio(
    val student: User,
    val achievements: List<Achievement>,
    val courses: List<Course>,
    val internships: List<Internship>,
    val projects: List<Project>,
    val totalPoints: Int,
    val hackathonsExplored: Int,
) {
    companion object {
        fun from(b: JsonObject) = Portfolio(
            User.from(b.obj("student") ?: JsonObject(emptyMap())),
            b.arr("achievements").objects().map(Achievement::from),
            b.arr("courses").objects().map(Course::from),
            b.arr("internships").objects().map(Internship::from),
            b.arr("projects").objects().map(Project::from),
            b.obj("stats")?.int("totalPoints") ?: 0,
            b.obj("stats")?.int("hackathonsExplored") ?: 0,
        )
    }
}

/** A page of results from the admin lists. */
data class Page<T>(val items: List<T>, val total: Int, val page: Int, val pages: Int)

/** One official activity (Sl No 1-38) from GET /achievements/guidelines, the backend's single source of truth. */
data class ActivityEntry(
    val code: Int, val segment: String, val name: String, val points: Int?, val maxLimit: Int,
    val minDurationHours: Int?, val evidence: String?, val roles: Map<String, Int>,
) {
    val needsHours get() = (minDurationHours ?: 0) > 0 || code == 25
    val needsWeeks get() = code == 38
    val hasPrize get() = code in 7..11 || code in 21..24

    companion object {
        fun listFrom(body: JsonObject): List<ActivityEntry> = body.arr("catalog").objects().mapNotNull { o ->
            val code = o.int("code") ?: return@mapNotNull null
            ActivityEntry(
                code = code, segment = o.str("segment").orEmpty(), name = o.str("name") ?: "Activity $code",
                points = o.int("points"), maxLimit = o.int("maxLimit") ?: 0,
                minDurationHours = o.int("minDurationHours"), evidence = o.str("evidence"),
                roles = o.obj("roles")?.let { r -> r.keys.associateWith { k -> r.int(k) ?: 0 } } ?: emptyMap(),
            )
        }
    }
}
