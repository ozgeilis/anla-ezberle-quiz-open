#!/usr/bin/env bash
# Native store captures on a simulator or emulator that already runs the app.
#   yerel-cekim.sh ios <set> <udid> <akis-dir> <raw-dir>
#   yerel-cekim.sh android <set> <serial> <akis-dir> <raw-dir>
# Uses fictional progress only. Never point it at a real phone.
set -uo pipefail
platform=$1 set=$2 device=$3 flows=$(cd "$4" && pwd)
mkdir -p "$5"; raw=$(cd "$5" && pwd)
app=com.kovynelstudio.anlaezberle
failed=0

frame() {
  if [ "$platform" = ios ]; then xcrun simctl io "$device" screenshot "$1" >/dev/null 2>&1
  else adb -s "$device" exec-out screencap -p >"$1"; fi
}
language() {
  if [ "$platform" = ios ]; then
    xcrun simctl spawn "$device" defaults write -g AppleLanguages -array "$1"
    xcrun simctl spawn "$device" defaults write -g AppleLocale -string "$([ "$1" = tr ] && echo tr_TR || echo en_GB)"
    xcrun simctl spawn "$device" defaults write com.apple.Accessibility ReduceMotionEnabled -bool true
    # iPad: full-screen apps, without the window handle in the corner.
    xcrun simctl spawn "$device" defaults write com.apple.springboard SBChamoisWindowingEnabled -bool false
    xcrun simctl shutdown "$device"; xcrun simctl boot "$device"; xcrun simctl bootstatus "$device" -b >/dev/null
    xcrun simctl status_bar "$device" override --time 9:41 --dataNetwork wifi --wifiMode active --wifiBars 3 \
      --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  else
    adb -s "$device" shell cmd locale set-app-locales $app --locales "$([ "$1" = tr ] && echo tr-TR || echo en-GB)"
  fi
}
theme() {
  if [ "$platform" = ios ]; then xcrun simctl ui "$device" appearance "$1"
  else adb -s "$device" shell cmd uimode night "$([ "$1" = dark ] && echo yes || echo no)" >/dev/null; fi
}
state() {
  if [ "$platform" = ios ]; then
    xcrun simctl terminate "$device" $app >/dev/null 2>&1
    local home; home=$(xcrun simctl get_app_container "$device" $app data)
    local dir="$home/Library/Application Support/$app"
    mkdir -p "$dir"; rm -rf "$dir/RCTAsyncLocalStorage_V1"
    cp -R "$flows/durum/$1/RCTAsyncLocalStorage_V1" "$dir/"
  else
    adb -s "$device" shell am force-stop $app
    local db=/data/data/$app/databases
    local owner; owner=$(adb -s "$device" shell stat -c %U /data/data/$app | tr -d '\r')
    adb -s "$device" push "$flows/durum/$1/android.sql" /data/local/tmp/durum.sql >/dev/null
    adb -s "$device" shell "mkdir -p $db; rm -f $db/RKStorage*; sqlite3 $db/RKStorage < /data/local/tmp/durum.sql; sqlite3 $db/RKStorage 'PRAGMA user_version=1'; chown -R $owner:$owner $db; restorecon -R $db"
  fi
}
for lang in ${LANGS:-tr en}; do
  out="$raw/$set/$lang"; mkdir -p "$out/seri"
  language $lang; theme light
  [ "$platform" = ios ] && maestro --device "$device" test --debug-output "$raw/gunluk/$set-$lang-isinma" --flatten-debug-output "$flows/akis/$lang/isinma.yaml"
  for pair in ${FLOWS:-main:main quiz:quiz match:match word:word result:result meclis:main}; do
    name=${pair%%:*}
    state "${pair##*:}"
    [ "$name" = dark ] && theme dark
    burst=
    if [ "$name" = quiz ]; then
      (n=0; while :; do n=$((n+1)); frame "$out/seri/$(printf %03d $n).png"; done) & burst=$!
    fi
    once() { (cd "$out" && maestro --device "$device" test --debug-output "$raw/gunluk/$set-$lang-$name" --flatten-debug-output "$flows/akis/$lang/$name.yaml"); }
    # A busy machine can miss a screen; the second try starts from the same state.
    once || { state "${pair##*:}"; once; } \
      || { failed=$((failed+1)); echo "FAILED $set $lang $name"; frame "$out/hata-$name.png"; }
    find "$raw/gunluk/$set-$lang-$name" -path "*takeScreenshot*" -name "*.png" -exec cp {} "$out/" \;
    [ -n "$burst" ] && kill $burst
    # Only the last frames can show the answer reply.
    [ "$name" = quiz ] && ls "$out"/seri/*.png | sort -r | tail -n +60 | xargs rm -f
  done
  theme light
done
find "$raw" -name "*.png" -size 0 -delete
echo "$set finished, failed flows: $failed"
exit 0
