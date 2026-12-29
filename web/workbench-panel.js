// Android-only controller and geometry for the full-screen FM-1 instrument.
// All firmware controls retain their original 1280x820 matrix hit coordinates.
export const PANEL_W = 1280, PANEL_H = 820;
const KEYBOARD_Y = 558;
export const LCD = { x: 370, y: 42, w: 480, h: 480 };

export function panelLayout(viewWidth, viewHeight) {
  const width = Math.max(PANEL_W, Math.min(3000, Math.round(PANEL_H * viewWidth / Math.max(1, viewHeight))));
  const extra = width - PANEL_W, left = Math.floor(extra / 2), right = extra - left;
  // Expand ONLY two empty chassis gutters alongside the LCD. Knobs, labels,
  // function buttons and the 240x240 display remain geometrically intact.
  const bands = [
    { x: 0, w: 332, dx: 0, dw: 332 },
    { x: 332, w: 16, dx: 332, dw: 16 + left },
    { x: 348, w: 524, dx: 348 + left, dw: 524 },
    { x: 872, w: 18, dx: 872 + left, dw: 18 + right },
    { x: 890, w: 390, dx: 890 + extra, dw: 390 },
  ];
  function mapX(x, y) {
    if (y >= KEYBOARD_Y) return x * width / PANEL_W;
    const b = bands.find(b => x <= b.x + b.w) || bands.at(-1);
    return b.dx + (x - b.x) * b.dw / b.w;
  }
  function sourceX(x, y) {
    if (y >= KEYBOARD_Y) return x * PANEL_W / width;
    const b = bands.find(b => x <= b.dx + b.dw) || bands.at(-1);
    return b.x + (x - b.dx) * b.w / b.dw;
  }
  function rect(x, y, w, h) {
    return { x: mapX(x,y), y, w: mapX(x+w,y)-mapX(x,y), h };
  }
  return { width, height: PANEL_H, bands, keyboardY: KEYBOARD_Y, mapX, sourceX, rect };
}

export function paintPanel(ctx, source, layout) {
  for (const b of layout.bands)
    ctx.drawImage(source, b.x, 0, b.w, layout.keyboardY, b.dx, 0, b.dw, layout.keyboardY);
  ctx.drawImage(source, 0, layout.keyboardY, PANEL_W, PANEL_H-layout.keyboardY,
    0, layout.keyboardY, layout.width, PANEL_H-layout.keyboardY);
}

const wrap = (index, length) => ((index % length) + length) % length;

// Navigation is deliberately independent of DOM, audio, and firmware storage.
export class LauncherNavigation {
  constructor() { this.page = "main"; this.focus = 0; this.dropdown = null; }
  move(delta, rows) {
    this.dropdown = null;
    this.focus = wrap(this.focus + Math.trunc(delta), Math.max(1, rows.length));
    return rows[this.focus];
  }
  pick(index, rows) {
    this.focus = Math.max(0, Math.min(rows.length-1,index));
    this.dropdown = null;
    return rows[this.focus];
  }
  setPage(page) { this.page = page; this.focus = 0; this.dropdown = null; }
  current(rows) { return rows[Math.min(this.focus, rows.length-1)]; }
  adjust(delta, rows, options, value) {
    const row = this.current(rows);
    if (!row?.options || !options.length) return null;
    this.dropdown = row.id;
    const current = Math.max(0, options.findIndex(item => item.value === value));
    return options[wrap(current + Math.trunc(delta), options.length)].value;
  }
}

function pos(element, r, layout) {
  element.style.left = (r.x / layout.width * 100) + "%";
  element.style.top = (r.y / layout.height * 100) + "%";
  element.style.width = (r.w / layout.width * 100) + "%";
  element.style.height = (r.h / layout.height * 100) + "%";
}

// A single accessible LCD interface. All actions delegate to the existing
// emulator/updater APIs, not a second catalog or copy of the synth engine.
export function createWorkbenchUI(doc, stage, api) {
  const nav = new LauncherNavigation();
  const el = (tag, cls, txt) => {
    const node = doc.createElement(tag); node.className = cls;
    if (txt) node.textContent = txt;
    return node;
  };
  const overlay = el("div", "wb-overlay");
  const lcd = el("section", "wb-lcd");
  lcd.setAttribute("aria-label", "Menú de firmware Workbench");
  const head = el("div", "wb-head", "NOW RUNNING");
  const title = el("div", "wb-current");
  const info = el("div", "wb-status");
  info.setAttribute("role", "status");
  const list = el("div", "wb-rows");
  const help = el("div", "wb-help");
  lcd.append(head,title,info,list,help);
  const modes = el("div", "wb-modes");
  const extras = el("div", "wb-extras");
  const modeButtons = [
    ["LCD", "LCD adaptable", () => api.display(true)],
    ["ORIGINAL", "LCD original", () => api.display(false)],
    ["MENÚ", "Salir al menú de firmware", () => api.exit()],
  ];
  const extraButtons = [
    ["MIDI", "Conectar MIDI", () => api.native("midi")],
    ["AUDIO", "Opciones de audio", () => api.native("audio")],
    ["INFO", "Datos de sonido", () => api.native("info")],
  ];
  const key = ([label, desc, action]) => {
    const b = el("button", "wb-key",label); b.type="button";
    b.setAttribute("aria-label",desc);
    b.addEventListener("click", event => { event.stopPropagation(); action(); }); return b;
  };
  modes.append(...modeButtons.map(key)); extras.append(...extraButtons.map(key));
  overlay.append(lcd,modes,extras); stage.append(overlay);
  let signature = "";
  const rows = () => api.rows(nav.page);
  const options = row => api.options(row.id);
  const change = (row, value) => api.change(row.id, value);

  function activate(row) {
    if (!row || row.disabled) return;
    if (row.options) {
      nav.dropdown = nav.dropdown === row.id ? null : row.id;
    } else if (row.page) {
      nav.setPage(row.page);
    } else api.action(row.id);
    render(true);
  }

  function render(force=false) {
    const state = api.state();
    overlay.hidden = state.screenOnly;
    lcd.hidden = state.phase === "running";
    modes.hidden = state.phase !== "running";
    extras.hidden = state.phase === "starting" || state.phase === "stopping";
    if (lcd.hidden || overlay.hidden) return;
    const items = rows();
    const row = nav.current(items);
    const open = nav.dropdown && row?.id === nav.dropdown && row.options;
    const opts = open ? options(row) : [];
    const selected = open ? api.value(row.id) : "";
    const status = state.message || "";
    const next = JSON.stringify([state.phase,state.name,status,nav.page,nav.focus,nav.dropdown,items,opts,selected]);
    if (!force && next === signature) return;
    signature=next;
    head.textContent = state.phase === "starting" ? "STARTING" : state.phase === "stopping" ? "SAVING" :
      nav.page === "main" ? "NOW RUNNING · STOPPED" : "WORKBENCH · " + (nav.page === "files" ? "FILES" : "SETTINGS");
    title.textContent = state.name;
    info.textContent = status || "PLAY / STOP para iniciar";
    list.replaceChildren();
    if (state.phase !== "menu") {
      help.textContent = "Espera…";
      return;
    }
    const make = (label, value, active, onClick, disabled=false) => {
      const b=el("button","wb-row");
      b.type="button"; b.disabled=disabled;
      b.setAttribute("aria-pressed",String(active));
      b.append(el("span","wb-row-label",label),el("span","wb-row-value",value || ""));
      b.addEventListener("click",onClick);
      list.append(b);
      return b;
    };
    if (open) {
      const index=Math.max(0,opts.findIndex(o=>o.value===selected));
      // A real list in the LCD: only the visible neighborhood, never 100+
      // nodes or a system dropdown over the virtual instrument.
      const first=Math.max(0,Math.min(index-1,opts.length-4));
      for (const o of opts.slice(first,first+4))
        make(o.label,o.value===selected?"✓":"",o.value===selected,()=>{
          change(row,o.value); nav.dropdown=null; render(true);
        });
      make("Volver", (index+1)+"/"+opts.length,false,()=>{nav.dropdown=null;render(true);});
      help.textContent="KNOB 1 elige · SEL/SCL confirma · PLAY inicia";
    } else {
      const first=Math.max(0,Math.min(nav.focus-1,items.length-4));
      for (let i=first;i<Math.min(first+4,items.length);i++) {
        const row=items[i];
        make(row.label,row.value ?? "",i===nav.focus,()=>{
          nav.pick(i,items); activate(row);
        },Boolean(row.disabled));
      }
      help.textContent="SELECT navega · KNOB 1 elige · SEL/SCL confirma · PLAY inicia";
    }
  }

  return {
    render,
    resize(layout, width, height, left, top) {
      Object.assign(overlay.style,{width:width+"px",height:height+"px",left:left+"px",top:top+"px"});
      pos(lcd,layout.rect(LCD.x,LCD.y,LCD.w,LCD.h),layout);
      pos(modes,layout.rect(904,404,348,64),layout);
      pos(extras,layout.rect(904,480,348,61),layout);
      overlay.style.setProperty("--wb-scale",String(height/PANEL_H));
      overlay.style.setProperty("--wb-font",Math.max(9,Math.min(20,height/PANEL_H*24))+"px");
    },
    turn(id,delta) {
      if (api.state().phase!=="menu" || !delta) return;
      const items=rows();
      if (id===0) nav.move(delta,items);
      else if (id===2) {
        const row=nav.current(items);
        if (!row?.options || row.disabled) return;
        const value=nav.adjust(delta,items,options(row),api.value(row.id));
        if (value!==null) change(row,value);
      } else return;
      render(true);
    },
    activate() { if (api.state().phase==="menu") activate(nav.current(rows())); },
    reset() { nav.setPage("main"); render(true); },
    nav,
  };
}
