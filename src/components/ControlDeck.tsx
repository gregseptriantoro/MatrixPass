import {
  Eye,
  EyeOff,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  StepForward,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AttackMode,
  CharsetFlags,
  PasswordAnalysis,
  ScenarioPreset,
  SimulationBehavior,
  SimulationStatus,
} from '../types/simulation';
import { SCENARIO_PRESETS } from '../utils/passwordAnalysis';

interface ControlDeckProps {
  email: string;
  password: string;
  showPassword: boolean;
  selectedPresetId: string | null;
  mode: AttackMode;
  behavior: SimulationBehavior;
  charsetFlags: CharsetFlags;
  speed: number;
  status: SimulationStatus;
  analysis: PasswordAnalysis;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onToggleShowPassword: () => void;
  onSelectPreset: (preset: ScenarioPreset) => void;
  onGenerateStrongPassword: () => void;
  onModeChange: (mode: AttackMode) => void;
  onBehaviorChange: (behavior: SimulationBehavior) => void;
  onToggleCharset: (key: keyof CharsetFlags) => void;
  onSpeedChange: (speed: number) => void;
  onStartOrResume: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
}

const ATTACK_MODE_OPTIONS: {
  id: AttackMode;
  label: string;
  desc: string;
}[] = [
  {
    id: 'dictionary',
    label: 'Dictionary',
    desc: 'Mencoba daftar kata umum bocor dan variasi nama email.',
  },
  {
    id: 'bruteforce',
    label: 'Karakter Acak',
    desc: 'Menyapu kombinasi karakter demi karakter secara menyeluruh.',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    desc: 'Memutasikan kata kamus dengan kapital, leet-speak, dan tahun.',
  },
];

function getTierColorText(tier: PasswordAnalysis['tier']) {
  switch (tier) {
    case 'Sangat Lemah':
    case 'Lemah':
      return 'text-[#F87171]';
    case 'Sedang':
      return 'text-[#F59E0B]';
    case 'Kuat':
    case 'Sangat Kuat':
      return 'text-[#4ADE80]';
  }
}

function getTierBarColor(tier: PasswordAnalysis['tier']) {
  switch (tier) {
    case 'Sangat Lemah':
    case 'Lemah':
      return 'bg-[#EF4444]';
    case 'Sedang':
      return 'bg-[#F59E0B]';
    case 'Kuat':
    case 'Sangat Kuat':
      return 'bg-[#22C55E]';
  }
}

export function ControlDeck({
  email,
  password,
  showPassword,
  selectedPresetId,
  mode,
  behavior,
  charsetFlags,
  speed,
  status,
  analysis,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onSelectPreset,
  onGenerateStrongPassword,
  onModeChange,
  onBehaviorChange,
  onToggleCharset,
  onSpeedChange,
  onStartOrResume,
  onPause,
  onStep,
  onReset,
}: ControlDeckProps) {
  const [showBehaviorInfo, setShowBehaviorInfo] = useState(false);
  const isRunning = status === 'running';
  const activeModeInfo = ATTACK_MODE_OPTIONS.find((m) => m.id === mode)!;

  return (
    <aside
      aria-label="Panel kontrol simulasi"
      className="rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 p-5 sm:p-6 backdrop-blur-sm space-y-5"
    >
      {/* 1. Preset Skenario */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[#E2EFE7]">
            1. Target Email &amp; Password
          </h2>
          <button
            type="button"
            onClick={onGenerateStrongPassword}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#4ADE80] hover:text-[#86EFAC] transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buat Password Kuat</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SCENARIO_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#4ADE80]/60 bg-[#22C55E]/15 text-[#E2EFE7]'
                    : 'border-[#4ADE80]/15 bg-[#050A06]/70 text-[#86A392] hover:border-[#4ADE80]/35 hover:text-[#E2EFE7]'
                }`}
              >
                <div className="text-xs font-semibold truncate">{preset.label}</div>
                <div className="mt-0.5 text-[11px] text-[#86A392] truncate">
                  {preset.difficultyLabel} · {preset.password.length} char
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Input Email & Password Target */}
      <div className="space-y-3 border-t border-[#4ADE80]/12 pt-4">
        <div>
          <label htmlFor="target-email" className="block text-xs font-medium text-[#86A392] mb-1.5">
            Email Target Simulasi
          </label>
          <input
            id="target-email"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="nama@domain.id"
            className="w-full rounded-lg border border-[#4ADE80]/20 bg-[#050A06] px-3.5 py-2.5 font-mono text-sm text-[#E2EFE7] placeholder-[#86A392]/50 focus:border-[#4ADE80] focus:outline-none focus:ring-1 focus:ring-[#4ADE80]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="target-password" className="block text-xs font-medium text-[#86A392]">
              Password yang Diuji
            </label>
            <span className={`text-xs font-semibold ${getTierColorText(analysis.tier)}`}>
              {analysis.tier} ({analysis.effectiveEntropyBits} bit)
            </span>
          </div>

          <div className="relative">
            <input
              id="target-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Ketik password untuk diuji..."
              className="w-full rounded-lg border border-[#4ADE80]/20 bg-[#050A06] pl-3.5 pr-11 py-2.5 font-mono text-sm text-[#E2EFE7] placeholder-[#86A392]/50 focus:border-[#4ADE80] focus:outline-none focus:ring-1 focus:ring-[#4ADE80]"
            />
            <button
              type="button"
              onClick={onToggleShowPassword}
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#86A392] hover:text-[#4ADE80] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Live Inline Strength Meter */}
          <div className="mt-2 space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#050A06]">
              <div
                className={`h-full transition-all duration-200 ${getTierBarColor(analysis.tier)}`}
                style={{ width: `${Math.max(4, analysis.score)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#86A392] font-mono tabular-nums">
              <span>Skor: {analysis.score}/100</span>
              <span>Est. Brute-Force: {analysis.bruteforceDuration}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Strategi Serangan */}
      <div className="space-y-3 border-t border-[#4ADE80]/12 pt-4">
        <div className="text-xs font-semibold text-[#E2EFE7]">
          2. Strategi &amp; Perilaku Serangan
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#050A06] p-1 border border-[#4ADE80]/15">
          {ATTACK_MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#22C55E] text-[#050A06]'
                    : 'text-[#86A392] hover:text-[#E2EFE7]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#86A392] leading-relaxed">{activeModeInfo.desc}</p>

        {/* Behavior Toggle */}
        <div className="pt-1">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#86A392]">Perilaku Simulasi</span>
            <button
              type="button"
              onClick={() => setShowBehaviorInfo((v) => !v)}
              aria-expanded={showBehaviorInfo}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4ADE80] hover:text-[#86EFAC] transition-colors cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showBehaviorInfo ? 'Tutup Info' : 'Apa bedanya?'}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#050A06] p-1 border border-[#4ADE80]/15">
            <button
              type="button"
              onClick={() => onBehaviorChange('realistic')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                behavior === 'realistic'
                  ? 'bg-[#101B14] text-[#4ADE80] border border-[#4ADE80]/30'
                  : 'text-[#86A392] hover:text-[#E2EFE7]'
              }`}
            >
              Mode Realistis
            </button>
            <button
              type="button"
              onClick={() => onBehaviorChange('visual_unlock')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                behavior === 'visual_unlock'
                  ? 'bg-[#101B14] text-[#4ADE80] border border-[#4ADE80]/30'
                  : 'text-[#86A392] hover:text-[#E2EFE7]'
              }`}
            >
              Demonstrasi Visual
            </button>
          </div>
          {showBehaviorInfo && (
            <div className="mt-2 rounded-lg border border-[#4ADE80]/20 bg-[#050A06]/85 p-3 text-[11px] leading-relaxed text-[#86A392] space-y-1.5">
              <p>
                <span className="font-semibold text-[#E2EFE7]">Mode Realistis:</span> Menguji tebakan nyata. Jika kamus habis atau kombinasi terlalu panjang, simulasi menyatakan password bertahan.
              </p>
              <p>
                <span className="font-semibold text-[#E2EFE7]">Demonstrasi Visual:</span> Menampilkan animasi penguncian tiap karakter dari kiri ke kanan agar proses dekode tetap terlihat pada password kuat.
              </p>
            </div>
          )}
        </div>

        {/* Charset Selector for Brute-Force */}
        {mode === 'bruteforce' && (
          <div className="pt-1">
            <div className="mb-1.5 text-xs font-medium text-[#86A392]">
              Himpunan Karakter Pemindaian
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { key: 'lowercase', label: 'a-z' },
                  { key: 'uppercase', label: 'A-Z' },
                  { key: 'digits', label: '0-9' },
                  { key: 'symbols', label: '!@#' },
                ] as { key: keyof CharsetFlags; label: string }[]
              ).map((item) => {
                const enabled = charsetFlags[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleCharset(item.key)}
                    className={`rounded-md border py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      enabled
                        ? 'border-[#4ADE80]/50 bg-[#22C55E]/15 text-[#4ADE80]'
                        : 'border-[#4ADE80]/15 bg-[#050A06] text-[#86A392] hover:text-[#E2EFE7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Kecepatan & Kontrol Pemutaran */}
      <div className="space-y-4 border-t border-[#4ADE80]/12 pt-4">
        <div className="text-xs font-semibold text-[#E2EFE7]">
          3. Kecepatan &amp; Kendali Simulasi
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="speed-slider" className="font-medium text-[#86A392]">
              Kecepatan Simulasi
            </label>
            <span className="font-mono font-semibold text-[#4ADE80] tabular-nums">
              {speed} percobaan/dtk
            </span>
          </div>
          <input
            id="speed-slider"
            type="range"
            min={5}
            max={240}
            step={5}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-full accent-[#22C55E] cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[10px] text-[#86A392] font-mono tabular-nums">
            <span>5 /dtk (Lambat)</span>
            <span>120 /dtk</span>
            <span>240 /dtk (Cepat)</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {isRunning ? (
              <button
                type="button"
                onClick={onPause}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-sm font-semibold text-[#050A06] hover:bg-[#FBBF24] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Jeda</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartOrResume}
                disabled={!password}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#050A06] hover:bg-[#4ADE80] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>
                  {status === 'paused'
                    ? 'Lanjutkan'
                    : status === 'cracked' || status === 'exhausted'
                    ? 'Ulangi Simulasi'
                    : 'Mulai Simulasi'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onStep}
              disabled={isRunning || !password || status === 'cracked' || status === 'exhausted'}
              title="Jalankan 1 langkah kandidat"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4ADE80]/25 bg-[#101B14] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#E2EFE7] hover:border-[#4ADE80]/50 hover:text-[#4ADE80] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <StepForward className="h-4 w-4" aria-hidden="true" />
              <span>Langkah</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title="Reset simulasi"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4ADE80]/20 bg-[#050A06] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#86A392] hover:border-[#4ADE80]/40 hover:text-[#E2EFE7] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[#86A392]">
            Gunakan <span className="text-[#E2EFE7]">Langkah</span> saat jeda/awal untuk menguji 1 kandidat per klik, atau <span className="text-[#E2EFE7]">Reset</span> untuk mengulang log.
          </p>
        </div>
      </div>
    </aside>
  );
}
