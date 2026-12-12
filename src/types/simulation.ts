export type AttackMode = 'dictionary' | 'bruteforce' | 'hybrid';

export type SimulationBehavior = 'realistic' | 'visual_unlock';

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'cracked' | 'exhausted';

export type StrengthTier =
  | 'Sangat Lemah'
  | 'Lemah'
  | 'Sedang'
  | 'Kuat'
  | 'Sangat Kuat';

export interface CharsetFlags {
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
}

export interface ScenarioPreset {
  id: string;
  label: string;
  email: string;
  password: string;
  recommendedMode: AttackMode;
  difficultyLabel: StrengthTier;
  description: string;
}

export interface TerminalLogEntry {
  id: number;
  attemptNumber: number;
  candidate: string;
  strategyTag: string;
  matched: boolean;
  timestampMs: number;
}

export interface CharacterComposition {
  lowercase: number;
  uppercase: number;
  digits: number;
  symbols: number;
  uniqueChars: number;
  hasCommonWord: boolean;
  hasEmailOverlap: boolean;
  hasSequenceOrRepeat: boolean;
}

export interface ModeCrackEstimate {
  mode: AttackMode;
  label: string;
  durationLabel: string;
  resistanceScore: number; // 0-100
  note: string;
}

export interface PasswordAnalysis {
  length: number;
  poolSize: number;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  keyspaceFormatted: string;
  score: number; // 0-100
  tier: StrengthTier;
  crackSecondsLog10: number;
  bruteforceDuration: string;
  modeEstimates: ModeCrackEstimate[];
  composition: CharacterComposition;
  vulnerabilities: string[];
  recommendations: string[];
}

export interface DifficultyBenchmark {
  id: string;
  label: string;
  samplePassword: string;
  email: string;
  tier: StrengthTier;
  entropyBits: number;
  crackSecondsLog10: number;
  durationLabel: string;
  recommendedMode: AttackMode;
}
