Pod::Spec.new do |s|
  s.name           = 'InstallMeasurement'
  s.version        = '1.0.0'
  s.summary        = 'Consent-gated install measurement with Google Analytics for Firebase.'
  s.author         = 'Kovynel Studio'
  s.homepage       = 'https://islami-quiz.vercel.app'
  s.license        = { :type => 'UNLICENSED' }
  s.platforms      = { :ios => '16.4' }
  s.source         = { :path => '.' }
  s.static_framework = true
  s.swift_version  = '5.9'
  s.dependency 'ExpoModulesCore'
  s.dependency 'FirebaseCore', '~> 12.0'
  # Core only: without IdentitySupport the advertising identifier is never read.
  s.dependency 'FirebaseAnalytics/Core', '~> 12.0'
  s.source_files = '*.swift'
end
