import type { AttackMode, CharsetFlags, SimulationBehavior } from '../types/simulation';
import { COMMON_DICTIONARY_WORDS } from './passwordAnalysis';

export interface CandidateStepResult {
  candidate: string;
  strategyTag: string;
  matched: boolean;
  exhausted: boolean;
  lockedIndices: boolean[];
}

export interface AttackEngineState {
  mode: AttackMode;
  behavior: SimulationBehavior;
  targetEmail: string;
  targetPassword: string;
  charset: string;
  dictionaryList: { word: string; tag: string }[];
  cursor: number;
  // Brute-force lexicographical state
  bfLength: number;
  bfIndices: number[];
  // Visual unlock progressive demo state
  lockedIndices: boolean[];
  slotCycles: number[];
}

export function buildCharsetString(flags: CharsetFlags): string {
  let chars = '';
  if (flags.lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (flags.uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (flags.digits) chars += '0123456789';
  if (flags.symbols) chars += '!@#$%^&*()-_+=.?';
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return chars;
}

function toLeet(word: string): string {
  return word
    .replace(/a/gi, '4')
    .replace(/e/gi, '3')
    .replace(/i/gi, '1')
    .replace(/o/gi, '0')
    .replace(/s/gi, '5');
}

function capitalize(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function buildEmailTokens(email: string): string[] {
  const local = (email.split('@')[0] || '').toLowerCase();
  const rawTokens = local.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const unique = new Set<string>();
  if (local.length >= 2) unique.add(local);
  for (const t of rawTokens) unique.add(t);
  return Array.from(unique);
}

export function buildDictionaryCandidates(
  email: string,
  targetPassword: string,
): { word: string; tag: string }[] {
  const seen = new Set<string>();
  const list: { word: string; tag: string }[] = [];

  const push = (word: string, tag: string) => {
    if (!word || seen.has(word)) return;
    seen.add(word);
    list.push({ word, tag });
  };

  // 1. Email-derived candidates first
  const emailTokens = buildEmailTokens(email);
  for (const tok of emailTokens) {
    push(tok, 'Kamus Email');
    push(`${tok}123`, 'Kamus Email');
    push(`${tok}2024`, 'Kamus Email');
    push(`${tok}2025`, 'Kamus Email');
    push(`${capitalize(tok)}123`, 'Kamus Email');
  }

  // 2. Common dictionary list
  for (const word of COMMON_DICTIONARY_WORDS) {
    push(word, 'Kamus Umum');
  }

  // Note: We only find it if it genuinely exists in the dictionary!
  // We keep targetPassword out of forced injection so dictionary attack is authentic.
  void targetPassword;
  return list;
}

export function buildHybridCandidates(
  email: string,
): { word: string; tag: string }[] {
  const seen = new Set<string>();
  const list: { word: string; tag: string }[] = [];

  const push = (word: string, tag: string) => {
    if (!word || seen.has(word)) return;
    seen.add(word);
    list.push({ word, tag });
  };

  const emailTokens = buildEmailTokens(email);
  const baseWords = [
    ...emailTokens,
    ...COMMON_DICTIONARY_WORDS.slice(0, 48).map((w) => w.replace(/[0-9!@]+$/g, '')),
  ].filter((w) => w.length >= 3);

  const suffixes = [
    '',
    '1',
    '12',
    '123',
    '99',
    '2023',
    '2024',
    '2025',
    '2026',
    '!',
    '@',
    '!123',
    '!2024',
    '!2025',
    '@2024',
    '#1',
  ];

  // Prioritize realistic combinations so common hybrid patterns appear within seconds
  for (const suffix of suffixes) {
    for (const base of baseWords) {
      const cap = capitalize(base);
      const leet = toLeet(base);
      const capLeet = capitalize(leet);

      push(`${base}${suffix}`, suffix ? 'Hybrid Akhiran' : 'Hybrid Dasar');
      push(`${cap}${suffix}`, 'Hybrid Kapital');
      push(`${leet}${suffix}`, 'Hybrid Leet');
      push(`${capLeet}${suffix}`, 'Hybrid Kapital+Leet');
    }
  }

  return list;
}

export function createAttackEngineState(
  mode: AttackMode,
  behavior: SimulationBehavior,
  targetEmail: string,
  targetPassword: string,
  charsetFlags: CharsetFlags,
): AttackEngineState {
  const charset = buildCharsetString(charsetFlags);
  let dictionaryList: { word: string; tag: string }[] = [];

  if (mode === 'dictionary') {
    dictionaryList = buildDictionaryCandidates(targetEmail, targetPassword);
  } else if (mode === 'hybrid') {
    dictionaryList = buildHybridCandidates(targetEmail);
  }

  const len = Math.max(1, targetPassword.length);

  return {
    mode,
    behavior,
    targetEmail,
    targetPassword,
    charset,
    dictionaryList,
    cursor: 0,
    bfLength: 1,
    bfIndices: [0],
    lockedIndices: new Array(len).fill(false),
    slotCycles: new Array(len).fill(0),
  };
}

function advanceBruteForceLexicographical(state: AttackEngineState): string {
  const { charset, bfIndices } = state;
  const candidate = bfIndices.map((idx) => charset[idx] ?? charset[0]).join('');

  // Increment odometer
  let pos = bfIndices.length - 1;
  while (pos >= 0) {
    bfIndices[pos]++;
    if (bfIndices[pos] < charset.length) {
      break;
    }
    bfIndices[pos] = 0;
    pos--;
  }

  if (pos < 0) {
    state.bfLength += 1;
    state.bfIndices = new Array(state.bfLength).fill(0);
  }

  return candidate;
}

export function stepAttackEngine(state: AttackEngineState): CandidateStepResult {
  const target = state.targetPassword;

  // Empty target guard
  if (!target) {
    return {
      candidate: '',
      strategyTag: 'Target Kosong',
      matched: false,
      exhausted: true,
      lockedIndices: [],
    };
  }

  // Visual Unlock Demonstration Mode (for any mode when user wants to watch full slot-by-slot lock-in)
  if (state.behavior === 'visual_unlock') {
    const activeIndex = state.lockedIndices.findIndex((locked) => !locked);
    if (activeIndex === -1) {
      return {
        candidate: target,
        strategyTag: 'Terdekode Penuh',
        matched: true,
        exhausted: false,
        lockedIndices: [...state.lockedIndices],
      };
    }

    const chars = state.charset.includes(target[activeIndex])
      ? state.charset
      : state.charset + target[activeIndex];

    // Each slot cycles through a deterministic slice of characters before locking
    const requiredCycles = Math.min(18, Math.max(6, (activeIndex * 3 + 8) % 16 + 6));
    state.slotCycles[activeIndex] += 1;

    if (state.slotCycles[activeIndex] >= requiredCycles) {
      state.lockedIndices[activeIndex] = true;
    }

    const candidateChars = target.split('').map((ch, idx) => {
      if (state.lockedIndices[idx]) return ch;
      if (idx === activeIndex) {
        const probeIdx =
          (state.cursor + idx * 7) % chars.length;
        return chars[probeIdx];
      }
      // Future unlocked slots flicker realistically
      const noiseIdx = (state.cursor * 5 + idx * 13) % chars.length;
      return chars[noiseIdx];
    });

    state.cursor += 1;
    const candidate = candidateChars.join('');
    const allLocked = state.lockedIndices.every(Boolean);

    return {
      candidate,
      strategyTag:
        state.mode === 'dictionary'
          ? 'Demo Kamus'
          : state.mode === 'hybrid'
          ? 'Demo Hybrid'
          : `Demo Posisi #${activeIndex + 1}`,
      matched: allLocked && candidate === target,
      exhausted: false,
      lockedIndices: [...state.lockedIndices],
    };
  }

  // Realistic Mode: Dictionary or Hybrid
  if (state.mode === 'dictionary' || state.mode === 'hybrid') {
    if (state.cursor >= state.dictionaryList.length) {
      return {
        candidate: '',
        strategyTag: state.mode === 'dictionary' ? 'Kamus Habis' : 'Mutasi Habis',
        matched: false,
        exhausted: true,
        lockedIndices: [...state.lockedIndices],
      };
    }

    const item = state.dictionaryList[state.cursor];
    state.cursor += 1;
    const matched = item.word === target;

    const locked = target.split('').map((ch, i) => matched || item.word[i] === ch);

    return {
      candidate: item.word,
      strategyTag: item.tag,
      matched,
      exhausted: false,
      lockedIndices: locked,
    };
  }

  // Realistic Mode: Pure Brute-Force Karakter Acak
  // Cap realistic demo exhaust limit at length 16 to avoid runaway
  if (state.bfLength > Math.max(target.length, 8)) {
    return {
      candidate: '',
      strategyTag: 'Ruang Kunci Terlalu Besar',
      matched: false,
      exhausted: true,
      lockedIndices: [...state.lockedIndices],
    };
  }

  const candidate = advanceBruteForceLexicographical(state);
  state.cursor += 1;
  const matched = candidate === target;
  const locked = target
    .split('')
    .map((ch, idx) => matched || (candidate.length === target.length && candidate[idx] === ch));

  return {
    candidate,
    strategyTag: `Brute Panjang ${candidate.length}`,
    matched,
    exhausted: false,
    lockedIndices: locked,
  };
}
