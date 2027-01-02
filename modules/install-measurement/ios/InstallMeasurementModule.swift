import ExpoModulesCore
import FirebaseAnalytics
import FirebaseCore

// Firebase is not even configured until the player's privacy choice allows it,
// so a launch without consent sends nothing. Builds without the configuration
// file (GOOGLE_SERVICE_INFO_PLIST) simply never measure.
public class InstallMeasurementModule: Module {
  public func definition() -> ModuleDefinition {
    Name("InstallMeasurement")

    AsyncFunction("setAllowed") { (allowed: Bool) -> Bool in
      if FirebaseApp.app() == nil {
        guard allowed,
          Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil
        else { return false }
        FirebaseApp.configure()
      }
      // Ads stay non-personalized; only counting installs is ever granted.
      Analytics.setConsent([
        .adStorage: allowed ? .granted : .denied,
        .adUserData: allowed ? .granted : .denied,
        .analyticsStorage: allowed ? .granted : .denied,
        .adPersonalization: .denied,
      ])
      Analytics.setAnalyticsCollectionEnabled(allowed)
      return allowed
    }.runOnQueue(.main)

    AsyncFunction("count") { (event: String) in
      guard FirebaseApp.app() != nil else { return }
      Analytics.logEvent(event, parameters: nil)
    }.runOnQueue(.main)
  }
}
