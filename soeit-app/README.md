# SOEIT Portal — Android App

The native Android app for the **SOEIT Achievement Portal** of Arka Jain University. It is written in Kotlin with Jetpack Compose and uses the same backend as the website, so everything you do in the app shows on the portal and the other way round.

> This app replaces the earlier Expo / React Native app.

---

## What you can do

### Students
- See your activity points: the total toward the 100 you need, the 40 needed in years 1–2, and whether you have qualified.
- Upload achievements with proof files (PDF, JPG, PNG, GIF or Word; up to 5 files of 5 MB each).
- Follow each submission's review status. You can edit and resubmit a rejected one, or delete one that is still pending.
- Track your online courses, projects and internships, and see courses that faculty have assigned to your class.
- Browse internship openings posted by faculty, along with hackathons, campus events and notices.
- Check the leaderboard, and make your portfolio public when you are ready so you can share its link.
- Edit your profile: photo, batch, semester, education, skills and links. You can also change your password.

### Faculty
- Approve or reject achievements, with remarks the student can see.
- Search the student directory and open any student's portfolio.
- Monitor student courses, projects and internships.
- Assign courses to a department and semester.
- Post internship openings, add hackathons and see which students took part.
- Create events and send notices to a branch or semester.
- View reports by category, level and department, and see the top performers.

### Admins
- Everything faculty can do.
- Approve or decline new faculty registrations.
- Activate, deactivate or remove users.

### Everyone
- Register with email OTP verification, using the same password rule as the website.
- Faculty accounts wait for admin approval, and the app explains this.
- Get notifications with an unread count, mark them read and clear them.

---

## Tech stack

| Area | Choice |
| :--- | :--- |
| Language | Kotlin 2.4 |
| UI | Jetpack Compose, Material 3, Navigation Compose |
| Network | OkHttp, kotlinx.serialization JSON |
| Build | Android Gradle Plugin 9.5, Gradle 9.8 |
| Android | minSdk 26 (Android 8.0), target and compile SDK 36 |

The look matches the website: official navy (`#002147`) and academic gold, the AJU logo on the sign-in screens, and the graduation-cap app icon on a navy background.

---

## Project layout

```
soeit-app/
├── app/src/main/java/com/soeitdeveloper/soeitapp/
│   ├── data/
│   │   ├── Api.kt                 # HTTP client, error messages, file links
│   │   ├── Repository.kt          # Every backend call, grouped by feature
│   │   ├── Models.kt              # Users, achievements, courses, events…
│   │   ├── Session.kt             # Signed-in user, kept between launches
│   │   ├── Constants.kt           # Departments, batches, categories (same as the website)
│   │   └── FeaturedHackathons.kt  # Featured competitions shown with faculty-added ones
│   ├── ui/
│   │   ├── auth/                  # Welcome, sign in, register, OTP, reset password
│   │   ├── screens/               # Dashboards, achievements, academic, community, admin, profile
│   │   ├── components/            # Cards, forms, dialogs, loading and empty states
│   │   ├── theme/                 # Colours, type and shapes
│   │   ├── Destinations.kt        # Menus and bottom tabs for each role
│   │   └── SoeitApp.kt            # App shell: drawer, top bar, navigation
│   └── MainActivity.kt
├── app/src/main/res/              # Icon, splash, AJU logo
└── gradle/libs.versions.toml      # Library versions
```

---

## Build

You need **JDK 17 or newer** and the **Android SDK (platform 36)**. Android Studio installs both.

```bash
cd soeit-app
./gradlew assembleDebug      # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # app/build/outputs/apk/release/app-release.apk (about 2 MB)
```

On Windows, use `gradlew.bat` in place of `./gradlew`.

If Gradle cannot find the SDK, create `local.properties` with the line `sdk.dir=<path to your Android SDK>`. This file is not committed.

The release build is shrunk and optimised. It is signed with your computer's debug key, which is enough to install it by hand. To publish on the Play Store, add your own signing key; no key is kept in this repository.

### Install on a phone
1. Tap **Download for Android (APK)** on the portal's home page, or copy `app-release.apk` to the phone.
2. Open the file and allow installing apps from that source when Android asks.
3. If the old Expo app is installed, uninstall it first. Both apps use the package name `com.soeitdeveloper.soeitapp`, but they are signed with different keys.

### Publishing a release
The website's download button points to
`https://github.com/RiteshKumar2e/SOEIT-Acheivement-portal/releases/latest/download/SOEIT-Portal.apk`,
so every GitHub release must attach the APK under exactly that name, `SOEIT-Portal.apk`:

```bash
cp app/build/outputs/apk/release/app-release.apk SOEIT-Portal.apk
gh release create v2.0.0 SOEIT-Portal.apk --title "SOEIT Portal v2.0.0"
```

---

## Backend

The app talks to the live API:

```
https://soeit-acheivement-portal-backend.vercel.app/api
```

To use another server, such as a local backend while developing, change `HOST` in `data/Api.kt`. The server runs on Render's free plan and can take up to a minute to wake up, so the app waits up to 90 seconds and shows a clear message if it times out.

---

## Security

- Traffic uses HTTPS only; plain HTTP is turned off.
- The sign-in token is kept in the app's private storage and is never backed up or moved to another device.
- If the server rejects a session, you are signed out and asked to sign in again.

---

Built by **Ritesh Kumar** & **Gourav Kumar Pandey** · School of Engineering & IT, Arka Jain University
