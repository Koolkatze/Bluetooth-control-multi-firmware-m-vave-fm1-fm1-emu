#!/usr/bin/env bash
# End-to-end test of the actual immersive FM-1 launcher, touch geometry, live
# firmware, original/adaptive LCD and save/return lifecycle.
set -euo pipefail
trap 'adb logcat -d -s FM1Mobile:E > android-errors.log || true' EXIT
adb install -r apk/app-debug.apk
adb logcat -c
adb shell am start -n com.koolkatze.fm1offline/.MainActivity

dump() {
  adb shell uiautomator dump /sdcard/fm1-view.xml >/dev/null
  adb pull /sdcard/fm1-view.xml "$1" >/dev/null
}
wait_log() {
  for i in $(seq 1 36); do
    if adb logcat -d -s FM1Mobile:I | grep -F "$1" >/dev/null; then
      echo "Verified: $1"
      return 0
    fi
    sleep 3
  done
  echo "::error::Timed out waiting for $1"
  adb logcat -d -s FM1Mobile:V
  return 1
}
tap_label() {
  python3 - "$1" "$2" <<'PY'
import re,sys,subprocess,xml.etree.ElementTree as ET
root=ET.parse(sys.argv[1]).getroot()
name=sys.argv[2]
button=next(n for n in root.iter('node') if n.get('content-desc')==name or n.get('text')==name)
x0,y0,x1,y1=map(int,re.findall(r'\d+',button.get('bounds','')))
subprocess.run(['adb','shell','input','tap',str((x0+x1)//2),str((y0+y1)//2)],check=True)
PY
}
wait_log "Local emulator UI ready"
# Only dismiss the two recognized system-owned onboarding/launcher dialogs.
for i in $(seq 1 6); do
  dump android-ui.xml
  if grep -q 'Viewing full screen' android-ui.xml; then
    python3 - <<'PY'
import xml.etree.ElementTree as ET
r=ET.parse("android-ui.xml").getroot()
assert any(n.get("text")=="Viewing full screen" and n.get("package") in {"android","com.android.systemui"} for n in r.iter("node"))
PY
    tap_label android-ui.xml "Got it"
  elif grep -Eq "Pixel Launcher isn.t responding" android-ui.xml; then
    tap_label android-ui.xml "Close app"
    adb shell am start -n com.koolkatze.fm1offline/.MainActivity
  else
    break
  fi
  sleep 3
done
adb exec-out screencap -p > android-before-start.png
cp android-before-start.png android-panel-ready.png
python3 - <<'PY'
import struct
with open("android-before-start.png","rb") as f: png=f.read(24)
assert png[:8]==b"\x89PNG\r\n\x1a\n"
w,h=struct.unpack(">II",png[16:24])
assert w>h
print(f"Landscape: {w}x{h}")
PY
# Derive exact source-panel hit coordinates from the real landscape WebView
# bounds. The two expanded chassis gutters are the same as panelLayout().
panel_touch() {
  python3 - "$@" <<'PY'
import sys,re,struct,subprocess,xml.etree.ElementTree as ET
root=ET.parse("android-ui.xml").getroot()
bounds=[list(map(int,re.findall(r"\d+",n.get("bounds","")))) for n in root.iter("node") if n.get("class")=="android.webkit.WebView"]
if bounds:
    l,t,r,b=max(bounds,key=lambda a:(a[2]-a[0])*(a[3]-a[1]))
else:
    with open("android-before-start.png","rb") as f: w,h=struct.unpack(">II",f.read(24)[16:24])
    l,t,r,b=0,0,w,h
w,h=r-l,b-t
width=max(1280,min(3000,round(820*w/h)))
extra=width-1280; le=extra//2; ri=extra-le
bands=[(0,332,0,332),(332,16,332,16+le),(348,524,348+le,524),(872,18,872+le,18+ri),(890,390,890+extra,390)]
scale=min(w/width,h/820); left=l+(w-width*scale)/2; top=t+(h-820*scale)/2
def point(x,y):
    if y>=558: mapped=x*width/1280
    else:
        sx,sw,dx,dw=next(band for band in bands if x<=band[0]+band[1])
        mapped=dx+(x-sx)*dw/sw
    return str(round(left+mapped*scale)),str(round(top+y*scale))
args=list(map(float,sys.argv[1:]))
if len(args)==2: command=['tap',*point(*args)]
else: command=['swipe',*point(*args[:2]),*point(*args[2:]),'350']
subprocess.run(['adb','shell','input',*command],check=True)
PY
}
# Twisting KNOB 1 opens the firmware dropdown. Turn it back and confirm SEL.
panel_touch 935 120 935 106
panel_touch 935 120 935 134
panel_touch 989 264
# SELECT navigates three rows to Clock; one clockwise/anticlockwise click.
panel_touch 250 135 250 96
panel_touch 935 120 935 106
panel_touch 935 120 935 134
# PLAY/STOP starts the selected firmware rather than issuing a transport note.
panel_touch 1163 340
wait_log "Workbench phase: running"
sleep 4
adb exec-out screencap -p > android-running-panel.png
# Dedicated original LCD is on the drawn instrument, not a website toolbar.
panel_touch 1078 436
wait_log "Workbench display: original"
sleep 2
dump android-lcd-ui.xml
adb exec-out screencap -p > android-lcd.png
grep -q 'Mostrar controles' android-lcd-ui.xml
tap_label android-lcd-ui.xml "Mostrar controles"
sleep 1
dump android-lcd-controls.xml
grep -q 'Cambiar formato de LCD' android-lcd-controls.xml
tap_label android-lcd-controls.xml "Cambiar formato de LCD"
wait_log "Workbench display: adaptive"
sleep 1
dump android-expanded-ui.xml
tap_label android-expanded-ui.xml "Panel"
sleep 2
# Return to the in-instrument launcher (no restart or external page).
panel_touch 1194 436
wait_log "Workbench phase: stopping"
# 'menu' also appeared at startup; verify the newest phase is menu.
for i in $(seq 1 25); do
  phase=$(adb logcat -d -s FM1Mobile:I | grep 'Workbench phase:' | tail -1)
  if [[ "$phase" == *"Workbench phase: menu"* ]]; then break; fi
  sleep 2
done
[[ "$phase" == *"Workbench phase: menu"* ]]
adb exec-out screencap -p > android-menu-return.png
dump android-info-ui.xml
adb logcat -d -s FM1Mobile:E > android-errors.log
if grep -E 'WebView:.*(Uncaught|Failed to fetch|404|SyntaxError)' android-errors.log; then
  echo "WebView reported a fatal resource/JS error"
  exit 1
fi
