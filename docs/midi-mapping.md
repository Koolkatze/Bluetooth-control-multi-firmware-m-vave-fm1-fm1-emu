# M-VAVE FM-1 físico ↔ Workbench: MIDI USB-C y BLE

## Blackhole beta 5: FM-1 nuevos con UC25HQ80

El Blackhole 9100 compilado con fm1-base antiguo solo reconocía el flash
Puya P25Q80 (`0x856014`). Los FM-1 recientes pueden montar UC25HQ80
(`0xB36014`). Si la memoria es desconocida, el firmware evita iniciar
`ota_session()` y vuelve a su interfaz: el instalador no recibe bloques.
La beta 5 incorpora el [parche upstream de fm1-base del 4 de noviembre](https://github.com/charlesvestal/fm1-base/commit/e75b072edfb74d3943359ab8e216799452e51759)
que permite **ambos chips de 1 MiB**, mantiene la protección para el resto y
anuncia la identidad distinta `FM-1_910500`. No se ha probado en un FM-1 real.

La beta 5 no puede desbloquear a distancia el cargador del firmware antiguo:
si cero bloques y vuelve a 9100, no repitas el mismo procedimiento USB-MIDI.
Primero identifica el chip y guarda la flash completa de tu propio FM-1.
La [guía de recuperación](https://thefirmwarehub.com/tools/rescue/) recomienda
ROM download mode. En Android, [FM-1 Flasher](https://github.com/ekim-pl/android-fm1-flasher/releases/tag/v0.16.0)
ofrece Settings → Experimental features → Devices → Instrument tools:
**Read and back up ROM flash** (lectura, identificación JEDEC, copia verificada)
y **Install firmware** (plan ROM separado). La ruta ROM es experimental en
Android; solo escribe tras revisar el plan, guardar la copia, confirmar el
modelo FM-1 y comprobar que conserva bootloader y datos de fábrica. No
formatees el disco ROM ni instales un bootloader diferente. No desconectes
mientras haya escritura. No utilices backups de otra unidad.

## Recuperación de instalación física (Workbench 0.2.17)

Durante una actualización, el puerto USB pertenece en exclusiva al instalador.
Los bloques se responden inmediatamente y se permiten los reintentos del
FM-1 (tres esperas de 5 s). Cada fase muestra el número de bloques,
repeticiones y último offset. Si el dispositivo desaparece al reiniciar,
se comprueba su identidad antes de continuar con el cargador; no se
repite automáticamente una escritura que no se pudo confirmar.

Si regresa a Blackhole, no instales otra vez por reflejo. Los paquetes beta 4
publicados tienen la misma identidad FM-1_9100 que versiones anteriores.
Comprueba **ⓘ → Pantalla FM-1 automática**: si anuncia Mirror y sincroniza la
pantalla, está disponible la nueva capacidad. Si permanece en modo
cargador, conserva alimentación y usa el mismo paquete; no inicies
un firmware diferente ni desconectes durante escritura activa.

## Blackhole Remote Mirror (Workbench v0.2.16 / Blackhole beta 4)

La ruta USB es ahora automática para un único FM-1 identificado por sus
descriptores MIDI; si hay varios, usa el selector MIDI. El modo Automático
reconoce el nombre Blackhole y mantiene el saludo CC102=42. Los controles
de una versión Blackhole anterior siguen funcionando sin actualizar su
firmware físico. La APK ya no descarta comandos de panel cuando la lectura
LCD retiene momentáneamente el mutex nativo.

Para ver **exactamente el LCD del firmware emulado en el FM-1 físico**,
instala una vez **Blackhole Remote Mirror beta 5** (USB-only o Bluetooth+USB; beta 4 solo en unidades compatibles).
Desde Workbench v0.2.17, conecta el cable USB de datos: se detecta el
FM-1, se reintenta automáticamente cada dos segundos y se duplica el LCD
al recibir el saludo de Mirror, sin botón de activación. En el motor nativo
se inicia el firmware seleccionado si no hay ninguno en ejecución;
al cambiarlo, se vuelve a sincronizar. El botón ⓘ y el diagnóstico MIDI
muestran el estado real y los bloques confirmados. El motor WebAssembly
puede requerir el gesto de inicio del audio. El audio sigue en el teléfono: la pantalla física recibe
píxeles, no ejecuta el sintetizador seleccionado. Cambiar de firmware
emulado no escribe nunca la memoria del FM-1.

- USB únicamente para LCD, aunque ambas variantes permiten control USB.
  La variante Bluetooth+USB conserva MIDI por BLE.
- El saludo de capacidad USB CC104=43 en canal 16 es obligatorio; Blackhole
  anterior no lo emite y no recibe datos de pantalla.
- Datos SysEx no comerciales: `F0 7D 42 48 op seq ... F7` con 7 bits.
  Operaciones 1 inicio, 2 fin, 3 keepalive, 4 bloque.
  Bloque: índice 0..224 en dos bytes de 7 bits, modo 0 (RGB565 LE packed)
  o 1 (RLE), 16x16 píxeles. La pantalla usa el orden de bytes de la LCD.
  El FM-1 confirma cada bloque con canal 16 CC103=seq; un único mensaje
  en vuelo, reintentos y actualización de las zonas modificadas.
- Tras desconexión, inactividad o pérdida del saludo de capacidad vuelve la interfaz Blackhole.
  No se exige instalar el firmware elegido del emulador.
- El enlace real, su tasa de refresco y la compilación no certifican el
  dispositivo físico. Conserva el método de recuperación antes de instalar
  el nuevo Blackhole. No es seguro flashear automáticamente.

Las pruebas Java/C comparten vectores RGB565 reales: 225 bloques, RLE,
datos crudos, confirmación, reintento, cambios parciales, límites de
coordenadas y retorno al controlador tras caducar/desconectar.

## Instalar en el FM-1 físico cualquier firmware FM-1 seleccionado

La APK Android incluye una acción separada **«Instalar firmware seleccionado
en FM-1»**. Toma el .fwsc disponible del firmware elegido en Workbench
(desde el catálogo, después de actualizarlo o importado por ti), verifica
SHA-256 y la identidad del paquete y **usa USB-MIDI para reescribir el
firmware del FM-1 real**. El controlador físico no se modifica al pulsar
«Actualizar seleccionado», «Actualizar todos», elegir o iniciar un
firmware en el emulador.

No hace falta seleccionar un dispositivo USB manualmente: Workbench
busca FM-1 USB-MIDI ya conectado y también detecta nuevas conexiones
mientras está abierta la búsqueda. La identidad del FM-1 se verifica
con SysEx antes de continuar. Puedes cancelar la búsqueda sin riesgo.
El sistema debe exponer el FM-1 como MIDI USB bidireccional.

Para evitar instalaciones accidentales, se identifica primero el
dispositivo FM-1 USB y se solicita expresamente el consentimiento
**«¿Seguro que quieres instalar firmware personalizado? ... bajo tu
propia responsabilidad»**. El proceso solo escribe si aceptas, y
verifica el firmware tras el reinicio. No admite BLE, firmwares SMK-37
ni cualquier archivo binario sin formato compatible. Es experimental
y no está probado con un FM-1 real: un corte de alimentación puede
dejarlo inoperativo. Conserva el método de recuperación y el firmware
original. Recursos adicionales -res.bin no se transfieren por esta acción.

## Pantalla cuadrada HD: imagen de arranque del agujero negro

Se ha sustituido el diseño anterior, que calculaba la imagen usando
cuadrados de **4 × 4 píxeles**, por una rasterización de alta definición
de la referencia ilustrada, con **240 × 144 píxeles indexados en RGB565
(64 colores)**. La zona inferior de 96 filas se dibuja en tiempo real
para completar los **240 × 240 píxeles del FM-1**. El arranque se mantiene
visible durante 1,6 s como mínimo; las notas MIDI y los LED físicos
siguen procesándose mientras se ve la ilustración.

La pantalla normal tiene una miniatura auténtica del mismo agujero
negro de 64 × 44 píxeles, no el antiguo círculo generado por bloques.
La batería, el enlace USB/BLE y el piano de 27 teclas continúan
siendo **dinámicos**, por lo que no aparecen en el arranque lecturas
falsas de batería o conexiones.

Los datos gráficos están embebidos en el código fuente del
[generador HD](../tools/generate_blackhole_bitmap.py), que genera
`app/blackhole_bitmap.h` antes de la compilación física; no se
necesita Internet en el FM-1 para dibujar el agujero negro.

### Pantalla de Blackhole Remote — arranque con pulsación obligatoria

El arranque muestra el agujero negro de alta resolución con efecto glitch
de entrada y espera **sin límite de tiempo** una nueva pulsación física
en cualquiera de las 27 teclas o botones. Cuando se pulsa, se reproduce
el glitch de salida y aparece el controlador. Durante toda la espera
continúan MIDI, conexión USB/BLE y las luces de las teclas.

Las paletas de bitmap se escriben con `swap16()` a `cv_px` porque la
LCD FM-1 recibe RGB565 con bytes intercambiados. El controlador usa
el agujero negro grande como fondo; la batería y los dos estados MIDI
tienen fondos **40% transparentes**, calculados por RGB565 premezclado.
El piano inferior se dibuja con fondo totalmente opaco y continúa
vinculado al estado real de las teclas.

## Blackhole Remote: MIDI controller (nuevo nombre del firmware físico)

El antiguo **Workbench Remote** pasa a llamarse **Blackhole Remote:
MIDI controller** en el FM-1 real. **No se cambia el protocolo MIDI de
Workbench Remote v1**, de modo que los perfiles y la detección
automática existentes del teléfono siguen siendo compatibles.

Su pantalla es **240 × 240 (cuadrada)**. En el arranque se dibuja un
**agujero negro pixel art**; posteriormente muestra batería estimada
en porcentaje, enlace USB MIDI (LINK/OFF), Bluetooth MIDI
(LINK/WAIT/OFF) y el piano completo de **27 teclas**. Una tecla
pulsada en el FM-1 físico se resalta en ese piano y enciende su
**LED físico**, ya que ambos leen `plat_keys()` a través de `ui.keys`;
soltarla apaga ambos. Ninguna animación de teclado sustituye al
escaneo real. Los paquetes de la variante USB-only muestran
Bluetooth como N/A.

El porcentaje se obtiene del ADC mediante una **escala aproximada**,
no de un medidor de carga calibrado: no debe tratarse como una lectura
electroquímica exacta. La conexión USB se identifica por el estado de
configuración USB del hardware; BLE diferencia un enlace MIDI activo
de uno enlazado pero todavía sin suscripción.

La implementación está automatizada en
`tools/patch_ctl1_workbench.py` y el dibujo en
`tools/blackhole_remote_display.inc`. **Estado experimental:** un
archivo .fwsc que compile no garantiza que los indicadores funcionen
en todos los estados reales del FM-1. Conservar firmware stock y
procedimiento de recuperación antes de flashear.

## REQUISITO: teléfono como pantalla + FM-1 físico como controlador completo

Para esta configuración **NO basta con instalar la APK en Android**.
Debes instalar **un firmware físico compatible con Workbench Remote en el
M-VAVE FM-1 real**. De lo contrario, con el CTL-1 estándar el teléfono
puede mostrar y ejecutar el firmware emulado, y recibir algunas notas y
CC, pero **SELECT, ALGORITHM y otros botones físicos no podrán actuar
como sus equivalentes del panel virtual**, porque CTL-1 no transmite
esas pulsaciones por MIDI.

- **FM-1 real**: firmware **Workbench Remote**, transmite teclas,
  botones, encoders y potenciómetro por MIDI USB o BLE.
- **Teléfono**: APK **FM-1 Workbench**, muestra la LCD del firmware
  emulado seleccionado (URBAN-1 u otro) y genera su audio.
- **Modo clásico**: Workbench no captura la LCD física. Con Blackhole
  Mirror beta 4, la dirección inversa (LCD emulada → FM-1 físico) sí está disponible.
- **Una sola instalación física inicial**: cambiar entre firmwares
  sintetizadores en la APK no implica reflashear el controlador.
- **Instalación física opcional por USB:** ahora existe una acción
  independiente «Instalar firmware seleccionado en FM-1», con comprobación
  de identidad y confirmación de riesgos. En cambio, las acciones
  «Actualizar seleccionado» y «Actualizar todos» solo gestionan la biblioteca
  del emulador. Nunca se flashea el FM-1 automáticamente ni por BLE.

Si se usa exclusivamente el panel táctil y el sonido del móvil,
Workbench Remote **no es necesario**.

## Objetivo

El FM-1 físico ejecuta su firmware controlador (por ejemplo, **CTL-1**), y
**la misma APK Workbench** ejecuta cualquiera de los firmwares FM-1 emulados
(URBAN-1 incluido) con su pantalla y audio propios. El FM-1 real es controlador;
**no se captura su LCD ni se flashea al seleccionar un firmware en Workbench**.
Con Blackhole Mirror se muestra el LCD del emulador en el dispositivo.

El receptor `MidiPanelMapper.java` alimenta la matriz original del FM-1
virtual: **27 teclas + 14 botones (IDs 0–40), 7 encoders, MASTER**.
El motor nativo Rust recibe los controles directamente, y la WebView solamente
refleja el estado. El motor WebAssembly de reserva recibe exactamente las mismas
acciones. BLE-MIDI y USB-MIDI tienen el mismo decodificador, sin depender de
los ajustes de "Transferencia USB → MIDI" del teléfono.

El botón **▲ → MIDI** abre conexión USB o búsqueda BLE, **Modo de mapeo**,
**Ver botones y knobs mapeados**, diagnóstico y desconexión.

## Perfiles disponibles

1. **Automático**: empieza con compatibilidad CTL-1 limitada si el nombre del dispositivo contiene
   `FM-1`, `CTL-1` o `M-VAVE`; cualquier otro dispositivo usa MIDI
   convencional. Cuando el firmware físico transmite el saludo
   **CC102 valor 42 en el canal 16**, conmuta automáticamente al
   mapeo completo Workbench Remote. El ajuste se conserva.
2. **Solo instrumento MIDI**: pasa notas/CC/program changes/reloj MIDI al
   puerto del firmware emulado sin intervenir en su panel.
3. **CTL-1 instalado**: transforma los mensajes que **sí emite** el CTL-1
   público en controles del panel virtual (tabla siguiente).
4. **Workbench Remote**: asignación 1:1 para TODOS los controles físicos,
   **solo si el firmware del FM-1 físico implementa el protocolo reservado
   descrito abajo**. Seleccionar este modo no cambia mágicamente CTL-1.

## CTL-1 público: mapa funcional (sin reflashear)

| FM-1 con CTL-1 | Mensaje que emite | Workbench |
|---|---|---|
| Teclas cromáticas F3–G5, octava original | Note on/off, canal ≠ 10, notas 53–79 | Teclas virtuales 14–40 |
| KNOB1 en banco A/B/C/D | CC 74/73/16/20 | Encoder virtual **KNOB1**, hardware ID 2 |
| KNOB2 en banco A/B/C/D | CC 71/72/17/21 | **KNOB2**, hardware ID 3 |
| KNOB3 en banco A/B/C/D | CC 1/75/18/22 | **KNOB3**, hardware ID 4 |
| KNOB4 en banco A/B/C/D | CC 7/76/19/23 | **KNOB4**, hardware ID 5 |
| PRESETS | Program Change | Encoder PRESETS, hardware ID 6 (cambios relativos) |
| PLAY (CTL-1 estándar) | MIDI Start / Stop | Transporte MIDI, **no** pulsación del panel |
| ENV (CTL-1 estándar) | CC64 | Sustain MIDI, **no** botón ENV del panel |
| REC (panic, CTL-1 estándar) | CC123 | All Notes Off MIDI, **no** botón REC |
| MASTER (configurable) | En CTL-1: EDIT → Sound → MASTER → CC11 | MASTER 0–1023 |
| Secuenciador / drums, canal 10 | Notas | Siguen entrando como MIDI musical |

- CTL-1 solo emite CC de **KNOB1–4 en la página Play/HOME**.
  Sus otras páginas editan los valores del propio CTL-1. Hay **cuatro bancos
  de cuatro CC**; cualquiera de los cuatro bancos apunta al correspondiente
  knob virtual, no a dieciséis knobs diferentes.
- Los encoders virtuales solo admiten **incrementos relativos**. Para
  prevenir saltos al conectar, el primer valor de cada CC establece su
  referencia; los movimientos siguientes giran el knob correspondiente.
- CTL-1 usa **CC1 también para LFO/mod wheel**, y el banco A usa CC1 para
  KNOB3: los dos eventos son indistinguibles por MIDI. No se puede garantizar
  ese control aislado con el firmware CTL-1 sin modificar.
- La selección de escalas/acordes, arpegiador y cambio de octava de CTL-1
  alteran las notas MIDI transmitidas. En ese caso NO se conoce qué tecla
  física se pulsó a partir del tono: las notas fuera de 53–79 pasan a MIDI
  musical; en el interior del rango se corresponden por **nota**, no por
  posición física. La asignación física exacta exige Workbench Remote.
- Otros botones (OCT±, FX, SCL/SEL, LFO, EDIT, GLO, HOME, SAVE, ARP, SEQ)
  y encoders (SELECT, ALGORITHM) **no transmiten automáticamente su pulsación
  o giro** en el firmware CTL-1 público. Una APK no puede recuperar eventos
  que el hardware no envía. Tampoco se puede inferir de forma fiable
  "qué botón se pulsó" desde las notas musicales.

Consulta el manual oficial del controlador:
https://charlesvestal.github.io/fm1-ctl/manual/

## Protocolo Workbench Remote v1: panel completo

Extensión MIDI **unidireccional**, de FM-1 físico → APK. Utiliza **canal 16**
reservado a control del panel, para no confundirlo con las notas de los
canales 1–15. No usa SysEx, funciona con el mismo perfil sobre USB MIDI y
BLE MIDI, sin esperar confirmaciones de UI y sin modificar el firmware
emulado.

| Elemento | MIDI enviado por firmware físico | Resultado virtual |
|---|---|---|
| 27 teclas (matriz 14–40) | Note on/off canal 16, notas **48–74** | ID 14 + nota − 48, pressed/released |
| 14 botones (matriz 0–13) | CC canal 16, números **80–93** | ID CC − 80; 127=pressed, 0=released |
| SELECT, PRESETS, ALGORITHM, KNOB1..4 | CC canal 16, números **94–100** | Encoder 0, 6, 1, 2, 3, 4, 5 |
| MASTER | CC canal 16, número **101** | ADC 0–1023 |
| Otros mensajes, canales 1–15 | Note/CC/Clock/Program Change | MIDI musical sin alterar |

El firmware remoto emite **CC102 valor 42 en canal 16** al conectarse y
periódicamente. Workbench, en modo **Automático**, cambia entonces al mapa
completo sin depender del nombre del dispositivo. La detección no se realiza
a partir de un CC musical normal. El saludo también reenvía el estado de las\nteclas/botones mantenidos para recuperar pulsaciones después de una reconexión;
la APK ignora estados idénticos repetidos.\n\nLos encoders son relativos: CC valor **1..6** = +1..+6 clicks;
CC valor **127..122** = −1..−6 clicks; 0 o 64 = sin movimiento.
Para evitar saltos/mensajes erróneos se rechazan cambios de magnitud >12.
Las posiciones absolutas y el cambio de banco local no necesitan
sincronizarse con el firmware del sintetizador emulado.

### Correspondencia de los 14 botones

| CC ch16 | ID del panel | Botón |
|---|---|---|
| 80 | 0 | OCT− |
| 81 | 1 | OCT+ |
| 82 | 2 | FX |
| 83 | 3 | SCL |
| 84 | 4 | ENV |
| 85 | 5 | LFO |
| 86 | 6 | EDIT |
| 87 | 7 | GLO |
| 88 | 8 | HOME |
| 89 | 9 | SAVE |
| 90 | 10 | ARP |
| 91 | 11 | SEQ |
| 92 | 12 | PLAY |
| 93 | 13 | REC |

Encoder 94 = SELECT; 95 = PRESETS; 96 = ALGORITHM;
97 = KNOB1; 98 = KNOB2; 99 = KNOB3; 100 = KNOB4.

**Requisito en firmware físico**: su scanner de matriz debe emitir
Note on/off + CC press/release para todos los botones/teclas, y mensajes
relativos de encoder y valores MASTER. Para evitar eventos duplicados,
en modo Remote el firmware puede optar por **no enviar** MIDI musical
de las teclas; alternativamente puede enviarlo en canales 1–15 y
la app lo tratará como performance MIDI independiente.
Enviar únicamente los CC del CTL-1 original **NO equivale a Remote**.

El protocolo es una especificación de Workbench, **no** una funcionalidad
afirmada del CTL-1 publicado. Adaptar el firmware hardware sería un proyecto
separado; para probar la APK no hace falta flashearlo.

### Adaptador de código fuente del CTL-1 (opcional, sin flasheo automático)

El repositorio incluye `tools/patch_ctl1_workbench.py` para transformar
**un clon local** del código fuente `charlesvestal/fm1-ctl` en un controlador
compatible con el modo **Workbench Remote**:

```sh
git clone --recursive https://github.com/charlesvestal/fm1-ctl.git
python3 tools/patch_ctl1_workbench.py ./fm1-ctl --dry-run
python3 tools/patch_ctl1_workbench.py ./fm1-ctl
```

Este script modifica **solo** `fm1-ctl/app/ui.c`, conserva
`ui.workbench-backup.c`, verifica cada punto de inserción y se detiene si
la estructura del archivo cambió. NO descarga un firmware, NO compila, NO
flashea y NO se conecta al FM-1.

La extensión envía transiciones de las 27 teclas físicas (canal 16,
notas 48–74), 14 botones (`CC80–93`), los 7 encoders (`CC94–100`) y
MASTER (`CC101`). Además, emite periódicamente `CC102=42` como
identificador del protocolo. Es un **modo controlador exclusivo**:
desactiva el bucle de interpretación local de CTL-1, que de otro modo
emitiría simultáneamente notas, cambios de programa, transporte y CC
que generarían activaciones duplicadas o incorrectas en Workbench.
El sintetizador GM, los arpegios y las páginas locales de CTL-1 dejan
de estar operativos mientras esta variante remota esté instalada; la
pantalla del FM-1 físico no puede mostrar los parámetros del firmware
del móvil con Blackhole anterior a beta 4. La variante Mirror añade el
canal USB de retorno descrito al inicio.

El botón físico **PLAY** se corresponde con el único botón PLAY del panel
emulado; pulsarlo de nuevo permite que el firmware emulado ejecute
PLAY/STOP o PLAY/PAUSE según su lógica. No existe un botón STOP físico
independiente que deba inventarse. **REC, FX, SEL/SCL, ENV, LFO, EDIT,
GLO, HOME, SAVE, ARP, SEQ y OCT±** transmiten `down`/`up` reales
para que cada firmware emulado gestione tanto la pulsación corta como la
larga. **SELECT, PRESETS y ALGORITHM** transmiten incrementos relativos
independientes de los cuatro knobs de parámetros.

**Para usar el modo Remote con un FM-1 real**, además de seleccionar ese
perfil en la APK, es imprescindible compilar `ctl.fwsc` con el toolchain
JieLi, las bibliotecas BLE y las dependencias descritas por el autor en
[BUILDING.md de CTL-1](https://github.com/charlesvestal/fm1-ctl/blob/main/BUILDING.md),
y **flashear voluntariamente** dicho firmware en el dispositivo físico.
No existe un binario validado adjunto a Workbench: el parche es código
fuente sin una prueba con el dispositivo real y podría necesitar ajustes
para cambios de versión upstream. No flashees hasta tener el método
de recuperación preparado. El funcionamiento de USB/BLE debe comprobarse
en hardware.

El firmware local del FM-1 conserva sus propias páginas y pantalla,
pero cuando se usa Workbench Remote **las funciones que editen ajustes
locales del CTL-1 no necesariamente cambian esos mismos parámetros en el
firmware emulado**: el evento físico acciona el botón/knob equivalente
en el panel virtual, que determina el comportamiento de su propio firmware.

## Verificación

La suite `tests/MidiPanelMapperTest.java` comprueba la matriz de teclas,
los cuatro bancos CTL-1, los 7 encoders, potenciómetro, realtime MIDI,
running status entre paquetes, paso de batería y la liberación de notas
en desconexión. No sustituye la prueba USB/BLE en hardware Android real:
que haya una sesión BLE emparejada no implica que lleguen mensajes MIDI;
utiliza **MIDI → Diagnóstico** para ver contadores reales.

Al sustituir una APK de desarrollo firmada con distinta clave puede ser
necesario desinstalar la anterior, lo que elimina datos privados.
Guarda/exporta primero los ajustes y proyectos que puedas.
