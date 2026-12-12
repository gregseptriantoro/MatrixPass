import { BookOpen, ChevronDown, ChevronUp, Play } from 'lucide-react';
import type { AttackMode, SimulationBehavior } from '../types/simulation';

export interface QuickExperiment {
  id: string;
  label: string;
  email: string;
  password: string;
  mode: AttackMode;
  behavior: SimulationBehavior;
}

export const QUICK_EXPERIMENTS: QuickExperiment[] = [
  {
    id: 'exp-dict',
    label: 'Coba Kamus Populer (Dictionary)',
    email: 'andi.pratama@surat.id',
    password: 'rahasia123',
    mode: 'dictionary',
    behavior: 'realistic',
  },
  {
    id: 'exp-pin',
    label: 'Coba PIN 4 Digit (Karakter Acak)',
    email: 'kasir.toko@niaga.co.id',
    password: '4829',
    mode: 'bruteforce',
    behavior: 'realistic',
  },
  {
    id: 'exp-visual',
    label: 'Coba Demo Visual (Password Kuat)',
    email: 'keamanan@perusahaan.id',
    password: 'Kopi#Pagi94!Langit',
    mode: 'bruteforce',
    behavior: 'visual_unlock',
  },
];

interface QuickGuideDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  onRunExperiment: (exp: QuickExperiment) => void;
}

export function QuickGuideDrawer({
  isOpen,
  onToggle,
  onRunExperiment,
}: QuickGuideDrawerProps) {
  return (
    <div className="space-y-3">
      {/* Toggle Trigger Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls="quick-guide-panel"
          className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            isOpen
              ? 'border-[#4ADE80]/60 bg-[#22C55E]/15 text-[#4ADE80]'
              : 'border-[#4ADE80]/25 bg-[#0B120E] text-[#E2EFE7] hover:border-[#4ADE80]/50 hover:text-[#4ADE80]'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isOpen ? 'Tutup Panduan Cepat' : 'Cara Pakai Simulasi'}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </button>

        <a
          href="#cara-pakai"
          className="text-xs font-medium text-[#86A392] hover:text-[#4ADE80] transition-colors whitespace-nowrap"
        >
          Lihat dokumentasi lengkap ↓
        </a>
      </div>

      {/* Collapsible Quick Guide Drawer */}
      {isOpen && (
        <div
          id="quick-guide-panel"
          className="rounded-xl border border-[#4ADE80]/30 bg-[#0B120E]/95 p-5 space-y-5 backdrop-blur-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4ADE80]/15 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#E2EFE7]">
                Panduan Cepat Menjalankan Simulasi Brute-Force
              </h2>
              <p className="text-xs text-[#86A392] mt-0.5">
                Ikuti 4 langkah di bawah pada Dek Kontrol di sebelah kanan, atau jalankan salah satu contoh instan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[#4ADE80]/15 bg-[#050A06]/75 p-3.5 space-y-1">
              <div className="font-mono text-xs font-semibold text-[#4ADE80]">01. Siapkan Target</div>
              <p className="text-xs text-[#86A392] leading-relaxed">
                Pilih salah satu preset skenario atau ketik email dan password uji kustom di kolom input.
              </p>
            </div>

            <div className="rounded-lg border border-[#4ADE80]/15 bg-[#050A06]/75 p-3.5 space-y-1">
              <div className="font-mono text-xs font-semibold text-[#4ADE80]">02. Pilih Strategi</div>
              <p className="text-xs text-[#86A392] leading-relaxed">
                Gunakan Dictionary (kata umum), Karakter Acak (brute-force murni), atau Hybrid (mutasi huruf & angka).
              </p>
            </div>

            <div className="rounded-lg border border-[#4ADE80]/15 bg-[#050A06]/75 p-3.5 space-y-1">
              <div className="font-mono text-xs font-semibold text-[#4ADE80]">03. Atur Perilaku</div>
              <p className="text-xs text-[#86A392] leading-relaxed">
                Mode Realistis menguji ketahanan sebenarnya; Demonstrasi Visual memperlihatkan animasi penguncian tiap karakter.
              </p>
            </div>

            <div className="rounded-lg border border-[#4ADE80]/15 bg-[#050A06]/75 p-3.5 space-y-1">
              <div className="font-mono text-xs font-semibold text-[#4ADE80]">04. Kendalikan Aksi</div>
              <p className="text-xs text-[#86A392] leading-relaxed">
                Tekan Mulai Simulasi, Jeda kapan saja, Langkah untuk uji 1 kandidat per klik, atau Reset untuk mengulang.
              </p>
            </div>
          </div>

          {/* 1-Click Quick Run Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#4ADE80]/15 pt-3.5">
            <span className="text-xs font-medium text-[#E2EFE7] mr-1">Uji Instan:</span>
            {QUICK_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => onRunExperiment(exp)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#4ADE80]/30 bg-[#101B14] px-3 py-1.5 text-xs font-medium text-[#4ADE80] hover:bg-[#22C55E] hover:text-[#050A06] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{exp.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
