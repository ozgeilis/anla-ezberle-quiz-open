#!/usr/bin/env bash
# The score picture on an emulator: first round, share button, share sheet.
set -uo pipefail
flows=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd); app=com.kovynelstudio.anlaezberle
exec > >(tee "$out/rapor.txt") 2>&1
a() { adb shell "$@"; }
a wm size 1080x2220; a wm density 420
a cmd locale set-app-locales $app --locales tr-TR
adb logcat -c
cd "$out"
maestro --device emulator-5554 test --debug-output "$out/gunluk" --flatten-debug-output "$flows/akis/tr/paylas.yaml" || { echo AKIS HATASI; adb exec-out screencap -p > "$out/sandik-hata.png"; }
find "$out" "$flows" "$HOME/.maestro/tests" -name "*sandik-*.png" -exec cp -n {} "$out/" \; 2>/dev/null
echo "ON EKRAN: $(a dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity')"
adb logcat -d | grep -E "FATAL|ReactNativeJS|FileProvider|ViewShot|Sharing" | head -20
f=$(a "ls -t /data/data/$app/cache/ | grep islami-quiz- | head -1" | tr -d '\r'); echo "DOSYA: $f"
[ -n "$f" ] && a "cat /data/data/$app/cache/$f" > "$out/kart.png"; ls -la "$out"
exit 0
