// Screen, input handling and saved settings. Key data is in layouts.js

const $ = id => document.getElementById(id);
const add = (parent, tag) => parent.appendChild(document.createElement(tag));

// ---- State ----
let layout = 'us', model = 'hybrid';
const dip = { us: new Set(), jis: new Set([1, 2]) };
let custom = {}; // Measured codes per layout + DIP combination: {"row,col": code}
let assigning = false, target = null, swallow = null;
let seen = new Set(), bad = new Set(), logs = [];
const down = new Set(), upAt = {};
let keys = [], fns = [];

// Storage may be unavailable or hold broken data: keep the defaults then
try { layout = localStorage.getItem('hhkb-layout') === 'jis' ? 'jis' : 'us'; } catch { }
try {
  const saved = localStorage.getItem('hhkb-model');
  if (Object.hasOwn(MODELS, saved)) model = saved;
} catch { }
if (!MODELS[model].layouts.includes(layout)) layout = 'us';
try {
  const saved = JSON.parse(localStorage.getItem('hhkb-dip'));
  for (const l in dip) dip[l] = new Set(saved[l]);
} catch { }
try { custom = JSON.parse(localStorage.getItem('hhkb-custom')) || {}; } catch { }
const save = (name, value) => { try { localStorage.setItem(name, value); } catch { } };
const saveCustom = () => save('hhkb-custom', JSON.stringify(custom));
const saveDip = () => save('hhkb-dip', JSON.stringify({ us: [...dip.us], jis: [...dip.jis] }));

// HYBRID keeps the unprefixed name so mappings saved before models existed still load
const profile = () => (model === 'hybrid' ? '' : model + ':') + layout + ':' + [...dip[layout]].sort().join('');

// ---- Build the screen ----
function buildKeyboard() {
  $('kb').innerHTML = '';
  keys = [];
  applyDip(layout, dip[layout]).forEach((row, y) => {
    let x = 0;
    for (const [col, [label, code, width, cls]] of row.entries()) {
      if (label !== null) addKey({ label, code, width, cls, x, y, col });
      x += width;
    }
  });
  // Mark keys that send a code another key also sends
  for (const key of keys) {
    if (keys.some(other => other !== key && other.codes.some(c => key.codes.includes(c)))) key.cls += ' dup';
  }
}

function addKey({ label, code, width, cls, x, y, col }) {
  const el = document.createElement('div');
  el.className = 'k';
  const height = cls === 'enter' ? 40 : 20;
  el.style.cssText = `left:${x / 15 * 100}%;top:${y * 20}%;width:${width / 15 * 100}%;height:${height}%`;

  // Color and front legend follow the physical key, not the DIP result
  const physical = LAYOUTS[layout][y][col][1].split('|')[0];
  const cap = add(el, 'span');
  cap.textContent = label;
  cap.dataset.front = FRONT_BY_LAYOUT[layout][physical] ?? FRONT[physical] ?? '';
  const mod = isMod(layout, physical) ? ' mod' : '';
  $('kb').appendChild(el);

  const id = `${y},${col}`, own = custom[profile()]?.[id];
  const key = { el, id, codes: own ? [own] : code ? code.split('|') : [], cls: (cls || '') + mod };
  el.title = cls === 'skip' ? '確認不要 (Windowsモード専用)' : key.codes.join(' / ');
  el.addEventListener('click', () => { if (assigning) { target = key; paint(); } });
  keys.push(key);
}

function buildFnChips() {
  $('fn').innerHTML = '';
  fns = [];
  // A code also sent without Fn cannot prove the Fn layer works
  const plain = new Set(keys.flatMap(k => k.codes));
  const mac = isMacMode(layout, dip[layout]);
  // macOS reports these keys under different codes
  const alias = mac ? { PrintScreen: 'F13', ScrollLock: 'F14', Pause: 'F15', Insert: 'Help' } : {};
  for (let [combo, code] of fnFor(layout)) {
    if (mac && layout === 'jis' && code === 'CapsLock') combo = 'Shift+' + combo; // without Shift it acts as Eisu
    const codes = alias[code] ? [code, alias[code]] : [code];
    if (codes.some(c => plain.has(c))) continue;
    if (mac && MODELS[model].noMacFn?.[layout]?.includes(code)) continue;
    const el = add($('fn'), 'div');
    el.textContent = `Fn+${combo} → ${codes.join(' / ')}`;
    fns.push({ el, codes });
  }
  for (const [combo, name] of MEDIA) {
    const el = add($('fn'), 'div');
    el.className = 'chip skip';
    const reason = name === 'Power' ? '押さない' : mac ? 'OSが処理' : 'Macモード専用';
    el.textContent = `Fn+${combo} → ${name} 確認不要 (${reason})`;
  }
}

// A six-way DIP block. Switches that do not change the layout are disabled
function buildDipSwitches() {
  $('dip').innerHTML = '';
  const block = add($('dip'), 'div');
  block.className = 'sw';
  add(block, 'b').textContent = 'ON';
  const list = add($('dip'), 'div');
  list.className = 'swlist';
  const effects = new Map(DIPS[layout]);

  for (let n = 1; n <= 6; n++) {
    const label = add(block, 'label');
    const box = add(label, 'input');
    label.append(n);
    const effect = effects.get(n);
    box.type = 'checkbox';
    box.id = 'sw' + n;
    box.disabled = !effect;
    box.checked = !!effect && dip[layout].has(n);
    box.title = box.ariaLabel = `SW${n} ${effect ?? '対象外'}`;
    if (!effect) continue;

    const row = add(list, 'label');
    row.htmlFor = box.id;
    row.textContent = `SW${n} ${effect}`;
    row.className = box.checked ? 'on' : '';
    box.addEventListener('change', () => {
      box.checked ? dip[layout].add(n) : dip[layout].delete(n);
      saveDip();
      box.blur();
      clear();
      build();
    });
  }
}

function build() {
  target = null;
  buildKeyboard();
  buildFnChips();
  buildDipSwitches();
  document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === model));
  document.querySelectorAll('[data-l]').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.l === layout);
    b.disabled = !MODELS[model].layouts.includes(b.dataset.l);
  });
  paint();
}

// ---- Update the screen ----
function clear() {
  seen.clear();
  bad.clear();
  down.clear();
  logs = [];
}

function keyState({ codes, cls }) {
  if (!codes.length) return 'na';
  if (codes.some(c => down.has(c))) return 'down';
  if (codes.some(c => bad.has(c))) return 'bad';
  if (codes.some(c => seen.has(c))) return 'ok';
  return cls.includes('skip') ? 'na' : '';
}

function paint() {
  let total = 0, done = 0;
  for (const key of keys) {
    const { el, codes, cls } = key;
    if (codes.length && !cls.includes('skip')) {
      total++;
      if (codes.some(c => seen.has(c))) done++;
    }
    el.className = ['k', cls, key === target ? 'target' : '', keyState(key)].join(' ');
  }
  for (const { el, codes } of fns) {
    const state = codes.some(c => down.has(c)) ? ' down' : codes.some(c => seen.has(c)) ? ' ok' : '';
    el.className = 'chip' + state;
  }
  $('prog').textContent = `確認 ${done} / ${total}` + (done === total ? ' 完了' : '');
  $('log').textContent = logs.join('\n');
}

function log(msg) {
  logs.unshift(msg);
  logs.length = Math.min(logs.length, 100);
}

function setColor(color) {
  document.querySelector('.case').dataset.color = color;
  document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === color));
  save('hhkb-color', color);
}

// ---- Keyboard input ----
addEventListener('keydown', e => {
  e.preventDefault();
  const c = e.code || e.key;
  if (assigning) {
    if (target) {
      (custom[profile()] ??= {})[target.id] = c;
      saveCustom();
      log(`割り当て ${c}`);
      swallow = c; // ignore the keyup of the key just assigned
      build();
    }
    return;
  }
  if (!e.repeat) {
    const gap = e.timeStamp - upAt[c];
    if (gap < 30) {
      bad.add(c);
      log(`! ${c} チャタリング疑い ${gap.toFixed(1)}ms`);
    }
    log(`down ${c}  key=${e.key}`);
  }
  down.add(c);
  seen.add(c);
  $('last').textContent = `key=${e.key}  code=${e.code}  keyCode=${e.keyCode}`;
  paint();
});

addEventListener('keyup', e => {
  e.preventDefault();
  const c = e.code || e.key;
  if (c === swallow) { swallow = null; return; }
  if (assigning) return;
  // Some keys (PrintScreen, IME keys) may emit keyup only
  seen.add(c);
  down.delete(c);
  upAt[c] = e.timeStamp;
  // macOS drops keyup for keys released while Meta is held
  if (c.startsWith('Meta')) down.clear();
  paint();
});

addEventListener('blur', () => { down.clear(); paint(); });

// ---- Buttons ----
function onButton(button) {
  if (button.id === 'assign') {
    assigning = !assigning;
    target = null;
    button.setAttribute('aria-pressed', assigning);
    $('last').textContent = assigning ? '画面のキーをクリック → 実機のキーを押す' : 'キーを押してください';
    paint();
  } else if (button.id === 'unassign') {
    delete custom[profile()];
    saveCustom();
    clear();
    build();
  } else if (button.id === 'reset') {
    clear();
    paint();
  } else if (button.dataset.m) {
    model = button.dataset.m;
    if (!MODELS[model].layouts.includes(layout)) {
      layout = 'us';
      save('hhkb-layout', layout);
    }
    save('hhkb-model', model);
    clear();
    build();
  } else if (button.dataset.c) {
    setColor(button.dataset.c);
  } else if (button.dataset.l) {
    layout = button.dataset.l;
    save('hhkb-layout', layout);
    build();
  }
}
document.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
  onButton(button);
  button.blur(); // keep Space/Enter from re-clicking
}));

// ---- Start ----
let color = 'white';
try { color = localStorage.getItem('hhkb-color') === 'sumi' ? 'sumi' : 'white'; } catch { }
setColor(color);
build();
