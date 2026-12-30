#!/usr/bin/env bash
# What the app hands to Firebase, watched on an emulator with a made-up project.
set -uo pipefail
flows=$1; mkdir -p "$2"; out=$(cd "$2" && pwd); app=com.kovynelstudio.anlaezberle
exec > >(tee "$out/rapor.txt") 2>&1
a() { adb shell "$@"; }
shot() { adb exec-out screencap -p > "$out/$1.png"; }
events() { adb logcat -d -s FA:V FA-SVC:V > "$out/fa.txt"; grep -E "Logging event|collection enabled|consent|Setting DMA|not enabled|disabled" "$out/fa.txt" | sed -E 's/^.{18} *[0-9]+ *[0-9]+ //' | cut -c1-230 | tail -"${1:-60}"; }
flow() { maestro --device emulator-5554 test --debug-output "$out/gunluk/$(basename "$1" .yaml)" --flatten-debug-output "$1" || { echo "AKIS HATASI $1"; shot "hata-$(basename "$1" .yaml)"; }; }
f=$flows/akis/tr
a cmd alarm set-timezone Europe/Istanbul
a wm size 1080x2220; a wm density 420
for t in FA FA-SVC; do a setprop log.tag.$t VERBOSE; done
adb logcat -G 16M
a cmd locale set-app-locales $app --locales tr-TR
sed -i 's/{ all: deny }/{ all: unset }/' $f/ilk.yaml
a pm grant $app android.permission.POST_NOTIFICATIONS
adb logcat -c
flow $f/ilk.yaml; sleep 5; shot 1-ilk-tur
echo "== ILK TUR"; events
printf 'appId: com.kovynelstudio.anlaezberle\n---\n- tapOn: "Allow|İzin ver"\n- waitForAnimationToEnd:\n    timeout: 5000\n' > $f/izin.yaml
flow $f/izin.yaml; sleep 4
a input keyevent HOME; sleep 8
a dumpsys alarm | grep -c "$app"
a am kill $app; sleep 2; echo "SUREC: $(a pidof $app)"
a settings put global auto_time 0
a cmd alarm set-time $(( $(TZ=Europe/Istanbul date -d "tomorrow 20:00:05" +%s) * 1000 ))
for i in $(seq 1 40); do a dumpsys notification --noredact | grep -q "pkg=$app" && { echo "BILDIRIM GELDI $(a date)"; break; }; sleep 15; done
a am kill $app; echo "SUREC: $(a pidof $app)"
a cmd statusbar expand-notifications; sleep 4; shot 2-bildirim
title=$(a dumpsys notification --noredact | grep -A60 "NotificationRecord.*$app" | grep -m1 -oE "android.title=.*" | sed -E 's/android.title=String \(//; s/\)$//' | tr -d '\r')
printf 'appId: com.kovynelstudio.anlaezberle\n---\n- tapOn: "%s.*"\n- waitForAnimationToEnd:\n    timeout: 9000\n' "$title" > $f/dokun.yaml
adb logcat -c; flow $f/dokun.yaml; sleep 20; shot 3-dokununca
echo "== HATIRLATMAYA DOKUNUNCA"; events
exit 0
