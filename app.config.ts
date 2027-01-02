import type { ConfigContext, ExpoConfig } from "expo/config";
import { existsSync, readFileSync } from "node:fs";
import { resolveAdBuild } from "./config/admob.js";
import { resolveIosBuild } from "./config/ios.js";
import brandAssets from "./config/brand-assets.json";
import iosSkAdNetworkItems from "./config/ios-skadnetwork.json";
export default function ({ config }: ConfigContext): ExpoConfig {
  const ads = resolveAdBuild(process.env);
  const ios = resolveIosBuild(process.env, config.ios?.bundleIdentifier);
  const locales = ["tr", "en", "az", "ar"];
  const releaseVersion = process.env.RELEASE_APP_VERSION;
  if (
    releaseVersion &&
    (!/^\d+\.\d+\.\d+$/.test(releaseVersion) ||
      !(ios.storeDistribution || ads.androidRelease))
  )
    throw Error(
      "Release version requires an explicit iOS/Android release configuration",
    );
  const file = process.env.GOOGLE_SERVICES_JSON;
  if (file) {
    if (!existsSync(file))
      throw Error(
        "GOOGLE_SERVICES_JSON must point to the EAS-managed configuration file.",
      );
    const firebase = JSON.parse(readFileSync(file, "utf8"));
    if (
      !firebase.client?.some(
        (c: {
          client_info?: { android_client_info?: { package_name?: string } };
        }) =>
          c.client_info?.android_client_info?.package_name ===
          config.android?.package,
      )
    )
      throw Error(
        "Firebase Android package does not match this build; values withheld.",
      );
  }
  const measurement = process.env.GOOGLE_SERVICE_INFO_PLIST;
  if (measurement) {
    if (!existsSync(measurement))
      throw Error(
        "GOOGLE_SERVICE_INFO_PLIST must point to the EAS-managed configuration file.",
      );
    if (
      !readFileSync(measurement, "utf8").includes(
        `<string>${ios.bundleIdentifier}</string>`,
      )
    )
      throw Error(
        "Firebase iOS app does not match this build; values withheld.",
      );
  }
  return {
    ...config,
    name: config.name!,
    slug: config.slug!,
    locales: {
      ...config.locales,
      tr: "./src/localization/native/tr.json",
      en: "./src/localization/native/en.json",
      az: "./src/localization/native/az.json",
      ar: "./src/localization/native/ar.json",
    },
    ...((["production", "qa"].includes(
      process.env.ANDROID_BUILD_TARGET ?? "",
    ) ||
      ["android-production", "android-production-qa"].includes(
        process.env.EAS_BUILD_PROFILE ?? "",
      )) &&
    process.env.EAS_BUILD_PLATFORM !== "ios"
      ? { version: "0.1.2" }
      : {}),
    ...(releaseVersion ? { version: releaseVersion } : {}),
    icon: `./${brandAssets.outputs.icon}`,
    web: {
      ...config.web,
      name: config.name!,
      favicon: `./${brandAssets.outputs.favicon}`,
    },
    extra: {
      ...config.extra,
      ads,
      appleAuthentication: ios.appleAuthentication,
      ...(ios.googleIosClientId
        ? { googleIosClientId: ios.googleIosClientId }
        : {}),
    },
    ios: {
      ...config.ios,
      icon: `./${brandAssets.outputs.icon}`,
      bundleIdentifier: ios.bundleIdentifier,
      ...(ios.appleTeamId ? { appleTeamId: ios.appleTeamId } : {}),
      ...(ios.appleAuthentication ? { usesAppleSignIn: true } : {}),
      ...(measurement ? { googleServicesFile: measurement } : {}),
      // GoogleSignIn requires its reversed client ID as a registered URL scheme.
      ...(ios.googleIosUrlScheme ? { scheme: [ios.googleIosUrlScheme] } : {}),
      infoPlist: {
        ...config.ios?.infoPlist,
        CFBundleDisplayName: config.name!,
        ITSAppUsesNonExemptEncryption: false,
        // "Save Image" in the share sheet of the score card; nothing is read.
        NSPhotoLibraryAddUsageDescription:
          "Used to save the score picture you share to your Photos.",
        // Counting starts only from InstallMeasurement, after consent,
        // and neither watches screens nor touches links and notifications.
        FIREBASE_ANALYTICS_COLLECTION_ENABLED: false,
        FirebaseAutomaticScreenReportingEnabled: false,
        FirebaseAppDelegateProxyEnabled: false,
        // Native fallback when none of the OS-preferred languages is supported.
        CFBundleDevelopmentRegion: "en",
        CFBundleAllowMixedLocalizations: true,
      },
    },
    plugins: [
      [
        "expo-localization",
        {
          supportedLocales: { ios: locales, android: locales },
          supportsRTL: true,
        },
      ],
      ...(config.plugins ?? []).map((plugin) => {
        if (!Array.isArray(plugin)) return plugin;
        if (plugin[0] === "expo-splash-screen")
          return [
            plugin[0],
            {
              ...plugin[1],
              image: `./${brandAssets.outputs.splash}`,
              dark: {
                ...plugin[1]?.dark,
                image: `./${brandAssets.outputs.splash}`,
              },
            },
          ] as [string, Record<string, unknown>];
        if (ios.storeDistribution && plugin[0] === "expo-notifications")
          return [plugin[0], { ...plugin[1], mode: "production" }] as [
            string,
            Record<string, unknown>,
          ];
        return plugin;
      }),
      ...(ios.appleAuthentication ? ["expo-apple-authentication"] : []),
      "./plugins/with-admob-workmanager.js",
      ...(ios.googleIosClientId
        ? ["./plugins/with-google-signin-modular-headers.js"]
        : []),
      [
        "react-native-google-mobile-ads",
        {
          androidAppId: ads.androidAppId,
          iosAppId: ads.iosAppId,
          androidSdk: "classic",
          delayAppMeasurementInit: true,
          optimizeInitialization: true,
          optimizeAdLoading: true,
          ...(ads.platform === "ios" && ads.mode !== "off"
            ? {
                userTrackingUsageDescription:
                  "İzninizle cihaz tanımlayıcıları reklamların sunulması ve ölçülmesi için Google ile paylaşılır. İzin vermeden oyuna devam edebilirsiniz.",
                skAdNetworkItems: iosSkAdNetworkItems,
              }
            : {}),
        },
      ],
    ],
    android: {
      ...config.android,
      adaptiveIcon: {
        ...config.android?.adaptiveIcon,
        foregroundImage: `./${brandAssets.outputs.adaptiveForeground}`,
        backgroundColor: brandAssets.backgroundColor,
      },
      // Keep advertising ID / AdServices permissions absent, including revenue.
      blockedPermissions: [
        ...(config.android?.blockedPermissions ?? []),
        "com.google.android.gms.permission.AD_ID",
        "android.permission.ACCESS_ADSERVICES_AD_ID",
        "android.permission.ACCESS_ADSERVICES_ATTRIBUTION",
        "android.permission.ACCESS_ADSERVICES_TOPICS",
      ],
      ...(file ? { googleServicesFile: file } : {}),
    },
  };
}
