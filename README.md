# FM-1 Mobile Companion — multifirmware, pantalla ampliada y síntesis desde el móvil

## Workbench v0.2.22 — icono de sintetizador naranja

El icono de Android ahora representa un sintetizador naranja con LCD, mandos y teclado, como un icono adaptativo. Se corrige la ocultación accidental de los accesos flotantes al pulsar LCD u ORIGINAL desde el panel.

## Workbench v0.2.21 — FM-1 inmersivo con selector integrado

La APK Android muestra un único FM-1 naranja adaptado al área útil horizontal, sin la barra web, guía, SMK-37, documentos ni catálogo inferior. La LCD contiene el selector de firmware, las actualizaciones y el reloj. Gira **SELECT** para enfocar una opción, **KNOB 1** para cambiar firmware/clock, y **SEL/SCL** (o toca SELECT en el panel virtual) para confirmar acciones. **PLAY/STOP** inicia el firmware; una vez iniciado, conserva la función de transporte del firmware. Las teclas añadidas **LCD**, **ORIGINAL** y **MENÚ** permiten cambiar la vista o guardar la flash emulada y regresar al selector. Blackhole Remote continúa enviando sus controles por MIDI; la conexión USB ya no inicia automáticamente el firmware desde el menú. La instalación física conserva su confirmación independiente.

## Workbench v0.2.20 — edición naranja en horizontal

La APK adopta una carcasa virtual naranja, mandos oscuros, teclas diferenciadas, un panel de ajustes desplazable y botonera de estilo instrumento. El FM-1 virtual conserva la geometría, los controles y la LCD originales. Tanto el panel como la pantalla se mantienen en orientación horizontal (ambos sentidos), y el motor de audio, MIDI, firmware y espejo USB no cambian.

## Workbench v0.2.19 — pantalla LCD inmersiva

En Android, **Pantalla** oculta las barras del sistema y aprovecha las dimensiones reales del móvil. El formato **Original** centra la LCD cuadrada al máximo tamaño disponible; **Adaptar** utiliza el área panorámica y reorganiza únicamente las franjas que se pueden separar sin perder píxeles. La botonera inferior se pliega, y un toque sobre la LCD durante la reproducción oculta o restaura los accesos flotantes. No reinicia el motor ni cambia el firmware físico. La orientación horizontal de Workbench se conserva.

## Blackhole Remote Mirror beta 5 — FM-1 nuevos y antiguos

Firmware físico experimental, LCD USB automático con Workbench. Permite los chips Puya y UC25HQ80 mediante el parche de fm1-base; identidad `FM-1_910500`. Si Blackhole antiguo no empieza la comprobación (0 bloques), consulta la [recuperación ROM y la copia de seguridad](docs/midi-mapping.md#blackhole-beta-5-fm-1-nuevos-con-uc25hq80) antes de escribir. No hay prueba en hardware físico.

[Release beta 5](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/blackhole-remote-v0.1.0-beta.5)

**USB Blackhole Mirror (experimental):** Workbench 0.2.18 auto-connects a
single identified USB FM-1 and sends the emulated 240×240 LCD back to a
physical FM-1 running Blackhole Remote Mirror beta 5 (or compatible beta 4). Install that controller
firmware once; switching emulated firmwares does not flash the hardware.
See [setup and protocol](docs/midi-mapping.md#blackhole-remote-mirror-workbench-v0216--blackhole-beta-4).

## ⬇ Descargas principales

**Tres descargas diferentes** para el ecosistema FM-1; la APK se instala en Android y los archivos `.fwsc` son firmwares para FM-1.

- **📱 [FM-1 Workbench para Android — APK v0.2.22](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/v0.2.22/FM-1-Workbench-v0.2.22.apk)** · Emulador, sintetizador y pantalla principal en el móvil.
- **🎛️ Blackhole Remote Mirror v0.1.0 beta 5 (FM-1 físico):** [⬇ Bluetooth + USB (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.5/Blackhole-Remote-Mirror-v0.1.0-beta.5-Bluetooth-USB.fwsc) · [⬇ Solo USB (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.5/Blackhole-Remote-Mirror-v0.1.0-beta.5-USB-Only.fwsc) · [Ver release y notas](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/blackhole-remote-v0.1.0-beta.5). Controlador completo para manejar Workbench con los botones, knobs y teclado del FM-1.
- **🎵 [URBAN-1 — firmware v0.4.20 (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/urban1-firmware-v0.4.20/URBAN-1-v0.4.20-FX-EDIT-MASTER-TRACKS.fwsc)** · **REC TRACK 9 permite usar cualquiera de los 78 programas mientras suena la canción, incluso el mismo instrumento que otra pista**. Conserva su sintetizador independiente de 8 voces y los controles ENV/LFO/FX propios. [Ver release](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/urban1-firmware-v0.4.20).

**Aviso de Blackhole Remote:** es una **prerelease experimental**, todavía sin pruebas sobre un FM-1 físico. Flashear puede dejar el dispositivo inutilizable; conserva una copia del firmware funcional y un procedimiento de recuperación. El cable USB se utiliza para instalarlo; Bluetooth es para control MIDI.



## Blackhole Remote HD v0.1.0 beta 3 — corregida la lectura de batería

La beta 3 de Blackhole Remote **solo cambia el firmware del FM-1 físico**.
La APK FM-1 Workbench sigue exactamente en su versión anterior.

El indicador de batería podía quedarse en «--%» cuando el único
conversor ADC del FM-1 permanecía ocupado por la detección de presión
analógica de teclas heredada de CTL-1. Blackhole solo envía MIDI
desde las teclas digitales: ahora deja ese sensor analógico
desactivado, recuperando las medidas de la batería en el canal PB1.
Si aún no hay un valor válido, reintenta leerlo de forma limitada
y únicamente cuando el ADC está libre. Si sigue fallando,
muestra «NO ADC», sin inventar un porcentaje de carga.

**Los botones, encoders, conexión USB MIDI y Bluetooth MIDI,
piano de 27 teclas, splash glitch, ilustración y LEDs se conservan.**
Las dos compilaciones JieLi y pruebas automatizadas finalizaron
correctamente en
[GitHub Actions — Blackhole batería beta 3](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/actions/runs/41840392919).
El porcentaje sigue siendo estimado y debe comprobarse con
la batería real; la nueva revisión no ha sido validada aún
auditivamente ni eléctricamente en hardware físico.

[Descargar Blackhole beta 3 USB+Bluetooth](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.3/Blackhole-Remote-HD-v0.1.0-beta.3-Bluetooth-USB.fwsc) ·
[Descargar beta 3 solo USB](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.3/Blackhole-Remote-HD-v0.1.0-beta.3-USB-Only.fwsc) ·
[Ver release y SHA-256](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/blackhole-remote-v0.1.0-beta.3)

## URBAN-1 v0.4.20 — los 78 instrumentos disponibles en la pista REC

**La pista REC 9 ya no limita los 78 programas a seis sonidos
genéricos.** Sus 16 presets de bajo, 16 leads, 16 pads y ocho
kits leen directamente las **tablas de patches y tipos de oscilador
originales de HYP-1**. Los doce programas acústicos reproducen por
separado las familias de piano, Rhodes, flauta, vibráfono, campanas
y bajos acústicos de URBAN. Los diez efectos usan modelos de
síntesis propios del catálogo SFX.

REC mantiene un conjunto **independiente de ocho voces polifónicas**,
con sus propias fases, filtros, envolventes, modulación, notas y
mezcla. Puedes seleccionar, por ejemplo, un Rhodes para REC aunque
los acordes generados ya estén tocando Rhodes; ambas interpretaciones
suenan simultáneamente y **ninguna roba notas a la otra**.
El uso de la misma tabla de patch/oscilador no implica identidad
muestra por muestra: REC conserva sus propias envolventes, LFO y FX.

La selección del sonido se hace con **K1 en REC ARM**; se conserva
el piano roll, la cuantización y el overdub. Pause silencia las voces
REC sin borrar la grabación; la regeneración de una canción o pista
y los cambios de género/subgénero reinician REC. El motor se ha
compilado con JieLi para FM-1 y superó las pruebas nativas y HYP-1
host; la calidad y rendimiento deben validarse aún en hardware real.

[Descargar URBAN-1 v0.4.20 (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/urban1-firmware-v0.4.20/URBAN-1-v0.4.20-FX-EDIT-MASTER-TRACKS.fwsc) ·
[Ver release](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/urban1-firmware-v0.4.20)

## URBAN-1 v0.4.19 — REC ocupa la pista 9, sin robar instrumentos

REC ya no utiliza la pista de acordes ni comparte las voces del bajo,
lead, batería o Sound FX. **REC TRACK 9** tiene un mezclador y
sintetizador polifónico de **8 voces independiente**. Los 78 programas
del selector se reproducen en familias de timbre propias de REC, con
sonidos percutivos y efectos independientes; por ello, los timbres
pueden diferir de los sintetizadores de la canción.

En REC, los controles **ENV, LFO y EDIT/FX** afectan exclusivamente a
la pista 9, y las automatizaciones grabadas no modifican parámetros
de los instrumentos generados. Los patrones de batería, las notas de
acordes, el bajo, el lead Trance y los efectos generados continúan
sonando aunque se grabe otra parte. El grabador conserva el ciclo de
REC, cuantización, edición y overdub; Pause envía Note Off y conserva
los eventos, mientras que regenerar o cambiar estilo los borra.

**Validación:** pruebas C del sintetizador independiente, HYP-1 host,
firmware físico JieLi y verificación OTA superadas. Sigue siendo
experimental hasta validarlo en un FM-1 físico.

[Descargar URBAN-1 v0.4.19 (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/urban1-firmware-v0.4.19/URBAN-1-v0.4.19-FX-EDIT-MASTER-TRACKS.fwsc) ·
[Ver release](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/urban1-firmware-v0.4.19)

## URBAN-1 v0.4.18 — corrección del grabador REC

- **Pause conserva la grabación**: las notas y automatizaciones permanecen
  disponibles para reanudar la reproducción. La grabación activa se cierra
  en edición, sin borrar los eventos anteriores.
- **Nueva canción o pista mediante SAVE**: todos los eventos REC,
  cuantización, programa, cursores y estado de overdub se reinician.
- **Cambio de género o subgénero**, tanto global como en una pista:
  se invalida y borra la grabación anterior para no mezclarla con la
  nueva composición.
- **Sin notas bloqueadas al pausar**: el motor de URBAN-1 registra
  las voces activas de REC y emite Note Off al detener, incluso si
  la página REC sigue visible. Las automatizaciones específicas de REC
  se retiran al descartar una toma; los ajustes manuales no afectados
  se conservan.

Las pruebas nativas del grabador, las pruebas de reproducción real
de HYP-1 y la compilación del firmware del FM-1 han pasado. El catálogo
de actualización de Workbench ya incluye la versión v0.4.18.

[Descargar URBAN-1 v0.4.18 (.fwsc)](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/urban1-firmware-v0.4.18/URBAN-1-v0.4.18-FX-EDIT-MASTER-TRACKS.fwsc) ·
[Ver release y verificaciones](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/urban1-firmware-v0.4.18)

## Instalación del firmware seleccionado en un FM-1 físico (USB-MIDI)

**Nuevo botón: «Instalar firmware seleccionado en FM-1».** Aparece en
Workbench para Android, junto a «Actualizar seleccionado» y «Actualizar
todos». Permite tomar el archivo .fwsc de **cualquier firmware FM-1 válido
seleccionado** (incluido en Workbench, actualizado desde FW Hub o importado
manualmente) e **instalarlo en el M-VAVE FM-1 físico** por **USB-MIDI**.

La búsqueda del FM-1 USB es **automática**: si ya está conectado se
identifica por USB-MIDI, y si lo conectas después de pulsar instalar,
Workbench espera su aparición. No hay que escoger el puerto manualmente;
si Android reconoce el cable pero no ofrece MIDI bidireccional, se muestra
un diagnóstico para revisar el cable de datos, OTG y los permisos.

La instalación física es distinta de «Actualizar seleccionado»: esta
última acción solo actualiza firmwares del emulador Android. La acción
de instalación física verifica la integridad SHA-256, el formato y la
identidad del paquete FM-1, **detecta automáticamente el USB-MIDI**
(ya conectado o enchufado después) y comprueba que responde como un FM-1. **Antes de comenzar a escribir**
pregunta: **«¿Seguro que quieres instalar firmware personalizado? ...
Será bajo tu propia responsabilidad.»** Se puede cancelar sin flashear.
Solo entonces el cargador USB del FM-1 consulta los bloques del archivo,
escribe el firmware, reinicia y comunica su nueva identidad.

**Advertencia:** esta implementación está compilándose y no se ha
validado todavía sobre hardware real. Una desconexión, un firmware
incompatible o un corte eléctrico pueden inutilizar el dispositivo.
Es necesario disponer de una copia de seguridad y una vía de rescate.
Solo acepta paquetes **.fwsc compatibles con FM-1**, nunca firmware
SMK-37, archivos corruptos o imágenes arbitrarias; BLE no se usa para
flashear. Algunos paquetes necesitan recursos complementarios -res.bin
que este botón aún no instala.

### Blackhole Remote HD — transición glitch y pantalla interactiva (siguiente beta)

La nueva versión física sustituye la entrada automática tras 1,6 segundos
por una **secuencia de glitch de entrada**, seguida de la imagen del
agujero negro, que **permanece indefinidamente** hasta pulsar de nuevo
una tecla real del teclado (o un botón físico). La pulsación inicia el
**glitch de salida** y se accede al controlador. El envío MIDI, la lectura
de las teclas y sus LED siguen funcionando durante el arranque.

El defecto cromático verdoso se ha corregido: el framebuffer RGB565 del
FM-1 exige valores con los bytes invertidos; los píxeles directos del
bitmap ahora pasan por `swap16()` como el resto de primitivas gráficas.

En el modo controlador desaparece el título: el agujero negro de
**240 × 144 píxeles** ocupa todo el fondo superior. Se superponen batería,
USB MIDI y Bluetooth MIDI en tarjetas con **40% de transparencia**
(composición 40% fondo + 60% tarjeta oscura). El **piano de 240 × 96 píxeles
permanece completamente opaco** y sigue resaltando las teclas reales
y sus luces físicas. La imagen total sigue siendo **cuadrada 240 × 240**.

Esta implementación es experimental hasta probarse sobre un FM-1 físico.

## Blackhole Remote: MIDI controller — firmware físico del M-VAVE FM-1

**Release independiente — Blackhole Remote HD v0.1.0 beta 3:** 
[descargar Bluetooth + USB](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.3/Blackhole-Remote-HD-v0.1.0-beta.3-Bluetooth-USB.fwsc) · 
[descargar Solo USB](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.3/Blackhole-Remote-HD-v0.1.0-beta.3-USB-Only.fwsc) · 
[SHA-256 de ambos archivos](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/blackhole-remote-v0.1.0-beta.3/SHA256SUMS.txt) · 
[notas y descarga en GitHub](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/blackhole-remote-v0.1.0-beta.3). 


**Nuevo nombre:** Blackhole Remote: MIDI controller sustituye al antiguo
Workbench Remote físico; **conserva exactamente el protocolo Workbench
Remote v1** (MIDI canal 16 y saludo CC102=42), de modo que Workbench
Android sigue reconociéndolo automáticamente mediante USB/BLE.

La interfaz ha sido rehecha para la **pantalla CUADRADA real de 240 × 240
píxeles**, no una maqueta panorámica. El encendido enseña una ilustración
**pixel art original de un agujero negro**, pintada por el propio firmware
sin depender de Internet ni de la pantalla del teléfono. **Revisión HD:**
el agujero negro de la imagen cuadrada original se rasteriza a **240 × 144
píxeles reales**, con una paleta RGB565 de 64 colores, más un área inferior
de 96 píxeles para completar los **240 × 240**. Así se sustituye el
antiguo agujero negro geométrico de píxeles 4 × 4. En beta 2
el arranque hace un **glitch de entrada**, espera **indefinidamente a
pulsar una tecla** y hace un **glitch de salida** antes de mostrar el
controlador. Ni el MIDI ni los LED se suspenden durante el arranque.
La imagen ocupa todo el fondo superior del controlador, sin título,
y los indicadores de batería, USB y Bluetooth aparecen sobre tarjetas
**40% transparentes**. El piano inferior sigue **100% opaco**.

- **Batería en porcentaje (EST.)**: estimación de 0 a 100 % a partir
  del ADC del FM-1; no es un medidor de carga calibrado. En beta 3,
  Blackhole desactiva el sensor analógico de teclas que bloqueaba el
  ADC, reintenta la lectura de batería cuando está libre y muestra
  «READ..» durante el arranque o «NO ADC» si la lectura sigue fallando.
  Nunca inventa un porcentaje cuando no hay lectura.
- **USB MIDI**: estado **LINK/OFF** según el enlace USB configurado;
  **Bluetooth MIDI**: **LINK/WAIT/OFF** (o N/A en el firmware sin radio).
- **Piano de 27 teclas**: 16 blancas y 11 negras, exactamente en la
  disposición del FM-1 físico. Las teclas en pantalla se resaltan al
  pulsarlas realmente y las **luces de las teclas del hardware se
  encienden y apagan con la misma matriz física**, no con una animación
  simulada.

Los 14 botones, los 7 encoders y MASTER continúan enviando eventos
dedicados a Workbench; el diseño de pantalla no modifica el mapeo MIDI.
Los paquetes físicos experimentales se compilan en dos variantes
(USB+Bluetooth y solo USB), con identidad propia **FM-1_900** para distinguirlos
de las compilaciones CTL-1. Ambos artefactos .fwsc han superado la
[compilación y pruebas JieLi del FM-1](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/actions/runs/41722447617).
Flashear sigue requiriendo consentimiento
y disponer de un método de recuperación; **las imágenes del firmware
no están validadas todavía en hardware real**.

**Compilación HD verificada:** las dos variantes `.fwsc` han superado
la compilación JieLi y las pruebas de empaquetado en
[GitHub Actions — Blackhole Remote HD](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/actions/runs/41733647184).
El código fuente de la imagen está incluido en
[`generate_blackhole_bitmap.py`](tools/generate_blackhole_bitmap.py),
con los píxeles necesarios incorporados en el propio script; las
compilaciones posteriores no dependen de un enlace externo que caduque.

[Compilar Blackhole Remote en GitHub](.github/workflows/ctl1-workbench-remote.yml) ·
[Imagen de pantalla en código](tools/blackhole_remote_display.inc)

## Requisito para usar el móvil como pantalla y el FM-1 como controlador

**Instalación obligatoria para controlar TODO el panel físico:** si quieres
usar **el teléfono como pantalla principal y sintetizador** (firmware emulado
seleccionable en Workbench) y el **M-VAVE FM-1 real como superficie de control
completa**, debes instalar **Workbench Remote** en el **FM-1 físico**, además
de instalar la APK Workbench en el teléfono. Son dos softwares distintos:
la mera instalación de la APK no modifica el FM-1; solo el botón explícito «Instalar firmware seleccionado en FM-1» permite flashearlo con confirmación.

| Uso | ¿Se requiere Workbench Remote en el FM-1 real? |
| --- | --- |
| Workbench solo en el móvil, con panel táctil y audio emulado | **No** |
| FM-1 con CTL-1 estándar como teclado MIDI y controladores limitados | **No**, pero SELECT, ALGORITHM y muchos botones **no funcionarán como el panel virtual** |
| **Móvil = pantalla y síntesis; FM-1 = controlador 1:1** de botones, knobs y teclas | **Sí**, es necesario un firmware físico compatible con Workbench Remote |
| Duplicar o capturar la LCD del FM-1 físico en el móvil | **No está implementado**; el móvil muestra la LCD del **firmware emulado** |

**Puesta en marcha del modo completo:** instala la APK Workbench en Android;
instala voluntariamente una compilación de **Workbench Remote** en el
**FM-1 físico** (versión BLE+USB o solo USB); conecta el FM-1 desde
**Workbench → ▲ → MIDI → USB MIDI o Buscar MIDI Bluetooth (BLE)**; selecciona
**Modo de mapeo → Automático** (detecta el saludo del firmware remoto) o
**Workbench Remote**; inicia en el móvil el firmware de sintetizador que
quieras. A partir de ahí, el panel físico controla los **14 botones, 7
encoders, MASTER y 27 teclas** del emulador; la pantalla del teléfono
representa el firmware virtual y el audio se genera en Android. Cambiar
el sintetizador emulado no requiere volver a flashear el FM-1.

**Atención:** Workbench Remote para el FM-1 físico es **experimental**;
la compilación automática no demuestra compatibilidad real con el
dispositivo. Flashear puede inutilizarlo y debe hacerse solo con un
procedimiento de recuperación disponible. El firmware CTL-1 original
**no se convierte** en Workbench Remote al elegir esa opción en la APK.
Los paquetes de firmware físico y la APK son archivos distintos.

[Mapa completo y detalles técnicos](docs/midi-mapping.md) ·
[Compilación experimental del firmware físico](.github/workflows/ctl1-workbench-remote.yml)

## 🎹 Prueba el FM-1 directamente en tu navegador

### **[▶ Abrir FM-1 Online — GitHub Pages](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?screen=1&fit=1)**

**Sin instalar nada:** elige un firmware compatible, pulsa **Start** y utiliza la LCD ampliada desde tu navegador. Esta edición online necesita conexión para cargar los archivos y algunos firmwares.

### **[⬇ Descargar FM-1 Workbench para Android — APK v0.2.14](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/download/v0.2.14/FM-1-Workbench-v0.2.14.apk)**

**v0.2.13 — detección automática de FM-1 USB:** al pulsar
«Instalar firmware seleccionado en FM-1», Workbench busca por sí mismo
un FM-1 USB-MIDI ya conectado o recién enchufado, verifica su identidad
y únicamente entonces muestra la confirmación de riesgos. Ya no hay
selector manual del puerto USB. La instalación sigue siendo experimental
y requiere que Android exponga el controlador como MIDI bidireccional.

**v0.2.10 — correcciones de control físico:** la APK reconoce automáticamente
el protocolo Workbench Remote por USB/BLE mediante CC102=42 en el canal 16,
recibe los 7 encoders (SELECT, PRESETS, ALGORITHM, KNOB1–4), MASTER,
los 14 botones (incluidos FX, SEL/SCL, ENV, LFO, EDIT, GLO, HOME, SAVE,
ARP, SEQ, PLAY/STOP y REC) y las 27 teclas con pulsación y liberación
independientes. Corrige las falsas equivalencias anteriores entre CC64/ENV,
CC123/REC y MIDI Start/Stop/PLAY. Incluye diagnóstico por control.

**Importante:** el CTL-1 estándar en el FM-1 físico no emite todos esos
eventos; instalar solo la APK no crea SELECT/ALGORITHM ni los botones
que falten. Para el mapeo completo existe el
[adaptador de código fuente del firmware CTL-1](tools/patch_ctl1_workbench.py)
y un [compilador experimental independiente del firmware físico]
(.github/workflows/ctl1-workbench-remote.yml), que genera paquetes USB y
BLE. Su instalación en hardware es voluntaria y requiere pruebas y
un método de recuperación. La APK **no flashea automáticamente** el FM-1 físico: solo lo hace al pulsar «Instalar firmware seleccionado en FM-1» y confirmar el riesgo. Seleccionar URBAN-1 u otro firmware para el emulador no inicia ninguna instalación física.

[Tabla de mapeo y limitaciones](docs/midi-mapping.md).


Versión **0.2.6 (motor nativo experimental)**: APK con el nuevo icono FM-1, emulador y paquetes compatibles integrados. Tras instalarlo, los firmwares incluidos funcionan sin conexión. La integración con el FM-1 físico por MIDI sigue en fase de pruebas. Versión **v0.2.6**: corrige la falta de muestras PCM detectada en **AMB-1** y otros firmwares del motor Rust/AAudio: el hilo de síntesis genera 128 muestras por ciclo, mantiene una reserva de 1.024 muestras, prepara audio antes de iniciar AAudio y tiene prioridad sobre el dibujo. El informe ahora distingue **muestras perdidas por segundo**, velocidad de CPU emulada, PCM producido y nivel de la cola. **Experimental:** el banco de pruebas Linux pasó sin pérdidas, pero todavía no hay medición equivalente en un Android real. Utiliza USB-C o cable, no altavoz Bluetooth, para interpretar en directo.


**Objetivo del proyecto:** utilizar un teléfono Android como **pantalla principal y motor de síntesis de un FM-1 emulado**, mientras el **FM-1 físico se utiliza como controlador**. Para el manejo 1:1 de todos los botones y encoders físicos es **necesario instalar Workbench Remote en el FM-1 real**; con CTL-1 estándar solo hay funciones MIDI parciales. El móvil puede funcionar también sin el hardware. Los cambios de firmware sintetizador se realizan dentro de la APK, **sin reflashear el FM-1 físico cada vez**. **No se captura ni duplica la LCD real**: el teléfono muestra la pantalla del firmware virtual seleccionado.

**[Abrir el proyecto web](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?screen=1&fit=1)** · [Código fuente](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu) · [Adaptación de la LCD](docs/screen-adaptation.md)

> **Estado:** prototipo basado en el emulador de código abierto [joakimeriksson/fm1-emu](https://github.com/joakimeriksson/fm1-emu). La ejecución virtual de firmwares, la LCD del sintetizador emulado, la salida de audio del navegador y la entrada Web MIDI están implementadas en la web. El firmware [CTL-1](https://github.com/charlesvestal/fm1-ctl) **sí permite convertir el FM-1 físico en un controlador MIDI USB y Bluetooth con pantalla propia**, según su autor. **Todavía falta verificar e integrar el enlace CTL-1 físico → Android/Web MIDI → sintetizador emulado**, incluida la compatibilidad con el navegador, los controles y la latencia. Nunca se requiere capturar la LCD del FM-1.

## Reloj emulado: por qué 160 MHz es el valor predeterminado

El selector **Clock** controla la frecuencia de la CPU **emulada** del FM-1 (en MHz), no la frecuencia de muestreo de audio en Hz ni el reloj físico del procesador Android. Desde esta configuración, el valor inicial es **160 MHz**, aunque una preferencia guardada o el parámetro de URL `mhz` pueden sobrescribirlo. Se conserva el ajuste manual.

**Motivo práctico:** en pruebas de usuario con la aplicación Android, a 60 MHz aparecían crujidos frecuentes en firmwares generativos; al aumentar el reloj disminuyeron y a **160 MHz** los firmwares probados funcionaron correctamente, sin cambios perceptibles de tempo o tonalidad. Se trata de una observación en un dispositivo, **no** de una validación universal ni de la identificación definitiva de la causa.

Una frecuencia virtual demasiado baja puede limitar los ciclos disponibles para que un firmware termine sus cálculos antes de los plazos de audio. Sin embargo, los crujidos también pueden deberse a pérdidas de muestras PCM (*underruns*), a la sincronización entre la CPU emulada y AAudio o a clipping digital. Subir los MHz no garantiza corregir estos otros problemas; tampoco significa que el hardware original funcione necesariamente a 160 MHz. El motor debe respetar la temporización de los periféricos y de la salida de audio.

Para diagnosticar problemas, compare el mismo firmware a 60, 160 y 240 MHz y revise las métricas de velocidad emulada, muestras perdidas por segundo, PCM generado y profundidad de cola. Compruebe también el tempo y la tonalidad frente a una referencia. Si un firmware presenta fallos a 160 MHz, pruebe otros valores con el selector **Clock** y conserve un informe del emulador.

## Nuevo motor Android nativo — v0.2.0 experimental

La versión Android tiene ahora un motor de síntesis **Rust compilado para el
procesador del móvil**. La CPU emulada, periféricos y código JIT del FM-1 corren
en un hilo separado de la salida de audio. **AAudio** reproduce muestras PCM
mediante una cola lock-free; el hilo de audio no compila JIT, no dibuja pantallas
y no ejecuta JavaScript. El MIDI USB/BLE entra directamente desde Android al
hilo Rust.

La pantalla del móvil sigue siendo la del firmware emulado. El FM-1 físico
puede seguir utilizando CTL-1 como controlador con su propia pantalla. Si el
motor nativo no está disponible en la arquitectura, la app conserva el
motor WebAssembly de reserva.

**Estado:** nueva implementación en pruebas. No se ha medido aún una latencia
equivalente al FM-1 físico en un teléfono real. La salida Bluetooth sigue
añadiendo retardo; para tocar es preferible **USB-C o cable**. Los cambios de
flash del firmware nativo se guardan automáticamente en el almacenamiento
privado Android, pero su exportación al formato web `.fm1save` aún no existe.
[Arquitectura nativa, instalación y limitaciones](android/README.md).

### Interfaz Android corregida en v0.2.2

La aplicación reserva automáticamente una **franja superior vacía bajo el reloj,
la batería y la conectividad** del teléfono. Esta protección se aplica a **todas
las páginas**, tanto FM-1 como SMK-37, catálogo, panel y modo Solo LCD. También
respeta las muescas laterales y la navegación inferior en horizontal. No altera
el audio ni el motor de síntesis.

## Aplicación Android: sintetizador sin conexión

**Ya existe un APK Android de prueba generado por GitHub Actions.** A diferencia
de la página web, el APK **incluye los archivos HTML/JS, el motor WebAssembly
y los paquetes de firmware admitidos**, de forma que no necesita conectarse a
Internet en el teléfono. La aplicación **no solicita permiso de Internet**.

**[Descargar APK de la release v0.1.0](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/releases/tag/v0.2.2)** ·
**[Código Android, instrucciones y limitaciones](android/README.md)**

La primera compilación offline ha empaquetado **92 firmwares FM-1 más 9 de
SMK-37 (101 en total)** y ha pasado el arranque de un firmware con salida de
audio en la prueba automatizada. Esto verifica la construcción del APK,
**no reemplaza una prueba funcional en un teléfono Android real**. Los
firmwares incluidos se ejecutan sin conexión; también se pueden importar
archivos `.fwsc` compatibles desde el almacenamiento local.

- **Pantalla principal:** LCD del sintetizador ejecutado en Android (vista
  horizontal y vista original).
- **Pantalla secundaria física:** si conectas un M-VAVE FM-1 con **CTL-1**
  instalado, la pantalla del instrumento sigue mostrando la propia interfaz
  del controlador MIDI; **no hay captura ni duplicación de pantalla**.
- **MIDI:** botón nativo para seleccionar entradas **USB-MIDI** y buscar
  **BLE-MIDI** por Bluetooth. La integración específica con CTL-1 real todavía
  necesita pruebas con hardware y Android.
- **Audio:** generación local desde la CPU del móvil, con salida por la ruta
  activa de Android, como altavoz Bluetooth o una interfaz USB-C. Para
  interpretación en directo, USB-C suele ofrecer menor latencia.
- **Firmware oficial:** `FM-1.fwsc` es propietario y **no se incluye** en el
  APK público; impórtalo desde tu propia copia ya guardada en el móvil.
- **Instalación:** descarga el artefacto `FM1-Mobile-Offline-APK` de una
  ejecución exitosa de GitHub Actions, descomprime el archivo descargado e
  instala `app-debug.apk`. Es una compilación de prueba, no una versión
  publicada en Google Play.

## Qué queremos conseguir

1. **Cambiar entre firmwares del sintetizador sin reflashear el FM-1 físico.** Seleccionar y arrancar en el teléfono cualquier paquete `.fwsc` **compatible con el emulador**, incluidos firmwares comunitarios y el oficial de M-VAVE cuando el usuario aporte el archivo. Los firmwares de síntesis se ejecutan *virtualmente*. **CTL-1 se instala una vez en el FM-1 físico**, si se desea usarlo como controlador; alternar los firmwares de síntesis del móvil no vuelve a escribir su flash.
2. **Dos pantallas distintas y útiles.** La pantalla **principal del teléfono** muestra solo la LCD del firmware sintetizador **emulado**, ampliada y adaptada a horizontal sin dibujar el chasis. La **LCD física secundaria** del FM-1 conserva la interfaz del firmware controlador instalado (por ejemplo, CTL-1: notas, bancos MIDI, CC, ajustes, secuenciador). **No se transmite ni se espeja ninguna de las dos pantallas a la otra.**
3. **Usar el móvil como sintetizador.** Ejecutar la CPU emulada y el motor de audio en el teléfono, recibir notas y controles MIDI y producir el sonido desde el propio móvil. Así el móvil asume el procesamiento cuando se utiliza el motor emulado.
4. **FM-1 físico como controlador MIDI.** Utilizar **CTL-1** (o un firmware equivalente) en el hardware para enviar notas, controles, bancos y mensajes MIDI por **USB-C o Bluetooth** al sintetizador emulado del teléfono. La pantalla del FM-1 seguirá enseñando **la interfaz de CTL-1**, no una copia del firmware del móvil.
5. **Escuchar el sonido por un altavoz o interfaz externa.** Permitir el uso del audio del teléfono por **Bluetooth** o **USB-C** (por ejemplo, altavoz Bluetooth, interfaz de audio USB o DAC USB-C). Minimizar la latencia, especialmente al tocar en directo.

## Dos formas de uso

### A. Teléfono independiente: sintetizador FM-1 virtual

```text
Firmware .fwsc compatible
          │
          ▼
Emulador FM-1 (CPU/periféricos) en WebAssembly
          ├── LCD RGB565 240×240 ──► interfaz LCD móvil ──► pantalla del teléfono
          ├── motor de audio ──────► AudioWorklet ────────► salida del sistema
          └── MIDI emulado ◄──────── Web MIDI ◄──────────── teclado/controlador compatible
```

En este modo **no hace falta conectar el FM-1 físico ni flashearlo**. El móvil ejecuta el sintetizador emulado; el audio se genera en el móvil, no se transmite desde la CPU del FM-1 físico. La CPU del teléfono realiza el trabajo de emulación, de modo que el rendimiento depende del navegador, del dispositivo y del firmware elegido.

### B. FM-1 físico + móvil: controlador y sintetizador separados (**integración pendiente**)

```text
FM-1 físico — firmware CTL-1 instalado
  ├── Teclas, botones y potenciómetros
  │             │
  │             └── MIDI USB-C o Bluetooth ─────► Android / Web MIDI
  │                                                   │
  └── LCD propia: controles CTL-1                    ▼
      (bancos MIDI, CC, arpegiador...)     Firmware sintetizador EMULADO
                                             ├── LCD virtual ──► PANTALLA PRINCIPAL DEL MÓVIL
                                             └── CPU + audio ──► altavoz BT / interfaz USB-C
```

**Ambas pantallas son independientes y tienen funciones distintas.** La LCD del FM-1 muestra **el firmware controlador CTL-1 instalado en el hardware**; la pantalla del teléfono presenta **el firmware de síntesis que esté ejecutando su emulador**. **No hay captura, duplicación ni transmisión de imágenes desde el FM-1 físico**: únicamente necesitamos transmitir eventos de control **MIDI** hacia el móvil.

**El firmware controlador existe:** [CTL-1](https://github.com/charlesvestal/fm1-ctl) de Charles Vestal ofrece controles MIDI, cuatro bancos para los potenciómetros, secuenciación, arpegiador, MIDI USB y Bluetooth en la versión 1.0. [Manual y pantallas de CTL-1](https://charlesvestal.github.io/fm1-ctl/manual/) · [Instalador del autor](https://charlesvestal.github.io/fm1-ctl/install/). **La instalación de CTL-1 en el FM-1 real sí es un flasheo inicial voluntario**, y conlleva los riesgos habituales de instalar firmware de terceros. No es necesario volver a flashear al cambiar de sintetizador en el móvil.

La CPU del teléfono ejecutará la emulación y la síntesis. No se acelera físicamente la CPU del FM-1: el dispositivo seguirá ejecutando CTL-1 para sus controles, mientras la carga de sonido recae en Android. Hay que **comprobar el emparejamiento Bluetooth MIDI o el transporte USB MIDI en el móvil y mapear los mensajes de CTL-1 al firmware emulado**. No se considera aún probado en el conjunto hardware + Android + navegador.

## Estado actual y trabajo pendiente

| Función | Estado | Qué significa exactamente |
| --- | --- | --- |
| Ejecutar firmwares comunitarios compatibles sin flashear el dispositivo | **Implementado en el emulador web** | Se descargan paquetes de sus autores y se ejecutan virtualmente. No se instala firmware en el FM-1 físico. |
| Ejecutar el firmware oficial de M-VAVE | **Implementado, requiere archivo del usuario** | Abrir `FM-1.fwsc` desde el navegador; la web no lo descarga automáticamente por las restricciones del servidor de M-VAVE. |
| LCD aislada (`Solo LCD`) | **Implementado en la web** | Muestra el framebuffer del firmware emulado, sin el panel completo del instrumento. |
| Vista horizontal para teléfono | **Prototipo** | Lienzo 16:9; redistribución conservadora en dos zonas **solo si** existe una separación vacía segura. En otros casos se muestra la LCD cuadrada entera, sin distorsión. No es una remaquetación de todos los menús. |
| Síntesis y audio ejecutados en el móvil | **Implementado mediante WebAssembly + AudioWorklet** | El motor corre en el navegador del móvil; depende de capacidad del dispositivo, compatibilidad y latencia. |
| MIDI de entrada desde navegador | **Implementado con Web MIDI cuando está disponible** | La web acepta dispositivos que el sistema/navegador expone como entradas MIDI y permite elegir canal. |
| Teclado/controlador MIDI por USB-C | **Dependiente del sistema y navegador** | Puede funcionar si Android, el adaptador/OTG y el navegador reconocen el dispositivo MIDI. No está verificado para todos los móviles/controladores. |
| MIDI Bluetooth | **Objetivo de integración y pruebas** | No hay emparejamiento BLE-MIDI propio ni puente dedicado en la web. Solo podría aparecer ya como entrada si el sistema/navegador lo expone a Web MIDI. |
| Sonido en altavoz Bluetooth o interfaz/DAC USB-C | **Depende de la ruta de audio del sistema** | La web reproduce por la salida predeterminada del navegador/Android. La selección del altavoz se hace en el sistema; la web no incluye actualmente un selector de salidas ni control de latencia Bluetooth. |
| LCD del FM-1 físico como pantalla secundaria | **Disponible al ejecutar CTL-1 en el hardware; integración conjunta pendiente** | La LCD muestra exclusivamente la interfaz de CTL-1, independiente de la LCD emulada en Android. No se requiere captura de pantalla. |
| FM-1 físico como controlador MIDI USB/Bluetooth | **CTL-1 1.0 lo ofrece; pendiente validar con Android** | Instalar CTL-1 una vez en el hardware, conectar por USB o BLE MIDI y mapear notas/CC al emulador web. |
| Trasladar el trabajo de síntesis al teléfono con CTL-1 en el FM-1 | **Arquitectura prevista; integración pendiente** | El FM-1 procesa los controles y el teléfono ejecuta el sintetizador. El firmware virtual cambia sin reflashear el físico. |

**Importante:** «cualquier firmware» expresa el objetivo de compatibilidad; cada paquete de síntesis debe ser compatible con el emulador y algunos periféricos aún pueden no estar implementados. El FM-1 físico **no necesita cambiar su firmware controlador** para cambiar de sintetizador en Android, pero **sí debe tener instalado un firmware MIDI adecuado, como CTL-1**, si se quiere utilizar su Bluetooth y USB MIDI específicos. No se modifican los firmwares de terceros que se ejecutan virtualmente; una remaquetación de sus menús requiere perfiles validados o su código fuente.

## Cómo probar lo que ya funciona

1. Abre la [web de este proyecto](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?screen=1&fit=1) en un navegador compatible. La pantalla **Solo LCD** es el modo inicial.
2. Pulsa **Start** para arrancar el firmware elegido. Si necesitas escoger otro firmware, pulsa **Mostrar panel** para acceder a los ajustes y al catálogo, elígelo y vuelve a **Solo LCD**. Cambiar la vista no debería reiniciar el audio.
3. Utiliza **Original** para conservar íntegra la geometría de la LCD o **Horizontal** para activar la distribución panorámica cuando sea segura. Los textos de los botones indican la acción que efectuarán al pulsarlos.
4. Para un controlador MIDI, conéctalo al teléfono y comprueba si aparece como entrada en **MIDI in** dentro de los ajustes. El funcionamiento depende de Web MIDI y del soporte MIDI del sistema operativo.
5. Para salida de sonido externa, conecta o empareja tu altavoz Bluetooth, interfaz USB o DAC USB-C **desde los ajustes de audio de Android** y comprueba que el navegador utilice esa salida. Un dispositivo Bluetooth puede añadir latencia apreciable; USB-C suele ser preferible para tocar en tiempo real.
6. Para el firmware oficial, descarga tu propia copia de `FM-1.fwsc` de [M-VAVE](https://www.m-vave.com/download) y selecciónala mediante **Open .fwsc…**. **No utilices el actualizador del sintetizador**: este flujo solo lee el paquete en el navegador, sin enviarlo al aparato.

El navegador guarda los ajustes y cambios de flash emulada por firmware; se recomienda **Export…** para conservar una copia portátil `.fm1save`. Este guardado tampoco escribe en el hardware real.

## Arquitectura y próximos pasos

El proyecto parte de la emulación de la CPU JieLi pi32v2 y los periféricos del FM-1. El código Rust se compila a **WebAssembly** (`crates/fm1-web/`). `web/worklet.js` ejecuta la máquina en el hilo de audio; `web/main.js` coordina los firmwares, los mensajes MIDI y la vista; `web/mobile-lcd.js` convierte los píxeles de la LCD y compone la presentación móvil. Los firmwares comunitarios se obtienen según `web/firmwares.json`; los archivos de M-VAVE se importan localmente. [Detalles de la adaptación de pantalla](docs/screen-adaptation.md).

Las siguientes fases de desarrollo son: (1) **probar CTL-1 1.0** en el FM-1 físico como controlador (su instalación inicial es opcional y exige flashear una vez); (2) comprobar el **USB-MIDI hacia Android** mediante un adaptador USB-C/OTG; (3) validar la ruta **Bluetooth MIDI** de CTL-1 y cómo exponerla a Web MIDI en Android; (4) mapear los mensajes MIDI, bancos, notas y CC de CTL-1 al sintetizador emulado en la web; (5) evaluar la latencia del audio Bluetooth y USB-C; y (6) crear perfiles de interfaz horizontal específicos por firmware, sin perder menús ni parámetros. **No se desarrollará un sistema de captura/duplicación de la pantalla física:** esta permanece a cargo de CTL-1.

### English project summary

**FM-1 Mobile Companion** aims to run compatible M-VAVE FM-1 synthesizer firmware packages on an Android phone **without repeatedly flashing the physical device when changing synths**. In standalone mode, the phone runs the emulated firmware, enlarged LCD and audio engine. In combined mode, the physical FM-1 **runs the CTL-1 MIDI controller firmware**, showing CTL-1's control interface on **its own secondary display**, while the phone shows the **virtual synthesizer LCD as the primary display** and produces the sound. CTL-1 1.0 supports USB and Bluetooth MIDI, but the end-to-end Android browser link is **not yet validated**. **No physical LCD capture or mirroring is intended**. Installing CTL-1 on the real FM-1 requires an initial optional firmware flash; switching virtual synths thereafter does not.

## Proyecto de base y atribución

Este repositorio es una **adaptación del emulador abierto** [joakimeriksson/fm1-emu](https://github.com/joakimeriksson/fm1-emu). Se mantienen a continuación las descripciones, el catálogo autogenerado, las instrucciones de compilación y los créditos técnicos de la base original. Algunas referencias históricas del texto apuntan a la web del proyecto original; **para probar las modificaciones móviles usa siempre el [sitio de este fork](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/)**. Cada firmware pertenece a sus propios autores y conserva su licencia.

---

### FM-1 emulator (documentación técnica de la base original)

The **M-VAVE FM-1** is a pocket FM synthesizer, and a small community writes its own firmwares
for it: drum machines, grooveboxes, ambient generators, a chord harp. This project emulates the
FM-1 itself, its CPU, screen, keys, knobs and audio, so every one of those firmwares runs
unchanged in a browser, on a computer or as an instrument plugin in a DAW (AU, VST3). You can
try a firmware before you install it, write one without a synth on the desk, or just play.

**Play it: [joakimeriksson.github.io/fm1-emu](https://joakimeriksson.github.io/fm1-emu/)**:
pick a firmware, press Start, play with the computer keyboard, the mouse, a touch screen or
a MIDI keyboard.

[![The emulated FM-1's front panel running fifteen of the firmwares in turn](docs/media/firmwares.gif)](https://joakimeriksson.github.io/fm1-emu/)

With sound: nine of the firmwares in 50 seconds.

https://github.com/user-attachments/assets/6849316e-7239-497e-b617-be74317dc2b1

The browser keeps the firmware you run and automatically saves flash changes, including settings
and patches saved through the firmware's own controls. Each exact firmware version has its own
save. **Save & backup** offers a manual save, portable `.fm1save` backup export/import, reset,
and a check for firmware updates. This also works with locally opened packages and on the
SMK-37 page. Edits held only in firmware RAM need its normal save command first; browser saves
survive reloads but clearing browser data removes them. Export a backup to keep a separate copy.

The page hosts no firmware: it downloads each one from its author's own site when you start
it, the same update package you would install on a real FM-1. M-VAVE's own firmware can't be
fetched that way, so download `FM-1.fwsc` from M-VAVE and open it on the page.

And the **[M-VAVE SMK-37](https://joakimeriksson.github.io/fm1-emu/smk37/)**: a 37-key keyboard with
the FM-1's chip inside, whose community ports run here too ([below](#the-smk-37)).

Also here: **[FM-1 SID](https://github.com/joakimeriksson/fm1-sid)** (`fm1-sid/`, a submodule: clone with
`--recurse-submodules`), a firmware that turns the FM-1 into a Commodore 64 SID
synth, with a step sequencer and stereo chorus, delay and reverb, that also plays C64 tunes
and GoatTracker songs ([its page](https://joakimeriksson.github.io/fm1-emu/fm1-sid/) plays all of HVSC).
On a real FM-1 it is its own firmware on [fm1-dock](https://github.com/joakimeriksson/fm1-dock), which
keeps USB, the installers and the rescue.

## What runs

**Catalog refreshed 25 December 2026:** 589 current FM-1 community entries from
[the FM-1 Firmware Hub](https://thefirmwarehub.com/) plus other public releases
from [FM1 Editor](https://fm1-editor.com/firmware/), URBAN-1, and M-VAVE's official
V15 recovery image / V16 manual import. Public release availability is not a
claim that each firmware runs correctly on this emulator; external releases without
verified downloadable packages are clearly marked as source-link-only.
The [25 Dec compatibility sweep](docs/firmware-compatibility.md) tested all 594 available
packages: 339 had non-silent PCM, 243 had display output without confirmed audio,
1 had silent PCM, 7 need manual verification, and 4 had decode failures. The new
default is the audio-tested Felucca Salt; URBAN-1 is preserved.
`node tools/hub_catalog.mjs` refreshes Hub versions; additional sources and local
firmwares are in `web/firmwares-own.json`. Name links select the firmware in the
Workbench; press Start for entries with a supported package. (`?fw=` also accepts
Hub IDs; `&embed=1` shows only the device and controls.)

<!-- firmwares: node tools/readme_firmwares.mjs -->
| Firmware (opens it on the page) | By | What it is |
|---|---|---|
| [M-VAVE stock firmware V16](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mvave) | [M-VAVE](https://github.com/joakimeriksson/fm1-emu/blob/master/docs/stock-firmware.md) | Current official M-VAVE FM-1 firmware (V16); download your own copy from M-VAVE and open it locally. Bring your own `FM-1.fwsc`. |
| [Felucca 1.8.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=felucca) | [hugelton](https://github.com/hugelton/Felucca) | The original open firmware: a four-operator FM synth with sequencer, arpeggiator and effects. |
| [Felucca [Salt] 0.9-salt14](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=felucca-salt) | [ChanceTheMaker](https://github.com/ChanceTheMaker/Felucca) | A Felucca fork with its own sound and editor changes. |
| [386DX 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=386dx) | [seajaysec](https://github.com/seajaysec/386-DX-FM1-KaraokeBot) | A karaoke robot with a band: it sings songs from karaoke and MIDI files, or lines you type, to the notes you play. |
| [6❄7 (6 Snowflake 7) 0.2-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=67) | [sfrey](https://github.com/sfrey/6snowflake7) | Every song is a snow crystal. |
| [A22 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=a22) | [A22](https://github.com/abektes/a22) | An FM workstation: fifteen engines (FM, electric piano, analog, wavetable, drums, 8-bit chip, modelled saxophone, clarinet and flute, and more) with eight algorithms each, eight effects, a four-track tape with knob automation, a mixer, sequencers and colour vector graphics. |
| [ABYSS 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=abyss) | [Tentacle](https://github.com/Tentacletunes/abyss) | An experimental noise synth inspired by the APTBS x Death By Audio Synthesizer: cross-modulating oscillators, noise, eight textures (amp feedback, howl, hum, bad cable, radio static, scrape, motor, shred), a no-input LOOP, delays, reverb, master tape, USB audio. |
| [Acoustic Guitar 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=acousticguitar) | [Junaid Syed](https://github.com/saeen007/Acoustic-Guitar) | An acoustic guitar and practice partner. |
| [Adrift 0.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=adrift) | [Romain Guy](https://github.com/romainguy/adrift) | Adrift transforms the M-VAVE FM-1 into a 16-voice, 6-part Bucket-Brigade Resonator synthesizer, capable of plucked guitars, bowed cellos, buzzing sitars, granular clouds, hands-free drones, and massive unison leads. |
| [AERIAL 0.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aerial) | [Presethead](https://github.com/ejtb76/aerial) | A synth the Wi-Fi in the air plays: radio readings through a mod matrix choose notes in a scale or chord on a clock. |
| [AETHER-FM1 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aether) | [Flierelier](https://github.com/Flierelier/aether-fm1) | Brian Eno & Frippertronics inspired 2D tactile acoustic physics ambient synthesizer for the M-VAVE FM-1, with 8 ambient presets, Zen Meditative Randomizer, manual timed drones, Stillness mode, Quadrature Stereo Chorus, 16-bit Ping-Pong Delay & Shimmer Reverb. |
| [AFFINE 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=affine) | [Sequencist](https://github.com/InigoHernandez/affine) | A PS1-era jungle break chopper: royalty-free Amens in sixteen slices on the keys, twenty-two effects held on the black keys in two rows (rolls, reverse, vinyl break, freeze, stutter, tape stop, wash), and an era sound chip's reverbs, codec grit, bit crush and redux. |
| [AFTAB (The SUN) 1.8.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aftabthesun) | [Junaid Syed](https://github.com/saeen007/AFTAB) | A groovebox for the FM-1 in the spirit of the Roland S-1: a synth with 2 to 7 voice unison, a bass lane, a 4-operator FM lane or a harmonic drone, 11 synthesised drums, a piano roll sequencer, arpeggiator and effects, live mutes and FX on the lanes page, with a 32-slot FM library. |
| [AFTERBURNER 0.9.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=afterburner) | [kink80](https://github.com/kink80/afterburner-fm1) | A six-part Strudel groovebox. |
| [After Images 3.11](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=afterimages) | [TheGrizard](https://github.com/TheGrizard/After-Images) | Turns the FM-1 into an endless ambient machine. |
| [AGTDECK 0.6.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=agtdeck) | [Kevin Elliott](https://github.com/kevinelliott/fm-1-agent-deck) | A control surface for coding agents, not an instrument: the keys and screen show which of your Claude Code, Codex or other command-line agents are working, finished or waiting on you, and the buttons approve, deny, interrupt and prompt them. |
| [AISLING 1.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aisling) | [CU_STE](https://github.com/stephencummins/fm1-aisling) | Irish ambient music that plays itself for ever: harps, flute and drone. |
| [AISLING FX-1 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aislingfx1) | [CU_STE](https://github.com/stephencummins/fx1-aisling) | Guitar effects from an FM-1. |
| [Album 0.1.76](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=album) | [joshbartlettband-web](https://github.com/joshbartlettband-web/album-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ALEMAJER33 0.7.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=alemajer33) | [Alemajer](https://github.com/alemajer/ALEMAJER33) | Ten worlds. |
| [ALTER 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=alter) | [Forban5929](https://github.com/Forban5929/Alter-FM1) | ALTER turns the FM-1 into a live euclidean groove machine for industrial techno: 3 rhythm circles, 8 percussive engines (now with WAVE wavetables), dice and CHAOS to redraw a scene, Turing loops, a mixer per circle, master filter, delay and reverb, 48 scenes and a companion page in the browser. |
| [ALTR 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=altr) | [Trenton Durham](https://github.com/tdurham442/altr) | An ambient pad for worship. |
| [AMARU OS 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amaru-os) | [MarcoCasanova00](https://github.com/MarcoCasanova00/amaru-os) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [AMASS-20 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amass20) | [krachmaninoff](https://github.com/krachmaninoff/amass-20) | AMASS-20 turns the FM-1 into a semi-modular mono synth. |
| [AMB-1 1.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amb) | [charlesvestal](https://github.com/charlesvestal/fm1-amb) | A generative ambient machine inspired by Music for Airports. |
| [AMB-1 Evolved E1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amb-1-evolved) | [kidbee85-beep](https://github.com/kidbee85-beep/AMB-1-Evolved) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [amb-pond 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ambpond) | [superxor](https://github.com/superxor/amb-pond) | A generative garden pond. |
| [AmbWave 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ambwave) | [mentalcells](https://github.com/mentalcells/ambwave) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Amenity 2.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amenity) | [Presethead](https://github.com/ejtb76/amenity) | A live jungle tool built around classic breaks (Amen, Apache, Think) and your own. |
| [AmperBeats 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=amperbeats) | [Ambrosius Amper](https://github.com/Zedehzedeh/AmperBeats) | An 8-track sample groovebox inspired by the Elektron Digitakt: 16 steps with parameter locks, trig conditions, retrigs, per-track lengths and swing. |
| [analogBEAST 2.0 RC2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=analogbeast) | [dzwerg](https://github.com/dzwerg/analogBEAST) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ANDROMEDA 1.8.2-an3-r9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=andromeda) | [Polaris Sound Lab](https://github.com/drophlex/ANDROMEDAFM1) | Ambient music that writes itself. |
| [Anemoïa 2.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=anemoa) | [HijolGit](https://github.com/HijolGit/Anemoia) | A generative groovebox: four tracks in one scale, each playing its steps or a generator (TURING, MARKOV, TREE, EUCLID, ATLAS, BALLS, CHORDS, ANSWER) that keeps evolving. |
| [ANTHEM 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=anthem) | [Alex Trzyna](https://github.com/alextrzyna/fm1-anthem) | One supersaw voice with the whole FM-1 behind it: four layers of free-running saws, a driven filter, a trance gate, a tempo delay and a large reverb. |
| [April OS BETA 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=april) | [beashoko](https://github.com/beashoko/april-os) | A sampler inspired by the Casio SK-1: no synth engines, only samples, recorded through the installer page's microphone bridge. |
| [AQUORA 0.7.14](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aquora) | [CodingSlapfu](https://github.com/CodingSlapfu/AQUORA) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Araminta 6.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=araminta) | [Wulgaren](https://github.com/Wulgaren/Araminta) | Synthesizer firmware for the M-VAVE FM-1. |
| [Arctic Scream 2.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=arctic) | [PolarPatch](https://github.com/PolarPatch/Arctic-scream-FM-1) | Now supports Wi-Fi! Play straight to Ableton Note on your phone, with Ableton Link and Bluetooth MIDI too. |
| [Arcturus S6 1.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=arcturus) | [Zeptosecond DSP](https://github.com/zeptosecond-dsp/Arcturus-S6) | An experimental, self-playing wavetable instrument for generative, evolving soundscapes. |
| [Argo 1.9.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=argo) | [echoe](https://github.com/echoe/argo_fm1) | A Felucca expansion with 8 patterns/track, 128 steps/pattern, pattern chain, per-step patch switching, chord and generative modes, and different synth engines and effects. |
| [ArpAttack 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=arpattack) | [VM Sakai](https://github.com/TechRabble/ArpAttack) | A generative arpeggiator and sequencer that turns held chords into eight independent parts, including arpeggios, bass, pads, melodies, and drums. |
| [ARPHONY 0.4.0-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=arphony) | [ttreu](https://github.com/ttreu/fm1-arphony) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ARP WAV 09 1.0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=arpwav09) | [Wav.09.02](https://github.com/wav0902/wav-fm1) | Minimalist, instinctive FirmWare: no menu, no sound presets, everything is played with the knobs. |
| [ARTIHIVE 2.0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=artihive) | [KHAV](https://github.com/KHAVld/ARTIHIVE) | Eight-voice experimental drone and polyphonic FM synthesizer with four interacting pairs, Hyper LFO, stereo motion, dual modulated delay and STEP sequencing. |
| [Aspen Breeze 0.9.11](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aspenbreeze) | [Kieran Walsh](https://github.com/SalteeDog/mvave-fm1-garden) | A generative ambient instrument for the M-VAVE FM-1. |
| [ASS-ID 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=assid) | [altessproduction](https://github.com/altessproduction/ASS-ID_FM1) | The ATEK303 acid groovebox plus a drum track on the same clock: eight synthesized TR-808/909/707 voices, no samples, a seeded 64-step generator with mutations and LOCK for both tracks, an 8x16 drum matrix, swing, three kits, drive, chorus, delay, reverb and eight factory presets. |
| [Astra 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=astra) | [Michael Perry](https://github.com/MichaelAPerry/ASTRA-FM-1) | Your birth chart as an FM synth: the FM-1 works out the planets itself, casts your chart, and the aspects between today's sky and your chart wire ten FM operators, one per planet. |
| [ATEK303 1.6.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=atek303) | [Animatek](https://github.com/animatek/FM1-Animatek) | A TB-303 style acid synth with its own pattern generator: press PLAY and a line plays. |
| [Skiff Atlatl 1.2.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=atlatl) | [LIkst4](https://github.com/LIkst4/skiff-atlatl) | A six-track groovebox for the FM-1, forked from Skiff 2.7: a SYNTH with analog, 303 and Plaits-style oscillators, an acid filter and OberVave presets, supersaw unison with stacks, a Minimoog voice, classic drum models, more trig conditions, a step arpeggiator, a multiband compressor, 8-channel USB… |
| [Atl-Atl: The Atltuner 0.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=atlatltheatltuner) | [Jason Scheirer](https://github.com/jasonbot/atl-atl) | A USB audio interface and autotuner for the M-VAVE FM-1. |
| [FM1 Audio Router 0.7.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=audiorouter) | [MAX RAVE](https://github.com/maxravedj/fm1-audio-router) | USB audio interface and Bluetooth audio receiver with FX |
| [AURA-1 0.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aura-1) | [ahaku](https://github.com/ahaku/AURA-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Aurora 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=aurora) | [Andrew D'Amelio](https://github.com/andrewdamelio/aurora-fm1) | Generative ambient that plays by itself and never quite repeats: pads move through chords and return to a motif, bells play phrases of it, and the piece drifts through moods and keys over a drone, wind and a huge reverb. |
| [AutoJam FM-1 1.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=autojamfm1) | [nasonliu](https://github.com/nasonliu/AutoJam-FM1) | Play a phrase and hear a four-track band answer in one of 17 styles. |
| [B1 5.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=b1) | [Joppe Sikken (SikkenWorks)](https://github.com/SikkenWorks/B1-Drawbar-Organ) | B1 turns the M-VAVE FM1 into a compact drawbar rock organ with 91 shared tonewheels, nine drawbars per registration, percussion, Leslie, B3/ROCK tones, MIDI and expressive live controls. |
| [B3 ORGAN 0.8.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=b3organ) | [R-Jeb](https://github.com/R-Jeb/setBfree-fm1) | A B3 tonewheel organ computed from setBfree's own data: 91 wheels, drawbars for three manuals, key click, vibrato and chorus, percussion, overdrive, reverb, a Leslie and an output equalizer. |
| [BA-55 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ba55) | [swtdr34mz](https://github.com/swtdr34mz-afk/BA-55) | A bassline after the Erica Synths DB-01, with only what the DB-01 has: one VCO with sub and noise, BBD detune, overdrive, a Polivoks-style LP/BP filter, a drone-capable VCA, an LFO with 10 shapes, and its 64-step sequencer with accent, slide, mod track, pitch envelope and probability per step… |
| [BAILE 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=baile) | [saulofilho](https://github.com/saulofilho/baile-fm1) | A Brazilian funk tracker: tamborzao, Volt Mix, 150, mandelao and brega funk. |
| [Balsas Groovebox 0.10.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=balsasgroovebox) | [jordanaftermidnight](https://github.com/jordanaftermidnight/balsas-groovebox) | Groovebox firmware for the FM-1: six synth parts on the Balsas oscillators, five drum kits (four generated by code, one custom), effects, a 64-step sequencer with locks, recording and count-in, song mode, an arpeggiator with chords, saved sets, and Push 3 sync. |
| [BAP-1 1.0.15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bap1) | [s1nka](https://github.com/Sinka48/BAP-1) | A boom bap beat machine. |
| [Bark EP 20261206.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=barkep) | [Aaron Reichow](https://github.com/areichow/bark-ep) | Bark EP: a physically modeled electric piano (Rhodes and Wurlitzer 140B and 200A), vibraphone, and marimba with calibrated bark, studio stereo FX, 6-point velocity curve editor, black-key velocity offset, arpeggiator, sequencer, and 31 factory presets. |
| [Bass Something 2 0.9.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=basssomething2) | [John Brown](https://github.com/imijes/bass-something-2) | Five instruments modelled on classic gear: a Bass Station II style synth with arp and sequencer, Drumtraks-style drums (99 patterns, 99 songs), an RMI Electra-piano, a B-3 organ with Leslie, and an RE-201 echo, mixed on an Acoustic 850 style desk. |
| [Batuque BR 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=batuquebr) | [Heron Monteiro](https://github.com/heronvitor/batuquebr) | Brazilian rhythms for the FM-1: baião, xote, arrasta-pé, xaxado, coco, maracatu, frevo, piseiro and funk, each with intro, A and B variations, fill and ending. |
| [Baud Girl (FM-1+VA) FM-1_103](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=baud-girl) | [Baud Girl](https://baudgirl.com/work/FM-1+VA) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [BB1 2.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bb1) | [Big Beat Studio](https://github.com/TexasRADIO/bb1-firmware) | Two drum machines, sampled classics, a synthesised 808 and Dillo acid bass—our armadillo with the low end. |
| [BB-BOB 51](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bbbob) | [Big Beat Studio](https://github.com/TexasRADIO/bb-bob-firmware) | A 50-tune Western swing bandstand with generated originals, band cues, steel solos and a Then / Now control that brings in acid bass and drum-machine beats. |
| [BBL JAM BOX 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bbljambox) | [Blairy (blairysbeatlab)](https://github.com/UnkleBlairy/BBL-JAM-BOX) | A 6-track groovebox for jamming, in the style of Digitone and Model:Cycles: FM drums and synth, 808 drums, a mono synth and a sampler, with p-locks, slides, LFOs and live recording. |
| [BeatBoxed 2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=beatboxed) | [Lunar Eclipse Forge](https://github.com/MadMooneyham/BeatBoxed) | A rhythm game: notes fall onto a drawn FM-1 in your browser, and you play them on its keys and knobs. |
| [BEETLE 1.90.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=beetle) | [Joppe Sikken (SikkenWorks)](https://github.com/SikkenWorks/BEETLE) | A tracker for the FM-1: patterns written top to bottom, step by step, with note, instrument, chord and effect columns, the way trackers have always worked. |
| [BEETLE BLUE 1.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=beetleblue) | [Joppe Sikken (SikkenWorks)](https://github.com/SikkenWorks/BEETLE-BLUE) | BEETLE BLUE turns your M-VAVE FM1 into a six-lane drum tracker. |
| [Beiwagen 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=beiwagen) | [Kabelmaier](https://github.com/DPangerl/beiwagen) | A USB sidecar for the OP-1 Field: the OP-1 streams its four tape tracks to the FM-1, the FM-1 sends a chosen track back as the OP-1's USB input to record, and its keys play the OP-1 over USB-MIDI. |
| [Berlinan 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=berlinan) | [Jiří Píša](https://github.com/jiripisa/fm1-berlinan) | A generative Berlin School MIDI sequencer: a small ensemble of voices that repeat, phase against each other on loops of unequal length and earn their mutations over time. |
| [bgirl-fm1 0.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bgirlfm1) | [Doug Smith (dougbtv)](https://github.com/track-forge/bgirl-fm1) | A six-track electro groovebox with a sample-fed vocoder and five synth patches shaped by sounds from our Roland SH-01A. |
| [BIANCOSARTI 0.4-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=biancosarti) | [Gian Marco Panzironi](https://github.com/gmpanzironi/biancosarti) | Eight classic keyboards: CP70, Rhodes, Wurlitzer, Pianet and Juno-106 from recordings; B-3, Minimoog and Prophet-5 modelled. |
| [Bigorna 2026.12.17](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bigorna) | [Nuno Zimas](https://github.com/nzimas/bigorna) | Rhythmic noise, power noise, industrial and IDM after the Elektron Digitone II: six tracks, four machines (4-OP, DRUM, WAVY, HIVE), parameter locks on a 16-step sequencer, a looper, send effects and USB audio. |
| [BIG SCREEN BIRDS OF THE WORLD 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bigscreenbirdsoftheworld) | [Patrick Kellogg](https://github.com/pfkellogg/fm1-birds) | 27 of the world's most beautiful bird songs, one on each key, traced from real recordings and sung back as whistles at full, half or quarter speed. |
| [BIG SCREEN CLASSICAL 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bigscreenclassical) | [Patrick Kellogg](https://github.com/pfkellogg/fm1-classical) | Classical music on the FM-1: real recorded piano, harpsichord, organ, strings, violin, cello, harp, flute, horn, choir and bells; seven historical tunings, concert pitch 415 to 466, rooms up to a cathedral, Double to Quadruple tracking, and eight classics to hear or learn with the key lights. |
| [BIG SCREEN DEEP LIGHT 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bigscreendeeplight) | [Patrick Kellogg](https://github.com/pfkellogg/fm1-deep-light) | The light displays of 19 sea creatures, one on each key, from published research (Edith Widder and others): a ring of 24 glowing lights round the creature, the screen pulsing with its glow, the light written as letters, and its song as glassy bells in a deep-sea reverb. |
| [BIG SCREEN SFX 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bigscreensfx) | [Patrick Kellogg](https://github.com/pfkellogg/fm1-sfx) | Sound effects for people making movies. |
| [BLOOM 0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bloom) | [Alex Trzyna](https://github.com/alextrzyna/fm1-bloom) | Physical models instead of FM: strings that bend with how hard you hit, gongs that bloom, bowls you bow by leaning on a key, drums, and a tape deck of old film voices and of your own sounds, cut into slices on a web page and loaded over USB, through a fracturing delay and a freezable room. |
| [Bloomy 1.3.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bloomy) | [gfcalvi](https://github.com/gfcalvi/bloomy-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Blop 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=blop) | [Obsimo](https://github.com/OSR-Experiment/OSR-1) | Explore sound with your Blop: one-finger chords from 38 grids, chord rhythms, a bass with its own riffs and a few discreet drums with sidechain, while a little creature swims to your chords in an aquarium on the screen. |
| [Blue Vocoder 1.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=blue-vocoder) | [rev3rend](https://github.com/rev3rend/bluevocoder) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Blueberry 0.1.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=blueberry) | [Jonathon S](https://github.com/Jonathon-S/FM1-Blueberry) | Blueberry is an eight-track groovebox for the M-VAVE FM-1. |
| [Blues Box 2.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bluesbox) | [Brian Provost](https://github.com/provostprovost/blues) | Live 3-piece blues, funk & jazz backing band for the FM-1. |
| [Boardwalk 0.9.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=boardwalk) | [charlesvestal](https://github.com/charlesvestal/fm1-boardwalk) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [BoarO 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=boaro) | [Haze Anderson](https://github.com/BridgeTech-Agent-Lab/boaro) | A Toro/Taurus-inspired low-register monophonic synthesizer.👣 |
| [bocjuhn 1.0.0-rc10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bocjuhn) | [ryuji kanagawa](https://github.com/IanP06/bocjuhn) | A six-track instrument for sound exploration and live layering. |
| [BODHI FM-1 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bodhifm1) | [Amin Astaneh](https://github.com/aastaneh/bodhi) | A chanting monk over a drone of monks and a monastery's ritual percussion (nga drum, silnyen cymbals, drilbu bell): MonkSynth's formant singer with scale lock (ragas, Japanese and pentatonic scales), pressure opening the vowel and a starfield that follows the sound. |
| [bon bloop 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bonbloop) | [henribon](https://github.com/henribon/bonbloop) | A groovebox firmware built on SLOOP: three synth tracks and drums, a step sequencer and song mode. |
| [Bongo Cat’s Tiny Studio 0.4.0-rc1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bongo-cat-studio) | [ImpossibleKnot](https://github.com/ImpossibleKnot/bongo-cat-studio) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [BoopBox 1.9.10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=boopbox) | [Josh McFarlin](https://github.com/Josh-McFarlin/boopbox) | An eight-track groovebox you play live, for any style. |
| [BOP-1 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bop-1) | [devrvega](https://github.com/devrvega/BOP-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [BOURDON 0.42](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bourdon) | [Kevin Sint](https://github.com/kevinsint/bourdon) | A drone instrument: five voices in ten styles, a kick drum and its sequencer, twelve LFOs, delay, reverb, compressor. |
| [Breakage 0.9.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=breakage) | [tnn1t1s](https://github.com/tnn1t1s/breakage) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [BRUSSELS 0.9.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=brussels) | [Piknik Elektronik](https://github.com/fadyOne/brussels-fm1) | A soft, light-filled Brussels groovebox for the M-VAVE FM-1: six tracks, animated creatures, warm custom sounds and gentle hold shortcuts, made for quiet sketches and joyful live moments. |
| [BRUTAL FM 0.1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=brutal-fm) | [hiroikezawa](https://github.com/hiroikezawa/brutal-fm) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Bubba Machine 0.12.0-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bubba) | [Erbubar23](https://github.com/Erbubar23/bubba-machine) | A groovebox in the spirit of an MPC or a Maschine: six tracks, ten machines. |
| [Bunker Evolved 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bunker) | [Kid Bunka](https://github.com/kidbee85-beep/bunker-evolved) | Generative ambient: four editable layers from 64 sound recipes, 24 worlds, 24 motifs and 32 scales. |
| [Burger Studio FM-1 1.8.2-bs24](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=burgerstudiofm1) | [Maker Hip (Hippie Maker)](https://github.com/perawoga2-coder/Fm1sampa) | Sampling-first firmware built on Felucca 1.8.2. |
| [Bytemania 1.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=bytemania) | [lloyd (llozd)](https://github.com/llozd/bytemania) | A bytebeat synth: play one-line formulas, tweak them with the knobs, and write your own, with a random button in the formula creator that is really fun. |
| [Camel Groove 0.2.70-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=camelgroove) | [JiannisCamel](https://github.com/JiannisCamel/camel-groove) | 0.2.70-beta: two turntables — Greek bouzouki/kompania melody AND independent techno together, sync tempo/section only, 303 own acid line below dominant bouzouki, phrases beyond 64 steps in every genre, per-track levels, SOLO/TECHNO recall fixes, emulator starts HOME/JAM. |
| [Caravel 2.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=caravel) | [BonszaiMusic](https://github.com/bonszaimusic/caravel) | Caravel is a living ambient drone machine for the FM-1: drifting generators, string and choir pads, sound frozen into STASIS clouds. |
| [Cardbox 0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cardbox) | [alex32125](https://github.com/alex32125/cardbox) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Carnac OS 0.9.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=carnac) | [OrbVorgis](https://github.com/OwenKirby/carnac-os) | A dual-timbral wavetable synth after Carnac's standing stones: 15 morphing wavetable banks, seven voice architectures, a MAQ 16/3-style sequencer for modulated sequences and a chord sequencer for progressions, spring, tomb and tank reverbs. |
| [Castletunia 1.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=castletunia) | [Brian Provost](https://github.com/provostprovost/castletunia) | 16-bit JRPG boss fights as a musical instrument. |
| [CHAOS MACHINE 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chaos-machine) | [DJ Redacted](https://fm1-redacted-installer.xrhetor.chatgpt.site/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Chimes 1.4.12-rc.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chimes) | [Trust This Mechanism](https://github.com/adamcharleswilsonmusic-code/chimes) | Six tuned wind chimes for the M-VAVE FM-1. |
| [Chipbox 1.7.0-signatureshowcase](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chipbox) | [Pasquale Barilla](https://github.com/pbarilla/chipbox) | A chiptune groovebox with replicas of the NES, Game Boy and Sega Master System sound chips, in three views: RACK for the 16 steps of a page, CHIP to set up each channel, SONG to chain the pages into a song. |
| [CHIPTRACK 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chiptrack) | [Serëja](https://github.com/SerejaChip/CHIPTRACK) | A five-track chiptune tracker. |
| [CHOPPAH 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=choppah) | [Laurens Profittlich](https://github.com/profikid/fm1-break-choppah) | A break-first performance instrument: chop breaks into 16 slices, split two across the bar and bend them with eleven pads. |
| [ChoralRoot 0.47](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=choralroot) | [Quixotic7](https://github.com/Quixotic7/ChoralRootFM1) | A port of the Choral Root synth. |
| [ChoralRoot J-6 0.23-j6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=choralroot-j-6) | [eremansim](https://github.com/eremansim/choralrootj-6) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [fm1-chord 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chord) | [math0ne](https://github.com/math0ne/fm1-chord) | A chord machine after the HiChord, with extras: chords in a key under the white keys, slash chords and inversions, sounds, envelopes, effects and a looper. |
| [ChordCompanion 0.5.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chordcompanion) | [Radio 32](https://github.com/Radio32/ChordCompanion) | A chord companion: write a progression and a drone, a synth (arpeggio or its own pattern), a bass, a MIDI melody and a drum machine all follow it. |
| [Chord Jam FM-1 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chordjamfm1) | [Winnie Gotmilk](https://github.com/winniegotmilk/ChordJam-FM1) | A fun test of Chord Jam on the FM-1. |
| [CHORD RUN 2.8.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=chordrun) | [swtdr34mz (based on Blop by Obsimo)](https://github.com/swtdr34mz-afk/CHORD_RUN) | One-finger chord player: a song's chords on the black keys, a scale-matched melody on the white keys (ASSIST lights the good notes). |
| [CHRISTMAS MACHINE 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=christmas-machine) | [DJ Redacted](https://fm1-redacted-installer.xrhetor.chatgpt.site/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Clair Piano 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clairpiano) | [Simon Tokumine](https://github.com/tokumine/fm1-claire-piano) | A tap-played modern Pianola for the FM-1. |
| [CLATTER Pocket 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clatter) | [allmyfriendsaresynths](https://github.com/clickysteve/clatter-pocket) | A generative drum machine on the LXR sound engine. |
| [Clavioline 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clavioline) | [MammothCheese](https://github.com/MammothCheese/clavioline) | Turns the FM-1 into the 1947 Clavioline, an early electronic analog synthesizer. |
| [CLEPSYDRA 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clepsydra) | [jaak-stjaaques](https://github.com/jaak-stjaaques/Clepsydra) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Clipper 1.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clipper) | [isod89](https://github.com/isod89/clipper-fm1) | A deep synth grown out of SLOOP: 23 engines and 407 sounds, from HYBRID (three oscillators, two filters, a mod matrix) to six-operator FM, wavetables, wave sequencing, a Juno and physical models; arp, step sequencer, MPE and a web editor for every parameter. |
| [CLMNT 1.0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=clmnt) | [mordiegoam-sys](https://github.com/mordiegoam-sys/CLMNT) | Generative synthesizer and performance instrument with 39 pages, 64 presets, evolving sequences, polyphonic harmony, wavetable synthesis, atmospheric drones and creative effects. |
| [Coastline 0.1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=coastline) | [Roger Klaveness](https://github.com/rogerkl/coastline) | Four West Coast mono voices, each an oscillator with overtones, a wavefolder, two envelopes and a low-pass gate, played by eight polymetric step-sequencer lanes in twelve scenes. |
| [COLD CASE 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=coldcase) | [saulofilho](https://github.com/saulofilho/cold-case-fm1) | Lo-fi noir groovebox: a noir jazz band (brushes, upright bass, electric piano, muted trumpet) plays a case of six 1-bit animated scenes in the rain. |
| [COLLAPSE 0.6.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=collapse) | [swtdr34mz](https://github.com/swtdr34mz-afk/COLLAPSE) | A physics drum machine inspired by Anukari: six instruments that are masses on springs (drum heads, snare wires, a cymbal plate, a bouncing ball, a resonator, a string), shaking each other, bouncing and drifting off the grid. |
| [Come and Play 2.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=comeandplay) | [FranP](https://github.com/FranPeeeee/come-and-play-fm1) | A generative drum machine that writes the beat for you. |
| [Compás 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=compas) | [Big Beat Studio](https://github.com/TexasRADIO/compas-firmware) | Compás 1.4 is a bilingual Latin rhythm section with 38 sourced groove studies, 6/8 and 12/8, cued song parts, 727 percussion, bass and effects. |
| [COMPOSER 2.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=composer) | [cindulasai](https://github.com/cindulasai/fm1-composer) | Compose whole songs on the FM-1: pick one of 18 styles and a length, and it writes drums, bass, chords, lead and more. |
| [CONCRÈTE 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=concrete) | [DJ Redacted](https://fm1-redacted-installer.xrhetor.chatgpt.site/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [CONDUCTOR 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=conductor) | [MammothCheese](https://github.com/MammothCheese/conductor) | A pocket symphony orchestra groovebox with strings, woodwinds, brass and percussion. |
| [COQUÍ 1.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=coqui) | [saulofilho](https://github.com/saulofilho/coqui-fm1) | Latin and Caribbean groovebox: synthesized congas, bongos, timbales, guiro and cowbell, 14 grooves from salsa and bomba to dembow, tumbao and montuno lines over the chord you hold, generative parts in the clave, and effect scenes from a backyard to a dub. |
| [Coracle 1.3.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=coracle) | [slicetwo](https://github.com/slicetwo/Coracle) | A Skiff-based FM-1 firmware with a deeper sequencer: chance and ratchets, Kria-style lanes, a randomised transpose lane, Euclid, Grill and Boxies generators, overlapping notes with span glide, plus ANALOG, TABLE and WEST engines, a mod matrix and four LFOs. |
| [CoralFlower 8.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=coralflower) | [FicusFicusov](https://github.com/FicusFicusov/CoralFlower) | Chords after the Orchid, with a UX made for the FM-1: one key turns every note into a chord with a bass, 27 scales, an arpeggiator, a looper, a plate reverb, and a pixel flower that grows as you play. |
| [CORD 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cord) | [Chase DeAnda](https://github.com/chasedeanda/cord-fm1) | Pick a chord progression, press Play, and play along with drums, bass and chords. |
| [CORTEX 1.5.21](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cortex) | [guiatihe333](https://github.com/guiatihe333/cortex) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [COWBELL 6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cowbell) | [C0DED00D](https://github.com/C0DED00D/fm1-cowbell) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [cozy-fm1-games 0.9.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cozyfm1games) | [Gas (gaskb)](https://github.com/gaskb/cozy-fm1-games) | 13-in-1 retro arcade multicart for the M-VAVE FM-1: Snake, Tetris, Arkanoid, OutRun (FM+drums OST), Synth Hero, Frogger, Galaga, Pac-Man, Dino Run, Flappy Bird, Circus Charlie, Lady Bug, and Dig Dug — with per-game LEDs and saved high scores. |
| [Crescent 2.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=crescent) | [Dr. Saff](https://github.com/dr-saff/crescent) | OP-1 and Elektron-inspired poly synth with custom live visuals & Large UI mode: original engines Riftia (exotic-tuning additive), Dryads & Tryads (coupled overdriven resonators, osc + FX), Rains (5-material droplet synth), Sap (5-mode botanical phase/chorus FX), Costeria (bacterial-colony… |
| [CRT-4 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=crt-4) | [devrvega](https://github.com/devrvega/CRT-4) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [CS-1 2026.10.22](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cs1) | [twochannels](https://github.com/twochannels/CS-1) | A Yamaha CS-80 in spirit: eight voices of two channels, high- and low-pass filters in series, ring modulator, the touch response and 22 tones from the owner's manual. |
| [CTL-1 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ctl) | [charlesvestal](https://github.com/charlesvestal/fm1-ctl) | A MIDI controller: the keys play in a scale with its chords on the black keys, four banks of knobs, an arpeggiator and Euclidean drums, with General MIDI sounds of its own. |
| [CULTBOX 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cultbox) | [beatcult](https://github.com/beatcult/CULTBOX) | A three-channel groovebox: a Polivoks-style duophonic synth (PLVKS), an Elka-style sample drum machine with a step sequencer, and a dub siren, with BBD echoes, per-channel character effects, arp, scales and a mixer with panning. |
| [CUMBIA 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cumbia) | [Alan Daf](https://github.com/alandaf-lab/cumbia-fm1) | A cumbia generator in the Monterrey Colombian tradition: roll the die for a new song with accordion, bass, guacharaca and congas, throw in sonidero shouts with echo, and slow it all down like a cumbia rebajada. |
| [Cursed Chalice 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cursedchalice) | [Daniel Müller (VoidReflections)](https://github.com/daniel-mueller/cursed-chalice) | A polyphonic drone synthesizer for slow, dark ambient. |
| [cursed os 0.21.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cursedos) | [cursedsound](https://github.com/cursedsound-music/CS_FM1) | An Elektron-style six-track groovebox for the FM-1, with Elektron Syntakt support. |
| [Cut-A-Dor 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cutador) | [Kid Bunka](https://github.com/kidbee85-beep/cut-a-dor-release) | A beat dojo for scratch DJs and beatmakers: boom bap, lo-fi and breaks from 16 rhythm families with swing and fills, an eight-lane 32-step sequencer, punch-in effects you record bar by bar, a bass voice. |
| [CYMA-1 1.1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=cyma-1) | [TEG-Lizard-Man](https://github.com/TEG-Lizard-Man/cyma-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [DABKE 0.46-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dabke) | [STUDIOMORPHIK](https://github.com/wissamsader/dabke) | An Arabic wedding keyboard. |
| [DARK-1 1.0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dark1) | [Polystellarflow](https://github.com/sparky480v/Dark-1) | Dark-music firmware for the FM-1: 21 genres, 210 pieces, dark techno to dark ambient and darkwave. |
| [Dark Funk Durcal Synt 1.8.2-dfd12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=darkfunkdurcalsynt) | [Polaris Sound Lab](https://github.com/drophlex/dark-funk-durcal-synt-fm1) | One press, a whole dark-funk track. |
| [Daurade 1.0.1-01d6bd0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=daurade) | [delirioux](https://github.com/delirioux/daurade) | Grooves in chrome: filtered, pumping, robotic. |
| [David's choirs 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=davidschoirs) | [Alan Sapede](https://github.com/crystalin/fm1choirs) | A 4-voice vocal choir synth inspired by David Li's Adult Swim Choir. |
| [DAYV-X 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dayvx) | [Repoman](https://github.com/halfman73/dayv-x) | A four-part groovebox for hazy, worn-tape music: DRIFT, a synth whose pitch never sits still, AGE, a tape stage with wow, flutter and hiss on the whole mix, a dusty synthesised drum kit with a GRIT control, FM bells and acid basses. |
| [DCO-2 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dco2) | [Conte Audio Lab](https://github.com/fredconte-code/dco-2) | A six-voice DCO synthesizer after the Roland Alpha Juno-2: a model of the DCO, the IR3R05 filter and the chorus, 512 tones in eight banks, an arpeggiator, a sequencer and chord mode, Ableton Link over Wi-Fi. |
| [DEAD AIR 0.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=deadair) | [OXIDE](https://github.com/toonvank/fm1-dead-air) | A haunted radio sampler. |
| [DEAF 1.0-beta2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=deaf) | [Gil](https://github.com/gilhorevai/DEAF) | Hip-hop chord firmware, built on Felucca. |
| [DEEP FIELD 1.11](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=deepfield) | [Kyle McCann](https://github.com/WisestWizard/deepfield) | A drone synth with velocity-sensitive keys. |
| [Del Rio 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=delrio) | [Jess Del Rio](https://github.com/jsopdebeeck/fm1-delrio) | A rhythm box of ceremony percussion: djembe, cajon, udu, clapsticks, maracas and triangle, their real strokes on the black keys, a step sequencer on the white keys and 31 rhythms from the literature. |
| [Demake 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=demake) | [Sequencist](https://github.com/InigoHernandez/demake-synth) | An ambient lofi machine on 64 of its author's own pedal recordings: three synths, each with a piano roll, eight patterns, its own reverb, delay or tape echo and motion; huge shared reverbs, colour and old media over the whole mix; a chord machine and an arpeggiator, sixteen scenes, a song mode. |
| [Desert Island 1.0-beta2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=desertisland) | [Kyle Gillis](https://github.com/kgillis1992/desert-island) | A pocket songwriting instrument for the FM-1: chords on the 11 top-row keys, a lead that follows them on the lower keys, 11 saved songs. |
| [DEVIANT 0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=deviant) | [Amin Astaneh](https://github.com/aastaneh/deviant) | A playable four-voice synth on 16 Plaits-style engines: filter, ADSR or low pass gate, LFO, cycling envelope, 8-slot mod matrix, chorus/phaser/flanger/drive/crush, delay and reverb, arpeggiator, 64-step sequencer with GENERATE, 128 presets, velocity and pressure, full MIDI in and out. |
| [DFD ACID ENGINE 1.8.2-da2-r14](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dfdacidengine) | [Polaris Sound Lab](https://github.com/drophlex/DFD-ACID-ENGINE) | Acid and dirty electro on the FM-1, now with drums. |
| [DØG-5 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dg5) | [ZIGGY (DØGS)](https://github.com/vincentzsk-prod/dog5) | A loud, live analog-style synth for the FM-1, made for the egg punk band DØGS. |
| [DIMMA 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dimma) | [psjostrom](https://github.com/psjostrom/dimma) | Generative dark ambient that plays by itself: a loop of chords in your key that plays a little differently on every pass, and a sound that climbs from a dark drone to a wide peak and falls away. |
| [Dinghy 0.6.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dinghy) | [zvenson](https://github.com/zvenson/dinghy) | Your base for your own FM-1 firmware: everything under it done and documented (updates, USB rescue, USB-MIDI, USB audio, keys, screen, settings), a 4-voice sine on top. |
| [Double Rainbow 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=doublerainbow) | [JoshBartlettBand](https://github.com/joshbartlettband-web/Double-Rainbow) | Thirty sounds got out of the Keeper's jars. |
| [DP3OYB 1.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dp3oyb) | [DP3OYB](https://github.com/DP3OYB/DP3OYB) | A 6-track performance groovebox enhanced from Felucca. |
| [DREAM 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dream) | [Seth Graves](https://github.com/sethgraves/fm1-dream) | Pure sine tones in just intonation, phase-locked and held, after La Monte Young: Composition 1960 #7, the Dream House, the Well-Tuned Piano's chords and more. |
| [DRIFT 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=drift) | [FBNFRTG](https://github.com/FBNFRTG/drift-fm1) | An ambient instrument for live sessions: warm synths, spacious pads and delicate plucks over a generative Euclidean sequencer on one track, with delays and reverbs from spring to shimmer. |
| [DRIFTLAND 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=driftland) | [PonkFM](https://github.com/PonkFM/driftland) | A cozy lo-fi landscape. |
| [DRIFT STATE 1.0.0-rc50](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=driftstate) | [Signal State Studio](https://github.com/signalstate-studio/drift-state-public) | A six-engine synthesizer with 224 factory presets, immersive effects and generative sequencing. |
| [DRILL-16 2.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=drilldrone) | [Doriru Music](https://github.com/Doriru-Music/FM1-DRILL16) | Dual-core 16-oscillator algorithmic industrial drone workstation with 20 cluster algorithms, MS-20 filter, 4-tap Clouds granular processor, and TRS/USB MIDI clock sync. |
| [DRⓄNE 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=drne) | [PHRAGMENTS](https://github.com/MatejGyarfas/drone-fm1) | A dark ambient drone synthesizer. |
| [Drumlab 1.0.0-graduationday](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=drumlab) | [pbarilla](https://github.com/pbarilla/drumlab) | Microtonic, for the FM-1! Roll the dice for a kit, build one from scratch, or bring in your Microtonic presets and patterns. |
| [Drumtonic 0.9.10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=drumtonic) | [Federico Ciapi](https://github.com/fc79/drumtonic) | A drum machine for the FM-1: ten synthesized drum channels, 32 patterns of up to 64 steps with p-locks, conditions, micro timing and ratchets, free recording with QUANT, beat repeat, 8 LFOs per pattern, reverb, tape delay and a master compressor. |
| [DSB FM-1 1.0.1-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dsbfm1) | [Henry Skillz](https://github.com/hmukhwana/dsb-fm1) | A sampling beat machine for hip-hop and R&B. |
| [DUB-1 1.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dub) | [sbegueria](https://github.com/sbegueria/fm1-dub) | A generative dub techno machine that plays itself from the moment it is on: chord stabs into a tape echo, FM pings, a sub bass on five grooves, a ducking kick, crackle, and an eight-bar arrangement with breaks and fills. |
| [DUB-BOX 1.0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dubbox) | [altessproduction](https://github.com/altessproduction/DUB-BOX-FM1) | A dub station for the M-VAVE FM-1: the USB/BT audio router with sloop-DUB's dub modules on top — a dub siren, a tape echo, a bipolar DJ filter and a four-band isolator, each page's four settings on K1-K4, the black keys as the live performance: the eighth turns the dub on and off, the ninth and… |
| [DUBPLATE 0.9.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dubplate) | [KyleWerle](https://github.com/KyleWerle/DUBPLATE) | Bass music groovebox firmware: twelve styles and 120 pieces, from heavy halftime and grime to footwork, floating jungle, dub roots, a dawn house tilt and microtonal test tones. |
| [DuBStatioN 1.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dubstation) | [Altess productions](https://github.com/altessproduction/DuB-StatioN-FM1) | DuBStatioN: two MP3 decks the black keys drive, automixing in tempo, a four-band ISO filter with kill switches, a computer's audio over USB with its own tone on HOME, a dub siren whose tape echo answers it, and two send keys - the echo or the reverb takes what plays while its key is held. |
| [DUELL 1.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=duell) | [OSCILL/R](https://github.com/oscillr/DUELL) | A multimorphing bitimbral synthesizer: two complete parts, three ways to play them together, and a morph that glides between two versions of every sound. |
| [Dungeon Tracker 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dungeontracker) | [Bourbon Weather](https://github.com/BourbonWX/Dungeon-Tracker) | Four Track Groovebox with a dungeon crawler cooked into the home screen for the visualizer. |
| [DUODRONE 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=duodrone) | [pjac1810](https://github.com/pjac1810/duodrone) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [DWGS-8000 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dwgs8000) | [Conte Audio Lab](https://github.com/fredconte-code/dwgs-8000) | An eight-voice DWGS synthesizer after the Korg DW-8000: 512 programs of its own, each able to keep its arpeggio, sequence, chords and tempo, and Ableton Link over Wi-Fi. |
| [DWNLO 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dwnlo) | [jeffwebb-to](https://github.com/jeffwebb-to/dwnlo) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [DX747 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=dx747) | [Esben von Buchwald](https://github.com/esbenvb/fm1-dx747) | An eight-part multitimbral DX7 module. |
| [EAR-Training 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=eartraining) | [Junaid Syed](https://github.com/saeen007/EAR-Training) | A sound-matching synth trainer: hear a target sound, rebuild it with the knobs and check your match. |
| [ECHOFIELD 0.2.15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=echofield) | [PhilipsKnobs](https://github.com/Philip-Bos/echofield-fm1) | A granular sampler: a few seconds of any sound become slow clouds, sparkles, tape loops and swells, played from the keys and knobs. |
| [LOCAL 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=editor-local) | [Aaron Grando](https://github.com/aarongrando/LOCAL) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Electro Six 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=electrosix) | [dbcl Music](https://github.com/hexcode-records/Electro-SIx) | Six-voice drum synth modeled after Waldorf Attack and Microtonic. |
| [ELEMENTS 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=elements) | [Ben Wager](https://github.com/benwager/fm1-elements) | A live looper with 12 instruments and 8 layers. |
| [Elixir 1.7.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=elixir) | [Dan Majka](https://github.com/dmajka/elixir) | Deep drum synth and sequencer that ports the Erica Synths LXR-02 and adds 22 more sound engines, generative sequencing, extensive randomization & modulation, live performance tricks, MIDI control of 300 parameters with Launchpad and Launch Control maps (see website), and 8-channel USB audio. |
| [Evander's Music Box 1.5.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=emb) | [Michail Tsakiroglou](https://github.com/MikeTsak/Evanders-Music-Box--FM-1-LARP-firmware) | A bard's instrument for LARP, medieval and high fantasy: recorder, hurdy-gurdy, harp and a tavern kit on four tracks, encounters and songs for the table. |
| [Emerald YM 1.0.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=emeraldym) | [Caspius Labs](https://github.com/caspiuslabs/emerald-ym) | Generative 16-bit music for FM-1: five YM2612 FM voices, DAC drums and Sega-style PSG. |
| [EMPTY32 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=empty32) | [Mike Saarna (RevEng)](https://github.com/msaarna/empty32) | Standalone clean-room Roland MT-32 and GM/GS (SC-55-style) MIDI sound module. |
| [ENJAMBRE 1.8.1-enjambre](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=enjambre) | [capitanplaneta80-create](https://github.com/capitanplaneta80-create/enjambre-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Entropy Helios 1.3.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=entropy-helios) | [behn1220](https://github.com/behn1220/entropy-helios) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ESS-1 2.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ess1) | [Doriru Music](https://github.com/Doriru-Music/FM1-ESS1) | 4-part multitimbral 1986 digital-analog synthesizer inspired by the Ensoniq ESQ-1 and SQ-80, with 48 waveforms, 6-mode arpeggiator, and 16-step poly sequencer. |
| [ESTAMPIE 0.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=estampie) | [Drew Robinson](https://github.com/ocean/estampie) | A groovebox for lively mediæval dance music: hurdy-gurdy, lutes, shawms and frame drums over drones, four tracks with 64-step sequencers, mediæval modes and temperaments, and velocity from the FM-1's own keys. |
| [ESTELA 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=estela) | [Carlos Lopez-Paez (based on AMB-1 by Charles Vestal)](https://github.com/carloslpf/estela) | Generative space ambient: the FM-1 writes and plays endless songs by itself, with verses, choruses and a returning theme, over strings, a singing lead, arpeggios, bass, a rhythm box and cosmic sounds. |
| [ETCH 1.88](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=etch) | [SikkenWorks](https://github.com/SikkenWorks/ETCH) | Draw the sound: a waveform drawn and changed with the knobs, morphed into another one, and a third modulating the result. |
| [ETHER 1.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ether) | [T-TAURI](https://github.com/lelacnoir-lab/Ether-FM1) | ETHER turns the M-VAVE FM-1 into a string machine inspired by the Waldorf Streichfett. |
| [Evenkeel FM1 0.9.27](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=evenkeelfm1) | [Evenkeel](https://github.com/BestChickCorea/evenkeel-fm1) | A six-operator FM and sample synth for the FM-1: FM and sample voices, multis and effects, model synths (analog, morph, drums and more), filter and mix pages, a mod matrix with tempo LFOs and step lanes in each voice (MIDI clock in), and PLAY: hold, an arpeggiator, a Turing machine, a Markov chain… |
| [EVIL GENIUS 0.1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=evilgenius) | [Quixotic7](https://github.com/Quixotic7/evilgenius) | A SID chip groovebox that talks. |
| [Faded Signal 3.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fadedsignal) | [A.V. (AveyCole)](https://github.com/aveycole/faded-signal-fm1) | A hazy, tape-worn synth inspired by Boards of Canada: 16 voices on two cores, analog, FM and DX engines, 80 sounds plus 8 user slots, a 9-track groovebox (6 drums, 3 synth lanes) with up to 64 steps, per-lane speed and length, 14 drum kits plus your own samples, patterns and songs, an LFO, a… |
| [Fantasma 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fantasma) | [Gadlele](https://github.com/Gadlele/Fantasma) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Fart Machine One 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fart) | [adamcharleswilsonmusic-code](https://github.com/adamcharleswilsonmusic-code/Fart-Machine-One) | A questionable musical instrument: eleven artisanal farts, reverb, delay and a sixteen-step sequencer. |
| [Felucca MPE 1.6.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=felucca-mpe) | [stanleygurvich](https://github.com/stanleygurvich/feluccampe) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Felucca-TTS 1.8.3-tts3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=felucca-tts) | [substatica](https://github.com/substatica/Felucca-TTS) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Felucca 8 Patterns 1.9.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=felucca8) | [echoe](https://github.com/echoe/Felucca_8_patterns) | Felucca 1.5.1 with eight sequences a track to switch between and chain one after another; the user samples are left out to make room. |
| [Fernbedienung 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fernbedienung) | [Kabelmaier](https://github.com/DPangerl/fernbedienung) | Turns the FM-1 into the USB audio interface and the full controller for the iOS app Steckfeld SF1 on iPad and iPhone. |
| [FiendBOX 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fiendbox) | [bemily](https://github.com/emilystgeist/fiendbox) | Demon synth firmware for the M-VAVE FM-1: JRPG dungeon scenes, animated familiars, coven & SCRYING crystal orb visualizers, bytebeat/floatbeat synthesis, DRUM-X 8-voice synthesized drums, hall reverb, tape/crush, and hurdy-gurdy. |
| [FIKH-S 0.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fikhs) | [swtdr34mz](https://github.com/swtdr34mz-afk/FIKH-S) | Experimental synthesis after the Forge TME VHIKK X: twenty-two algorithms in three banks for drones, basses, textures and strange radios through a FIELD filter into a metallic DUNGEON or a diffuse REFLEKTA delay with a frequency shifter in its feedback. |
| [FiMba-1 0.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fimba) | [jadamsowers](https://github.com/jadamsowers/fm1-fimba) | A physically modelled kalimba (thumb piano), with mbira patterns, tape and grains. |
| [FINGERPAINT 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fingerpaint) | [Evan](https://github.com/ewlusky/fingerpaint-fm1) | A synth for your fingers on the FM-1, played from a ROLI Lightpad over Bluetooth or USB: four parts loop every press, slide and glide, 30 wavetable sounds, a FIELD of painted notes plays on in the order you played, 16 punch-in effects and dice you can keep. |
| [FIZZ 0.13.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fizz) | [Quixotic7](https://github.com/Quixotic7/FIZZ) | A groovebox around one engine, ChoralRoot's FM TONE: six tracks, p-locks and preset sound locks, conditions, ratchets, chords, and MIDI FX for generative patterns and for reworking the ones you have. |
| [FLAT-20 0.8.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=flat20) | [Brandon Matthews](https://github.com/thenewwazoo/FLAT-20) | A circuit-level model of the Korg MS-20, built from its service manual's part values: KORG35 filters solved sample by sample, the transistor VCA, RC envelopes and a patch panel wired as real circuits. |
| [FLOOR 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=floor) | [Alex Trzyna](https://github.com/alextrzyna/fm1-floor) | The rest of a dance track, played over MIDI: kick, rolling bass, seven drums, a six-note pad and pluck, risers, a reverb, a tempo echo and the pump under the kick. |
| [FLURRY 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=flurry) | [substatica](https://github.com/substatica/flurry-fm1) | A Christmas music box for snowy nights. |
| [Flyfish 1.1.1-fc4974e](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=flyfish) | [delirioux](https://github.com/delirioux/flyfish) | One piece on the FM-1: Chopin's Étude Op. |
| [FM1_AudioBase 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-audiobase) | [stevexfer](https://github.com/stevexfer/FM1_AudioBase) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [fm1-d50 0.95](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-d50) | [mwedmark](https://github.com/mwedmark/fm1-d50) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM-1 Ear Trainer 0.0.16](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-ear-trainer) | [copych](https://github.com/copych/FM1-Ear-Trainer) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM1 Keyboard Academy 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-keyboard-academy) | [chmess](https://github.com/chmess/fm1-keyboard-academy) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM1 Phase 2 2.52](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-phase-2) | [JoshCowley](https://github.com/JoshCowley/FM1-Phase-2) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [fm1-radio 1.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-radio) | [Charles Vestal](https://github.com/charlesvestal/fm1-radio) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM1-RDX 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-rdx) | [copych](https://github.com/copych/FM1-RDX) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM1 SMSGGDJ 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-smsggdj) | [little-scale](https://github.com/little-scale/fm1-smsggdj) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [fm1-wheel 0.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1-wheel) | [ograndebe](https://github.com/ograndebe/fm1wheel) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM 101 0.8.2-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm101) | [BestChickCorea](https://github.com/BestChickCorea/fm-101) | A three-operator FM synth that teaches you FM. |
| [FM-106 1.02](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm106) | [PatttF](https://github.com/PatttF/fm-106) | The Juno-106 emulation of KR-106 ported to the FM-1: six voices on both cores, the BBD stereo chorus, 128 factory presets and a 1980s Roland look. |
| [FM1-800 0.12.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1800) | [morbious22](https://github.com/morbious22/FM1-800) | A fan-made Korg Poly-800: its 64 factory programs plus 64 slots of your own, edited the Poly-800 way, its chorus and 256-note step sequencer, with a phaser, a tape echo, a high-pass, MIDI clock in or its own tempo, and a sunset home screen. |
| [FM-1 Again 1.0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1again) | [PolarPatch](https://github.com/PolarPatch/FM-1-Again) | NEW! Plays via Wi-Fi to Ableton Note! Warm, rhythmic electronic music on the FM-1. |
| [fm1-amy 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1amy) | [Dan Ellis](https://github.com/dpwe/fm1-amy) | A six-voice analog-style synth: AMY's emulations of the 128 Juno-60 factory patches, shaped with the AMYboard editor's patch knobs (oscillators, LFO, filter, envelopes, EQ, chorus, reverb, distortion) on eleven colour-coded pages. |
| [FM-1 Chimera Vocal 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1chimeravocal) | [Shan-Sherif](https://github.com/shan-sherif/fm-1-chimera-vocal) | A singing human voice for the FM-1, ported from Jameson Hodge's CHIMERA. |
| [FM1 Dark 0.16.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1dark) | [cindulasai](https://github.com/cindulasai/fm1-dark) | A generative instrument for dark ambient: 74 evolving scenes of analog-style drones and melodies, with in-scale replies to your notes. |
| [FM1-DJ3000 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1dj3000) | [Element 83](https://github.com/Element83-music/fm1-dj3000) | One DJ deck per FM-1 for rekordbox MP3s from a Mac: hot cues, loops, key lock. |
| [fm1-dock 1.1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1dock) | [joakimeriksson](https://github.com/joakimeriksson/fm1-dock) | One firmware, many synths: CS-1, Scintilla and OberVave as modules in flash, the sine built in; HOME opens the picker. |
| [FM-1 Doom 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1doom) | [zvenson](https://github.com/zvenson/fm1doom) | Doom on the FM-1: one arena from FreeDM, played on the keys and a knob, on the FM-1's screen, with synthesised sound effects and no music. |
| [FM1-GM 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1gm) | [jartificer](https://github.com/jartificer/fm1-gm) | A General MIDI sequencer with 16 tracks, 128 General MIDI instruments to choose from and a drum kit (on track 10). |
| [FM1_GTA 0.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1gta) | [mlwilki](https://github.com/mlwilki/FM1_GTA) | Open-world top-down crime game (Out on Parole) for the M-VAVE FM-1. |
| [FM1-GTA Multiplayer 0.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1gtamultiplayer) | [mlwilki](https://github.com/mlwilki/FM1_GTA_multiplayer) | Multiplayer open-world top-down crime game (Out on Parole) for the M-VAVE FM-1. |
| [FM1-Hero 0.1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1hero) | [mlwilki](https://github.com/mlwilki/FM1-Hero) | Falling-note MIDI piano trainer, rhythm game, and 6-voice 2-op FM synthesizer. |
| [FM-1 Midi-Mania 0.9.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1midimania) | [Shan-Sherif](https://github.com/shan-sherif/fm-1-midi-mania) | A rhythm game for the FM-1. |
| [FM-1 Multiverse 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1multiverse) | [Matias Gay](https://github.com/matiasg-rgb/fm1-multiverse-combined) | Ten FM-1 Multiverse instruments in one firmware. |
| [FM1 Pocket Tutor 0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1pockettutor) | [Wellington Saam](https://github.com/wellingtonsaam/fm1-pocket-tutor) | A study firmware: the keys light up to show where to play. |
| [fm1-sf2 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1sf2) | [mwedmark](https://github.com/mwedmark/fm1-sf2) | A 40-voice, 16-channel General MIDI sound module for the FM-1. |
| [FM1 TONIC 1.9.13](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1tonic) | [Luigi Rossi](https://github.com/luigirossi-music/fm1-tonic) | A Microtonic-style drum machine for the FM-1, nothing sampled: eight tracks with their own sound engine, step sequencer with p-locks and chance, patterns, song mode, reverb, delay, sidechain, MIDI and CC. |
| [FM1-TRAX 0.9.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1trax) | [jartificer](https://github.com/jartificer/fm1-trax) | A Mega Drive / Genesis music tracker. |
| [FM1 YOGA 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1yoga) | [Michael Milz](https://github.com/michamilz/fm1-yoga) | A sound companion for Shavasana and meditation. |
| [FM-1 ZX 1.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm1zx) | [Orest Kulik](https://github.com/okulik/fm1-zx) | A ZX Spectrum 48K emulator: play Spectrum games with the FM-1's keys and knobs; pausing keeps your place, also after power-off. |
| [FM-2000 1.3.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm2000) | [Disorientator](https://github.com/Disorientator/fm2000) | MS2000-style synthesizer for the FM-1: 4-voice polyphony, dual timbres, filters, FX, arpeggiator, motion sequencer, and 128 programs. |
| [FM338 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fm338) | [Vegnus](https://github.com/quadracollision/fm338) | An acid groovebox for the FM-1 with two 303-style synths, 808 and 909 drum machines, four pattern banks per track, song arrangement, Step FX and live automation. |
| [FM-ARCAVE 0.34](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmarcave) | [Mystic Arcave](https://github.com/mystic-arcave/FM-Arcave) | Open beta indie game for the FM-1. |
| [FM-ATARI 2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmatari) | [Junaid Syed](https://github.com/saeen007/FM-ATARI) | Twenty-three original arcade games on the FM-1's knobs and keys, eighteen for one or two players: hockey, baseball, tank duels, tag and more. |
| [FMav-1 0.6.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmav1) | [wootrop & gpix](https://github.com/wootr0p/fmav1) | A semi-modular mono synth: VCO, self-oscillating 4-pole ladder filter, LFO, ADSR, VCA, wave folder, S+H, mixer and a patchbay with normals and dummy plugs. |
| [FMDj 2026.10.22](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmdj) | [DEADACTIVE](https://github.com/DeadActive/FMDj) | Game Boy music programs on the FM-1: LSDj, the tracker, and DMGo!, the drum machine, in a Game Boy emulator on its screen, keys and knobs. |
| [FMEL-1 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmel) | [Antonio Altea](https://github.com/AntonioAltea/fmel-1) | Mellotron-style tape sounds, coloured with effects and lo-fi tape: flutes, strings and choirs as on the old tape frames, played from the keys. |
| [FM-FAM 0.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmfam) | [David Amo](https://github.com/davidamomusic/fm-fam) | Dfam style 16-step sequencer and a drum synth: two oscillators with 16 wave types, a kick with its own sequencer, parameter locks, a sound saved per pattern, an effects chain, random pages, scales, presets and projects. |
| [FMini-1 2.6.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmini) | [Ruppert](https://github.com/ruppert/fmini-1) | A three-oscillator monosynth in the spirit of the classic Moogs: a 24 dB/octave ladder filter, two contours, 100 factory patches, an arpeggiator, a sequencer and MIDI. |
| [FMini-1 Pro 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmini1pro) | [Georgiy Mogelashvili](https://github.com/glamcoder/fmini-1-pro) | An emulation of the classic Minimoog Model D for the M-VAVE FM-1, with onboard effects, arpeggiator, step sequencer, chord mode, USB MIDI host and Bluetooth LE MIDI. |
| [FM-KICK 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmkick) | [David Amo](https://github.com/davidamomusic/fm-kick) | A kick drum synthesizer with a sequencer of up to 32 steps: seven kinds of kick and 48 parameters, p-locks of any parameter on any step, step conditions and chance, nine generators, four LFOs, live and final effects with a hall reverb, three pattern banks, four projects and six themes. |
| [FM Lab 1.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmlab) | [Jake Smith](https://github.com/jsmith13/fm_lab) | A six-operator DX7-style FM synth made for learning FM: 8 voices, 32 algorithms, every parameter on a knob while notes sound, and screens that draw the algorithm, envelopes, scope and spectrum. |
| [FMLarynx 0.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmlarynx) | [Presethead](https://github.com/ejtb76/FMLarynx) | A throaty talking formant synth with a 303-style sequencer: a saw wave through a three-formant vowel filter, resonant low-pass, drive and ping-pong delay. |
| [FMLOOP 2.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmloop) | [Evan](https://github.com/ewlusky/fmloop-fm1) | A chip band in a loop pedal for the FM-1. |
| [FMM-O))) 0.1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmmo) | [Tower0fSilence](https://github.com/Tower0fSilence/FMM-O-) | An always-on drone instrument for the FM-1 in the doom-metal tradition: a chord stack that sustains until you change it, a separate sustaining solo, real recorded attacks, measured cabinet impulses, and slow generative drift so a held chord never sits still. |
| [FMPC3000 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmpc3000) | [Jazzy Rhythmer](https://github.com/jazzyrhythmer/fmpc3000) | A four-sample lo-fi sampler for the FM-1 with MPC3000-style swing. |
| [FMtribe 0.4.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmtribe) | [GuinanNo1](https://github.com/GuinanNo1/FMtribe) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FMTRON 1.9.54](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmtron) | [Tower0f Silence](https://github.com/Tower0fSilence/FMtron) | Mellotron-style tape groovebox for FM-1: 3 tape tracks + drums, 12 CC0 instruments on device (78 in editor, plus your WAVs), Sloop sequencer, tape SAT/WOW/FLUT/WEAR and MIDI performance controls. |
| [FMY262 0.8.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fmy262) | [Mr. Tracy Evans](https://github.com/jpark-spec/fmy262) | An OPL3 (YMF262) chip tracker in the spirit of Adlib Tracker II: 20 tracks on 18 FM voices with 4-op and percussion modes, AT2 effects, arpeggio and vibrato tables, FM register macros, a waveform view and four song slots. |
| [FN ACID 0.51](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fn-acid) | [Electro-Dig](https://github.com/Electro-Dig/function-acid-fw) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FNTSMG-1 0.11](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fntsmg1) | [fantasmogenesis](https://github.com/fantasmogenesis/fntsmg-1) | An 8-track groovebox with 26 engines (25 synthesized in code, plus SAMPLE), any engine on any track. |
| [FOMAJAM 0.1.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fomajam) | [konsumer](https://github.com/konsumer/fomajam) | A drum machine in the classic step-grid style: voices after the 909, 808, 707, 606, DMX and more, a machine per voice, accents and patterns. |
| [FoMni 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fomni) | [charlesvestal](https://github.com/charlesvestal/fm1-fomni) | A chord harp inspired by the Omnichord: hold a chord, strum the keys. |
| [FORMALFRED 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=formalfred) | [mpancia](https://github.com/mpancia/fmfm) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM1 Foundation 1.0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=foundation) | [Haze Anderson](https://github.com/BridgeTech-Agent-Lab/foundation) | Build polished FM-1 instruments faster with Foundation's responsive accelerating encoders, reusable page families, consistent navigation and LED behavior, and developer diagnostics—built on Charles Vestal's open-source fm1-base. |
| [FractalScope 3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fractalscope) | [bitmat1](https://github.com/bitmat1/FractalScope) | Fractal synthesis: four instruments, one per slot. |
| [FRASIL 3.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=frasil) | [Styves Goupil](https://github.com/styvesgoupil/frasil) | An ambient drone and texture instrument: tap a key to latch a drone, a note or a chord in your key, press to swell it. |
| [FREITAKT 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=freitakt) | [StripedBear](https://github.com/StripedBear/freitakt) | Play the FM-1 like an Elektron box: scenes A/B with a crossfader, parameter slides that glide every machine's notes and knobs, machine locks and free polymeter/polyrhythm up to 1024 steps |
| [Frodhes 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=frodhes) | [Leonardo Mirabal](https://github.com/leonardoMirabal/frodhes) | A Rhodes electric piano, physically modelled, no samples: four piano types, compressor, drive, tremolo or wah, phaser, chorus, delay and reverb, tap tempo, MIDI clock, scales and presets. |
| [FROST-1 0.6-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=frost1) | [DoctorHobel](https://github.com/DoctorHobel/frost-1) | Autoplay black metal generator. |
| [FuMi-1 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=fumi) | [cartesive](https://github.com/cartesive/fumi-1) | Inspired by the Suiko ST-50 shigin conductor: koto and shakuhachi-style tones. |
| [Gabare 0.15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gabare) | [jpa67, on KAWA by Omnipotard](https://github.com/jpa67/Gabare) | KAWA's pocket tracker with 21 synth engines from Skiff, JIANT, SLOOP, Clipper and Guru-600 (P600), 578 factory sounds, a 15-mode arpeggiator, chords, scenes, MIDI by channel, the FM-1's own voices and DX7 banks on the FM track, songs to and from Fm1Studio. |
| [GABBERKIX 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gabberkix) | [Presethead](https://github.com/ejtb76/gabberkix) | A hardcore kick designer: a synthesized 909 through EQ, distortion and hard clippers, with a punch and a sub layer. |
| [GameDude 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gamedude) | [ChanceTheMaker](https://github.com/ChanceTheMaker/gamedude-fm1-smk) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Pocket GammaWave 1.2.1-GW](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gammawave) | [ShadowTune (GammaWave Audio)](https://github.com/fvalente/GammaWave-FM1) | The companion to the GammaWave desktop synth: four industrial distortions, vowel and scream filters, an FFT spectrogram, a four-track tape deck screen and a song generator with 49 genres, trap and drill too. |
| [GARGOYLE 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gargoyle) | [swtdr34mz](https://github.com/swtdr34mz-afk/GARGOYLE) | An 8-bit drone synth in a dungeon: 16 algorithms from the old sound chips (NES, Game Boy, C64, Atari POKEY, AdLib, PC speaker), one knob per parameter (CURSE, HORDE, RUNE, ALCHEMY, an 8-bit echo, TORCH, BITS, AGE), WRATH as a live macro, a GROOVE of chiptune dungeon noises, a monster on every page. |
| [GATOR 0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gator) | [ivanvoid](https://github.com/npi3pak/fm1-gator) | A monophonic macro-oscillator on the open Plaits DSP: all 24 models with harmonics, timbre and morph, an 8-slot mod matrix fed by an envelope, two LFOs, velocity, aftertouch and random, a low-pass gate, and a DRONE mode. |
| [GAZE-1 0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gaze-1) | [sfrey](https://github.com/sfrey/gaze-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [GENER8 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gener8) | [Graham Coulby](https://github.com/gcoulby/gener8-fm1) | Generative music where layout is the patch. |
| [GENO-1 18-pre2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=geno1) | [Cyber Café](https://github.com/cybrcafe/geno-1) | GENO-1 is a Synplant-inspired genetic synth for the FM‑1. |
| [GEOMEUSIC 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=geomeusic) | [jdr377](https://github.com/jdr377/geomeusic) | visual geometric explorative fun for all minds of the ruliad |
| [GHOULBOX 2.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ghoulbox) | [jasonpersinger](https://github.com/jasonpersinger/ghoulbox-fm1-dungeon-synth) | Dungeon synth (a Felucca fork): cathedral reverb and dark drones. |
| [GIO-1 0.3.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gio) | [Guinan](https://github.com/GuinanNo1/fm1-gio) | A generative disco machine after Giorgio Moroder's Munich sound. |
| [GLIDER 0.5.0-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=glider) | [ttreu](https://github.com/ttreu/fm1-glider) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [glitch 2.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=glitch) | [saulofilho](https://github.com/saulofilho/glitch) | GR!MM 3.0 for the M-VAVE FM-1 with a glitch lane: any step of any track can carry a glitch (stutter, reverse, tape stop, crush, chop, throw, drop) with its own chance, so the pattern glitches itself, differently every bar. |
| [GlyphBox: FM-1 Pocket 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=glyphboxfm1pocket) | [NoxBright](https://github.com/NoxBright/GlyphBox-FM-1-Pocket) | An eight-track music tracker for the FM-1. |
| [GM-1 0.6.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gm1) | [Laurent Massy](https://github.com/Bat51/gm-1) | Turns the FM-1 into a General MIDI sound module: MIDI over USB, Bluetooth LE or TRS plays the 128 GM instruments and the drum kit on 16 channels, with 24 voices and a dot-matrix LCD showing every track. |
| [Gnomad 1.0.0-r12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gnomad) | [kpalaniuk](https://github.com/kpalaniuk/gnomad-firmware) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [GOA1 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=goa1) | [fabianv78](https://github.com/fabianv78/goa1) | GOA-1 turns the FM-1 into a Goa trance groovebox: rolling bass, drums and a squelchy acid lead with step editing. |
| [Golana 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=golana) | [Gadlele](https://github.com/Gadlele/Golana) | One analog-style synth laid out like the classic microKORG, with a screen that draws the sound. |
| [Golana DZ Edition 0.1.0-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=golanadz) | [dzwerg](https://github.com/dzwerg/Golana-DZ) | Golana's synth with a sequencer for whole songs: 64 steps a pattern, 32 programs (up to 2,048 steps), a SONGMODE that plays from a first to a last program once or on repeat, and USB MIDI out to sequence other synths. |
| [Golf 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=golf) | [BARNIR](https://github.com/barnierg76/golf-fm1) | A wavetable synthesizer: two oscillators that morph through 130 wavetables, with unison and warps, a ladder filter, a modulation matrix and effects. |
| [GRAIN PIANO 1.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=grainpiano) | [swtdr34mz](https://github.com/swtdr34mz-afk/GRAIN_PIANO) | A granular grand piano: the Salamander grand broken into grains. |
| [GRANULAR-1 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=granular1) | [P#](https://github.com/psharp5/granular-1) | Polyphonic granular synth inspired by the Evil Pet: 12 grains, 8 voices, FX and delay, launch pads, glitch drum machine (clicks, sine pings, noise ticks) that can feed the grains, generative rhythm, formant voice (IT/EN), Asteroids-style display. |
| [GRIDLIGHT 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gridlight) | [pjac1810](https://github.com/pjac1810/gridlight) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [GR!MM 3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=grimm) | [GRiMMBIENT](https://github.com/GRiMMBIENT/grimm) | Dark ambient, dungeon synth and deathdream: four tracks, seven sound sources from VA and 6-op FM to formant voices and physical models, tape, granular freeze and reverbs up to infinite, a 64-step sequencer and song mode. |
| [Groove OS 3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=groove-os) | [Peter Gombos](https://www.groove-os.com/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [GuitChordi 0.1.0-beta.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=guitchordi) | [Stoogs](https://github.com/stoogs/guitchordi) | A chord and string instrument: 16 synthesized sounds, 50 chord styles, editable voicings, guitar tunings, and Freeplay, Strum and Arp modes with partial-chord pulses. |
| [GUP 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gup) | [KMVWILHELM](https://github.com/KMVWILHELM/gup) | Eight instruments, eight or nine variations each, every one with its own animated picture. |
| [Guru-600 1.9.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=guru600) | [Marc Massé](https://github.com/MarcGoudy/guru-600) | Updating from 1.6 or older? Install from the Guru-600 website or GitHub. |
| [GWAAN-1 0.4.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=gwaan1) | [FEDLIC TOKYO](https://github.com/fedlic/fm1-gwaan1) | A generative ambient drone synth that plays itself from power-on: a gliding FM voice, a deep sub drone with slowly changing chord fields, airy noise and distant beacon pings. |
| [h1 0.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=h1) | [Jake Handy](https://github.com/jakehandy/h1) | handy-1 (h1): sixteen instruments, each a full-screen animated picture you play. |
| [HADAL-1 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hadal1) | [Polystellarflow](https://github.com/sparky480v/hadal-1) | Generative dark ambient: drones, demonic and angelic choirs, bells and 135 sound effects that keep changing by themselves across 15 worlds, with 40 melting pictures. |
| [HAKKE 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hakke) | [Daniel Zeug](https://github.com/Lazersnake21/hakke) | A 90s Rotterdam gabber groovebox with techno sounds as an option. |
| [HALATION 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=halation) | [bagelism](https://github.com/sog-maker/halation) | A generative dark synth groovebox: four synth tracks and a drum machine that play by themselves or under your hands, with an ASCII tunnel that bends with your keys and pads. |
| [Harmodin 0.38.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=harmodin) | [Rod001](https://github.com/rod001-cmd/Harmodin) | Chord sequencer and synth. |
| [Haunted FM1 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=haunted-fm1) | [davidpryan](https://github.com/davidpryan/haunted-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [hawk-chua 2.1.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hawkchua) | [plieuwski](https://github.com/Plieuw/hawk-chua) | Noise and modeling synth with GM-style presets (4 banks, 512) and a 4-track tape recorder: each voice a live Chua circuit or noise program, through vactrol gates into resonators and piano, drum, voice, flute, brass, bowed, reed and bird waveguides, with temple, cathedral and mosque reverbs. |
| [Helios 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=helios) | [Filipp D.](https://github.com/starmojo/Helios) | A two-note paraphonic synth for the M-VAVE FM-1, inspired by the Dreadbox Erebus. |
| [HERA 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hera) | [Ben Badio](https://github.com/benbadio/hera-fm1) | A chord groovebox after the Roland J-6: 100 chord sets, 9 phrase styles with 12 variations each and a 64-pattern step sequencer, on a four-voice Juno-style synth from Clipper with chorus, delay and reverb. |
| [Hexagon-78 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hexagon78) | [Flierelier](https://github.com/Flierelier/hexagon78-fm1-boc) | A 6-voice dual-layer Boards of Canada polysynth with 128 presets across 8 banks, 10x10 analog and haunted acoustic engines, VHS and cassette tape degradation, reverse and freeze delays, live tape motor brake, vintage media EQs, and a musical patch randomizer. |
| [Hivegrind FM1 0.27.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hivegrindfm1) | [BestChickCorea](https://github.com/BestChickCorea/hivegrind-fm1) | A drone machine: eight drones of six oscillators, 48 in all. |
| [Hookology 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hookology) | [bendawsonjr](https://github.com/bendawsonjr/hookology) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Hortator 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hortator) | [DeadActive](https://github.com/DeadActive/hortator) | A drum-focused firmware based on Felucca. |
| [Hortator (Bluetooth) 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hortator-bt) | [DEADACTIVE](https://github.com/deadactive/hortator) | Hortator's Bluetooth build: the same eight-track drum machine, plus Bluetooth MIDI for a BLE keyboard or clock, or the M-VAVE SMC-Mixer as a mixer for the eight tracks. |
| [HUE-1 0.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hue1) | [ghaliela](https://github.com/ghaliela/hue-1) | Learn music from zero on the FM-1. |
| [Hungry Travis 2026.11.10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hungrytravis) | [Trust This Mechanism](https://github.com/adamcharleswilsonmusic-code/Hungry-Travis) | A spoon-feeding balance game with a beatless ambient soundtrack and voiced reactions. |
| [HV-303 90s Acid Dream Box 2.2.14-3030](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hv30390saciddreambox) | [Hanz Volt](https://github.com/HanzVolt/HV-303) | HV-303 90s Acid Dream Box: TB-303-style acid synth for the M-VAVE FM-1. |
| [HYDRA 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hydra) | [KOOBCeW](https://github.com/KOOBCeW/hydra) | A library of liquids to layer on drums and synths: 52 scenes of drips, rain, streams, waves, ringing glasses, fizz and mud, each played as a physical gesture in tune with the key. |
| [HYP-1 1.5.83](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hyp1) | [RedtailWorks](https://github.com/RustyPawz/fm1-HYP1) | Hypnotic techno and acid: a breathing pad, a deep drone, a generative 303 line and grain over drums you sequence. |
| [TRIBAL MIKE 1.3.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=hypnotic-mike) | [orion-musica](https://github.com/orion-musica/3310_FM-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [IDMachine PULSE 0.37.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=idmachinepulse) | [Mike Podolak](https://github.com/mikepodolak/IDMachine) | An IDM groovebox and drum synth. |
| [Impressionism 0.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=impressionism) | [darrenjaworski](https://github.com/darrenjaworski/fm-1-impressionism) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [IND-1 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ind-1) | [devrvega](https://github.com/devrvega/IND-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [InfeKt-FM1 1.32.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=infekt) | [J0KERPACK](https://github.com/j0kerpack/InfeKt-FM1) | Beta version. |
| [INSERT COIN 0.10.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=insertcoin) | [swtdr34mz (based on Blop by Obsimo)](https://github.com/swtdr34mz-afk/INSERT_COIN) | A chiptune chord player with an 80s arcade shooter that plays along: game-style chord levels on the black keys, a melody that always fits on the white keys, every key fires your ship. |
| [I/Q TONE 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=iq-tone) | [thegiantsnail](https://github.com/thegiantsnail/iq-tone) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Ison 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ison) | [Akashic Trance Machines](https://github.com/Akashic-Trance-Machines/Ison) | A two-voice drone to sing or play over: a slow swarm of detuned wavetable oscillators and a vowel choir whose singers breathe, each on their own. |
| [J6 1.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=j6) | [JackieAlacrity2373](https://github.com/JackieAlacrity2373/fm1-j6) | A six-voice JUNO-60 style polysynth with chorus, arpeggiator and a 16-step recorder. |
| [Jam Playground 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jam) | [Bob Perry](https://github.com/BunnyOrchard/jam-playground) | Jam Playground plays a new song the moment you turn the FM-1 on. |
| [JamesOS 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jamesos) | [Aaron Grando](https://github.com/aarongrando/jamesos) | A groovebox for the FM-1: three polyphonic synth tracks on 24 Plaits engines (virtual analog, wavetable, two-operator FM, six-operator FM with DX7 banks, granular, physical modelling, speech, chiptune), a four-lane drum kit, a step sequencer and a song arranger, with 128 starting sounds. |
| [JAMTRACK 0.2.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jamtrack) | [PhilipsKnobs](https://github.com/Philip-Bos/jamtrack-fm1) | A backing band to play over: drums, bass, chords and a synth line follow your chords in any key and time signature, in time with a loop pedal. |
| [JAN3000 0.3-alpha](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jan3000) | [JanSchulten](https://github.com/JanSchulten/JAN3000-M-Wave-Firmware) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Jangada 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jangada) | [zednaked](https://github.com/zednaked/jangada) | Superwave analog voices and a modulation matrix. |
| [JAZZBIENT 0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jazzbient) | [sethgraves](https://github.com/sethgraves/fm1-jazz) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [JAZZY 0.1.0-beta.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jazzy) | [Jazzy Rhythmer](https://github.com/jazzyrhythmer/jazzy) | JAZZY turns the FM-1 into a sound exploration instrument with 31 engines and over 1,200 factory sounds. |
| [Jekyll/Hyde 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jekyllhyde) | [Skylark Sound Design](https://github.com/Wonderboy100/jekyll-hyde) | Two monosynths with opposite personalities: smooth, liquid Jekyll, inspired by the Roland SH-101, and gritty, screaming Hyde, inspired by the Korg MS-10. |
| [JIANT FM V10.9.62](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jiant) | [juanjiant-bit](https://github.com/juanjiant-bit/JIANT) | A bio-synthetic groovebox: six tracks drawn as living beings, eight engines (FM6 with Dexed, analog, phase, voice), mutating macros and SLOOP's song mode. |
| [JP-8*10^3_FP 3.2.1-hub](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=jp8103fp) | [VZG](https://github.com/vincenzzograpelli-cell/fm1-fingered-portamento) | A M-vance / JT-80x0 variant for the M-VAVE FM-1. |
| [Juicy 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=juicy) | [Daniel Gilbert](https://github.com/DanielGilbert/Juicy) | A groovebox for jamming, made easy to pick up: drums, bass, an arpeggiator that follows the pad's chords, a pad and a lead, in patterns and a chain. |
| [JUNIPER FM-1 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=juniper-fm-1) | [fergroan-sketch](https://github.com/fergroan-sketch/juniper-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [KALK 0.8.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kalk) | [ShadyBaklawa](https://github.com/ShadyBaklawa/kalk-fm1) | A Limelite-style beat composer on a lime-slice screen: five voices, 8 dark/techno/glitch kits and random kits, patterns and chains, 127 remixes, a gate lane, an XY effect you can record, an animated crusher, tape delay, reverb and a perc that follows your drums' pitch. |
| [KARMA 3.1.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=karma) | [Ariel Muchnik](https://github.com/eatyourgreensstudio-dotcom/karma-fm1) | A four-track groovebox: an acid bass or a Juno-style poly, physical modelling, two dozen synthesis models and a drum synth. |
| [KAWA 0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kawa) | [Omnipotard (Guizmoh)](https://github.com/Guizmoh/Kawa-Tracker-Fm1) | A pocket tracker for any style: six tracks with an engine each (pulse, 4-bit wave, noise, 6-operator FM, drum kit or sample), patterns chained into a song, 32 live effects and tools that write beats for you. |
| [Ketch 0.1-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ketch) | [risseraka](https://github.com/risseraka/fm1-tracker-ketch) | A tracker in the LSDJ / picoTracker / M8 line: song, chain and phrase screens, instruments, effects and a mixer, on the FM-1's own keys and screen. Source link only; not directly playable. |
| [keySTEP ONE 0.5.42](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=keystepone) | [dzwerg](https://github.com/dzwerg/keySTEP-ONE) | A four-track MIDI arranger and controller for the M-VAVE FM-1. |
| [Khoomei 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=khoomei) | [chughes87](https://github.com/chughes87/khoomei-fm1) | Tuvan throat singing: a drone with a sharp whistle that picks out single harmonics. |
| [KickSide SideKick 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kicksidesidekick) | [Kyle Silverstein](https://github.com/kjs4discovery/kicksidesidekick) | Play-along firmware: the band plays drums, bass, harmony and melody, you mute one layer and the screen shows what to play. |
| [KIDBOY 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kidboy) | [WillCMcC](https://github.com/WillCMcC/kidboy-firmware) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [KIFRAME 2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kiframe) | [Kiframe](https://github.com/kiframe/kiframe-fm1) | A pocket groovebox with 16 sounds, six drum pieces and three note tracks: step sequencer with accents, ratchets and chance, eight chained patterns, arpeggiator, one-key chords, effects and eight songs to start from, Jingle Bells among them. |
| [Kitten Synths 2.8-kitten.15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kitten) | [Black Kitten Devices](https://github.com/BlackKittenDevices/Kitten-Synths) | A SLOOP 2.8 groovebox with six tracks playing at once: four synths and two drum kits. |
| [Kitten Rack 1.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kittenrack) | [Black Kitten Devices](https://github.com/BlackKittenDevices/kitten-rack) | A Eurorack-style modular synth: 57 modules (VCOs, a chord VCO with arpeggiator, a Moog-style ladder, a Moog 960-style sequencer that plays your voices, a low pass gate, Turing, Marbles, chaos, effects) patched with cables on the FM-1 itself, a 64-step sequencer with live recording, 33 factory… |
| [KLP Darkvave 0.15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=klpdarkvave) | [Kai Laigo Productions](https://github.com/Kaikani/klp-darkvave) | Seven keys fire seven EBM and darkwave beats, each with its own drum pattern and 16th-note bassline. |
| [KLP Music Bank 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=klpmusicbank) | [Kai Laigo Productions](https://github.com/Kaikani/klp-music-bank) | A band in a box, not a groovebox you program. |
| [KNOTS 0.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=knots) | [jaak-stjaaques](https://github.com/jaak-stjaaques/Knots) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [KO 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ko) | [kosmar](https://github.com/kosmar/ko-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [KOI 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=koi) | [ephemeralwaves](https://github.com/ephemeralwaves/koi-fm1) | Sing into a koi pond and it sings back. |
| [KRATER-KAT Vol. 01 — Day Shift 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kraterkatvol01dayshift) | [AKA Jules](https://github.com/Julian071799/KRATER-KAT) | Day Shift brings eight soul melodies, eight hip-hop drum loops and eight scratches to the FM-1. |
| [KRIECHSTROM 0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kriechstrom) | [Grigorii Bezborodov](https://github.com/Xforsa/kriechstrom) | Dark industrial and EBM on the FM-1. |
| [Kris Jangle 0.18](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=krisjangle) | [w33tSnx](https://github.com/doohinkus/kris-jangle) | Kris Jangle is a Christmas game for the FM-1: it plays the start of a carol and you replay it on the keys, building three notes per level up to the whole song. |
| [KUBYZ BREAKER 1.0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kubyzbreaker) | [fortunto2](https://github.com/fortunto2/kubyz-breaker) | A fork of LOAF BREAKER played on the Bashkir kubyz: real kubyz recordings instead of record breaks, 13 KUBYZ modes from rave to ambient with long pieces, rests and vowel-true swaps, breaks tuned to the reed, kubyz kick styles, break and drum stems over USB. |
| [Kurzhaar, der Basshund 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kurzhaar) | [JazzMasterT](https://github.com/kurzhaar168/kurzhaar) | A monophonic analog-style bass synth with a step sequencer: two oscillators and a sub into a resonant ladder filter, two LFOs, drive and reverb, 16 presets. |
| [K-WASUB 1.2.20b](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=kwasub) | [Omnipotard (Guizmoh)](https://github.com/Guizmoh/K-WASUB_Firmware_for_FM1) | Serum-like synth. |
| [Laboratory 1.0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=laboratory) | [Haze Anderson](https://github.com/BridgeTech-Agent-Lab/foundation-laboratory) | A function generator and two-channel oscilloscope for making and measuring sounds, with USB audio and a four-slot stereo effects test bench. |
| [LANTERN 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lantern) | [Phillip Amend](https://github.com/PhillipAmend/lantern) | A cozy-cyberpunk groovebox: six tracks (synthesized drums and five instruments), eight sections with a song chain, live recording, step painting, chords and an arp. |
| [LATIN ORGAN 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=latin-organ) | [DJ Redacted](https://fm1-redacted-installer.xrhetor.chatgpt.site/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [LAUNCHPARTY 0.3.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=launchparty) | [megagott](https://github.com/megagott/launchparty-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [LCD-4 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lcd-4) | [devrvega](https://github.com/devrvega/LCD-4) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Lezvie 0.21](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lezvie) | [M_Bougrimoff](https://github.com/MaxMaximoff/lezvie) | An acid groovebox for the FM-1 with eight TR-909 drum tracks, two monophonic bass parts, and up to 32 steps per pattern. |
| [Little Guys 1.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=littleguys) | [t. griffiths](https://github.com/theymightbe/little-guys) | Part virtual pet, part music maker, part beautiful nonsense. |
| [LIVEnPERF 2.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=livenperf) | [Jimmhy Araya](https://github.com/jimmhyaraya/livenperf) | Sound first: your keyboard, ready for the stage. |
| [LOAF BREAKER 0.9.137](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=loafbreaker) | [FLEXOR](https://github.com/FLEXOR-R/loaf-breaker) | A hardcore kick synthesizer powerhouse (gabber, terror, speedcore) and a breakbeat and loop chopper (based on CHOPPAH): twenty kicks with distortion, sliced breaks and your own loops, effects, drums, songs with drops, a BEGINNER mode, a VST. |
| [LoFM-1 0.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lofm1) | [Stephen Cummins](https://github.com/stephencummins/fm1-lofm) | A lofi record player. |
| [Looching 2026 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=looching-2026) | [rev3rend](https://github.com/rev3rend/looching2026) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [LOOM-8 0.43](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=loom) | [Charles Vestal](https://github.com/charlesvestal/fm1-loom) | A groovebox inspired by the OP-XY: eight tracks on nine engines, step tricks and locks, weave, a conductor and throws. |
| [Loom FM-1 1.8.9.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=loomfm1) | [Co-oscillator](https://github.com/Co-oscillator/Loom-FM-1) | Five-track groovebox for the M-VAVE FM-1: 14 synth and sampler engines, a 64-step sequencer with chords, arpeggio and song chains. |
| [LOOPHEADS 0.1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=loopheads) | [Jaak St-Jaaques](https://github.com/jaak-stjaaques/LOOPHEADS-public) | A four-tape looper and physical-modeling synth for the FM-1. |
| [Lowrey FM 1.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lowreyfmv11) | [dialAdrone](https://github.com/dialAdrone/Lowrey-FM-v-1.0) | A Lowrey home-organ firmware: three organ banks, a wavetable bank, a Pocket Piano bank and OMNI, an Omnichord with a strum plate, plus a rhythm unit with built-in beats, a Volca-style drum sequencer and an automatic bass. |
| [L/RRY 0.3.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lrry) | [OSCILL/R](https://github.com/oscillr/LRRY) | A stereo-field morphing synth. |
| [LSDJ Burrito 0.9.97](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lsdjburrito) | [Dreamy_bacon](https://github.com/dreamsofbacon/lsdj-burrito-src) | Little Sound Dj, the Game Boy tracker, on the FM-1: played from its keys and knobs, with per-channel filters, drive, lo-fi and an LFO, a shared echo, reverb and compressor, MIDI sync and colour themes. |
| [LUCID TAPE 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lucidtape) | [PonkFM](https://github.com/PonkFM/lucid-tape) | A dream-tape sampler. |
| [LUMEN 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=lumen) | [NOCTIS](https://github.com/tronciraffaele-ops/lumen-fm1) | Drones, minimal loops and acid: a fork of FRASIL with a lighter drum engine, acid sounds on every track, an arpeggiator on the LEAD, minimalist arpeggio modes and drum patterns, wood and tribal kits, and EVOLVE and CHAOS on every line. |
| [LUOGU 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=luogu) | [Reytian](https://github.com/Reytian/fm1-luogu) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [LUXR 2026.12.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=luxr) | [HOLODECK AUDIOTOOLS](https://github.com/orbitator/LUXR) | An LXR-style drum machine: eight sounds, each a synth and a sample layer, with drive, delay, reverb, filter, compressor and limiter. |
| [M-WORM 1.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=m-worm) | [RAWJUNGLE](https://github.com/RAWJUNGLE/M-WORM) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM-1 Macropad Patch 2.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=macropad-patch) | [smememe](https://github.com/smememe/fm1-macropad-patch) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Maestro 0.32](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=maestro) | [node56](https://github.com/node56/fm1-maestro) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Makohai 1.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=makohai) | [delirioux](https://github.com/delirioux/makohai) | A generative groovebox in the style of early-90s PC tracker music. |
| [MAKU 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=maku) | [okumurari](https://github.com/okumurari2/maku) | An ambience machine for DJ interludes: switch it on and a random world in key plays, four parts, buttons that are verbs, and the worlds you like breed new ones. |
| [Manifold 1.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=manifold) | [stets43](https://github.com/stets43/Manifold) | Generative just-intonation firmware for the FM-1. |
| [Manta 1.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=manta) | [delirioux](https://github.com/delirioux/manta) | Generative Latin grooves for the FM-1: a band on the clave in twelve styles, from salsa and mambo to bolero, bossa and tango, with sampled percussion, piano, brass, sax, violins and double bass. |
| [Mario Texture's GRANA 2.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mario-texture-s-grana) | [mongio](https://github.com/mongio/grana-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Timelag Accumulator 1.27](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mariotronics) | [mongio](https://github.com/mongio/Time-Lag-Accumulator-FM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [MASIF 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=masif) | [thecemeterygates](https://github.com/thecemeterygates/masif-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Matrix 6000 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=matrix6000) | [Conte Audio Lab](https://github.com/fredconte-code/matrix-6000) | A six-voice synth after the Oberheim Matrix-1000: its own operating system or your OS ROM, the CEM3396 voices and the modulation matrix, 100 sounds of its own, arpeggiator, sequencer, chord mode and Ableton Link. |
| [Matryoshka 1.45.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=matryoshka) | [michael glaviano](https://github.com/glvno/matryoshka) | A modular synth for the FM-1: 30 factory patches built from nested modules, from classic polysynths to drum machines, each played with four knobs per page, plus a step sequencer with patterns and songs. |
| [MB-1 0.25.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mb1) | [Leonardo Lopez Chavira](https://github.com/leonardolopezchavira/minibrute-fm1) | An aggressive monophonic virtual analog synth after the Arturia MiniBrute: Ultrasaw, PWM square, Metalizer triangle, sub and noise into a resonant multimode filter with Brute Factor. |
| [MC-1 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mc1) | [dspaudio](https://github.com/dspaudio/mc-1) | An original four-part groovebox with a 1990s workflow: three melodic parts and a 16-lane drum part, 128 melodic presets, eight drum kits, song arrangement, an arpeggiator and recorded knob moves. |
| [MDMA 1.2.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mdma) | [mdmarinato](https://github.com/mdmarinato/MDMA) | Performance firmware for FM-1 with built-in Wi-Fi, Bluetooth, live radio, sampling, and FM Reader accessibility |
| [MEDIEVAL MONSTERS SOUNDS 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=medievalmonsterssounds) | [saulofilho](https://github.com/saulofilho/medieval-monsters-sounds) | A medieval bestiary groovebox: the monsters in an illuminated book's margins play a shawm, a hurdy-gurdy, a psaltery, bells, a tabor and a Latin chant. |
| [Melisma 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=melisma) | [joelio](https://github.com/joelio/melisma-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [mellodron 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mellodron) | [eduskii](https://github.com/eduskii/mellodron) | A tape-inspired ambient instrument for the M-VAVE FM-1. |
| [Melodee 1.6.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=melodee) | [keremimo](https://github.com/keremimo/melodee) | Total playing pleasure, far beyond Felucca: recording without quantize, microtonal scales, a Casio CZ-1, a bit-by-bit Dexed, scale modes made for an MPC Sample as its companion. |
| [MemCard 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=memcard) | [alb-bis](https://github.com/alb-bis/MemCard) | An ambient jungle machine for the FM-1: dreamy PS1-style pads, chopped breaks and synth bass. |
| [METRONOME 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=metronome) | [Da-Wei Lee](https://github.com/daviddwlee84/fm1-metronome) | A stage metronome: 16 songs on the white keys, each with its own tempo, meter, pattern and sound, switched at the next bar. |
| [FM-1 MIDI Processor 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=midi-processor) | [MidiHax](https://github.com/MidiHax/fm1-midi-processor) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [MIDIMON 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=midimon) | [ignis32](https://github.com/ignis32/midimonitor_fm1) | A MIDI monitor for USB, the TRS jack and Bluetooth (as device and host at once): hex or words, filters, stats. |
| [Mighty Arcade 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mightyarcade) | [Moby Pixel](https://github.com/NickCulbertson/FM1-Mighty-Arcade) | Mighty Arcade is 18 music-making games each built around a generative sequencer. |
| [Mighty Arp 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mightyarp) | [Moby Pixel](https://github.com/NickCulbertson/FM1-Mighty-Arp) | Mighty Arp, from the creator of Mighty Synth Sampler, is a 4-op FM/subtractive synth built around a chance arpeggiator. |
| [Miku-FM 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mikufm) | [Michael Perry](https://github.com/MichaelAPerry/MIKU-FM1) | A singing songwriter: a pixel singer sings your songs in Japanese and English, consonants and all, over FM chords, bass and drums. |
| [MIN-1 0.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=min1) | [Reytian](https://github.com/Reytian/fm1-min1) | A tiny minimalist ensemble after Philip Glass: it starts playing when you switch on, you join whenever you like. |
| [Mini-Vision 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mini-vision) | [eldontyrellcorp](https://github.com/eldontyrellcorp/Mini-Vision) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Mini-Grain 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=minigrain) | [eldontyrellcorp](https://github.com/eldontyrellcorp/Mini-Grain) | A granular synth on your FM-1: two polyphonic granular parts plus a drone and a pad, each with a filter, two LFOs and its own step sequencer, into a shared ping-pong delay and plate reverb. |
| [Mini-Ju08 08-1.00](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=miniju08) | [Stephane Schmitz](https://github.com/eldontyrellcorp/Mini-Ju08) | A Jupiter-8 style synthesizer for the M-VAVE FM-1 (both hardware versions). |
| [Mini-Tone 1.0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=minitone) | [Stéphane Schmitz](https://github.com/eldontyrellcorp/Mini-Tone) | Felucca with six tracks and new engines: SID, Braids' 48 models, a TB-303 and engines after Elektron's Analog Four, SY Chip and Digitone 2, a ping-pong delay and a new reverb. |
| [MINO-LAB 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=minolab) | [Chewie](https://github.com/salamattder/mino-lab) | A generative synth in a maze, inspired by Moog's Labyrinth. |
| [MNM-1 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mnm1) | [Veff](https://github.com/galfaroth/mnm1) | Six monophonic tracks of synth and FX machines, pages of eight knobs, a filter and a tape delay on every track, three LFOs a track, parameter locks and slides. |
| [Mocky 0.9.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mocky) | [Charles Vestal](https://github.com/charlesvestal/fm1-mocky) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [MODELAR 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modelar) | [Hirakos](https://github.com/hirakos999/MODELAR) | A semi-modular drone synth played like a Kaoss Pad: four oscillators modulating each other through eight routings, and keys that move a cursor on an XY pad instead of playing notes: white keys are points, black keys gestures. |
| [Modular-1 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modular1) | [WiggisModular](https://github.com/wiggismodular/modular-1) | A patchable synth after the Nord Modular: build patches from modules and cables in a browser editor, send them over USB, switch patches and modules on the device, tweak them with the knobs and play them through a scale arpeggiator. |
| [Modular Compagnon FM-1 0.9.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modularcompagnonfm1) | [Alexis Arakis (Bungle Society)](https://github.com/bunglesociety/modular-compagnon-fm1) | Modular Compagnon on the FM-1: sixteen sounds from the Modular Town plugin, an arpeggiator that follows your DAW, a gliding echo, a tape that keeps your sketches, and a little companion living in the screen: a black cat, a fox, a robot or a goldfish. |
| [Modular Koi 0.1.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modularkoi) | [Alexis Arakis (Bungle Society)](https://github.com/bunglesociety/modular-koi) | Modular Koi turns the FM-1 into a steel tongue drum played with your thumbs, held like a handheld console. |
| [Modular Landscape 0.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modularlandscape) | [Alexis Arakis (Bungle Society)](https://github.com/bunglesociety/modular-landscape) | Modular Landscape turns the FM-1 into a bowed folk guitar, recorded by the composer for this instrument, with effects made for film music: sustain, breath, an octave below, a drone, distance, a mute, an echo. |
| [Modular One 0.5.9-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=modularone) | [Alexis Arakis (Bungle Society)](https://github.com/bunglesociety/modular-one) | Modular One turns the FM-1 into a small film-scoring instrument: the sounds of the Modular Town plugin, a Game Boy green screen with a town that lives by day and night, a tape recorder with a sketchbook that keeps what you play, and a MIDI player. |
| [MONK-1 0.10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=monk) | [Charles Vestal](https://github.com/charlesvestal/fm1-monk) | Twelve singers, from Jerry the monk to Snider the punk, each in its own voice: MonkSynth's formant voices, played with velocity and pressure from the FM-1's own keys. |
| [MONO2K 1.13](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mono2k) | [Iñigo Hernandez](https://github.com/InigoHernandez/mono2k) | Six mono machines in the spirit of Elektron's Monomachine: FM, superwaves, wavetables, a SID, a voice and four drum synths, one per track. |
| [Monodrone 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=monodrone) | [Michael Monoeater](https://github.com/monoeater/FM-1_Monodrone) | A performance oriented drone instrument: four layers of held chords on twelve engines into dirt, filter, tape delay and reverb. |
| [Monohull 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=monohull) | [Mark White](https://github.com/markterm/monohull) | A monosynth: one voice with analogue-modelled oscillators and five filters (ladder, diode ladder, OTA, Sallen-Key, state-variable), unison, chorus, delay and reverb, and 14 presets. |
| [MONSUN 0.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=monsun) | [swtdr34mz](https://github.com/swtdr34mz-afk/MONSUN) | A mono synth after the Dreadbox Typhon: a WAVE knob that fades through oscillator combinations up to FM, a 24 dB ladder filter, three modulators with several destinations each, distortion, chorus/ensemble/flanger, delay and reverbs, a 32-step sequencer and STORM for width. |
| [Moondaw 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=moondaw) | [jaeggerr](https://github.com/jaeggerr/moondaw-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [MOONSUITE 2.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=moonsuite) | [Projeto Primata](https://github.com/guilhermeprimata/moonsuite) | 4-in-1 unified groovebox firmware for M-VAVE FM-1: MoonAcid (303 + Rave), MoonLoFi (Tape Chill), MoonDrum (11-track Drum), and MoonHop (Golden Era) with an animated 2x2 mascot launcher, hot-swap via HOME+GLO hold (500ms), and isolated persistent Flash partitions. |
| [MOPE-1 0.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mope1) | [slothpallas](https://github.com/slothpallas/mope-1) | A sad wavetable synth played by a pixel blob in a rainy room: its eyes are the filter, its mouth the envelope, its tears the delay. |
| [MORPHEUS 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=morpheus) | [Ben Badio](https://github.com/benbadio/morpheus-fm1) | A pattern sequencer after Reason's Matrix: up to four channels of MIDI sequence data out, and a few voices built in to build the patterns with. |
| [MORSE 0.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=morse) | [Da-Wei Lee](https://github.com/daviddwlee84/fm1-morse) | Learn and use Morse code: key on the piano keys (straight key or iambic paddles) and read what you sent, drill short and long presses, learn by sound with flash cards, hear endless practice, type letters and CW phrases. |
| [MOSS-1 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=moss1) | [Theo Wecker](https://github.com/theowecker/fm1-moss) | Ambient firmware: lofi chords, nature scenes and generative pads and bells, each with its own pixel picture. |
| [M-PYRE 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mpyre) | [History Of Sky](https://github.com/HistoryOfSky/m-pyre) | A riffbox for rock and metal: real guitar, bass and drum samples, an amp engine with cabinet IRs, pedals and guitar effects, plus all of SLOOP's synth engines. |
| [MT-40X 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mt-40x) | [altessproduction](https://github.com/altessproduction/MT-4OX) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [MTvave-32 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mtvave32) | [dani the alien](https://github.com/dani-the-alien/MTvave-32) | An MT-32-flavoured sound module for DOS games. |
| [MUCKE FM 0.8.43](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=muckefm) | [Marc Van Nuffel](https://github.com/marcvannuffel/MuckeFM) | Five classics rebuilt, nothing sampled: two basses, percussion, a drum kit, a 70s string machine. |
| [Mumble 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mumble) | [Kiryl Dziamura](https://github.com/kdziamura/fm1-mumble) | Eight retro-game characters sing a line you type, a syllable a key, as a choir on chords, each with their own voice and a pixel face built from it. |
| [MuseFM 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=musefm) | [Lisandro Carnielli, MD](https://github.com/DisruptiveEye/MuseFM) | MuseFM turns the M-VAVE FM-1 into a standalone generative FM instrument driven directly by a Muse 2 headband over Bluetooth LE—no phone or computer required. |
| [Mutable Dreams 2.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mutable) | [Kid Bunka](https://github.com/kidbee85-beep/mutable-dreams) | A generative instrument after a small modular setup: six interchangeable tracks on eight engines (selected Plaits algorithms, Rings' modal resonator, a Choir of its own), 64 Biomes, Euclidean rhythms with probability, four macros and a granular bus. |
| [JT-80x0 4.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mvance) | [Kris (bk40-home)](https://github.com/bk40-home/M-vance) | A JP-8000/8080-style virtual analog on twelve voices: the JT-8000 engine ported to the FM-1, with Super Saw, the JP filter, multi-effects, delay, a plate reverb, an arpeggiator and 64 programs, every knob on the JP-8080's own MIDI CCs. |
| [mvane yard 0.20](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mvaneyard) | [Enkerli](https://github.com/Enkerli/mvane-yard) | Chords from any of 4096 pitch-class sets, qualities latched on the black keys as on Coral Flower; always recording, so a phrase becomes a recording after the fact, to loop, overdub and move to any scale; an arpeggiator with rhythms; expressive sounds, its own light synth, Vane's reed model… |
| [M-VAVE stock firmware V15](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mvave-v15) | [M-VAVE](https://github.com/m-vave/fm1_open) | Official V15 recovery image from the FM1 Open SDK. |
| [M-Vsynth2 1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mvsynth2) | [Kris (bk40-home)](https://github.com/bk40-home/M-Vsynth2) | Synth2, the open-source recreation of Synth1, on eight voices across both cores: two oscillators and a sub, five filters (LPDL among them), two LFOs, distortions and phasers, EQ, delay, chorus and Synth1's arpeggiator. |
| [MYCELIUM 1.0-test](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=mycelium) | [Mandalars](https://github.com/megagott/mycelium-fm1) | Forest, Psytrance, Goa and Hitech grooves, built on Felucca and SLOOP: original drums and icons and four factory songs. Source link only; not directly playable. |
| [NACHTFAHRT 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nachtfahrt) | [Cranky Man](https://github.com/FartyPants/fm1-nachtfahrt) | Generative 1970s Berlin School: two sequencers drift against each other over a drone, in eight endless pieces. |
| [NAIWAN 91 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=naiwan-91) | [superposition](https://github.com/superposition/91) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Nano Freak 3.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nanofreak) | [Virus Installer](https://github.com/Virusiinstaller/nano-freak-fm1) | A Freak-style paraphonic synth for the FM-1: digital oscillator engines, a ladder filter, two LFOs, a mod matrix, an arpeggiator and sequencer with Chance and Impress, FX and a stereo widener. |
| [Nauclerus 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nauclerus) | [Mr. Roboto](https://github.com/Mr-Roboto/nauclerus) | An eight-track groovebox for the M-VAVE FM-1 with classic drum models, up to two 303-style ACID bass voices, 64-step patterns, ORB Remix and TB-3PO generation, Grids, motion recording, parameter locks, LFOs and delay. |
| [NCC – Novation Circuit Companion 0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nccnovationcircuitcompan) | [Fenderberg](https://github.com/fenderberg/fm1-nc-companion) | Turns the FM-1 into a two-part synth for the Novation Circuit Tracks: parts L and R follow MIDI 1 and 2 on split outputs, played from the Circuit's knobs. |
| [ND-07 // MONOLITH 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nd07monolith) | [Ricardo Cervantes](https://github.com/richcer87/ND07-MONOLITH-FM-1) | A pocket sound-design station for game audio. |
| [NEON 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=neon) | [Neon Summers](https://github.com/LotionOnTheSkin/NEON) | A synthwave groovebox: Juno pads, supersaw leads, pulsing basses and 80s drum machines. |
| [NEURAL JOHNNY 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=neural-johnny) | [orion-musica](https://github.com/orion-musica/NEURAL-JOHNNY-FM-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Niagara Drift 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=niagara) | [evanyerburgh](https://github.com/evanyerburgh/niagara-drift) | A drone synth: two drifting virtual-analog drones, each with its own part, swells, LFOs, effects and a sequencer. |
| [NIGHTFALL 0.1.0-green2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nightfall) | [SylarPu-X](https://github.com/SylarPu-X/nightfall-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [NIMB-101 0.1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nimb101) | [Tower0fSilence](https://github.com/Tower0fSilence/NIMB-101) | Pocket-sized no-input mixing board: four channels, each with 4 effect slots (101 effects to choose from) and a 4x4 monitor matrix. |
| [NJA TACK 6.28-rc5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nja-tack) | [NjamesZ](https://github.com/NjamesZ/nja-tack-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [No Man Sky FM 0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nmsfm) | [Hericdk](https://github.com/hericdk/nomanskyFM) | A space adventure while you make music, built on SLOOP 2.7.1: fly between planets with two knobs, land, mine, fight sentinels and warp between stars, every SLOOP screen floating over the game. |
| [NOCLIP 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=noclip) | [isaacdemeers](https://github.com/isaacdemeers/noclip) | NOCLIP turns the FM-1 into a 23-engine synth with 407 sounds. |
| [NOCT 0.9.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=noct-fm) | [Joolo09](https://github.com/Joolo09/noct-fm) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [NOEL-1 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=noel1) | [fabianv78](https://github.com/fabianv78/noel1) | Thirty-three Christmas carols, thirteen of them German, with melody and accompaniment. |
| [Noeulim 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=noeulim) | [Uendeligh](https://github.com/Uendeligh/noeulim-fm1-source) | Six ink-wash landscapes make ambient music as they move. |
| [NOIZ DEMONS 666](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=noizdemons) | [SPIKE the Percussionist](https://github.com/SPIKE-the-Percussionist/noiz_demons) | Felucca with randomization as a ritual: every new sound summons one of 30 demons of the Ars Goetia, its sigil takes the screen and its rank decides how wild the sound gets. |
| [NRDLR / The Nerdler 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nrdlr) | [Haze Anderson](https://github.com/BridgeTech-Agent-Lab/nrdlr) | A generative drone synthesizer for the M-VAVE FM-1. |
| [NULL CHANNEL 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nullchannel) | [hacha](https://github.com/hacha/nullchannel) | A generative vaporwave firmware: a television left on late at night. |
| [nullwave fm1 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nullwavefm1) | [nullwave](https://github.com/nullwave-cc/fm1) | Six equal channels, no fixed drum track: two kits, six synths or any mix. |
| [NU//METAL SKRATCHMASTER PRO 3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=numetal-skratchmaster-pro) | [mhellar](https://github.com/mhellar/numetal-skratchmaster-pro-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [NYMA 2.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=nyma) | [Tentacle](https://github.com/Tentacletunes/nyma) | A drone-powered ambient machine with 20 evolving moods and 4 voices. |
| [OberVave 4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=obervave) | [zvenson](https://github.com/zvenson/obervave) | An 8-voice analog-style poly in the spirit of the classic American polys of 1979-84: two oscillators a voice, sync, cross-mod, a 12 / 24 dB filter with a SEM-style morph, an arpeggiator with hold, chorus, ping-pong delay and a plate reverb. |
| [Obscura Line 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=obscuraline) | [MammothCheese](https://github.com/MammothCheese/obscuraline) | A mysterious train adventure built around the FM-1's keys, knobs and sound engine, blending driving, mechanical puzzles, synth jams and rhythm games. |
| [ObsSynth FM-1 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=obssynthfm1) | [Orian Beltrame](https://github.com/orianbsilva/obssynth-fm1) | A four-voice synthesizer: two oscillators per voice, each STD (8 waves), SUPER (7 detuned saws, squares, triangles or sines), WT or GRAIN; a 12/24 dB multimode filter, two ADSRs, two LFOs, unison, delay, reverb and chorus. |
| [OCA-1 0.9.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=oca-1) | [charlesvestal](https://github.com/charlesvestal/fm1-ocarina) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [OCTODRONE 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=octodrone) | [pjac1810](https://github.com/pjac1810/octodrone) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [OFFWORLD 0.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=offworld) | [swtdr34mz](https://github.com/swtdr34mz-afk/OFFWORLD) | A drone synth in the spirit of 80s sci-fi film scores: colossal brass, endless reverb, rain on neon. |
| [OG Synth 3.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ogsynth) | [Mike Johnson Beats](https://github.com/mikejohnsonbeats/OG-Synth-source) | A synth firmware for sound design: 20 engines (FM, VA, wavetable, vector, phase distortion, physical modelling, formant, sampler, drums), 30 effects, 4 tracks at once, arpeggiator, sequencer and MIDI learn. |
| [Ombak 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ombak) | [Lunar Eclipse Forge](https://github.com/MadMooneyham/Ombak) | A shimmering bronze ensemble from Bali and Java that plays itself the moment you switch on. |
| [OP dream 1.2.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=opdream) | [James](https://github.com/bertrandhustle2/skiff) | An OP-1-style workflow for the FM-1: play, record and layer full songs on 6 tracks in real time, with no quantizing, plus a step sequencer. |
| [OpenIFW 0.4.7-rc18](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=openifw) | [rcell233](https://github.com/rcell233/OpenIFW-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [OpenVALive 0.3.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=openvalive) | [Tom-Rfid](https://github.com/Tom-Rfid/OpenVALive_FM-1) | A live-first instrument: four synth and drum tracks with their own loops, recorded bar line to bar line (LOOP REC, GRAB, PUNCH, overdub), motion lanes for the knobs, undo, scenes and Morph, hold-to-play effects, and a Creative Engine that mutates, humanizes, fills or simplifies what you played. |
| [OPLBend Tracker 0.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=oplbendtracker) | [Audren](https://github.com/AudrenThibault/OPLBend-Tracker) | An LSDJ-style tracker on an OPL3-style FM engine, with 2,103 presets. |
| [OPLBOX 0.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=oplbox) | [LXXero](https://github.com/LXXero/oplbox) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [OPN-1 2.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=opn1) | [putchdev](https://github.com/putchdev/opn-1) | The Sega Genesis / Mega Drive's Yamaha YM2612: six channels of 4-operator FM. |
| [Optimist 0.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=optimist) | [w0ts](https://github.com/w0ts/optimist) | A synth and groove platform from SLOOP and Felucca: 14 synth engines (analog, FM6, Plaits, Juno, CZ, Prophet, CS-80, acid and more), 909 and 808 drums, and a sequencer with grid, Euclid and LFO generators. |
| [OPX 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=opx) | [thomasgregorymarsden-code](https://github.com/thomasgregorymarsden-code/Felucca-opx) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [OPX Solo 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=opx-solo) | [thomasgregorymarsden-code](https://github.com/thomasgregorymarsden-code/Felucca-opx) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ORBIT 1.0.1B](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=orbit) | [dspaudio](https://github.com/dspaudio/orbit) | A four-track groovebox based on SLOOP: three synth parts and a drum machine, an event tape to rearrange them, OP-1-inspired screens. |
| [ORBITA 2.0.16](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=orbita) | [Polaris Sound Lab](https://github.com/drophlex/ORBITA) | A generative FM instrument: three voices play interlocking euclidean rhythms while the screen draws their orbits live as Lissajous figures, polar roses and epicycles. |
| [OrganVave 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=organvave) | [Ruppert](https://github.com/ruppert/organvave) | A Hammond B3 emulation for the FM-1 and SMK-37. |
| [OrGigs 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=orgigs) | [Bobo](https://github.com/orgelbobo/orgigs) | It's an organ. |
| [orrery 1.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=orrery) | [Mikato](https://github.com/itsmikato/orrery) | Watch six operators move as you play. |
| [Overfall FM 0.7.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=overfallfm) | [delirioux](https://github.com/delirioux/overfall-fm) | A live groovebox for the FM-1, a smaller Overfall: build a groove track by track, the composer writes each part when you ask, edit steps live on the keys, save patterns and chain them into a song. |
| [Oxide 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=oxide) | [Oxide](https://github.com/toonvank/fm1-oxide) | Two tape loops that slowly forget what you played. |
| [PALEOTONE 2.8.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=paleotone) | [fantasmoslam](https://github.com/fantasmoslam/Paleotone) | Prehistoric synth firmware on the SLOOP groovebox: six tracks, SAURUS calls from twenty creatures, ROAR drones and war drums, 200+ sounds with dinosaur and western names in a sound browser, twelve ready-made sets, a demo song. |
| [PaperLagoon 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=paperlagoon) | [hacha](https://github.com/hacha/paperlagoon) | A generative ambient firmware. |
| [Patchwerk 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=patchwerk) | [Matt Kuebrich](https://github.com/MattKuebrich/patchwerk) | A modular synth for the FM-1. |
| [Penumbra 1.14](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=penumbra) | [Lunar Eclipse Forge](https://github.com/MadMooneyham/Penumbra) | An ambient space-drone synth that plays itself until you do. |
| [Percolator 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=percolator) | [rev3rend](https://github.com/rev3rend/percolator) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [PERF-1 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=perf1) | [deamonSLINKY](https://github.com/deamonSLINKY/PERF-1) | A groovebox that plays itself while you steer it: 22 genres and 220 pieces that play like tracks, with builds, breakdowns and fills. |
| [PERILCROSSER 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=perilcrosser) | [PerilCrosser](https://github.com/PerilCrosser/perilcrosser-fm1) | Piano practice on the FM-1: scales, arpeggios and left-hand progressions with printed fingering, an endless Scale Flow staff in nine patterns, a live Chord ID, key lights and a judge that teaches. |
| [PETAL 0.8.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=petal) | [Christian Lunn](https://github.com/killerboof/petal-fm1) | An Ableton Live controller: PLAY and REC run Live's transport, the knobs follow the selected device, tracks and scenes step and launch, key and tempo stay in sync. |
| [Phosphor FM 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=phosphorfm) | [Perplex On](https://github.com/PerplexOn/phosphor-fm) | A VIDEO synthesizer: no sound of its own, only pictures. |
| [Phreak 0.9.216](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=phreak) | [Phreak-o-Mat](https://github.com/Phreak-o-Mat/Phreak) | Dub techno and drum machine firmware: stabs, chord and metal voices, an eight-lane drum rack with its own machines and step locks, a chord generator, dub delay and three LFOs. |
| [PIGEON 0.5.0-beta.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pigeon) | [The Shrimp Blimp](https://github.com/TheShrimpBlimp/pigeon) | An old-school hip-hop and house sampler after the SP-404 and the PO-33: two song samples and a 16-pad kit, up to 32 chops a song, a 64-step sequencer, patterns and a song arrangement. |
| [PIKOVIBE 4.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pikovibe) | [Evan](https://github.com/ewlusky/pikovibe-fm1) | A break machine you play with a ghost, after the Pikocore XL. |
| [PING OS-1 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pingos1) | [PING AUDIO](https://github.com/PINGAUDIO/PING-OS-1) | A rhythm synthesis groovebox: 69 synthesized drum and synth models (59 original), a deep sequencer with locks, ties, probability, cycles and ratchets, plus 23 chainable effects. |
| [Pink Trombone 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pink-trombone) | [stefanolofsson](https://github.com/stefanolofsson/pinktrombone-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Piterfly 1.2.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=piterfly) | [Piotr Woźniak](https://github.com/piotrwozniak/piterfly) | A groovebox OS for M-VAVE FM-1, built on SLOOP and Felucca: six synths plus two independent drum tracks, 24 patterns, 128 SONG positions and up to eight named songs in 352 KiB shared storage. |
| [πToresQ 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pitoresq) | [Timo. M](https://github.com/timomacquis/piToresQ-FM1-Public) | A drum machine: eight synthesized drum voices, a 16-step sequencer with 12 patterns per kit, reverb and delay. |
| [PLAYA 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=playa) | [JFS](https://github.com/juan-ms2lab/playa) | A performance firmware built on Optimist: two synth layers on one keyboard (layer, split, blend or single), drums with a simple step sequencer, send effects, Bluetooth MIDI keyboards, and one easy to read screen with knobs 1-4 to edit all parameters. |
| [PlayLoop FM 2.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=playloopfm) | [Perplex On](https://github.com/PerplexOn/playloop-fm) | A drum machine with 4 tracks of 16 steps, 48 built-in sounds and a synth editor, 16 punch-in effects, an LFO page, a humanize and random pattern generator, patterns and song mode. |
| [Playroom 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=playroom) | [Brian Greenbaum](https://github.com/BrianGreenbaum/fm-1-playroom) | A kid-friendly toy box with paper cut-out art: 16 animals, 12 instruments, 8 drum kits, 9 vehicles and 6 sea creatures. |
| [Plissken 0.32](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=plissken) | [OscarDad](https://github.com/dustekin/plissken) | A seven-part FM-1 soundtrack sketch: play Juno-style synth, piano, Pro One-style synth, guitar, bass and LM-1 drums, with CS-50 and CS-80-inspired sounds, chord modes and phrase recording. |
| [PLUMB 0.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=plumb) | [jaak-stjaaques](https://github.com/jaak-stjaaques/Plumb) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Pocket 0.43](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pocket) | [chalybion37](https://github.com/chalybion37/fm1-pocket) | A generative drummer with 26 styles and six original kits. |
| [Pocket Band 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pocketband) | [elpabl0](https://github.com/elpabl0/pocketband) | A band in your FM-1. |
| [Polly 0.6.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=polly) | [charlesvestal](https://github.com/charlesvestal/fm1-polly) | A pocket arranger after the Yamaha QY70: pick a style, play a chord and a band of eight follows, with General MIDI sounds. |
| [POLY5 1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=poly5) | [B. Danos](https://github.com/questron5000/poly5) | Five synths in one. |
| [Porchlight 0.6.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=porchlight) | [Andrew Manuilov](https://github.com/andreashxc/porchlight) | An emo band in your hand. |
| [PRISM (inspired by ALM MCO MkII) 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=prism) | [oasi instruments](https://github.com/shipbuilding/prism-fm1) | One key plays a whole chord, with delay, reverb or shimmer on top. |
| [PROBLEM 6 1.8.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=prophet67) | [swtdr34mz](https://github.com/swtdr34mz-afk/PROBLEM-6) | A 7-voice analogue-style polysynth in the spirit of the classic American analogue polys: two oscillators with continuously variable shape, hard sync and a sub-octave, a high-pass into a self-oscillating 4-pole low-pass, the classic POLY MOD, VINTAGE voice character (SELECT), VOICE SPREAD… |
| [Prysm 1.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=prysm) | [NicholasPratt](https://github.com/NicholasPratt/Prysm) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [PT/FM 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ptfm) | [hitosu](https://github.com/hitosu/ptfm) | A tracker: patterns up to 16 tracks wide play DX7 FM, Juno-106, TB-303 and chip synths, samples and FUSION (a chord, layer or kit on a key), 16 voices. |
| [PULHRA 1.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pulhra) | [646timur-cell](https://github.com/646timur-cell/pulhra_main) | A minimal Elektron-style groovebox: four tracks, patterns in banks A to E, parameter locks, trig conditions, chains, an arpeggiator per track and per-pattern kits on the MONOFM sound core. |
| [PULSAR 1.8.2-pz3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pulsar) | [Polaris Sound Lab](https://github.com/drophlex/pulsar-fm1) | A drum machine for broken beats: real CC0 breaks, chopped and pitched to the tempo, two drum kits, 19 styles and 18 scenes from PULSAR's own generator, scenes A-D on the bar, an AUTO arrangement, 11 one-key tricks you can record, memory slots A-D, MIDI out and USB clock. |
| [PurpleMonkey 0.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=purplemonkey) | [Quixotic7](https://github.com/Quixotic7/PurpleMonkeyFM1) | A firmware for kids. |
| [P-Vox 1.3p-7869-fm1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=pvox) | [Hans Volt](https://github.com/HanzVolt/P-Vox) | P-Vox for the M-VAVE FM-1: a Polivoks-style synth with a 64-step sequencer, ADSR amp envelope with its drawing and a live scope, and cutoff glide. |
| [QC-33 1-v0.1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=qc33) | [QuadraCollision](https://github.com/quadracollision/qc33) | An eight-track groovebox with chord sequencing, synth engines, drum kits, and a live sampler. |
| [QUADRO 1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quadro) | [matttallison](https://github.com/matttallison/quadro-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Quantum GammaWave 3.5.70](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quantumgammawave) | [Guille Lauría](https://github.com/Guillel51/Quantum-GammaWave) | A six-track groovebox for the M-VAVE FM-1: nine engines and 273 sounds (analog, six-operator FM, wavetable, digital drums), a 64-step sequencer with probability and ratchets, song mode, scales and chords, a mod matrix and three FX buses, plus a browser emulator and a web editor. |
| [Quartet 3.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quartet) | [MammothCheese](https://github.com/MammothCheese/quartet) | A pedal-driven groovebox for musicians: lead, pads, bass and drums, each through its own board of 30 effect pedals. |
| [QUARTZ 0.11](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quartz) | [f0nski](https://github.com/F0nski/quartz) | A four-track groovebox: Plaits' 24 models, a 16-pad kit, a step sequencer with p-locks and trig conditions, ten generative sources you can PRINT into steps (Game of Life, chords, Tonnetz, orbits, bytebeat, drum grooves by style, an improviser...), live transposition, punch-in effects, four… |
| [FM1 Quest 43](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quest) | [hericdk](https://github.com/hericdk/fm1-quest) | A live RPG adventure inside the synth. |
| [Quietude 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quietude) | [tongatron](https://github.com/tongatron/quietude) | A white noise machine that makes its sound live, so there is no loop to repeat: white, pink and brown noise, ten textures (rain, sea, wind, fan, fire, stream, womb, train, crickets, thunder), tone, width, scenes, a sleep timer and a gentle wake-up. |
| [Quod 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quod) | [tulpasoftworks](https://github.com/tulpasoftworks/quod) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Quorum 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=quorum) | [zeptosecond-dsp](https://github.com/zeptosecond-dsp/Quorum) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [r10.groove 0.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=r10groove) | [r10makesbeats](https://github.com/r10makesbeats/r10.groove) | A hip-hop groovebox: 12 tracks and 64 patterns with p-locks, swing, ratchets, chords and arps; drum kits, bass, keys, piano, strings, brass, choir, synths and more; inserts, sends and 32 punch-in FX; stems and MIDI export. |
| [Radio To Drone 1.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=radiotodrone) | [Matias Brunacci](https://github.com/MatiasBrunacci/radio-to-drone) | Radio To Drone turns the M-VAVE FM-1 into a Wi-Fi soundscape machine. |
| [Rain Tree 1.3.13](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rain-tree) | [adamcharleswilsonmusic-code](https://github.com/adamcharleswilsonmusic-code/Rain-Tree) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Rainbow Mode 1.1.5-rb23.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rainbow) | [joshbartlettband-web](https://github.com/joshbartlettband-web/felucca-rainbow) | A music toy for little hands (a Felucca fork). |
| [RAKT 0.1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rakt) | [Chase DeAnda](https://github.com/chasedeanda/rakt-fm1) | Pick a style and generate a band in one press. |
| [RAMBEAVER 745-hub](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rambeaver) | [Trust This Mechanism](https://github.com/adamcharleswilsonmusic-code/RAMBEAVER) | A side-scrolling action game with synthesized music, sound effects and character voices. |
| [RAND 1.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rand) | [swtdr34mz](https://github.com/swtdr34mz-afk/RAND) | A raw percussion synth after the EDGE and DFAM: a Moog-style ladder filter, two VCOs with FM and sync, eight steps with a pitch and a velocity knob each, a clock that speeds up until the rhythm becomes a tone, and a patchbay on the keys with delay, reverb and crush. |
| [RANDOM-SLEIGHT 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=randomsleight) | [Chewie](https://github.com/salamattder/random-sleight) | A self-playing random instrument. |
| [RAVE 93 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rave93) | [Ross Fader](https://github.com/RossFader93/rave93) | Hybrid jungle, hardcore and rave synthesiser with 160 presets, atmospheric pads, analogue stabs, live synthesis, deep bass, a 128-step two-track sequencer and eight pattern slots. |
| [RAVE FM 2 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ravefm2) | [Maxime](https://github.com/MorrisKraken/ravefm2) | Early hardcore groovebox: 6 tracks (kick, break, 909, bass, lead, stab), 108 hardcore kicks, sliced breaks, rave leads and hoovers, 4 patterns, song mode and live FX on the keys: risers, drops, rolls, filters, mutes, tape stop. |
| [Ravel 1.50.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ravel) | [De-Pattern](https://github.com/De-Pattern/Ravel_FM1) | An eight-track groovebox for sound design: thirteen synth engines, struck percussion and 33 drum machines after the Machinedrum, on an influence grid where any track can trigger, excite or modulate any other. |
| [RDPNO 0.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rdpno) | [R-Jeb](https://github.com/R-Jeb/rdpno-fm1) | Roland's SA pianos (MKS-20, Rhodes MK-80): a cycle-exact emulation of their CPU-B board, after rdpiano. |
| [RED MASS VAMPIRE OS 0.5.2-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=red-mass-vampire-os) | [karlalex732-dotcom](https://github.com/karlalex732-dotcom/RED-MASS-VAMPIRE-OS-FOR-M-VAVE-FM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [REDACTED 0.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=redacted) | [DJ Redacted](https://fm1-redacted-installer.xrhetor.chatgpt.site/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Redoutable 0.4.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=redoutable) | [GT RedLink](https://github.com/gtredlink/redoutable) | Redoutable is a block-based live-coding groovebox for the FM-1: 8 tracks, dynamic 12-block Strudel chain (16 types, 48 ALGO recipes), 64 voices (32 classic + 32 math formulas), 72 genre packs (12 styles x 6), 8 scenes (A-H), 16-step song arranger, 8 project save slots, stereo FX and ROM help. |
| [REEL-1 5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=reel1) | [Ruben Bass](https://github.com/rubenbass/fm1-reel1) | A tape-reel sampler: record from a phone or computer over USB, cut the reel into splices and play them as overlapping genes on four drifting tracks, with sequencer, note loop, ARP, chords, delay, reverb freeze, EQ, LFOs and macros. |
| [RemoteFM1 0.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=remotefm1) | [Quixotic7](https://github.com/Quixotic7/RemoteFM1) | A firmware for your firmwares when using the app or a high quality 24bit DX7 rompler with 16 user carts and MIDI Controller when using the FM-1 by itself. |
| [ReplicantFM1 2.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=replicantfm1) | [DanimanX](https://github.com/DanimanX/ReplicantFM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [ReVo 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=revo) | [gggguto](https://github.com/gggguto/ReVo) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [RhinoTiger 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rhinotiger) | [hacha](https://github.com/hacha/rhinotiger) | A generative psytrance firmware, from dark psy to hi-tech. |
| [Rhythmer 0.1.1-beta3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rhythmer) | [Jazzy Rhythmer](https://github.com/JazzyRhythmer/Rhythmer) | A hands-on groovebox firmware for the FM-1. |
| [RHYTM-SEC-1 1.4.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rhytmsec1) | [James Hampshire](https://github.com/hamperj/rhytm-sec-1) | Expressive rhythm section ideas fast. |
| [Rick Wright 0.16](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rickwright) | [Arctecto](https://github.com/rodrigoalbanovfx/rick-wright) | A tribute to Richard Wright: 48 sounds after his organs, pads, leads and strings, and ten drum kits, on four engines with per-sound effects. |
| [RIDDIM ROOTS 0.3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=riddim-roots) | [tskorbenko](https://github.com/tskorbenko/riddim-roots-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Ripple 0.6.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ripple) | [charlesvestal](https://github.com/charlesvestal/fm1-ripple) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [RMI-74 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rmi74) | [DanielB](https://github.com/DanielB2810/rmi74-fm1) | A monophonic harmonic synth inspired by 1974: two digital generators with 16 harmonics and five presets each, in crunchy 8 or 10 bit. |
| [RoboSeq 0.1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=roboseq) | [joakimskurk](https://github.com/joakimskurk/fm1roboseq) | Two robots walk a board of belts, rotators and zaps, and their moves are the music: a band with a lead, an answer, bass, drums and chords. |
| [ROCK-1 0.9.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rock1) | [Nate Park](https://github.com/youlsaion/ROCK-1) | Play along with 220 songs in 22 rock styles. |
| [ROM-1 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rom-1) | [devrvega](https://github.com/devrvega/ROM-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Rooster BB-1 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=roosterbb1) | [Başar Ünder](https://github.com/basarunder/rooster-bb1-fm1) | 1970s Turkish analog oriental rhythm box inspired by the Booster BRX-12. |
| [roadshow RS-VAVY 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rs-vavy) | [AmmarAnnex](https://github.com/AmmarAnnex/rs-vavy) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [RudimentSeq 0.1.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rudimentseq) | [RudimentSeq](https://github.com/RudimentSeq/RudimentSeq-FM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Ruido 0.9.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ruido) | [Miguel Hernández Domenech](https://github.com/miguelhd/ruido) | Ruido is a 4-oscillator drone and noise synth with coupled voices, dual resonant filters, 8 LFOs, scene morphing, and pressure-sensitive keybed effects. |
| [RUPTURE 2.1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=rupture) | [Joppe Sikken (SikkenWorks)](https://github.com/SikkenWorks/RUPTURE) | A monophonic bass synth on Cycle Exchange Synthesis: two sub-oscillators, a ladder filter, Channel EQ, eight effects from MOSFET drive to octave fuzz, a step sequencer up to 128 steps and an arpeggiator. |
| [S1Vave 2.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=s1vave) | [Andrew GG](https://github.com/AndrewGG88/S1Vave) | An 8-voice virtual analog tweak synth: authentic 4-pole resonant filter, dual sub-oscillator, ADSR envelopes, 64-step sequencer, and hands-on live performance controls. |
| [Saadet 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=saadet) | [keremimo](https://github.com/keremimo/saadet) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SAMSARA 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=samsara) | [Tomorrow's Man](https://github.com/tomorrowsman/fm1-samsara) | A slow generative ambient piece that plays itself for hours and never repeats: a choir pad, soft bells, a gliding bass and a rare low ground drift through harmonies and colours like weather. |
| [SARDAB 2.1-preview](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sardab) | [jrdntnnr](https://github.com/jrdntnnr/sardab) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Sardine 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sardine) | [delirioux](https://github.com/delirioux/sardine) | Live club mixing for the FM-1: four layers (lead, chord, bass, drums) that play by themselves in 20 styles while you ride them live. |
| [SATIE-1 0.1.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=satie1) | [OCKM Studio](https://github.com/OCKM-STUDIO/SATIE-1) | Erik. |
| [SCAN-8 1.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=scan8) | [Juso](https://github.com/fresh10160-png/wave8) | One synth, after the PPG Wave 2.2: eight voices of two 8-bit wavetable oscillators on the original's 184 kHz clock, straight envelopes, an SSM 2044 type ladder filter, and its codes and 0-63 numbers on the screen. |
| [Schéma Sound-1 0.13.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=schmasound1) | [domj (Dominik Jančík)](https://github.com/domjancik/schema-fm1) | Turn your FM-1 into a modular synth. |
| [Scintilla 0.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=scintilla) | [Joakim Eriksson](https://github.com/joakimeriksson/scintilla-fm1) | The 1981 Elka Synthex on the FM-1: all 80 factory sounds, Paul Wiffen's laser harp among them, checked sample by sample against the original. |
| [Seamonster Choir 2.8.0-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=seamonsterchoir) | [Gabor Varga](https://github.com/cofab-apps/abyss-1) | Play twenty sea monsters on a touch keyboard. |
| [SEBASTIAN 0.4.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sebastian) | [Bradbury Apartments Instruments](https://github.com/Choom-engineering/JFM-SEBASTIAN) | Sebastian turns the FM-1 into a binaural hybrid polysynth: six stereo voices of two engines each, Super wavetables, a 24 dB ladder, chords per sound (Vangelis-style voicings or your own), an arpeggiator, a 16-step sequencer and twenty sounds after the 80s film scores. |
| [Selva1 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=selva1) | [deabrewcontato-code](https://github.com/deabrewcontato-code/Selva1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SENPAI PLAYER 1.1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=senpaiplayer) | [kosshii01](https://github.com/kosshii01/senpai-player) | A standalone music player and soundboard for the FM-1. |
| [SEQ-4 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=seq-4) | [devrvega](https://github.com/devrvega/seq-4) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SEQ-1 0.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=seq1) | [Paolo Quaranta](https://github.com/PaoloQuaranta/SEQ-1) | Flagship compositional MIDI sequencer packed into an FM-1: 16 polymetric tracks, P-locks, M8 tables, Tonnetz & Diatonic orchestration, 7 generators, 12 MIDI FX & LFO matrix. |
| [shifl 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=shifl) | [Char Baba](https://github.com/schwartzworld/shifl) | A sloop clone with advanced sequencing features |
| [Shine On 3.5.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=shineon) | [zvenson](https://github.com/zvenson/shineon) | A string ensemble in the spirit of the late-70s machines, grown out of OberVave: divide-down keyers with 16', 8' and 4' footages, register filters, a three-tap BBD ensemble and a phaser, on two tracks with the sequencer. |
| [Shorelines 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=shorelines) | [Alan Raw](https://github.com/MisterRaw/shorelines) | Generative ambient music for a shore and its rock pools. |
| [SHRUB 1.50](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=shrub) | [Steve Duda (Xfer Records)](https://shrub.audio/editor/install) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [FM-1 SID 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sid) | [joakimeriksson](https://github.com/joakimeriksson/fm1-sid) | A SID chip on the FM-1, its own firmware on fm1-dock (fm1-dock's USB, installer and rescue; the sine as the fallback): a C64 tune player (reSID 0.16 and a 6510 running the tune's own code, PSID and RSID) starting with GoatTracker 2's example songs, Dojo first; a GoatTracker editor; and a synth: the keys play 12 instruments, KNOB1-4 are cutoff, resonance, attack, release; FX opens chorus, delay and reverb. |
| [SID-1 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sid1) | [putchdev](https://github.com/putchdev/sid-1) | The Commodore 64's SID chip, twice for six voices. |
| [SiDJ 1.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sidj) | [thomasj (tubesockor)](https://github.com/thomasj/fm1-sidj) | Plays C64 SID music from HVSC on one or two emulated SIDs (6581 or 8580) and remixes every voice live: transpose, mute, solo, swap waveforms, bend envelopes and filter, LFOs, tempo. |
| [SIDOU 2.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sidou) | [Denis Sablić](https://github.com/dsablic/sidou) | Turns the FM-1 into a C64 SID machine: two SIDs (6581 and 8580) with the chip's character dialled in, a GoatTracker 2 compatible tracker and step sequencer, and a live instrument to play over a song. |
| [Sill 1.2-968b404](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sill) | [delirioux](https://github.com/delirioux/sill) | Generative 90s eurodance, pickled in 1995. |
| [Sillage 3.9.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sillage) | [T-TAURI](https://github.com/lelacnoir-lab/Sillage) | Sillage 3.9.1: an 8-track groovebox for the M-VAVE FM-1, based on Skiff and Felucca. |
| [Sillon 2.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sillon) | [GT RedLink](https://github.com/gtredlink/sillon) | Sillon turns the FM-1 into a generative ambient, lo-fi and cinematic instrument: 72 Worlds, 24 voices, 13 drum kits, dual drones, a 5-stem mixer, Euclidean grooves, a long-form Director, Evolve and dual-core FX. |
| [Simurgh 1.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=simurgh) | [Song Du](https://github.com/du-song/fm1-simurgh) | Indoor use only. |
| [SIREN 0.10](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=siren) | [isod89](https://github.com/isod89/siren-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SIX MACHINES 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sixmachines) | [swtdr34mz](https://github.com/swtdr34mz-afk/SIX_MACHINES) | A performance drum machine in the spirit of the Elektron boxes and the LXR-02: six machines with an FM drum and cymbals, four sweetspot macros each, p-locks, conditions, retrigs, a master with compressor, reverb and delay, live pads and mutes; follows MIDI clock in or leads with clock out. |
| [丝竹 SiZhu 0052](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sizhu) | [Song Du](https://github.com/du-song/fm1-sizhu) | Play traditional Chinese instruments and ambient soundscapes on the FM-1. |
| [Skiff 2.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=skiff) | [illuminus5](https://github.com/illuminus5/skiff) | A six-track groovebox built on Felucca 1.1.5: fourteen synth and drum engines, a 64-step sequencer with chords, ratchets and locks, songs and a performance layer. |
| [Skrewell-FM1 1.8.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=skrewellfm1) | [GoM (T-Brothers)](https://github.com/GomSamurai/skrewell-fm1) | Inspired by Reaktor's chaotic Skrewell, turned into a 4-track polymetric groovebox for the FM-1. |
| [SLOOP 2.8.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloop) | [isod89](https://github.com/isod89/sloop-fm1) | A live groovebox: four looping tracks. |
| [SLOOP ALG ALG05-TEST](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloop-alg) | [shaw-core](https://github.com/shaw-core/Sloop_ALG02) | A SLOOP test build with extra FM algorithms. |
| [SLOOP DX7 Banks 2.5-b28-test](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloop-banks) | [majnikool](https://github.com/majnikool/sloop-fm1) | SLOOP with up to twelve DX7 voice banks and presets grouped by kind. |
| [SLOOP Floyd FM 2.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloop-floyd) | [renebohne](https://github.com/renebohne/sloop-fm1) | SLOOP with a four-operator FM engine after Floyd Steinberg's 4-OP idea: an envelope per operator and a live oscilloscope that draws the envelopes as you play. |
| [sloop-DUB 1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloopdub) | [altessproduction](https://github.com/altessproduction/sloop-dub-fm1) | a four-band isolator with mute bands, a bipolar DJ filter, per-track echo throws, a tape echo and a siren voice. |
| [sloopDX 4.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sloopdx) | [zvenson](https://github.com/zvenson/dxsloop) | SLOOP's live workflow with a six-operator DX7 engine from Dexed: 32 algorithms, your own .syx banks, every voice edited on the FM-1, and FM drums. |
| [Slow Drift 1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=slowdrift) | [ctro](https://github.com/ctro/slow-drift) | It started without you. |
| [sm-87 0.1.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sm87) | [Roger Klaveness](https://github.com/rogerkl/sm-87) | A 1987 studio on the FM-1: an MMT-8 style sequencer with 100 parts and songs, an S700/X7000 style sampler that gets its samples over USB from Axs7, and an HR-16 style drum machine with 100 patterns, on one clock, through a MIDIVerb effect. |
| [Smileyface 1.3.0-tutorialtime](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=smileyface) | [pbarilla](https://github.com/pbarilla/smileyface) | You're making acid, baby! Smash that LFO button until you hear something you like, and then twist those knobs! Now with 100% more FX! A truly trippy experience! Built on Chipbox. |
| [SOEDOKU — ORBIT × TRIBE 0.25.1-experimental](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=soedokuorbittribe) | [SOEDOKU](https://github.com/soedoku1312/soedoku-fm1-public) | My experimental underground groovebox for hardtek, tribe and gabber. |
| [Soft Wax 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=softwax) | [Theo Dainis (Rastapopolix)](https://github.com/Rastapopolix/soft-wax) | Dub chords and a four-line delay. |
| [Solinaesque 1.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=solinaesque) | [rev3rend](https://github.com/rev3rend/solinaesque) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Somewhere Else 1.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=somewhereelse) | [MammothCheese](https://github.com/MammothCheese/somewhereelse) | A musical road trip with a soundtrack that writes itself. |
| [Son of Perk 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sonofperk) | [ShadyBaklawa](https://github.com/ShadyBaklawa/son-of-perk) | Original 4-voice drum synth inspired by the workflow of the Erica Synths Perkons HD-01. |
| [SPAMPY 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=spampy) | [Spampy-Droid](https://github.com/Spampy-Droid/SPAMPY-0.0-r949) | SPAMPY 1.1: five-track synthwave FM-1 firmware with 170 synth presets, 44 drum kits including KAVINSKY, scenes, effects, 10 synthwave/atmospheric arpeggiators, extended envelope controls, corrected MIDI channel routing (no unintended synth or drum track triggering), dual-flash compatibility for… |
| [SPELLBOX 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=spellbox) | [Philippe Jaccoud](https://github.com/pjac1810/spellbox) | SPELLBOX turns the FM-1 into a talking spelling toy after the 1978 Speak & Spell: an 8-character fluorescent display, a 10-pole LPC voice at 8 kHz through an 8-bit DAC, and the SPELL, LETTER, SAY IT, SECRET CODE and MYSTERY WORD games over four levels, with the keys as an A-to-Z keyboard. |
| [SPIRALFM1 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=spiralfm1) | [Spiralfractalplugins](https://github.com/Spiralfractalplugins/spiralfm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SPLITMILK 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=splitmilk) | [MammothCheese](https://github.com/MammothCheese/SPLITMILK) | SPLITMILK is a performance-focused firmware that separates the keyboard into two independent instruments, with chords, arpeggiators, effects and an adjustable split. |
| [SQ-80 128-test](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sq80) | [Leonardo Lopez Chavira](https://github.com/leonardolopezchavira/sq80-fm1) | An unofficial Ensoniq SQ-80, written from scratch: three wavetable oscillators, a resonant 4-pole filter, four envelopes and three LFOs per voice, eight voices, effects, an arpeggiator and a sequencer. |
| [SQRL-1 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sqrl-1) | [hed0rah](https://github.com/hed0rah/sqrl-1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [STACK 4.22-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=stack) | [Maker Hip (Hippie Maker)](https://github.com/perawoga2-coder/stack) | Clock Anything. |
| [Stack Trace CFW 1.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=stack-trace-cfw) | [jonludwig1234](https://github.com/jonludwig1234/fm1-stacktrace-cfw) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Stallion 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=stallion) | [Eberon Limited (John Gorman)](https://github.com/EberonLtd/stallion-fm1) | A synthesizer with 26 engines and 819 level-matched factory sounds: three-oscillator HYBRID, six-operator FM, wavetables, early-1980s polysynths, a semi-modular two-filter voice, physical models and more. |
| [Stamp Composer 0.2 beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=stamp-composer) | [MichaelAPerry](https://github.com/MichaelAPerry/MPFM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Star Distroyer 0.5.6-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=stardistroyer) | [joakimskurk](https://github.com/joakimskurk/fm1stardistroyer) | A starship FM synth: sixteen oscillators morphed on an X/Y field, a morphing resonator, multiband destruction, a delay, a tape looper and a plate reverb. |
| [Starfish](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=starfish) | [Grandsummoner](https://github.com/Grandsummoner/starfish) | All-in-One Pocket Electronic Workstation: VA synth with dual filters, Gate FX, novel arpeggiator, chord progressions, live looper, drum machine, USB Audio, big screen & BT MIDI. |
| [STRANGER SYNTH 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=strangersynth) | [swtdr34mz](https://github.com/swtdr34mz-afk/STRANGER_SYNTH) | A performance synth in the spirit of the 80s analogue film scores: walls of detuned saws, arps on either hand following MIDI clock, chords from one finger, a sidechain, a heartbeat as the groove, eight tape and VHS performance effects, LINK to a second FM-1 with SIX MACHINES. |
| [Submerged 1.0.6](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=submerged) | [alb:bis](https://github.com/alb-bis/Submerged) | A dark dub-techno machine: chords, bass, kick and hats play themselves, drowned in a dub echo. |
| [Subtract 101 0.1-beta7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=subtract101) | [BestChickCorea](https://github.com/BestChickCorea/subtract-101) | A subtractive synth you can learn on: 15 short lessons and an ear trainer teach sound design on the FM-1 itself, and every knob explains what it does. |
| [SUM-1 0.12.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sum1) | [Hadrien Jouet](https://github.com/grownseed/sum-1) | 4-channel USB audio mixer & 4-port USB-MIDI controller with 3-band EQ, 16 FX (Vocoder, Auto-Tune, Choir, Anti-Feedback, reverb, dub echo, ducker), Quick Mix scenes, tuner, CC banks/MULTI/Hold/Layer, bidirectional BLE/USB MIDI, and a self-hosted + offline PWA web companion. |
| [Sunset Driver 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sunsetdriver) | [BE A STEREOTYPE](https://github.com/Judiction/FM-Sunset-Driver) | A generative drive into the sunset: a pixel-art car cruises toward the horizon and everything on the road plays music. |
| [SwitchBlade 2.0 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=switchblade20) | [Ollie Nicklin](https://github.com/OllieNicklinUK/switchblade) | A four-part groovebox: eight synth engines (OB-Z, WAVE, NANO, JUNO, JP-Z, CZ-Z, PRO-5, MICRO), any four at once, 400 presets, plus BEAT-Z drums on SEL. |
| [SY1 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=sy1) | [Fenderberg](https://github.com/fenderberg/fm1-sy1) | A clone of the legendary Synth1 VST. |
| [Synthesthetic 0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=synthesthetic) | [michaeljsmalley](https://github.com/michaeljsmalley/synthesthetic) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [SynthMaven 4.1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=synthmaven) | [KingXeryus](https://github.com/KingXeryus/SynthMaven) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [TA1WAN 1.1.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=ta1wan) | [Mr. TRUE / REAL TALK COMPANY](https://github.com/RealTalkCompany/ta1wan) | TA1WAN (Taiwan): sixteen places in Taiwan, each a full-screen animated picture you play, from Jiufen lanterns and Alishan sunrise to the Mazu procession and the garbage-truck tune. |
| [Tack 0.15.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tack) | [oikoaudio](https://github.com/oikoaudio/tack) | A seven-voice drum synth on the LXR firmware's engine. |
| [Tangram 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tangram) | [Mr. Roboto](https://github.com/Mr-Roboto/fm1-tangram) | A generative MIDI composition and performance sequencer for the M-VAVE FM-1. |
| [TastyWaves 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tastywaves) | [marksweiss](https://github.com/marksweiss/tastywaves) | A 12-voice wavetable synth: two oscillators a voice, a resonant filter, two envelopes, an LFO, four effects, an arpeggiator and two step sequencers for chords and counterpoint; load your own Serum, WaveEdit, Ableton or Surge tables. |
| [Tekstuur 2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tekstuur) | [BARNIR](https://github.com/barnierg76/tekstuur-fm1) | An instrument for slow, evolving sound. |
| [Telegram 101 857](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=telegram101) | [Big Beat Studio](https://github.com/TexasRADIO/telegram-101-fm1-firmware) | Telegram 101: a 101-style lead, Dillo acid bass and synthesized 808 drums on the FM-1, with Band arrangements and one-bar knob-motion recording. |
| [Crepuscular Homunculus 0.26.19](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=terkinstein) | [TerkWerX](https://github.com/TerkWerX/Crepuscular_Homunculus) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Terykons 1.9.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=terykons) | [GRAVCODE](https://github.com/gravkode/gravkode-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Tessera Synth 3.7.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tessera) | [Theo Dainis (Rastapopolix)](https://github.com/Rastapopolix/tessera) | Generative music on four tracks: each plays its own steps, an arpeggio or one of 13 generators (Turing, Euclid, Markov, Constellation, Chord and more), and the tracks evolve, follow and modulate each other. |
| [Tessera MIDI 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tessera-midi) | [Theo Dainis (Rastapopolix)](https://github.com/Rastapopolix/tessera) | The FM-1 as the sequencer at the centre of your setup. |
| [Tether 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tether) | [utopick](https://github.com/utopick/fm1-pocket) | Tether turns a real FM-1 into the front panel of FM1.Pocket, the FM-1 emulator in your browser. |
| [Textura 0.3.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=textura) | [Leonardo Mirabal](https://github.com/leonardoMirabal/textura) | A field-recording synthesizer for ambient music: rain, streams, fire, sand and stones, ice, wood, wind, thunder, insects and birds, computed live from physical models, no samples. |
| [THEORY-1 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=theory-1) | [wave00066](https://github.com/wave00066/theory1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [TheReFmB1rth 0.1.0-beta.18](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=therefmb1rth) | [AlexanderSeel](https://github.com/AlexanderSeel/TheReFmB1rth) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [The tech Bilionaire molester 9.9.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=thetechbilionairemoleste) | [Romain Dck](https://github.com/Casabonitaproductions/the-tech-bilionaire-molester) | A noise-drenched groovebox for the FM-1: a sampler with 15 hits, a sub synth, six distortion circuits, four reverbs, a GLITCH slicer, two LFOs and a sequencer (up to 128 steps) saved with each of 15 presets. |
| [Tidepool 1.0.7](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tidepool) | [pjh-133](https://github.com/pjh-133/tidepool-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Tiny Waves 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tinywaves) | [Song Du](https://github.com/du-song/fm1-tinywaves) | Fly one of six birds down rolling waves and play the keyboard as you go. |
| [TĀLA 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tla) | [krachmaninoff](https://github.com/krachmaninoff/TALA-FM1) | A shruti box, tanpura drone and synth with 13 instrument sounds for the FM-1. |
| [TODDLER JAMS 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=toddlerjams) | [PonkFM](https://github.com/PonkFM/toddler-jams) | A music toy for very small hands. |
| [TOMBA-1 1.3.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tomba1) | [pourover](https://github.com/pour-over/tomba-fm1) | A deep drone that evolves. |
| [TONIC 0.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tonic) | [RahelPuest](https://github.com/RahelPuest/tonic-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Tonitor 2026.12.25](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tonitor) | [Nuno Zimas](https://github.com/nzimas/tonitor) | Six tracks for live ambient and experimental music: three synth engines, patches generated by algorithm, free-length loops with up to ten overdubs each, a granulator, filters and a lush reverb. |
| [Tono 0.98-opt](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tono) | [Pietro Bolcato](https://github.com/pietrobolcato/tono) | Turn the FM-1 into a four-layer ambient instrument. |
| [Tranquility Bass 0.9](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tranquilitybass) | [Hans G. Meier (smogdog)](https://github.com/smogdog/tranquilitybass) | Born of a lifelong love for Apollo and the 80s hip hop I grew up on: a drum machine with breakbeat-style kits playing inside a generative space score. |
| [TransitFM1 0.1.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=transitfm1) | [Quixotic7](https://github.com/Quixotic7/TransitFM1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [TRAPSTATION OS 1.1.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=trapstationos) | [Schlensog Audio Lab](https://github.com/sog-maker/trapstation-os) | A trap and phonk groovebox: six tracks with 808s, FM keys, bells and pads, generators for drums, hats, chords and bass, a sampler with slices, a piano roll, a live performance page with mutes, effect throws and bar jumps, and tape, VHS and vinyl colour on the master. |
| [TRIBE 0.3-beta](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tribe) | [apiel](https://github.com/apiel/fm1-tribe) | A ten-track groovebox built on X0X where any engine plays on any track: kicks, 909 and 808 voices, a 303, sixteen clips a track and scatter effects. |
| [Trireme 0.1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=trireme) | [ignis32](https://github.com/ignis32/trireme_fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [Trombone Trainer 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=trombonetrainer) | [Phantazometha](https://github.com/Phantazometha/trombone_trainer) | A tool for trombone training |
| [Trumpagotchi 1.0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=trumpagotchi) | [Trust This Mechanism](https://github.com/adamcharleswilsonmusic-code/Trumpagotchi) | An unofficial parody virtual pet with a playable pentatonic keyboard. |
| [Tuna 1.3.2-ab6279b](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=tuna) | [delirioux](https://github.com/delirioux/tuna) | Generative music built on Felucca: composer profiles write the music as it plays, you steer them. |
| [Turbo Guys 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=turboguys) | [Modwave Labs](https://github.com/Modwavelabs/turbo-guys) | Turn the FM-1 into a pocket garage: 23 engine profiles, cold starts, revving, automatic and manual driving, exhaust crackles, turbo upgrades, simulated dyno and records. |
| [Twirl 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=twirl) | [euskali](https://github.com/euskali/FM1-TWIRL) | A friendly five-track tracker a child can read. |
| [Typhoon 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=typhoon) | [ignis32](https://github.com/ignis32/typhoon_fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [U0U 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=u0u) | [@Y_oulisse](https://github.com/youlisse/U0U) | A drum machine for the FM-1: 16 steps, 11 synthesized drums, and a step FX engine on the master bus where each effect lands only on the steps you choose. |
| [Unholy Union 0.2.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=unholy) | [actuallysparky](https://github.com/actuallysparky/FM-1-Unholy-Union-generative-drone-firmware) | Generative ambient and drone: Immaculate Permutation rolls an arrangement in one key, a pad, a sequence and a chord arpeggio under a fourth voice for your hands. |
| [URBAN-1 0.4.20](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=urban1) | [Glitch AR / URBAN-1 contributors](https://github.com/Koolkatze/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/tree/feature/urban-1/urban-1) | Generador musical experimental de 14 generos y 56 subgeneros: Song Mode automatico, 4 compases por secuencia A-H, Loop Mode con cambio al final del compas, percusion, bajos, melodias e instrumentos y efectos por estilo. |
| [Vallée 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=valle) | [tammygucci](https://github.com/tammygucci/valee) | An esoteric moodbox. |
| [VaveHero 0.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vavehero) | [joakimskurk](https://github.com/joakimskurk/fm1vavehero) | A rhythm game: notes come down a neon highway, you play them on the white keys while the key LEDs show what comes next, and a synthwave band plays along, every sound made on the FM-1. |
| [VCS-FM1 1.5.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vcsfm1) | [DanielB](https://github.com/DanielB2810/VCS-FM1) | [FINAL RELEASE v1.5.1] VCS3-inspired synthesizer firmware for the M-WAVE FM-1 featuring a modulation matrix and virtual joystick control. |
| [Vector37 0.3.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vector37) | [genkigenki](https://github.com/genkigenki/Vector37) | An orbiting overtone synth: four corners of two overtone generators each, a sun on a path and a moon around it decide how much of each you hear; the knobs shape the selected planet. |
| [Veffbox 0.11.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=veffbox) | [Veff](https://github.com/galfaroth/veffbox) | Resampling sound design. |
| [Verbalizer 1.5.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=verbalizer) | [Dan Ray](https://github.com/antfriend/fm1-verbalizer) | The Verbalizer: a four-voice vocal-tract synth that speaks phonemes and words from the keys, ported from the Propeller original. |
| [VESPER 2.0.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vesper) | [Fat Cat Studios](https://github.com/fatcatstudios-hub/vesper-fm1) | An ambient worship synth. |
| [VIBE FM Link 0.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vibe-link) | [zvenson](https://github.com/zvenson/vibe-link) | Play the VIBE FM VST plugin with your FM-1. |
| [VIBEMACHINE BEAT EDITION 1.5.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vibemachinebeatedition) | [Naik](https://github.com/nykshox-dot/vibemachine-beat-edition) | Sister of VIBEMACHINE WAVE EDITION, made for creating and playing live: build patterns fast, play them and throw FX on them at the same time. |
| [VIBEMACHINE WAVE EDITION 1.4.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vibemachinewaveedition) | [Naik](https://github.com/nykshox-dot/vibemachine-wave-edition) | Sister of VIBEMACHINE BEAT EDITION, made for creating and playing live: build patterns fast, play them and throw FX on them at the same time. |
| [Viber 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=viber) | [Anto](https://github.com/ant25fr/viber) | Six-track groovebox for the FM-1: synths and drums, a wavetable engine, clips on two pages, Ableton-style knobs and a master VU meter. |
| [Vibe Zoo 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vibezoo) | [Hidden Forest](https://github.com/hiddenforest-ent/vibe-zoo) | Dance music loops from seven animals: house, indie dance, tech house, techno, acid, funk and disco, and Latin tech house. |
| [Vintage Module 1.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vintagemodule) | [jazzfolderPARLA](https://github.com/jazzfolderPARLA/VintageS) | VintageS (VintageM) – All in one synthesizer: DX7, Prophet5, Juno106, Casio CZ, Jupiter08, Oberheim... |
| [VIRGO 0.7.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=virgo) | [mongio](https://github.com/mongio/virgo-fm1) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [VISCERA:TAPE 2.9.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=visceratape) | [De-Pattern](https://github.com/De-Pattern/viscera) | A four-track tape looper in the spirit of a cassette Portastudio. |
| [VizardFM 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vizardfm) | [Hadrien Jouet](https://github.com/grownseed/vizardfm) | Audio-reactive visual synthesizer firmware with 9 built-in engines, 28 palettes, 15 white-key VJ effects, CPU1 dual-core rendering, USB-C audio/MIDI host, 3.5 mm TRS & BLE MIDI IN, plus a self-hosted browser companion over USB Ethernet (CDC-NCM), Wi-Fi, or WebMIDI. |
| [VNL-1 0.9.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=vnl1) | [pianomansam](https://github.com/pianomansam/fm1-vnl) | A generative lo-fi DJ groovebox: endless, complete songs built with music theory, each with its own key, chords, layout and six-part band (drums, bass, accompaniment, lead, pad, texture). |
| [Volna 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=volna) | [M_Bougrimoff](https://github.com/MaxMaximoff/volna) | A wavetable synth for the FM-1 with three oscillators per voice, two filters, a modulation matrix, two effects slots and a step arpeggiator with a pattern per patch. |
| [VOXBORG 0.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=voxborg) | [Stéphane Vlachos (M00NΔ@RK)](https://github.com/svlachos91-max/VOXBORG) | A choir of men, women, children and robots. |
| [Walkstation 1.01](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=walkstation) | [Diego Olivas](https://github.com/diegoolivas27/walkstation) | A QY100-style pocket sequencer, forked from Polly. |
| [Walzwerk 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=walzwerk) | [hacha](https://github.com/hacha/walzwerk) | A techno groovebox with eleven tracks: drums, bass, a hypnotic line, chords and air, on a step sequencer in six styles. |
| [Wanderer 1.4.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wanderer) | [Nicholas James / Low Vision Music](https://github.com/spinnicholas/lvm-wanderer-fm1) | Wanderer 3.1 RC1: author-tested synth for low-vision musicians, designed with low vision in mind. |
| [Warehouse Planet 0.2.3](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=warehouseplanet) | [Skarmuse](https://github.com/BooleanMuse/Warehouse-Planet) | A sound-exploration synth with no presets: every sound is a Pd-style circuit the dice build and you mutate, evolve and edit box by box. |
| [WAVE 0.5.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wave) | [Kiframe](https://github.com/kiframe/wave-fm1) | A wavetable groovebox: bass, pad, lead and wavetable drums, each sound with its own moving picture. |
| [WaveGraph FM1 0.2.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wavegraphfm1) | [DJ Cryptologist](https://github.com/fm1-rust/wavegraph) | Make four-channel acid tracks with 303 bass synths, 808 and 909 drum machines, and many more instruments. |
| [WaveLoop FM-1 1.0.5.2-midi23](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=waveloop) | [ELI7VH](https://github.com/ELI7VH/Felucca) | A Felucca mod: standalone Arturia MiniLab 3 control, fine track mixing, a DJ filter, momentary effects and MIDI feedback. |
| [White Rabbit 0.9.8](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=white-rabbit) | [NoCompile Lab](https://nocompile.com/whiterabbit/install/) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [winampFM Synth 0.12](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=winampfm) | [hericdk](https://github.com/hericdk/winampFM) | Winamp 2.x on the FM-1, built on SLOOP: your sounds as a playlist, four tracks recorded as loops, effects on sliders and a visualizer of lines. |
| [Wirfahrn 1.0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wirfahrn) | [alb:bis](https://github.com/alb-bis/Wirfahrn) | A generative electronic music machine for the FM-1: a night motorway, a breathing drone, circling sequences, a chromatic lead to play over them and a drum section. |
| [WONDER 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wonder) | [TomWebster](https://github.com/TomWebster/fm1-wonder) | Seven Christmas carols, each with its own stained-glass window. |
| [WT-2 40](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=wt2) | [That Sounds Hot](https://github.com/DedrichVonDorn/WT-2) | Wavetable synth for the FM-1: two wavetable oscillators with unison and warp, sub and noise, two filters, three envelopes, two LFOs with drawable shapes, an 8-slot mod matrix, effects, a step sequencer and an arpeggiator. |
| [X0X 1.3.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=x0x) | [charlesvestal](https://github.com/charlesvestal/fm1-x0x) | A groovebox: 909, 808, two 303s and a break player. |
| [3loomin8 0.2.53-nextv04](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=x0x-extended-edition) | [Acultur8](https://github.com/keyboy250/fm1-x0x-acultur8) | Public release listed by FM1 Editor; obtain the firmware from the author. Source link only; not directly playable. |
| [X0X-RMX 1.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=x0xrmx) | [Mr-Roboto (Oliver)](https://github.com/Mr-Roboto/fm1-x0x-rmx) | X0X remixed after The Orb: banks and patterns reordered live per voice, Grids MAP and EUCLID drum generation, an extended TB-3PO with 22 scales and a morphing 303 waveform. |
| [Xchord 0.4.4](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=xchord) | [XRCST](https://github.com/xrcstrecords/fm1-xchord) | A chord and scale MIDI controller: every key plays a chord or a note from the scale over USB and Bluetooth MIDI, with a 16-step chord sequencer, strum, CC knobs and a small built-in sound to hear it without a synth. |
| [XENOLITH 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=xenolith) | [Unit_v743](https://github.com/CaptainChronosis/XENOLITH) | An experimental mono-track FM cell synthesizer with programmable oscillator routing, modulation, sequencing, a vintage circuit-derived filter, VCA, wavefolding, digital fidelity reduction and reverb. |
| [XMOD 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=xmod) | [Kot Morderca](https://github.com/KotMorderca/XMOD) | A MOD / XM tracker, sampler and groovebox: play, write and save FastTracker 2 and ProTracker songs on the FM-1, up to 32 channels, with a ProTracker mode for MODs and a song manager in the browser for moving songs to and from the computer. |
| [XORBIT 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=xorbit) | [soggywaffleplate](https://github.com/soggywaffleplate/xorbit) | Bytebeat synth for the FM-1: play math codes on the keys, jam live with tricks, chop up songs. |
| [Yehnah 0.1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=yehnah) | [Mello-D](https://github.com/Mello-D/yehnah) | Six-track groovebox firmware with 25 synthesis engines, 800+ presets and no samples. |
| [ZEN-1 1.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=zen) | [aceyprime](https://github.com/aceyprime/zen-1) | Ambient as a living window: cherry petals on a river, koi in a pond, fireflies under a real moon, and every movement a note. |
| [ZENITH-1 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=zenith1) | [Polystellarflow](https://github.com/sparky480v/zenith-1) | Generative ambient that plays itself, and you can steer it: swap the sounds of the pads, bells, bass, beats, lead and air, guide where it goes, or let it wander through 8 worlds. |
| [Zodiac 1.0.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=zodiac) | [CU_STE](https://github.com/stephencummins/fm1-zodiac) | A playable toy for anyone, no music knowledge needed. |
| [zp12 3.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=zp12) | [zvenson](https://github.com/zvenson/zp12) | A 12-bit sampling drum machine after the E-mu SP-1200: 32 pads at 26 kHz with no interpolation, filtered channels on the knobs, loops and songs. |
| [ZX/FM 1.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/?fw=zxfm) | [hitosu](https://github.com/hitosu/zxfm) | A ZX Spectrum: the 16K, 48K, 128K, +2, +2A, +3 and Pentagon, on its own ROM and BASIC written from scratch or your ROMs. |
<!-- /firmwares -->

MIDI in works through the emulated MIDI IN jack, so each firmware reads MIDI with its own
driver: Web MIDI on the page (Chrome, Edge, Firefox), any MIDI input natively. M-VAVE's
firmware listens on channel 2 in the emulator (not yet checked on a real FM-1); Felucca plays
its parts on channels 1–4.

## The SMK-37

M-VAVE's SMK-37 (Pro / Elite, the MKE-P37 and the Donner Starrykey 37 Play share its hardware) is a
37-key keyboard with 16 RGB pads, 8 knobs, 4 faders, pitch and mod wheels and a screen, around the
FM-1's chip: same flash layout, audio and update path, only the panel is wired differently.
genkigenki's [fm1-to-smk37](https://github.com/genkigenki/fm1-to-smk37) kit maps that wiring and
ports FM-1 firmwares to it. The emulator models the SMK-37's panel from that map, and a package's
identity says which board it runs on.

**Play it: [joakimeriksson.github.io/fm1-emu/smk37](https://joakimeriksson.github.io/fm1-emu/smk37/)**.
The firmwares come from [genkigenki's install page](https://genkigenki.github.io/smk37/)
(`node tools/smk37_catalog.mjs` refreshes the list). M-VAVE's own SMK-37 firmware runs as the
MIDI controller it is (screen, buttons, pads, keys; it names the chord you hold), without sound (its
notes go to USB / Bluetooth MIDI) and slower than real time in the browser so far.

<!-- smk37-firmwares: node tools/readme_firmwares.mjs -->
| Firmware (opens it on the page) | By | What it is |
|---|---|---|
| [M-VAVE stock firmware 016](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=stock) | [M-VAVE](https://github.com/genkigenki/fm1-to-smk37) | The firmware the SMK-37 Pro ships with: a MIDI controller. Bring your own `SMK-37 Pro_016.fwsc`. |
| [Makkuro37 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=makkuro37) | [genkigenki](https://github.com/genkigenki/Makkuro37) | A microtonal drone synth: eight voices as eight soot creatures, 96 presets. |
| [Vector37 0.2.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=vector37) | [genkigenki](https://github.com/genkigenki/Vector37) | An orbiting overtone synth: a moon circles a sun along a path, and where it is decides how much of each of four sounds you hear. |
| [Snoop37 2.6.5](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=snoop37) | [isod89 (port: genkigenki)](https://github.com/genkigenki/sloop-fm1) | SLOOP, the four-track looper groovebox, adapted for the SMK-37. |
| [X0X 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=x0x37) | [Charles Vestal (port: genkigenki)](https://github.com/genkigenki/fm1-x0x) | A 909, an 808, two 303s with a line generator and a breakbeat player, all at once. |
| [FoMni 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=fomni37) | [Charles Vestal (port: genkigenki)](https://github.com/genkigenki/fm1-fomni) | An Omnichord-style chord harp: the 16 pads become the strum plate, the keybed holds the chords. |
| [MAKU 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=maku37) | [okumurari2 (port: genkigenki)](https://github.com/genkigenki/MAKU37) | An always-on ambience machine: power it on and a new, random, in-key world is already playing. |
| [Rainbow mode 0.2](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=rainbow37) | [joshbartlettband-web (port: genkigenki)](https://github.com/genkigenki/RAINBOW37) | A music toy for kids: colour-coded notes, 40 friends who sing along, no menus. |
| [GHOULBOX 2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=ghoulbox) | [Jason Persinger (port: genkigenki)](https://github.com/genkigenki/Felucca/tree/ghoulbox-smk37) | Dungeon-synth firmware: dark ambient, medieval and fantasy sounds, with drones, a hurdy-gurdy crank and two sounds at once. |
| [ChoralRoot 0.21](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=choralroot) | [Quixotic7 (port: genkigenki)](https://github.com/genkigenki/ChoralRootFM1/tree/smk37) | A chord instrument in the manner of the Orchid: one hand plays roots, the other picks the chord. |
| [ORBIT 0.7.0](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=orbit) | [dspaudio (port: genkigenki)](https://github.com/genkigenki/orbit/tree/smk37) | A four-track groovebox with OP-1-inspired screens: three synth parts, a drum machine, an event tape and a mixer. |
| [AMB-1 1.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=amb) | [Charles Vestal (port: genkigenki)](https://github.com/genkigenki/fm1-amb/tree/smk37) | A generative ambient machine inspired by Music for Airports: loops of different lengths drift past each other and never repeat. |
| [Polly 0.4.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=polly) | [Charles Vestal (port: genkigenki)](https://github.com/genkigenki/fm1-polly/tree/smk37) | A pocket arranger inspired by the Yamaha QY70: a band of eight General MIDI instruments follows the chords you play. |
| [winampFM 0.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=winamp) | [Hericdk (port: genkigenki)](https://github.com/genkigenki/winampFM/tree/smk37) | A synth groovebox in the look of Winamp 2.x, built on SLOOP: player, playlist, effect sliders and a visualizer. |
| [OberVave 1.2.1](https://koolkatze.github.io/Bluetooth-control-multi-firmware-m-vave-fm1-fm1-emu/smk37/?fw=obervave) | [zvenson](https://github.com/zvenson/obervave/blob/main/SMK37.md) | One 8-voice analog-style polysynth in the spirit of the American poly synths of 1979–84, with chorus, delay and a plate reverb. |
<!-- /smk37-firmwares -->

## On your computer

**Download** `fm1-live` for macOS (Apple silicon) or Linux (ARM64, x86-64) from
[the releases](https://github.com/joakimeriksson/fm1-emu/releases/latest), and play a firmware
package: `./fm1-live --fwsc felucca.fwsc`. Or build it from a checkout:

```sh
cargo run --release -p fm1-live -- --fw list           # the firmwares
node tools/fetch_firmwares.mjs                          # download them into reference/firmwares
cargo run --release -p fm1-live -- --fw felucca         # a window with the synth, audio out
cargo run --release -p fm1-live -- --fwsc FM-1.fwsc     # M-VAVE's own, from its package
```

`fm1-live` compiles the firmware to native code on Macs (Apple silicon and Intel), on Linux (ARM64
and x86-64) and on Windows (x86-64), and runs the real 240 MHz clock with it; elsewhere it interprets
(`--mhz` lowers the clock if that can't keep up). It plays every MIDI input of the computer (`--midi NAME`, `--midi none`,
`--midi-ch N`) and loads a DX7 bank into M-VAVE's firmware with `--syx bank.syx`.
`fm1-emu` is the batch runner for tests and debugging (WAV and screen output, breakpoints,
memory dumps).
Both take `--flaky-core1 RATE [--seed N]`: the second core misreads RAM now and then, as on
some units, to test a firmware's fallback to one core ([docs/stock-firmware.md](docs/stock-firmware.md#a-flaky-core-1---flaky-core1-fm1_socflaky)).
`fm1-live --flash FILE` keeps the flash chip (saved presets, samples) in FILE between runs: read
at the start if it is there, written back at the end. `FM1_FLASH_CUT=N` cuts the power half way
through the Nth erase or page program, to see what a firmware makes of a half-written save.
`fm1-live --usb` plugs in a USB cable: the FM-1's USB controller answers (without it, it stays
silent, as on a unit with no cable), a host enumerates it, and a USB-MIDI firmware shows up on the
computer (macOS and Linux; on Windows the bus runs, but no MIDI device appears) as a MIDI device
"<its product name> (emu)" that any program can play or talk to, Felucca's `fm1_install.py`
included. It goes away when the firmware drops off USB. The controller raises no interrupt yet:
firmwares that poll it (Felucca's family) enumerate, M-VAVE's own (interrupt-driven) does not. Headless, `--shot` with
`FM1_USB_SEND='MS:HEX;…'` sends MIDI over USB at those times and prints what comes back
(`FM1_USB_TRACE`: the bus's transactions; `FM1_USB_SIE_NS`: the controller's register access time,
an estimate, 1 µs by default).
USB audio: with `FM1_USB_WAV=FILE` (`--bench` or `--shot`) the host also records the firmware's
USB audio input as a computer's recording program would: it chooses the audio streaming
interface's setting that has the isochronous endpoint, asks for `FM1_USB_RATE` (44100 by
default) if the endpoint can be set to it and the format offers it (else the device's own rate),
takes one packet a millisecond and writes the samples to FILE (16-bit, interleaved as the device's
channels come, no header), printing how many packets came empty (nothing queued: an underrun).

The page builds with `web/build.sh` (Rust to WebAssembly; needs the `wasm32-unknown-unknown`
target), the whole site with `tools/build_site.sh`.

## In your DAW: AU and VST3

The emulator also comes as an **instrument plugin**, so a firmware plays in a DAW like any
other synth:

| Format | Loads in |
|---|---|
| **AU** | Logic Pro, GarageBand, MainStage, and most other Mac DAWs |
| **VST3** | Ableton Live, Cubase, FL Studio, Reaper, Bitwig, Studio One, Cakewalk… |
| **CLAP** | Bitwig, Reaper, FL Studio, Studio One… |

**What it does:**
- **The firmware:** **Load firmware / save…** in the plugin’s window picks a `.fwsc` package: any
  community firmware (the table above links each author's) or M-VAVE's own. An SMK-37 package
  gets the SMK-37's panel.
- **Playing it:** MIDI from the DAW plays it, as through the FM-1's MIDI IN. A *MIDI channel*
  setting moves all notes to one channel; M-VAVE's firmware listens on 2. The panel is the
  page's, played with the mouse: keys, buttons, knobs, and on the SMK-37 the pads, faders and
  wheels.
- **Automation:** *Master* (the MASTER pot) is a parameter the DAW can automate.
- **CPU clock:** the emulated clock, 240 MHz as on the chip by default. 120 or 160 let a heavy
  firmware keep up on a slower computer; 320 or 400 give a firmware that runs out of time more,
  at the cost of more of the computer's CPU.
- **Share setups with the browser or another DAW.** “Load firmware / save…” opens a `.fwsc`
  package or `.fm1save` setup. “Export save…” writes the firmware and its latest saved patches
  and settings to one portable file. Edits in RAM need the firmware’s own Save command first.
- **The project keeps the firmware and its patches.** The package and every flash sector the
  firmware has written are saved with the song, so it reopens with the same sounds.
- **Timing:** the emulator runs a little ahead of the DAW and reports that delay as the plugin's
  latency, so the DAW compensates and notes land where they were placed. The status bar shows
  how much faster than real time the firmware could run on this computer; most run at 3–6x,
  the heaviest at about 1.5x.

**Download it** from [the releases](https://github.com/joakimeriksson/fm1-emu/releases/latest),
for Macs with Apple silicon (M1 or later). The zip has the three plugins and an `INSTALL.txt` that
says where each goes. Until a release is signed with an Apple Developer ID, macOS blocks it until
you allow it, with one Terminal command that `INSTALL.txt` gives.

**Build and install it yourself (macOS, Apple silicon).** You need Rust, CMake and Ninja
(`brew install cmake ninja`), then:

```sh
tools/build_plugin.sh
```

This builds the plugin and installs `FM-1.component`, `FM-1.vst3` and `FM-1.clap` in
`~/Library/Audio/Plug-Ins`. It then runs Apple's AU validator on them.

**In GarageBand:**
1. *Settings → Audio/MIDI*: tick *Enable Audio Units*, then quit and reopen GarageBand.
2. Make a *Software Instrument* track and open its Smart Controls (**B**).
3. Click the *Instrument* slot and choose *AU Instruments → fm1-emu → FM-1*.
4. Click the slot to open its window, then *Load firmware / save…*.
5. Play it with **⌘K** (Musical Typing) or a MIDI keyboard.

**In Logic:** a Software Instrument track's instrument slot, *AU Instruments → fm1-emu → FM-1*.

**In VST3 or CLAP hosts:** add *FM-1* (by fm1-emu) as an instrument on a track.

**How it's built:** it's one plugin written in Rust as a CLAP with
[nih-plug](https://github.com/robbert-vdh/nih-plug). [clap-wrapper](https://github.com/free-audio/clap-wrapper)
makes the AU and VST3 of it, and the plugin stays MIT. All its parts are MIT, ISC or Apache-2.0,
including Apple's AudioUnitSDK and Steinberg's VST3 SDK, which is MIT since 3.8.

**So far it has passed:**
- Apple's AU validator (`auval`);
- Steinberg's VST3 validator (47 of 47 tests);
- GarageBand, as an AU;
- Steinberg's VST3 test host.

Logic, Ableton and the Windows / Linux builds haven't been tried yet. More in
[crates/fm1-plugin](crates/fm1-plugin/README.md).

## How it works

The FM-1 is built on a JieLi AC791N: two cores of JieLi's own 32-bit pi32v2 CPU, with no
public instruction set manual. The instruction set here was recovered from the firmwares
themselves (`isa/`, `docs/isa-notes.md`) and checked against test programs built with JieLi's
toolchain. On top of the CPU sit models of the chip's timers, interrupts, flash, the
240×240 screen, the key matrix and encoders, the knobs, the audio output and the MIDI UART.
Hot code is compiled, to AArch64 natively and to WebAssembly in the browser.
How it was built and checked, step by step, is told in a technical report:
[Emulating a Synthesizer Before It Arrives](https://joakimeriksson.github.io/fm1-emu/fm1-emu-report.pdf)
(PDF, 12 pages), with a section on the real FM-1: what releasing FM-1 SID before it ran on one cost
its first users, the rounds that made it work there, and what fm1-dock's probes measured on the chip.

- `crates/`: `fm1-isa` (decoder tables), `fm1-core` (CPU and JITs), `fm1-soc` (the chip and
  the board), `fm1-live` (the native synth), `fm1-emu` (batch runner), `fm1-web` (the wasm
  build), `fm1-gdbstub`
- `web/`: the page; `web/fwsc.js` unpacks the update packages
- `docs/`: the hardware notes (`recon.md`), the instruction set (`isa-notes.md`), M-VAVE's
  firmware (`stock-firmware.md`); `PLAN.md` is the work log
- `tools/`, `probes/`: ISA extraction, benchmarks, differential test programs
- `fm1-sid/`: the SID study and player firmware, [joakimeriksson/fm1-sid](https://github.com/joakimeriksson/fm1-sid) as a submodule
  (its own README; `git submodule update --init` after a plain clone)

## Licences

The emulator is MIT (`LICENSE`). The firmwares are their authors' and are not part of this
repository; the page fetches them from the authors' sites. `fm1-sid/` (its own repository) has
files under other licences, among them its player firmware, GPL-3.0 since it is built on
Felucca's code: its LICENSING.md lists them. The plugin (`crates/fm1-plugin`) is MIT too; the libraries and SDKs it
builds with are permissive: MIT, ISC, Apache-2.0, BSD, Zlib, BSL-1.0, Unicode-3.0 and Unlicense, egui's built-in
fonts OFL-1.1 and the Ubuntu font licence, and Steinberg's VST3 SDK (3.8, through clap-wrapper) MIT. nih-plug is built
without its VST3 bindings, which are GPL. What the emulator emulates it learned from the chips' behaviour, the
community's reverse engineering and the firmwares' own sources as references; no GPL code is in this repository
(the test probe `probes/x0x/d909.c` builds X0X's GPL drum against it from a checkout outside it).

## Credits

Built on the community's reverse engineering of the FM-1:
[AL-255/FM-1-RE](https://github.com/AL-255/FM-1-RE),
[ip2k/lunar-modulator](https://github.com/ip2k/lunar-modulator),
kagaimiq's [jielie](https://kagaimiq.github.io/jielie), the hardware layer of
[hugelton/Felucca](https://github.com/hugelton/Felucca) and
[awesome-fm-1](https://github.com/cicloid/awesome-fm-1). Thanks to every firmware author for publishing their work.
