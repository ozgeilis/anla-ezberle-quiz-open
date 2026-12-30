#!/usr/bin/env bash
# The journey chest on an emulator, with demo progress that has just reached stage 11.
set -uo pipefail
flows=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd); app=com.kovynelstudio.anlaezberle
exec > >(tee "$out/rapor.txt") 2>&1
a() { adb shell "$@"; }
a wm size 1080x2220; a wm density 420
a cmd locale set-app-locales $app --locales tr-TR
a monkey -p $app 1 >/dev/null; sleep 25; a am force-stop $app
db=/data/data/$app/databases; owner=$(a stat -c %U /data/data/$app | tr -d '\r')
adb push "$flows/durum/sandik/android.sql" /data/local/tmp/durum.sql >/dev/null
seed() { a am force-stop $app; a "mkdir -p $db; rm -f $db/RKStorage*; sqlite3 $db/RKStorage < /data/local/tmp/durum.sql; sqlite3 $db/RKStorage 'PRAGMA user_version=1'; chown -R $owner:$owner $db; restorecon -R $db"; }
seed; adb logcat -c
cd "$out"
maestro --device emulator-5554 test --debug-output "$out/gunluk" --flatten-debug-output "$flows/akis/tr/sandik.yaml" || { echo AKIS HATASI; adb exec-out screencap -p > "$out/hata.png"; }
find "$out" "$flows" "$HOME/.maestro/tests" -name "*sandik-*.png" -exec cp -n {} "$out/" \; 2>/dev/null; ls "$out"
a am force-stop $app; sleep 2
echo "KAYIT: $(a "sqlite3 $db/RKStorage \"select value from catalystLocalStorage where key like '%progress/v1'\"" | grep -oE '"chests":\{[^}]*\}')"
adb logcat -d | grep -E "FATAL|ReactNativeJS.*(Error|Exception)" | head
exit 0
