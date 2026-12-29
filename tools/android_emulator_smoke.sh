#!/usr/bin/env bash
# Single process for all statements: the emulator-runner splits an inline
# script by newline and executes each line with /bin/sh -c, breaking if/fi
# blocks and Python heredocs even after Android successfully boots.
set -euo pipefail
adb install -r apk/app-debug.apk
adb shell am start -n com.koolkatze.fm1offline/.MainActivity
sleep 14
# A freshly provisioned Pixel_4 system image sometimes shows the OS-level
# "Pixel Launcher isn't responding" ANR even though our Activity is alive
# behind that MODAL. Do not mistake Google's home-screen ANR for a Workbench
# failure. Dismiss only the known OS launcher dialog, retrying the real
# application UI assertions afterwards. Save diagnostics for unknown errors.
for attempt in 1 2 3 4 5; do
  adb shell uiautomator dump /sdcard/fm1-view.xml
  adb pull /sdcard/fm1-view.xml android-ui.xml
  if grep -Eq "Pixel Launcher isn.t responding" android-ui.xml; then
    echo "Dismiss emulator Pixel Launcher system ANR, retry Workbench foreground"
    python3 - <<'PY'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-ui.xml').getroot()
texts = [n.get('text', '') for n in root.iter('node')]
assert any('Pixel Launcher' in t and "responding" in t for t in texts), (
    'Do not dismiss an unrelated process failure')
buttons = [n for n in root.iter('node') if n.get('text') == 'Close app'
           and n.get('package') == 'android']
assert len(buttons) == 1, 'Expected exactly one OS launcher ANR close button'
coords = list(map(int, re.findall(r'\d+', buttons[0].get('bounds', ''))))
assert len(coords) == 4
subprocess.run(['adb', 'shell', 'input', 'tap',
    str((coords[0]+coords[2])//2), str((coords[1]+coords[3])//2)], check=True)
PY
    sleep 3
    adb shell am start -n com.koolkatze.fm1offline/.MainActivity
    continue
  fi
  if grep -q 'Mostrar controles' android-ui.xml && grep -q 'Datos de sonido' android-ui.xml; then
    echo "Workbench native toolbar ready on attempt ${attempt}"
    break
  fi
  if [[ "$attempt" -eq 5 ]]; then
    echo "::error::Workbench controls not ready; inspect android-ui.xml and screenshot"
    cat android-ui.xml
    adb logcat -d -s FM1Mobile:E > android-errors.log || true
    adb exec-out screencap -p > android-before-start.png
    exit 1
  fi
  echo "Workbench controls still loading (attempt ${attempt})"
  sleep 5
done
adb exec-out screencap -p > android-before-start.png
# Native startup must be landscape, even when the virtual device starts upright.
python3 - <<'PYTHON'
import struct
with open('android-before-start.png', 'rb') as image:
    png = image.read(24)
assert png[:8] == b'\x89PNG\r\n\x1a\n'
w, h = struct.unpack('>II', png[16:24])
assert w > h, f'Workbench started in portrait: {w}x{h}'
print(f'Landscape screenshot: {w}x{h}')
PYTHON
# In compact mode the native toolbar must be invisible by default.
grep -q 'Mostrar controles' android-ui.xml
grep -q 'Datos de sonido' android-ui.xml
if grep -q 'Iniciar firmware' android-ui.xml; then
  echo "The bulky control bar must start collapsed"
  exit 1
fi
# Native controls may be visible before WebView has finished compiling the
# WASM and reading the bundled catalog. Poll the real diagnostic (it captures
# state when opened), with a hard bound and logs on failure.
for attempt in $(seq 1 10); do
  python3 - <<'PY'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-ui.xml').getroot()
button = next(n for n in root.iter('node') if n.get('content-desc') == 'Datos de sonido')
x0,y0,x1,y1 = map(int,re.findall(r'\d+',button.get('bounds','')))
subprocess.run(['adb','shell','input','tap',str((x0+x1)//2),str((y0+y1)//2)],check=True)
PY
  sleep 1
  adb shell uiautomator dump /sdcard/fm1-info-ui.xml
  adb pull /sdcard/fm1-info-ui.xml android-info-ui.xml
  if grep -q 'Preparado' android-info-ui.xml; then
    echo "WebView ready on diagnostic attempt $attempt"
    adb shell input keyevent 4
    sleep 1
    adb exec-out screencap -p > android-panel-ready.png
    break
  fi
  adb shell input keyevent 4
  if [[ "$attempt" -eq 10 ]]; then
    cat android-info-ui.xml
    adb logcat -d -s FM1Mobile:E > android-errors.log || true
    echo "::error::Workbench did not report WebView readiness"
    exit 1
  fi
  sleep 5
done
# The compact chevron must restore the original full toolbar.
python3 - <<'PY'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-ui.xml').getroot()
nodes = [n for n in root.iter('node') if n.get('content-desc') == 'Mostrar controles']
assert nodes, 'Chevron missing'
nums = list(map(int, re.findall(r'\d+', nodes[0].get('bounds', ''))))
assert len(nums) == 4
subprocess.run(['adb','shell','input','tap',
    str((nums[0]+nums[2])//2),str((nums[1]+nums[3])//2)], check=True)
PY
sleep 1
adb shell uiautomator dump /sdcard/fm1-expanded-ui.xml
adb pull /sdcard/fm1-expanded-ui.xml android-expanded-ui.xml
grep -q 'Ocultar controles' android-expanded-ui.xml
grep -q 'Iniciar firmware' android-expanded-ui.xml
grep -q 'Pantalla' android-expanded-ui.xml
# Enter the new native immersive LCD mode; its chrome is collapsed, and
# the format selector is reachable when the toolbar is opened again.
python3 - <<'PYTHON'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-expanded-ui.xml').getroot()
button = next(n for n in root.iter('node') if n.get('text') == 'Pantalla')
x0,y0,x1,y1 = map(int,re.findall(r'\d+',button.get('bounds','')))
subprocess.run(['adb','shell','input','tap',str((x0+x1)//2),str((y0+y1)//2)],check=True)
PYTHON
sleep 2
# Fresh Android images show a system-owned, one-time immersive-mode tutorial.
# Dismiss only that known tutorial, never an app error or unexpected dialog.
for attempt in 1 2 3 4 5; do
  adb shell uiautomator dump /sdcard/fm1-lcd-ui.xml
  adb pull /sdcard/fm1-lcd-ui.xml android-lcd-ui.xml
  if grep -q 'Viewing full screen' android-lcd-ui.xml; then
    python3 - <<'PYTHON'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-lcd-ui.xml').getroot()
system = {'android', 'com.android.systemui'}
assert any(n.get('text') == 'Viewing full screen' and n.get('package') in system
           for n in root.iter('node')), 'Unexpected fullscreen dialog'
button = next(n for n in root.iter('node') if n.get('text') == 'Got it'
              and n.get('package') in system)
x0,y0,x1,y1 = map(int,re.findall(r'\d+',button.get('bounds','')))
subprocess.run(['adb','shell','input','tap',str((x0+x1)//2),str((y0+y1)//2)],check=True)
PYTHON
    sleep 2
    continue
  fi
  if grep -q 'Mostrar controles' android-lcd-ui.xml; then
    break
  fi
  sleep 2
done
adb exec-out screencap -p > android-lcd.png
grep -q 'Mostrar controles' android-lcd-ui.xml
if grep -q 'Iniciar firmware' android-lcd-ui.xml; then
  echo "LCD mode must close the native toolbar on entry"
  exit 1
fi
python3 - <<'PYTHON'
import re, subprocess, xml.etree.ElementTree as ET
root = ET.parse('android-lcd-ui.xml').getroot()
button = next(n for n in root.iter('node') if n.get('content-desc') == 'Mostrar controles')
x0,y0,x1,y1 = map(int,re.findall(r'\d+',button.get('bounds','')))
subprocess.run(['adb','shell','input','tap',str((x0+x1)//2),str((y0+y1)//2)],check=True)
PYTHON
sleep 1
adb shell uiautomator dump /sdcard/fm1-lcd-controls.xml
adb pull /sdcard/fm1-lcd-controls.xml android-lcd-controls.xml
grep -q 'Cambiar formato de LCD' android-lcd-controls.xml
grep -q 'Original' android-lcd-controls.xml
adb logcat -d -s FM1Mobile:E > android-errors.log
if grep -E 'WebView:.*(Uncaught|Failed to fetch|404|SyntaxError)' android-errors.log; then
  echo "WebView reported a fatal resource/JS error"
  exit 1
fi
