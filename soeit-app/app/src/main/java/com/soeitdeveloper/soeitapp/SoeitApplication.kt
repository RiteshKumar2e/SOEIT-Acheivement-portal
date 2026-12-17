package com.soeitdeveloper.soeitapp

import android.app.Application
import com.soeitdeveloper.soeitapp.data.Session

/** Holds the session for the life of the process, so it survives screen rotation and activity restarts. */
class SoeitApplication : Application() {
    lateinit var session: Session
        private set

    override fun onCreate() {
        super.onCreate()
        session = Session(this)
    }
}
