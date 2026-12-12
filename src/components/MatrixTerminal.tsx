import { CheckCircle2, Terminal, Trash2, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { SimulationStatus, TerminalLogEntry } from '../types/simulation';

interface MatrixTerminalProps {
  logs: TerminalLogEntry[];
  status: SimulationStatus;
  onClearLogs: () => void;
}

export function MatrixTerminal({ logs, status, onClearLogs }: MatrixTerminalProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [logs, autoScroll]);

  return (
    <section
      aria-label="Aliran log terminal Matrix"
      className="relative overflow-hidden rounded-xl border border-[#4ADE80]/20 bg-[#050A06]/95"
    >
      {/* Terminal Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4ADE80]/15 bg-[#0B120E] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-mono font-medium text-[#E2EFE7]">
          <Terminal className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
          <span>Terminal Aliran Percobaan Real-Time</span>
          <span className="text-[#86A392]" aria-hidden="true">·</span>
          <span className="text-[#86A392] tabular-nums">{logs.length} baris terbaru</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              autoScroll
                ? 'bg-[#22C55E]/15 text-[#4ADE80] border border-[#4ADE80]/30'
                : 'bg-[#101B14] text-[#86A392] border border-[#4ADE80]/15 hover:text-[#E2EFE7]'
            }`}
          >
            {autoScroll ? 'Gulir Otomatis: Aktif' : 'Gulir Otomatis: Mati'}
          </button>

          <button
            type="button"
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1 rounded-md border border-[#4ADE80]/15 bg-[#101B14] px-2.5 py-1 text-xs font-medium text-[#86A392] hover:text-[#E2EFE7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bersihkan</span>
          </button>
        </div>
      </div>

      {/* Terminal Output Stream */}
      <div
        ref={scrollContainerRef}
        className="terminal-scanlines matrix-scroll h-[280px] sm:h-[310px] overflow-y-auto px-4 py-3 font-mono text-xs sm:text-[13px] leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-[#86A392]">
            <p className="text-sm font-medium text-[#E2EFE7]">
              Terminal siap menerima aliran tebakan password
            </p>
            <p className="mt-1 max-w-md text-xs text-[#86A392]">
              Pilih preset atau masukkan target email dan password di panel kontrol, lalu tekan Mulai Simulasi untuk melihat proses penebakan secara real-time.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${
                  entry.matched
                    ? 'bg-[#22C55E]/15 text-[#86EFAC] border border-[#4ADE80]/40'
                    : 'text-[#86A392] hover:bg-[#101B14]/60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="shrink-0 text-[#4ADE80]/70 tabular-nums">
                    #{String(entry.attemptNumber).padStart(5, '0')}
                  </span>
                  <span className="shrink-0 text-[#86A392]/75 hidden sm:inline">
                    [{entry.strategyTag}]
                  </span>
                  <span
                    className={`truncate font-medium ${
                      entry.matched ? 'text-[#4ADE80] font-bold' : 'text-[#E2EFE7]'
                    }`}
                  >
                    {entry.candidate}
                  </span>
                </div>

                <div
                  className={`inline-flex shrink-0 items-center gap-1.5 font-semibold ${
                    entry.matched ? 'text-[#4ADE80]' : 'text-[#F87171]/85'
                  }`}
                >
                  {entry.matched ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>COCOK</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>DITOLAK</span>
                    </>
                  )}
                </div>
              </div>
            ))}
            {status === 'running' && (
              <div className="flex items-center gap-2 px-2 pt-1 text-[#4ADE80]">
                <span className="inline-block h-3.5 w-2 bg-[#4ADE80] animate-pulse" aria-hidden="true" />
                <span className="text-xs">Memproses kandidat berikutnya...</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
