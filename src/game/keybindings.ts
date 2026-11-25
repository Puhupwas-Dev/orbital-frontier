export const BINDINGS_KEY = 'orbital-frontier:keys:v1';

export const KEY_ACTIONS = [
  { id: 'thrust', label: 'Forward thrust', codes: ['KeyW', 'ArrowUp'] },
  { id: 'reverse', label: 'Reverse thrust', codes: ['KeyS', 'ArrowDown'] },
  { id: 'left', label: 'Steer left', codes: ['KeyA', 'ArrowLeft'] },
  { id: 'right', label: 'Steer right', codes: ['KeyD', 'ArrowRight'] },
  { id: 'boost', label: 'Boost engines', codes: ['ShiftLeft', 'ShiftRight'] },
  { id: 'brake', label: 'Brake', codes: ['Space'] },
  { id: 'dock', label: 'Dock', codes: ['KeyE'] },
  { id: 'signal', label: 'Next signal', codes: ['KeyQ'] },
  { id: 'camera', label: 'Change camera', codes: ['KeyC'] },
  { id: 'shield', label: 'Shield pulse', codes: ['KeyF'] },
  { id: 'map', label: 'Sector map', codes: ['KeyT'] },
  { id: 'photo', label: 'Photo mode', codes: ['KeyP'] },
  { id: 'mute', label: 'Mute sound', codes: ['KeyM'] },
] as const;

export type KeyAction = typeof KEY_ACTIONS[number]['id'];
export type KeyBindings = Record<KeyAction, string[]>;

const EXTRA_CODES = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'ShiftLeft', 'ShiftRight', 'Enter',
  'Comma', 'Period', 'Slash', 'Semicolon', 'Quote',
  'BracketLeft', 'BracketRight', 'Backslash', 'Minus', 'Equal',
  'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide',
  'NumpadDecimal', 'NumpadEnter',
]);

export function allowedCode(code: unknown): code is string {
  return typeof code === 'string' &&
    (/^Key[A-Z]$/.test(code) || /^Digit[0-9]$/.test(code) ||
      /^Numpad[0-9]$/.test(code) || EXTRA_CODES.has(code));
}

export function defaultBindings(): KeyBindings {
  return Object.fromEntries(KEY_ACTIONS.map(action => [action.id, [...action.codes]])) as KeyBindings;
}

export function validateBindings(value: unknown): value is KeyBindings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).length !== KEY_ACTIONS.length) return false;
  const used = new Set<string>();
  for (const action of KEY_ACTIONS) {
    if (!Object.hasOwn(record, action.id)) return false;
    const codes = record[action.id];
    if (!Array.isArray(codes) || codes.length < 1 || codes.length > 2) return false;
    for (const code of codes) {
      if (!allowedCode(code) || used.has(code)) return false;
      used.add(code);
    }
  }
  return true;
}

export function readBindings(storage?: Pick<Storage, 'getItem'>): KeyBindings {
  try {
    const value: unknown = JSON.parse((storage ?? localStorage).getItem(BINDINGS_KEY) ?? 'null');
    if (validateBindings(value)) return cloneBindings(value);
  } catch { /* Default controls still work if storage is blocked. */ }
  return defaultBindings();
}

export function cloneBindings(bindings: KeyBindings): KeyBindings {
  return Object.fromEntries(KEY_ACTIONS.map(action => [action.id, [...bindings[action.id]]])) as KeyBindings;
}

export function saveBindings(bindings: KeyBindings, storage?: Pick<Storage, 'setItem'>): boolean {
  if (!validateBindings(bindings)) return false;
  try {
    (storage ?? localStorage).setItem(BINDINGS_KEY, JSON.stringify(bindings));
    return true;
  } catch { return false; }
}

export type BindingChange =
  | { ok: true; bindings: KeyBindings }
  | { ok: false; message: string };

export function rebindKey(bindings: KeyBindings, action: KeyAction, code: string): BindingChange {
  if (!validateBindings(bindings) || !KEY_ACTIONS.some(item => item.id === action)) {
    return { ok: false, message: 'The current keyboard layout is invalid. Reset it first.' };
  }
  if (!allowedCode(code)) {
    return { ok: false, message: 'Choose a letter, number, arrow, Shift, Space, Enter or punctuation key. Escape stays reserved for pause.' };
  }
  const conflict = KEY_ACTIONS.find(item => item.id !== action && bindings[item.id].includes(code));
  if (conflict) return { ok: false, message: `${keyLabel(code)} already controls ${conflict.label.toLowerCase()}. Choose another key.` };
  const result = cloneBindings(bindings);
  result[action] = [code];
  return { ok: true, bindings: result };
}

export function boundAction(bindings: KeyBindings, code: string): KeyAction | undefined {
  return KEY_ACTIONS.find(action => bindings[action.id].includes(code))?.id;
}

export function actionHeld(bindings: KeyBindings, action: KeyAction, held: ReadonlySet<string>): boolean {
  return bindings[action].some(code => held.has(code));
}

export function shortcutCode(action: KeyAction): string | undefined {
  const shortcuts: Partial<Record<KeyAction, string>> = {
    signal: 'KeyQ', camera: 'KeyC', shield: 'KeyF', map: 'KeyT', photo: 'KeyP', mute: 'KeyM',
  };
  return shortcuts[action];
}

export function keyLabel(code: string): string {
  const labels: Record<string, string> = {
    Space: 'Space', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', Enter: 'Enter',
    Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'",
    BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=',
    NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num ×',
    NumpadDivide: 'Num ÷', NumpadDecimal: 'Num .', NumpadEnter: 'Num Enter',
  };
  if (labels[code]) return labels[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^Numpad[0-9]$/.test(code)) return `Num ${code.slice(6)}`;
  return code;
}

export function bindingLabel(bindings: KeyBindings, action: KeyAction): string {
  return bindings[action].map(keyLabel).join(' / ');
}
