// Keyboard definitions. No DOM or storage access here.

// Models share the key layout and DIP switches. Only the differences are listed here.
// Each entry covers its Type-S variant. The JIS layout of Classic exists only as Type-S.
// noMacFn: Fn layer codes the manual marks as unsupported in Mac mode
const MODELS = {
  hybrid: {},
  classic: { noMacFn: { jis: ['PrintScreen'] } }
};

// Key spec: [label, code(s) joined by "|", width in units, class]
// Empty code = not detectable. null label = gap.
const chars = s => [...s].map(c => [c, /\d/.test(c) ? 'Digit' + c : 'Key' + c, 1]);
const shiftedDigits = [...'!"#$%&\'()'].map((c, i) => [c + '\n' + (i + 1), 'Digit' + (i + 1), 1]);
const homeRow = chars('ASDFGHJKL');

const LAYOUTS = {
  us: [
    [
      ['Esc', 'Escape', 1], ...chars('1234567890'),
      ['-', 'Minus', 1], ['=', 'Equal', 1], ['\\', 'Backslash', 1], ['`', 'Backquote', 1]
    ],
    [
      ['Tab', 'Tab', 1.5], ...chars('QWERTYUIOP'),
      ['[', 'BracketLeft', 1], [']', 'BracketRight', 1], ['Delete', 'Delete|Backspace', 1.5]
    ],
    [
      ['Control', 'ControlLeft|CapsLock', 1.75], ...homeRow,
      [';', 'Semicolon', 1], ["'", 'Quote', 1], ['Return', 'Enter', 2.25]
    ],
    [
      ['Shift', 'ShiftLeft', 2.25], ...chars('ZXCVBNM'),
      [',', 'Comma', 1], ['.', 'Period', 1], ['/', 'Slash', 1], ['Shift', 'ShiftRight', 1.75], ['Fn', '', 1]
    ],
    [
      [null, '', 1.5], ['Alt', 'AltLeft', 1], ['◇', 'MetaLeft', 1.5], ['Space', 'Space', 6],
      ['◇', 'MetaRight', 1.5], ['Alt', 'AltRight', 1]
    ]
  ],
  jis: [
    [
      ['Esc', 'Escape', 1], ...shiftedDigits,
      ['0', 'Digit0', 1], ['=\n-', 'Minus', 1], ['~\n^', 'Equal', 1], ['|\n¥', 'IntlYen', 1], ['BS', 'Backspace', 1]
    ],
    [
      ['Tab', 'Tab', 1.5], ...chars('QWERTYUIOP'),
      ['`\n@', 'BracketLeft', 1], ['{\n[', 'BracketRight', 1], ['Enter', 'Enter', 1.5, 'enter']
    ],
    [
      ['Control', 'ControlLeft|CapsLock', 1.75], ...homeRow,
      ['+\n;', 'Semicolon', 1], ['*\n:', 'Quote', 1], ['}\n]', 'Backslash', 1]
    ],
    [
      ['Shift', 'ShiftLeft', 2], ...chars('ZXCVBNM'),
      ['<\n,', 'Comma', 1], ['>\n.', 'Period', 1], ['?\n/', 'Slash', 1], ['_\n\\', 'IntlRo', 1],
      ['↑', 'ArrowUp', 1], ['Shift', 'ShiftRight', 1]
    ],
    [
      ['Fn', '', 1], [null, '', .25], ['半/全', 'Backquote', 1], ['◇', 'MetaLeft', 1], ['Alt', 'AltLeft', 1],
      ['無変換', 'NonConvert|Lang2', 1], ['Space', 'Space', 2.5], ['変換', 'Convert|Lang1', 1],
      ['Kana', 'KanaMode', 1], ['Alt', 'AltRight', 1], ['Fn', '', 1], [null, '', .25],
      ['←', 'ArrowLeft', 1], ['↓', 'ArrowDown', 1], ['→', 'ArrowRight', 1]
    ]
  ]
};

// DIP switches as [number, effect when ON]
const DIPS = {
  us: [
    [2, 'Macモード (SW1はOFF)'],
    [3, 'Delete→BS'],
    [4, '左◇→Fn'],
    [5, '◇⇔Alt']
  ],
  jis: [
    [1, 'Macモード'],
    [2, 'Control→英数 / 左Fn→Ctrl'],
    [3, 'BS→Del'],
    [4, '矢印→Shift,◇,Del,Ctrl'],
    [5, '左◇⇔左Alt']
  ]
};

const isMacMode = (layout, switches) => switches.has(layout === 'jis' ? 1 : 2);

// Returns a copy of the layout with the ON switches applied
function applyDip(layout, switches) {
  const rows = LAYOUTS[layout].map(row => row.map(key => [...key]));
  const find = code => rows.flat().find(key => key[1].split('|')[0] === code);
  const set = (key, label, code) => { key[0] = label; key[1] = code; };
  const swap = (a, b) => {
    const x = find(a), y = find(b), [label, code] = x;
    set(x, y[0], y[1]);
    set(y, label, code);
  };

  if (layout === 'us') {
    const leftMeta = find('MetaLeft'); // SW4 targets this position even after SW5
    if (switches.has(3)) set(find('Delete'), 'BS', 'Backspace');
    else if (switches.has(2)) find('Delete')[1] = 'Backspace'; // Mac mode sends BS
    if (switches.has(5)) {
      swap('MetaLeft', 'AltLeft');
      swap('MetaRight', 'AltRight');
    }
    if (switches.has(4)) set(leftMeta, 'Fn', '');
    return rows;
  }

  if (switches.has(2)) {
    set(find('ControlLeft'), '英数', 'CapsLock|Lang2');
    set(rows[4][0], 'Ctrl', 'ControlLeft');
  }
  if (switches.has(3)) set(find('Backspace'), 'Del', 'Delete');
  if (switches.has(4)) {
    // Left/right side of the sent modifier is not documented: accept both
    set(find('ArrowUp'), 'Shift', 'ShiftLeft|ShiftRight');
    set(find('ArrowDown'), '◇', 'MetaLeft|MetaRight');
    set(find('ArrowLeft'), 'Del', 'Delete');
    set(find('ArrowRight'), 'Ctrl', 'ControlLeft|ControlRight');
  }
  if (switches.has(5)) swap('MetaLeft', 'AltLeft');
  // Mac mode: keys beside Space send Eisu / Kana
  if (switches.has(1)) {
    set(find('NonConvert'), '英数', 'Lang2');
    set(find('Convert'), 'かな', 'Lang1');
    find('Backquote')[3] = 'skip'; // Hankaku/Zenkaku works in Windows mode only
    // Observed on the user's Mac: this key appears to send right Command
    set(find('KanaMode'), 'Kana', 'KanaMode|MetaRight');
  }
  return rows;
}

// Legends printed on the front face of the keycaps, by physical key (base code)
const FRONT = {
  Escape: 'Power', Tab: 'Caps',
  KeyI: 'PSc', KeyO: 'ScrLk', KeyP: 'Pus',
  KeyA: 'Vol-', KeyS: 'Vol+', KeyD: 'Mute', KeyF: 'Eject',
  KeyH: '*', KeyJ: '/', KeyK: 'Home', KeyL: 'PgUp',
  KeyN: '+', KeyM: '-', Comma: 'End', Period: 'PgDn',
  Minus: 'F11', Equal: 'F12',
  ...Object.fromEntries([...'1234567890'].map((d, i) => ['Digit' + d, 'F' + (i + 1)]))
};
const FRONT_BY_LAYOUT = {
  us: {
    Backslash: 'Ins', Backquote: 'Del', Delete: 'BS', Enter: 'Enter',
    BracketLeft: '↑', Semicolon: '←', Quote: '→', Slash: '↓'
  },
  jis: {
    IntlYen: 'Ins', Backspace: 'Del',
    BracketLeft: '↑', Semicolon: '←', Quote: '→', Slash: '↓',
    ArrowUp: 'Shift', ArrowLeft: 'Del', ArrowDown: '◇', ArrowRight: 'Ctrl'
  }
};

// Keycaps in the darker color, by physical key. Fn has no code
const MOD_CODES = /^(Escape|Tab|Enter|Backspace|Delete|Control|Shift|Alt|Meta|Arrow|NonConvert|Convert|KanaMode)/;
const isMod = (layout, code) => !code || MOD_CODES.test(code) || (layout === 'jis' && code === 'Backquote');

// Fn layer: [combo, code]. A null combo is filled from the number row
const FN_COMMON = [
  ...Array.from({ length: 12 }, (_, i) => [null, 'F' + (i + 1)]),
  ['Tab', 'CapsLock'],
  ['I', 'PrintScreen'], ['O', 'ScrollLock'], ['P', 'Pause'],
  ['K', 'Home'], ['L', 'PageUp'], [',', 'End'], ['.', 'PageDown'],
  ['H', 'NumpadMultiply'], ['J', 'NumpadDivide'], ['N', 'NumpadAdd'], ['M', 'NumpadSubtract']
];
const FN_BY_LAYOUT = {
  us: [
    ['\\', 'Insert'], ['`', 'Delete'],
    ['[', 'ArrowUp'], [';', 'ArrowLeft'], ["'", 'ArrowRight'], ['/', 'ArrowDown'],
    ['Return', 'NumpadEnter']
  ],
  jis: [['¥', 'Insert'], ['BS', 'Delete'], ['Enter', 'NumpadEnter']]
};
function fnFor(layout) {
  const numberRow = [...'1234567890-', layout === 'us' ? '=' : '^'];
  const common = FN_COMMON.map(([combo, code], i) => [combo ?? numberRow[i], code]);
  return common.concat(FN_BY_LAYOUT[layout]);
}

// Media/power combos: never counted, shown with the reason
const MEDIA = [['A', 'Vol_Dn'], ['S', 'Vol_Up'], ['D', 'Mute'], ['F', 'Eject'], ['Esc', 'Power']];
