package com.kovynelstudio.measurement

import com.google.firebase.FirebaseApp
import com.google.firebase.analytics.FirebaseAnalytics
import com.google.firebase.analytics.FirebaseAnalytics.ConsentStatus
import com.google.firebase.analytics.FirebaseAnalytics.ConsentType
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// The manifest switches collection off, so a first launch sends nothing before
// the player's privacy choice. Firebase remembers the last answer afterwards.
// Builds without google-services.json simply never measure.
class InstallMeasurementModule : Module() {
  private val analytics: FirebaseAnalytics?
    get() = appContext.reactContext
      ?.takeIf { FirebaseApp.getApps(it).isNotEmpty() }
      ?.let { FirebaseAnalytics.getInstance(it) }

  override fun definition() = ModuleDefinition {
    Name("InstallMeasurement")

    AsyncFunction("setAllowed") { allowed: Boolean ->
      val analytics = analytics ?: return@AsyncFunction false
      val answer = if (allowed) ConsentStatus.GRANTED else ConsentStatus.DENIED
      // Ads stay non-personalized; only counting is ever granted.
      analytics.setConsent(
        mapOf(
          ConsentType.AD_STORAGE to answer,
          ConsentType.AD_USER_DATA to answer,
          ConsentType.ANALYTICS_STORAGE to answer,
          ConsentType.AD_PERSONALIZATION to ConsentStatus.DENIED
        )
      )
      analytics.setAnalyticsCollectionEnabled(allowed)
      allowed
    }

    AsyncFunction("count") { event: String ->
      analytics?.logEvent(event, null)
    }
  }
}
