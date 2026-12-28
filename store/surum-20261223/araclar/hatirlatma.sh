#!/usr/bin/env bash
# Real reminder check on an emulator: question, permission, alarms, delivery.
set -uo pipefail
flows=$1; mkdir -p "$2"; out=$(cd "$2" && pwd); app=com.kovynelstudio.anlaezberle
exec > >(tee "$out/rapor.txt") 2>&1
a() { adb shell "$@"; }
alarms() { a dumpsys alarm | grep -A4 "RTC_WAKEUP.*$app\|RTC.*$app" | grep -iE "origWhen|when=" | grep -oE "origWhen=[0-9-]+ [0-9:.]+" | sort -u; }
shot() { adb exec-out screencap -p > "$out/$1.png"; }
flow() { maestro --device emulator-5554 test --debug-output "$out/gunluk/$(basename "$1" .yaml)" --flatten-debug-output "$1" || { echo "AKIS HATASI $1"; shot "hata-$(basename "$1" .yaml)"; }; }
a cmd alarm set-timezone Europe/Istanbul
a wm size 1080x2220; a wm density 420
a cmd locale set-app-locales $app --locales tr-TR
a monkey -p $app 1 >/dev/null; sleep 25; a am force-stop $app
db=/data/data/$app/databases; owner=$(a stat -c %U /data/data/$app | tr -d '\r')
adb push "$flows/durum/result/android.sql" /data/local/tmp/durum.sql >/dev/null
a "mkdir -p $db; rm -f $db/RKStorage*; sqlite3 $db/RKStorage < /data/local/tmp/durum.sql; sqlite3 $db/RKStorage 'PRAGMA user_version=1'; chown -R $owner:$owner $db; restorecon -R $db"
a pm revoke $app android.permission.POST_NOTIFICATIONS
a pm clear-permission-flags $app android.permission.POST_NOTIFICATIONS user-set user-fixed
python3 - "$flows/akis/tr" <<'P'
import sys,re
d=sys.argv[1]; s=open(d+'/result.yaml').read()
s=s.replace('    permissions: { all: deny }\n','    permissions: { all: unset }\n')
i=s.index('- evalScript')
s=s[:i]+'''- scrollUntilVisible:
    element: "Evet, Hatırlat.?"
    direction: DOWN
- waitForAnimationToEnd:
    timeout: 3000
- takeScreenshot: "x"
'''
open(d+'/h1.yaml','w').write(s)
head='appId: com.kovynelstudio.anlaezberle\n---\n'
open(d+'/h2.yaml','w').write(head+'''- tapOn: "Evet, Hatırlat.?"
- extendedWaitUntil:
    visible: "Allow|İzin ver"
    timeout: 20000
''')
open(d+'/h3.yaml','w').write(head+'''- tapOn: "Allow|İzin ver"
- waitForAnimationToEnd:
    timeout: 5000
- assertNotVisible: "Evet, Hatırlat.?"
''')
go='- openLink: "anla-ezberle-quiz://settings/notifications"\n- waitForAnimationToEnd:\n    timeout: 6000\n'
open(d+'/h4.yaml','w').write(head+go+'- assertVisible: "Hatırlatma Saati.*"\n')
open(d+'/h5.yaml','w').write(head+'- tapOn: "Sabah, 09:00|Sabah.*"\n- waitForAnimationToEnd:\n    timeout: 4000\n')
open(d+'/h6.yaml','w').write(head+'- tapOn: "Akşam, 20:00|Akşam.*"\n- waitForAnimationToEnd:\n    timeout: 4000\n')
open(d+'/h7.yaml','w').write(head+go+'- tapOn:\n    text: "Günlük Hatırlatma.*"\n    index: 0\n- tapOn:\n    point: "88%,18%"\n- waitForAnimationToEnd:\n    timeout: 4000\n')
P
f=$flows/akis/tr
flow $f/h1.yaml; shot 1-soru
echo "IZIN ONCESI ALARMLAR:"; alarms
flow $f/h2.yaml; shot 2-telefonun-sorusu
flow $f/h3.yaml; sleep 4; shot 3-izinden-sonra
echo "EMULATOR SAATI: $(a date)"; echo "AKSAM ALARMLARI:"; alarms
flow $f/h4.yaml; shot 4-ayarlar
flow $f/h5.yaml; sleep 3; shot 5-sabah; echo "SABAH ALARMLARI:"; alarms
flow $f/h6.yaml; sleep 3; echo "YENIDEN AKSAM:"; alarms
a dumpsys alarm | grep -m6 -A6 "$app" | head -40
a input keyevent HOME; sleep 5
a settings put global auto_time 0
ms=$(( $(TZ=Europe/Istanbul date -d "tomorrow 20:00:05" +%s) * 1000 ))
a cmd alarm set-time $ms; echo "SAAT ILERI ALINDI: $(a date)"
for i in $(seq 1 40); do
  a dumpsys notification --noredact | grep -q "pkg=$app" && { echo "BILDIRIM GELDI, $((i*15)) sn icinde: $(a date)"; break; }
  sleep 15
done
a dumpsys notification --noredact | grep -A60 "NotificationRecord.*$app" | grep -E "android.title=|android.text=|channel=" | head
a cmd statusbar expand-notifications; sleep 4; shot 6-bildirim
# Opening it returns to the game and clears it from the shade.
maestro --device emulator-5554 hierarchy > "$out/golge.json" 2>/dev/null
title=$(a dumpsys notification --noredact | grep -A60 "NotificationRecord.*$app" | grep -m1 -oE "android.title=String \([^)]*\)|android.title=.*" | sed -E 's/android.title=String \(//; s/\)$//' | tr -d '\r')
printf 'appId: com.kovynelstudio.anlaezberle\n---\n- tapOn: "%s.*"\n- waitForAnimationToEnd:\n    timeout: 9000\n' "$title" > $f/h8.yaml
flow $f/h8.yaml; sleep 12; shot 7-dokununca
echo "ONDEKI: $(a dumpsys activity activities | grep -m1 topResumedActivity)"
echo "KALAN BILDIRIM: $(a dumpsys notification | grep -c "NotificationRecord.*$app")"
echo "ERTESI GUN YENIDEN KURULAN:"; alarms
flow $f/h7.yaml; sleep 3; shot 8-kapali; echo "KAPATINCA ALARMLAR:"; alarms; echo "(son)"
for l in az-AZ ar-EG en-GB; do
  a cmd locale set-app-locales $app --locales $l; sleep 2; a am force-stop $app
  a am start -a android.intent.action.VIEW -d "anla-ezberle-quiz://settings/notifications" $app >/dev/null; sleep 14; shot 9-$l
done
exit 0
