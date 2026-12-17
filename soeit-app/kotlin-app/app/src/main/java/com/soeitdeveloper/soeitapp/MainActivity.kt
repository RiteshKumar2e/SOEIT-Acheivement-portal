package com.soeitdeveloper.soeitapp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.soeitdeveloper.soeitapp.data.Session
import com.soeitdeveloper.soeitapp.ui.SoeitApp
import com.soeitdeveloper.soeitapp.ui.theme.SoeitTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val session = (application as? SoeitApplication)?.session ?: Session(applicationContext)
        setContent { SoeitTheme { SoeitApp(session) } }
    }
}
