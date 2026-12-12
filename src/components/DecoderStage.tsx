import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type {
  AttackMode,
  PasswordAnalysis,
  SimulationBehavior,
  SimulationStatus,
} from '../types/simulation';

interface DecoderStageProps {
  targetEmail: string;
  targetPassword: string;
  currentCandidate: string;
  lockedIndices: boolean[];
  status: SimulationStatus;
  mode: AttackMode;
  behavior: SimulationBehavior;
  attempts: number;
  attemptsPerSec: number;
  elapsedMs: number;
  analysis: PasswordAnalysis;
  onSwitchToVisualDemo: () => void;
  onSwitchToBruteForce: () => void;
}

function formatElapsed(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(2)} dtk`;
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1);
  return `${mins}m ${rem}d`;
}

function getStatusDisplay(status: SimulationStatus) {
  switch (status) {
    case 'running':
      return {
        label: 'MEMINDAI AKTIF',
        colorClass: 'text-[#4ADE80]',
        Icon: Play,
      };
    case 'paused':
      return {
        label: 'DIJEDA',
        colorClass: 'text-[#F59E0B]',
        Icon: Pause,
      };
    case 'cracked':
      return {
        label: 'PASSWORD DITEMUKAN',
        colorClass: 'text-[#EF4444]',
        Icon: Unlock,
      };
    case 'exhausted':
      return {
        label: 'TIDAK TERTEMBUS',
        colorClass: 'text-[#4ADE80]',
        Icon: ShieldCheck,
      };
    default:
      return {
        label: 'SIAP DIJALANKAN',
        colorClass: 'text-[#86A392]',
        Icon: Lock,
      };
  }
}

const MODE_LABELS: Record<AttackMode, string> = {
  dictionary: 'Dictionary Attack',
  bruteforce: 'Karakter Acak (Brute-Force)',
  hybrid: 'Hybrid Mutation',
};

export function DecoderStage({
  targetEmail,
  targetPassword,
  currentCandidate,
  lockedIndices,
  status,
  mode,
  behavior,
  attempts,
  attemptsPerSec,
  elapsedMs,
  analysis,
  onSwitchToVisualDemo,
  onSwitchToBruteForce,
}: DecoderStageProps) {
  const statusInfo = getStatusDisplay(status);
  const StatusIcon = statusInfo.Icon;

  const slotCount = Math.max(4, Math.min(20, targetPassword.length || 8));
  const displayChars = Array.from({ length: slotCount }, (_, idx) => {
    const ch = currentCandidate[idx] ?? '·';
    const isLocked = status === 'cracked' || Boolean(lockedIndices[idx]);
    return { ch, isLocked };
  });

  return (
    <section
      aria-label="Panggung dekoder password real-time"
      className="rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 p-5 sm:p-6 backdrop-blur-sm"
    >
      {/* Target Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4ADE80]/12 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#86A392]">
            <span>Target Akun Email</span>
            <span aria-hidden="true">·</span>
            <span>{MODE_LABELS[mode]}</span>
            <span aria-hidden="true">·</span>
            <span>{behavior === 'visual_unlock' ? 'Demonstrasi Visual' : 'Mode Realistis'}</span>
          </div>
          <p className="mt-1 font-mono text-base sm:text-lg font-semibold text-[#E2EFE7] truncate">
            {targetEmail || 'pengguna@contoh.id'}
          </p>
        </div>

        <div className={`inline-flex items-center gap-2 text-xs font-mono font-semibold ${statusInfo.colorClass}`}>
          {status === 'running' && (
            <span className="h-2 w-2 rounded-full bg-[#4ADE80] animate-pulse" aria-hidden="true" />
          )}
          <StatusIcon className="h-4 w-4" aria-hidden="true" />
          <span>{statusInfo.label}</span>
        </div>
      </div>

      {/* Real-time Character Decoder Matrix */}
      <div className="py-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#86A392]">
          <span>Visualisasi Slot Karakter Real-Time</span>
          <span className="font-mono tabular-nums">
            Panjang Target: {targetPassword.length} karakter
            {targetPassword.length > 20 ? ' (menampilkan 20 karakter pertama)' : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {displayChars.map((slot, idx) => {
            const isIdlePlaceholder = status === 'idle' && attempts === 0;
            const slotStyle =
              status === 'cracked'
                ? 'border-[#EF4444]/60 bg-[#EF4444]/12 text-[#FCA5A5]'
                : slot.isLocked && attempts > 0
                ? 'border-[#4ADE80]/70 bg-[#22C55E]/15 text-[#4ADE80]'
                : status === 'running'
                ? 'border-[#4ADE80]/35 bg-[#101B14] text-[#86EFAC]'
                : 'border-[#4ADE80]/15 bg-[#050A06]/80 text-[#86A392]';

            return (
              <div
                key={idx}
                className={`flex h-12 w-10 sm:h-14 sm:w-11 items-center justify-center rounded-lg border font-mono text-lg sm:text-xl font-bold tabular-nums transition-colors duration-150 ${slotStyle}`}
                aria-label={`Posisi ${idx + 1}: ${isIdlePlaceholder ? 'kosong' : slot.ch}`}
              >
                {isIdlePlaceholder ? '_' : slot.ch}
              </div>
            );
          })}
        </div>

        {/* Live Candidate Preview Line */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#4ADE80]/12 bg-[#050A06]/75 px-3.5 py-2.5 text-xs sm:text-sm font-mono">
          <span className="text-[#86A392]">Kandidat diuji:</span>
          <span className="text-[#4ADE80] font-semibold truncate max-w-[320px] sm:max-w-[460px]">
            {attempts === 0 ? 'Menunggu simulasi dimulai...' : currentCandidate || '—'}
          </span>
        </div>
      </div>

      {/* Real-Time Telemetry Strip (Tabular Numerals) */}
      <div className="grid grid-cols-2 gap-3 border-t border-[#4ADE80]/12 pt-4 sm:grid-cols-4">
        <div className="rounded-lg bg-[#050A06]/60 px-3 py-2.5 border border-[#4ADE80]/10">
          <div className="text-[11px] text-[#86A392]">Total Percobaan</div>
          <div className="mt-1 font-mono text-base sm:text-lg font-bold text-[#E2EFE7] tabular-nums">
            {attempts.toLocaleString('id-ID')}
          </div>
        </div>
        <div className="rounded-lg bg-[#050A06]/60 px-3 py-2.5 border border-[#4ADE80]/10">
          <div className="text-[11px] text-[#86A392]">Laju Simulasi</div>
          <div className="mt-1 font-mono text-base sm:text-lg font-bold text-[#4ADE80] tabular-nums">
            {attemptsPerSec.toLocaleString('id-ID')} /dtk
          </div>
        </div>
        <div className="rounded-lg bg-[#050A06]/60 px-3 py-2.5 border border-[#4ADE80]/10">
          <div className="text-[11px] text-[#86A392]">Durasi Berjalan</div>
          <div className="mt-1 font-mono text-base sm:text-lg font-bold text-[#E2EFE7] tabular-nums">
            {formatElapsed(elapsedMs)}
          </div>
        </div>
        <div className="rounded-lg bg-[#050A06]/60 px-3 py-2.5 border border-[#4ADE80]/10">
          <div className="text-[11px] text-[#86A392]">Ruang Kunci</div>
          <div className="mt-1 font-mono text-sm sm:text-base font-bold text-[#E2EFE7] tabular-nums truncate">
            {analysis.keyspaceFormatted}
          </div>
        </div>
      </div>

      {/* Outcome Banner when Cracked or Exhausted */}
      {status === 'cracked' && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-sm text-[#FECACA]"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
            <div className="space-y-1.5">
              <div className="font-semibold text-[#FCA5A5]">
                Password berhasil ditebak dalam {attempts.toLocaleString('id-ID')} percobaan ({formatElapsed(elapsedMs)})
              </div>
              <p className="text-xs leading-relaxed text-[#E2EFE7]/85">
                {behavior === 'visual_unlock'
                  ? `Mode Demonstrasi Visual memperlihatkan mekanisme penguncian karakter per posisi. Pada serangan nyata, password dengan entropi ${analysis.effectiveEntropyBits} bit ini membutuhkan estimasi ${analysis.bruteforceDuration} via brute-force.`
                  : `Password "${targetPassword}" rentan terhadap ${MODE_LABELS[mode]}. Pada perangkat keras peretas nyata, kombinasi ini dapat ditembus dengan sangat cepat.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {status === 'exhausted' && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-[#4ADE80]/40 bg-[#22C55E]/10 p-4 text-sm text-[#DCFCE7]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
            <div className="space-y-2">
              <div className="font-semibold text-[#4ADE80]">
                Serangan {MODE_LABELS[mode]} selesai — Password bertahan setelah {attempts.toLocaleString('id-ID')} percobaan
              </div>
              <p className="text-xs leading-relaxed text-[#E2EFE7]/85">
                {mode === 'dictionary'
                  ? 'Password tidak ada di daftar kata kamus populer maupun variasi email. Coba Mode Hybrid atau Karakter Acak untuk menguji ketahanan lebih lanjut.'
                  : mode === 'hybrid'
                  ? 'Password berhasil menahan seluruh aturan mutasi kata kamus, angka tahun, dan leet-speak.'
                  : 'Ruang kombinasi terlalu besar untuk diselesaikan dalam simulasi berurutan ini.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {mode === 'dictionary' && (
                  <button
                    type="button"
                    onClick={onSwitchToBruteForce}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#4ADE80]/40 bg-[#050A06]/70 px-3 py-1.5 text-xs font-medium text-[#4ADE80] hover:bg-[#22C55E]/20 transition-colors cursor-pointer"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Uji dengan Karakter Acak</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSwitchToVisualDemo}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#4ADE80]/40 bg-[#050A06]/70 px-3 py-1.5 text-xs font-medium text-[#E2EFE7] hover:bg-[#22C55E]/20 transition-colors cursor-pointer"
                >
                  <Clock className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>Jalankan Demonstrasi Visual</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
