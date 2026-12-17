package com.soeitdeveloper.soeitapp.data

import java.time.LocalDate

/** Same lists as the website, so values saved from the app match the portal's filters and reports. */
object Catalog {
    val DEPARTMENTS: Map<String, List<String>> = linkedMapOf(
        "B.Tech" to listOf("CSE", "AIDS (IBM)", "AIML", "ME", "EEE", "DS", "IOT"),
        "BCA" to listOf("BCA (Regular)", "AIDL", "Cybersecurity"),
        "Diploma" to listOf("DCSE", "DME", "DEEE"),
    )
    val ALL_DEPARTMENTS = DEPARTMENTS.values.flatten()
    val FACULTY_DEPARTMENTS = ALL_DEPARTMENTS + listOf("Applied Sciences & Humanities", "Administration")

    private val COURSE_YEARS = mapOf("B.Tech" to 4, "BCA" to 3, "Diploma" to 3)
    private fun groupOf(dept: String?) = DEPARTMENTS.entries.firstOrNull { dept in it.value }?.key

    /** Batches in the stored "YYYY-YY" form, from this year back six years. No future batches. */
    fun batchOptions(dept: String?): List<String> {
        val years = COURSE_YEARS[groupOf(dept)] ?: 4
        val now = LocalDate.now().year
        return (now downTo now - 6).map { start -> "$start-${(start + years).toString().takeLast(2)}" }
    }

    fun semesterOptions(dept: String?): List<String> {
        val years = COURSE_YEARS[groupOf(dept)] ?: 4
        return (1..years * 2).map { it.toString() }
    }

    val SECTIONS = listOf("A", "B", "C", "D", "E", "F", "G")

    val ACHIEVEMENT_CATEGORIES = listOf(
        "Communication Skills", "Hardware Skills", "Technical Skill Development", "National Initiatives",
        "Sports & Games", "Cultural Activities", "Leadership & Management", "Professional Self Initiatives",
        "Entrepreneurship", "Community Outreach Activities",
    )
    val LEVELS = listOf(
        "Level I (College)", "Level II (Zonal)", "Level III (State/University)",
        "Level IV (National)", "Level V (International)",
    )

    val COURSE_PLATFORMS = listOf(
        "Coursera", "Udemy", "edX", "NPTEL", "LinkedIn Learning", "freeCodeCamp", "Codecademy", "GeeksforGeeks",
        "W3Schools", "Scalar Academy", "GUVI", "Pluralsight", "Udacity", "DataCamp", "Simplilearn", "UpGrad",
        "FutureLearn", "Great Learning", "Intellipaat", "Khan Academy", "Other",
    )
    val COURSE_CATEGORIES = listOf("Technical Core", "Interdisciplinary", "Placement Prep", "Research/Internship", "Personal Interest")
    val COURSE_STATUS = listOf("Ongoing", "Completed")

    val PROJECT_STATUS = listOf("Completed", "Ongoing")
    val INTERNSHIP_STATUS = listOf("Ongoing", "Completed")
    val INTERNSHIP_TYPES = listOf("Full-time", "Part-time", "Remote", "Hybrid", "Onsite")

    val EVENT_CATEGORIES = listOf("Technical", "Cultural", "Sports", "Workshop", "Seminar", "Other")
    val NOTICE_PRIORITIES = listOf("Low", "Medium", "High", "Urgent")
    val HACKATHON_TYPES = listOf("Online", "Offline", "Hybrid")

    /** Password rule enforced by the server. */
    fun passwordProblem(p: String): String? = when {
        p.length < 8 -> "At least 8 characters"
        p.length > 128 -> "At most 128 characters"
        !p.any { it.isUpperCase() } -> "Add an uppercase letter"
        !p.any { it.isLowerCase() } -> "Add a lowercase letter"
        !p.any { it.isDigit() } -> "Add a number"
        p.all { it.isLetterOrDigit() } -> "Add a special character (e.g. @ # !)"
        else -> null
    }

    val EMAIL = Regex("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
}
