#!/usr/bin/env python3
"""Islami Quiz 0.2.1: magaza paketlerini Mac'te hazirlar.

  python3 magaza-surumu.py android   -> bulutta tek AAB uretir, indirir, dogrular
  python3 magaza-surumu.py ios       -> imzali IPA'yi hazirlar ve dogrular

Magazaya yukleme, incelemeye gonderme veya yayinlama YAPMAZ.
"""
from pathlib import Path
import datetime, hashlib, json, os, plistlib, shlex, shutil, subprocess, sys, time
import zipfile

VERSION, IOS_BUILD = "0.2.1", "34"
COMMIT = "10db803f48ccd0559169303bf1b9d79851c63691"
SOURCE_HASH = "65fd127dfa82058b0be1408921c2ea457d59c44f824494050d9bf33298a762bb"  # config/android-release-source.js
EMULATOR_APK = "0b95b66ad39aedce68494a9c8fc3714567f03c46f1c4c1e334a1af28435a0ca9"  # Ayni kaynaktan, Android emulatorunde denenen paket
REPO = "https://github.com/ozgeilis/anla-ezberle-quiz-open.git"
BRANCH = "fix/journey-ui-polish-20261223"
PACKAGE, TEAM = "com.kovynelstudio.anlaezberle", "W7CRC43SHP"
IDENTITY = "B8275996899529AC629BCF66A33E6D2D60D22E6F"
# Bu surumde gelen metinler: pakette yoksa eski kod derlenmis demektir.
NEW_IN_VERSION = ("solo_sync", "progress-owners/v1", "Bu ilerleme senin mi?", "ranking.period.week", "Tüm Zamanlar", "Son güncelleme: 24 Aralık 2026")
UNITS = "ca-app-pub-9642662711398587/"
IOS_UNITS = {"banner": UNITS + "3318531464", "interstitial": UNITS + "2611295311", "rewarded": UNITS + "9831494534"}
ANDROID_UNITS = {"banner": UNITS + "6077280493", "interstitial": UNITS + "8188438512", "rewarded": UNITS + "1645882756"}
UPLOAD_KEY = "6df507f045b6d7fee9147153cf815b36a0c4b072f2b55b6dcd6dda54486352b7"

HOME = Path.home()
BASE = HOME / ".local/share/anla-quiz-build"
WORK = BASE / "islami-quiz-magaza-020"
SRC = WORK / "kaynak"
DELIVERY = HOME / f"Desktop/islami-quiz-magaza-{VERSION}"
MODULES = BASE / "anla-ezberle-localization-20261129/node_modules"
CLIENT_ENV = BASE / "app-review-20261103/public-client.env"
EAS = BASE / "premium-kids-device-20261207/release-tools/node_modules/eas-cli/bin/run"
OLD = BASE / "ad-request-efficiency-release-20261208/production-ios-014-23"
OLD_COMMIT = "b78a17524ebdcb412b1064e077c9c1d8b6f1da8b"
PROFILE_CHOICE = BASE / "localization-20261129/ios-distribution-profile-selection.private.json"
JDK = Path("/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin")
CODEX_NODE = HOME / ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin"
OUT = WORK


def stop(text):
    print(f"\nDURDU: {text}\n", flush=True)
    sys.exit(1)


def need(ok, text):
    if not ok:
        stop(text)


def step(text):
    print(f"\n> {text}", flush=True)


def ask(text):
    if input(f"  {text} (e/h): ").strip().lower() not in ("e", "evet"):
        stop("Senin isteğinle durduruldu. Hiçbir şey gönderilmedi.")


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def run(args, log, cwd=None, env=None):
    path = OUT / log
    with path.open("wb") as f:
        code = subprocess.run([str(a) for a in args], cwd=cwd, env=env, stdout=f, stderr=subprocess.STDOUT).returncode
    if code:
        tail = path.read_text(errors="replace").strip().splitlines()[-15:]
        stop("Bir adım tamamlanamadı. Bu satırları Claude'a gönder:\n  " + "\n  ".join(tail))
    return path


def text(args, **kw):
    return subprocess.check_output([str(a) for a in args], text=True, **kw).strip()


def clean_env():
    drop = ("EXPO_PUBLIC_", "ADMOB_", "IOS_", "ANDROID_BUILD", "ADS_", "EAS_", "RELEASE_APP_")
    env = {k: v for k, v in os.environ.items() if not k.startswith(drop)}
    if CODEX_NODE.is_dir():
        env["PATH"] = f"{CODEX_NODE}:{env['PATH']}"
    need(shutil.which("node", path=env["PATH"]), "Mac'te Node bulunamadı.")
    env.update(EXPO_NO_DOTENV="1", EXPO_NO_TELEMETRY="1")
    return env


def public_client(env):
    for line in CLIENT_ENV.read_text().splitlines():
        key, sep, value = line.partition("=")
        key = key.replace("export ", "", 1).strip()
        if sep and key in ("EXPO_PUBLIC_SUPABASE_URL", "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY"):
            env[key] = shlex.split(value)[0]


def checkout(env):
    step("Kod GitHub'dan alınıyor")
    if (SRC / ".git").exists():
        run(["git", "fetch", "origin", BRANCH], "git.log", cwd=SRC)
    else:
        run(["git", "clone", "--branch", BRANCH, REPO, SRC], "git.log")
    run(["git", "checkout", "--detach", COMMIT], "git.log", cwd=SRC)
    if not (SRC / "node_modules").exists():
        (SRC / "node_modules").symlink_to(MODULES)
    dirty = [l for l in text(["git", "status", "--porcelain"], cwd=SRC).splitlines() if l != "?? node_modules"]
    need(not dirty, "Kod klasöründe beklenmeyen değişiklik var: " + ", ".join(dirty))
    drift = text(["git", "diff", "--name-only", OLD_COMMIT, "HEAD", "--", "pnpm-lock.yaml", "modules", "plugins",
                  "src/localization/native"], cwd=SRC)
    old = json.loads(text(["git", "show", f"{OLD_COMMIT}:package.json"], cwd=SRC))
    new = json.loads((SRC / "package.json").read_text())
    need(not drift and all(old[k] == new[k] for k in ("dependencies", "devDependencies", "expo")),
         "Uygulamanın yerel kısmı değişmiş; bu yöntem kullanılamaz.")
    source = text(["node", "-p", 'require("./config/android-release-source.js").androidReleaseSourceHash()'],
                  cwd=SRC, env=env)
    need(source == SOURCE_HASH, "Kod, denetlenen sürümle aynı değil.")
    print("  Kod:", COMMIT[:7])


def profile_env(*names):
    profiles, merged = json.loads((SRC / "eas.json").read_text())["build"], {}
    for name in names:
        merged.update(profiles[name].get("env", {}))
    need(merged["RELEASE_APP_VERSION"] == VERSION, "Sürüm numarası beklenenden farklı.")
    return merged


# ---------------------------------------------------------------- Android
def android():
    env = clean_env()
    need(EAS.is_file(), f"Bulut üretim aracı bulunamadı: {EAS}")
    checkout(env)
    request, receipt = OUT / "bulut-istegi.json", OUT / "bulut-kaydi.json"
    if not receipt.exists():
        if request.exists() and not request.stat().st_size:
            request.unlink()  # Bulut istegi kabul etmemis: uretim baslamadi.
        need(not request.exists(), "Yarım kalmış bir üretim isteği var; yenisini başlatma, Claude'a haber ver.")
        who = subprocess.run(["node", str(EAS), "whoami"], cwd=SRC, env=env, capture_output=True, text=True)
        need(who.returncode == 0, "Expo hesabına giriş yapılmamış. Şunu çalıştırıp giriş yap, sonra bu komutu yinele:\n"
             f"  node '{EAS}' login")
        print(f"\n  İslami Quiz {VERSION} için gerçek reklamlı BİR Android mağaza paketi üretilecek.")
        print("  Bu kod Android emülatöründe reklamsız denendi (gezinme, bölüm, sonuç).\n  Reklamlar ve gerçek bir Android telefon bu sürümde denenmedi.")
        ask("Android mağaza paketinin üretilmesini onaylıyor musun?")
        gate = SRC / "config/android-production-approval.json"
        original = gate.read_bytes()
        approval = json.loads(original)
        for key in ("consumedByBuildId", "consumedBySourceCommit", "producedAabSha256", "acceptedInstalledTestApkSha256"):
            approval.pop(key, None)
        approval.update(
            approved=True, packageId=PACKAGE, acceptedApkSha256=EMULATOR_APK, acceptedSourceCommit=COMMIT,
            reviewedSourceSha256=SOURCE_HASH, emulatorAccepted=True, physicalDeviceAccepted=False,
            scope=f"One Android {VERSION} production AAB; no Play upload or review submission",
            acceptanceScope="GitHub emulator run 51555350526: navigation, stage and result flows with ads off; no ad or physical Android test",
            approvalState="Owner approved this build at the prompt; gate restored after the request")
        step("Bulutta üretim başlatılıyor")
        try:
            gate.write_text(json.dumps(approval, indent=2) + "\n")
            check = dict(env)
            public_client(check)
            check.update(profile_env("production", "android-production"))
            check.update(EAS_BUILD_PLATFORM="android", EAS_BUILD_PROFILE="android-production")
            run(["node", "scripts/eas-pre-install.mjs"], "on-kontrol.log", cwd=SRC, env=check)
            with request.open("wb") as f, (OUT / "bulut-istegi.log").open("wb") as log:
                code = subprocess.run(
                    ["node", str(EAS), "build", "--platform", "android", "--profile", "android-production",
                     "--freeze-credentials", "--non-interactive", "--no-wait", "--json", "--message", f"{VERSION} store update"],
                    cwd=SRC, env=env, stdout=f, stderr=log).returncode
        finally:
            gate.write_bytes(original)
        if code:
            if "from the Free plan this month" in (OUT / "bulut-istegi.log").read_text(errors="replace"):
                stop("Expo'nun ücretsiz aylık Android üretim hakkı dolmuş; paket OLUŞMADI. Ayın 1'inde yenilenir.")
            tail = (OUT / "bulut-istegi.log").read_text(errors="replace").strip().splitlines()[-15:]
            stop("Bulut üretimi başlatılamadı. Bu satırları Claude'a gönder:\n  " + "\n  ".join(tail))
        builds = json.loads(request.read_text())
        build = (builds if isinstance(builds, list) else [builds])[0]
        receipt.write_text(json.dumps({"id": build["id"], "commit": COMMIT}, indent=2) + "\n")
    build_id = json.loads(receipt.read_text())["id"]
    step("Bulutta üretiliyor. Pencere açık kalsın; kapanırsa aynı komutla kaldığı yerden sürer")
    while True:
        r = subprocess.run(["node", str(EAS), "build:view", build_id, "--json"], cwd=SRC, env=env, capture_output=True, text=True)
        build = json.loads(r.stdout) if r.returncode == 0 else {"status": "?"}
        print(f"  {datetime.datetime.now():%H:%M}  {build['status']}", flush=True)
        if build["status"] == "FINISHED":
            break
        need(build["status"] not in ("ERRORED", "CANCELED"), f"Bulut üretimi başarısız oldu. Claude'a bu numarayı gönder: {build_id}")
        time.sleep(60)
    code = str(build["appBuildVersion"])
    need(build["appVersion"] == VERSION and int(code) > 12, f"Beklenmeyen sürüm: {build['appVersion']} ({code})")
    DELIVERY.mkdir(parents=True, exist_ok=True)
    aab = DELIVERY / f"IslamiQuiz-{VERSION}-{code}.aab"
    if not aab.exists():
        step("Paket indiriliyor")
        part = OUT / "indirme.partial"
        fetch(build["artifacts"], build_id, part, env)
        shutil.move(part, aab)
    step("Paket doğrulanıyor")
    with zipfile.ZipFile(aab) as z:
        need(z.testzip() is None, "İndirilen dosya bozuk.")
        config, js = json.loads(z.read("base/assets/app.config")), z.read("base/assets/index.android.bundle")
    ads = config["extra"]["ads"]
    if config["version"] != VERSION:
        aab.unlink()
    need(config["version"] == VERSION and ads["mode"] == "live" and ads["androidUnits"] == ANDROID_UNITS,
         "Paketteki sürüm veya reklam birimleri beklenenden farklı.")
    bundle_checks(js)
    if (JDK / "keytool").exists():
        cert = text([JDK / "keytool", "-printcert", "-jarfile", aab]).replace(":", "").lower()
        need(UPLOAD_KEY in cert, "Paket beklenen yükleme anahtarıyla imzalanmamış.")
    print(f"\nTAMAM: Android paketi hazır: {aab}\n  Sürüm {VERSION} ({code}). Google Play'e henüz yüklenmedi.")


def fetch(artifacts, build_id, part, env):
    """Uc yol denenir: curl, Expo araci, tarayicidan indirilmis dosya."""
    urls = [u for u in dict.fromkeys((artifacts.get("applicationArchiveUrl"), artifacts.get("buildUrl"))) if u]
    for url in urls:
        part.unlink(missing_ok=True)
        code = subprocess.run(["curl", "-fL", "--retry", "2", "--progress-bar", "-o", str(part), url]).returncode
        if code == 0 and zipfile.is_zipfile(part):
            return
    print("  Doğrudan indirme olmadı, Expo aracı deneniyor.", flush=True)
    r = subprocess.run(["node", str(EAS), "build:download", "--build-id", build_id, "--json", "--non-interactive"],
                       cwd=SRC, env=env, capture_output=True, text=True)
    try:
        found = Path(json.loads(r.stdout)["path"])
    except (ValueError, KeyError):
        found = None
    if found and found.is_file() and zipfile.is_zipfile(found):
        shutil.copyfile(found, part)
        return
    for found in sorted((HOME / "Downloads").glob("*.aab"), key=lambda p: p.stat().st_mtime, reverse=True):
        if zipfile.is_zipfile(found):
            print(f"  İndirilenler klasöründeki dosya kullanılıyor: {found.name}")
            shutil.copyfile(found, part)
            return
    stop("Paket indirilemedi. Şu sayfada 'Download' düğmesine bas, dosya İndirilenler'e inince bu komutu yinele:\n"
         f"  https://expo.dev/accounts/ozgeilis/projects/anla-ezberle-quiz/builds/{build_id}")


def bundle_checks(js):
    has = lambda value: value.encode() in js or value.encode("utf-16le") in js
    # Kimlikler eski kodda da vardir; metinlerin tamami bu kaynagin derlendigini gosterir.
    def strings(value):
        if isinstance(value, str):
            yield value
        elif isinstance(value, (list, dict)):
            for item in value.values() if isinstance(value, dict) else value:
                yield from strings(item)
    bank = set(strings(json.loads((SRC / "src/content/easy/easy-v1.json").read_text())))
    missing = [t for t in (*NEW_IN_VERSION, *bank) if not has(t)]
    need(not missing, f"Pakette bu sürümün {len(missing)} metni yok; eski kod derlenmiş. Örnek: {missing[:2]}")
    need(not has("kids-0001"), "Ertelenen çocuk bölümü pakette bulundu.")


# -------------------------------------------------------------------- iOS
def ios():
    env = clean_env()
    archive_old = OLD / "IslamiQuiz-0.1.4-23.xcarchive"
    shipped = archive_old / "Products/Applications/IslamiQuiz.app/EXConstants.bundle/app.config"
    for path in (archive_old, shipped, OLD / "UNSIGNED-PREPARATION.json", PROFILE_CHOICE):
        need(path.exists(), f"Gerekli dosya bulunamadı: {path}")
    need(IDENTITY in text(["security", "find-identity", "-v", "-p", "codesigning"]), "Mağaza imza kimliği bulunamadı.")
    choice = json.loads(PROFILE_CHOICE.read_text())
    profile = Path(choice["path"])
    need(profile.exists() and sha(profile) == choice["sha256"], "Mağaza imza profili bulunamadı veya değişmiş.")
    details = plistlib.loads(subprocess.check_output(["security", "cms", "-D", "-i", str(profile)], stderr=subprocess.DEVNULL))
    now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    entitlements = dict(details["Entitlements"])
    need(details["ExpirationDate"] > now and not details.get("ProvisionedDevices")
         and entitlements["application-identifier"] == f"{TEAM}.{PACKAGE}" and entitlements["get-task-allow"] is False
         and entitlements["aps-environment"] == "production", "Mağaza imza profili uygun değil veya süresi dolmuş.")

    print(f"\n  İslami Quiz {VERSION} için gerçek reklamlı BİR App Store paketi hazırlanacak.")
    print("  Bu paket önce TestFlight ile iPhone'unda denenecek; mağaza incelemesine doğrudan gönderilmez.")
    ask("App Store paketinin hazırlanmasını onaylıyor musun?")
    checkout(env)
    for name in ("cikti", "ikon"):
        shutil.rmtree(OUT / name, ignore_errors=True)  # Yalnizca bu betigin onceki ciktisi.
    made = OUT / "cikti"
    made.mkdir()

    step("1/5 Oyun kodu hazırlanıyor")
    public_client(env)
    env.update(profile_env("ios-testflight", "ios-production"))
    env.update(EAS_BUILD_PLATFORM="ios", EAS_BUILD_PROFILE="ios-production", NODE_ENV="production", CI="1")
    expo = ["node", "node_modules/expo/bin/cli"]
    config_text = subprocess.check_output([*expo, "config", "--type", "public", "--json"], cwd=SRC, env=env)
    config, before = json.loads(config_text), json.loads(shipped.read_text())
    config["ios"]["buildNumber"] = IOS_BUILD
    ads = config["extra"]["ads"]
    need(config["version"] == VERSION and ads["mode"] == "live" and ads["realAdsEnabled"] is True
         and ads["iosUnits"] == IOS_UNITS, "Sürüm veya reklam birimleri beklenenden farklı.")

    def native(c):
        c = json.loads(json.dumps({k: c.get(k) for k in ("extra", "plugins", "scheme", "sdkVersion", "ios")}))
        c["extra"]["ads"].pop("iosUnits"), c["ios"].pop("buildNumber", None)
        return c
    need(native(config) == native(before), "Uygulamanın yerel ayarları son yayından farklı; bu yöntem kullanılamaz.")
    bundle, assets = made / "main.jsbundle", made / "assets"
    # Ortak onbellek baska bir klasorun kodunu getirebiliyor: her uretim kendi bos onbellegini kullanir.
    env["TMPDIR"] = str(made / "onbellek")
    Path(env["TMPDIR"]).mkdir()
    run([*expo, "export:embed", "--platform", "ios", "--dev", "false", "--bytecode", "--reset-cache", "--entry-file",
         "node_modules/expo-router/entry", "--bundle-output", bundle, "--assets-dest", assets, "--max-workers", "2"],
        "kod.log", cwd=SRC, env=env)
    env.pop("TMPDIR")
    run(["node", "scripts/verify-native-client-config.mjs", bundle], "baglanti.log", cwd=SRC, env=env)
    bundle_checks(bundle.read_bytes())

    step("2/5 Yeni simge ve açılış ekranı derleniyor")
    icon_src = OUT / "ikon"
    run(["git", "clone", "--shared", SRC, icon_src], "ikon.log")
    run(["git", "checkout", "--detach", COMMIT], "ikon.log", cwd=icon_src)
    (icon_src / "node_modules").symlink_to(MODULES)
    run([*expo, "prebuild", "--platform", "ios", "--no-install"], "ikon.log", cwd=icon_src, env=env)
    catalog, brand = icon_src / "ios/IslamiQuiz/Images.xcassets", made / "simge"
    brand.mkdir()
    run(["xcrun", "actool", catalog, "--compile", brand, "--platform", "iphoneos", "--minimum-deployment-target", "16.4",
         "--app-icon", "AppIcon", "--target-device", "iphone", "--target-device", "ipad", "--compress-pngs",
         "--product-type", "com.apple.product-type.application", "--development-region", "en",
         "--output-partial-info-plist", made / "simge.plist", "--output-format", "human-readable-text"], "simge.log")

    step("3/5 Uygulama birleştiriliyor ve imzalanıyor")
    archive = made / f"IslamiQuiz-{VERSION}-{IOS_BUILD}.xcarchive"
    run(["ditto", archive_old, archive], "kopya.log")
    app = archive / "Products/Applications/IslamiQuiz.app"

    def names(car):
        rows = json.loads(subprocess.check_output(["xcrun", "assetutil", "--info", str(car)], stderr=subprocess.DEVNULL))
        return {r["Name"] for r in rows if r.get("Name")}
    need((brand / "Assets.car").exists() and names(app / "Assets.car") <= names(brand / "Assets.car"),
         "Yeni simge paketinde eksik görsel var.")
    for item in app.glob("AppIcon*.png"):
        need((brand / item.name).exists(), f"Yeni simge dosyası eksik: {item.name}")
    for item in brand.iterdir():
        need(item.name == "Assets.car" or item.name.startswith("AppIcon"), f"Beklenmeyen simge dosyası: {item.name}")
        shutil.copy2(item, app / item.name)
    fresh = {p.relative_to(assets) for p in assets.rglob("*") if p.is_file()}
    for p in (OLD / "assets").rglob("*"):
        rel = p.relative_to(OLD / "assets")
        if p.is_file() and rel not in fresh:
            need((app / rel).is_file() and sha(app / rel) == sha(p), f"Eski görsel eşleşmiyor: {rel}")
            (app / rel).unlink()
    for rel in fresh:
        (app / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(assets / rel, app / rel)
    shutil.copy2(bundle, app / "main.jsbundle")
    (app / "EXConstants.bundle/app.config").write_text(json.dumps(config, separators=(",", ":"), ensure_ascii=False))
    info = plistlib.loads((app / "Info.plist").read_bytes())
    need(info["CFBundleIdentifier"] == PACKAGE and info["GADApplicationIdentifier"] == ads["iosAppId"], "Beklenmeyen uygulama kimliği.")
    info.update(CFBundleShortVersionString=VERSION, CFBundleVersion=IOS_BUILD)
    (app / "Info.plist").write_bytes(plistlib.dumps(info, fmt=plistlib.FMT_BINARY))
    meta = plistlib.loads((archive / "Info.plist").read_bytes())
    meta["CreationDate"] = now
    meta["ApplicationProperties"].update(CFBundleShortVersionString=VERSION, CFBundleVersion=IOS_BUILD)
    (archive / "Info.plist").write_bytes(plistlib.dumps(meta))
    shutil.copyfile(profile, app / "embedded.mobileprovision")
    entitlements["keychain-access-groups"] = [f"{TEAM}.{PACKAGE}"]
    ent_file = made / "izinler.plist"
    ent_file.write_bytes(plistlib.dumps(entitlements))
    sign = ["codesign", "--force", "--sign", IDENTITY, "--timestamp=none"]
    frameworks = app / "Frameworks"
    for f in sorted([*frameworks.glob("*.framework"), *frameworks.glob("*.dylib")]):
        run([*sign, f], "imza.log")
    run([*sign, "--entitlements", ent_file, app], "imza.log")
    run(["codesign", "--verify", "--deep", "--strict", app], "imza-kontrol.log")
    manifests = json.loads((OLD / "UNSIGNED-PREPARATION.json").read_text())["privacyManifestHashes"]
    need(all(sha(app / rel) == digest for rel, digest in manifests.items()), "Gizlilik bildirimleri eşleşmiyor.")

    step("4/5 App Store paketi çıkarılıyor")
    options = plistlib.loads((OLD / "export-options.plist").read_bytes())
    need(options["method"] == "app-store-connect" and options["destination"] == "export", "Dışa aktarma ayarı beklenenden farklı.")
    options_file = made / "ayarlar.plist"
    options_file.write_bytes(plistlib.dumps(options))
    run(["xcodebuild", "-exportArchive", "-archivePath", archive, "-exportPath", made / "paket",
         "-exportOptionsPlist", options_file], "paket.log")
    ipas = list((made / "paket").glob("*.ipa"))
    need(len(ipas) == 1, "App Store paketi oluşmadı.")

    step("5/5 Paket doğrulanıyor")
    with zipfile.ZipFile(ipas[0]) as z:
        root = "Payload/IslamiQuiz.app/"
        final = plistlib.loads(z.read(root + "Info.plist"))
        need(final["CFBundleShortVersionString"] == VERSION and final["CFBundleVersion"] == IOS_BUILD, "Paketteki sürüm yanlış.")
        need(z.read(root + "main.jsbundle") == bundle.read_bytes(), "Paketteki oyun kodu eşleşmiyor.")
        need(json.loads(z.read(root + "EXConstants.bundle/app.config")) == config, "Paketteki ayarlar eşleşmiyor.")
    DELIVERY.mkdir(parents=True, exist_ok=True)
    ipa = DELIVERY / f"IslamiQuiz-{VERSION}-{IOS_BUILD}.ipa"
    shutil.copy2(ipas[0], ipa)
    print(f"\nTAMAM: App Store paketi hazır: {ipa}\n  Sürüm {VERSION} ({IOS_BUILD}). Apple'a henüz yüklenmedi.")


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) == 2 else ""
    need(target in ("android", "ios"), "Kullanım: python3 magaza-surumu.py android   veya   python3 magaza-surumu.py ios")
    for path in (MODULES, CLIENT_ENV):
        need(path.exists(), f"Gerekli dosya bulunamadı: {path}")
    OUT = WORK / VERSION / target  # Kod klasoru ortak, ciktilar surume ozel.
    OUT.mkdir(parents=True, exist_ok=True)
    android() if target == "android" else ios()
