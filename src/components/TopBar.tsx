import { Shuffle } from 'lucide-react';

interface TopBarProps {
  onPickRandomScenario: () => void;
}

export function TopBar({ onPickRandomScenario }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#4ADE80]/15 bg-[#050A06]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#simulasi"
          className="font-display text-lg font-bold tracking-tight text-[#E2EFE7] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
        >
          Matrix<span className="text-[#4ADE80]">Pass</span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#86A392]"
        >
          <a
            href="#simulasi"
            className="hover:text-[#4ADE80] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
          >
            Simulasi
          </a>
          <a
            href="#grafik"
            className="hover:text-[#4ADE80] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
          >
            Grafik Kesulitan
          </a>
          <a
            href="#cara-pakai"
            className="hover:text-[#4ADE80] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
          >
            Cara Pakai
          </a>
          <a
            href="#mode"
            className="hover:text-[#4ADE80] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
          >
            Mode Serangan
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPickRandomScenario}
            className="inline-flex items-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2 text-xs sm:text-sm font-semibold text-[#050A06] hover:bg-[#4ADE80] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050A06]"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Uji Skenario Acak</span>
          </button>
        </div>
      </div>
    </header>
  );
}
