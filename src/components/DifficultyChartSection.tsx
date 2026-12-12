import { AlertCircle, CheckCircle2, Info, Shield } from 'lucide-react';
import { useState } from 'react';
import type { DifficultyBenchmark, PasswordAnalysis } from '../types/simulation';
import { DIFFICULTY_BENCHMARKS } from '../utils/passwordAnalysis';

interface DifficultyChartSectionProps {
  analysis: PasswordAnalysis;
  currentPassword: string;
  onSelectBenchmark: (bench: DifficultyBenchmark) => void;
}

const Y_TICKS = [
  { log10: -3, label: '< 1 ms' },
  { log10: 0, label: '1 dtk' },
  { log10: 3.55, label: '1 jam' },
  { log10: 5.9, label: '1 minggu' },
  { log10: 7.5, label: '1 tahun' },
  { log10: 13.5, label: '1 juta thn' },
  { log10: 21, label: '10^13 thn' },
];

export function DifficultyChartSection({
  analysis,
  currentPassword,
  onSelectBenchmark,
}: DifficultyChartSectionProps) {
  const [hoveredBench, setHoveredBench] = useState<DifficultyBenchmark | null>(null);

  // SVG Coordinate System
  const width = 760;
  const height = 340;
  const padLeft = 86;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 48;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minX = 0;
  const maxX = 120; // Entropy bits
  const minY = -4; // log10 seconds
  const maxY = 24; // log10 seconds

  const xScale = (entropy: number) =>
    padLeft + (Math.max(minX, Math.min(maxX, entropy)) / maxX) * plotW;

  const yScale = (log10Sec: number) => {
    const clamped = Math.max(minY, Math.min(maxY, log10Sec));
    const ratio = (clamped - minY) / (maxY - minY);
    return padTop + plotH - ratio * plotH;
  };

  // Theoretical curve: log10(crackSec) = entropy * log10(2) - log10(2) - 10 (at 10^10/s GPU rig)
  const curvePoints: { x: number; y: number }[] = [];
  for (let e = 0; e <= 120; e += 4) {
    const logSec = Math.max(-3.5, e * Math.log10(2) - 0.301 - 10);
    curvePoints.push({ x: xScale(e), y: yScale(logSec) });
  }

  const linePath = curvePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${curvePoints[curvePoints.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${curvePoints[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const currentX = xScale(analysis.effectiveEntropyBits);
  const currentY = yScale(analysis.crackSecondsLog10);

  const tierAccent =
    analysis.tier === 'Sangat Lemah' || analysis.tier === 'Lemah'
      ? '#EF4444'
      : analysis.tier === 'Sedang'
      ? '#F59E0B'
      : '#4ADE80';

  return (
    <section
      id="grafik"
      aria-label="Grafik tingkat kesulitan password"
      className="scroll-mt-20 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#4ADE80]/15 pb-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E2EFE7] text-balance">
            Grafik Tingkat Kesulitan Password
          </h2>
          <p className="mt-1.5 text-sm text-[#86A392] max-w-2xl">
            Memetakan entropi password Anda terhadap kurva waktu retas logaritmik pada klaster GPU berkecepatan tinggi (10 miliar tebakan per detik).
          </p>
        </div>
        <div className="text-xs font-mono text-[#86A392] tabular-nums">
          Entropi Efektif:{' '}
          <span className="font-semibold text-[#4ADE80]">{analysis.effectiveEntropyBits} bit</span>
          <span className="mx-2" aria-hidden="true">·</span>
          Skor: <span className="font-semibold text-[#E2EFE7]">{analysis.score}/100</span>
        </div>
      </div>

      {/* Main Chart + Mode Comparison Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: SVG Logarithmic Curve */}
        <div className="lg:col-span-7 rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 p-4 sm:p-5 flex flex-col justify-between">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#E2EFE7]">
              Kurva Eksponensial Entropi vs Waktu Retas
            </span>
            <span className="text-[11px] text-[#86A392]">
              Klik titik tolok ukur untuk memuat contoh ke simulator
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[540px] h-auto select-none"
              role="img"
              aria-label="Grafik kurva entropi password terhadap estimasi waktu retas"
            >
              <defs>
                <linearGradient id="curveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#22C55E" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Zone background bands */}
              <rect
                x={padLeft}
                y={yScale(4)}
                width={plotW}
                height={padTop + plotH - yScale(4)}
                fill="#EF4444"
                fillOpacity="0.05"
              />
              <rect
                x={padLeft}
                y={yScale(9)}
                width={plotW}
                height={yScale(4) - yScale(9)}
                fill="#F59E0B"
                fillOpacity="0.04"
              />

              {/* Horizontal Gridlines & Y-Axis Labels */}
              {Y_TICKS.map((tick) => {
                const y = yScale(tick.log10);
                return (
                  <g key={tick.label}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="rgba(74, 222, 128, 0.12)"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#86A392] text-[10px] font-mono"
                    >
                      {tick.label}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Entropy Ticks */}
              {[0, 20, 40, 60, 80, 100, 120].map((e) => {
                const x = xScale(e);
                return (
                  <g key={e}>
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + plotH}
                      stroke="rgba(74, 222, 128, 0.08)"
                    />
                    <text
                      x={x}
                      y={padTop + plotH + 20}
                      textAnchor="middle"
                      className="fill-[#86A392] text-[10px] font-mono"
                    >
                      {e} bit
                    </text>
                  </g>
                );
              })}

              {/* Axis Title */}
              <text
                x={padLeft + plotW / 2}
                y={height - 6}
                textAnchor="middle"
                className="fill-[#86A392] text-[11px]"
              >
                Entropi Efektif Password (Bit)
              </text>

              {/* Curve Area + Line */}
              <path d={areaPath} fill="url(#curveAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#4ADE80"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Clickable Benchmark Nodes */}
              {DIFFICULTY_BENCHMARKS.map((bench) => {
                const bx = xScale(bench.entropyBits);
                const by = yScale(bench.crackSecondsLog10);
                const isHovered = hoveredBench?.id === bench.id;
                return (
                  <g
                    key={bench.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredBench(bench)}
                    onMouseLeave={() => setHoveredBench(null)}
                    onClick={() => onSelectBenchmark(bench)}
                  >
                    <circle
                      cx={bx}
                      cy={by}
                      r={isHovered ? 7 : 5}
                      fill="#050A06"
                      stroke="#86EFAC"
                      strokeWidth="2"
                    />
                    <text
                      x={bx}
                      y={by - 12}
                      textAnchor="middle"
                      className="fill-[#86A392] text-[10px] font-medium"
                    >
                      {bench.label}
                    </text>
                  </g>
                );
              })}

              {/* Current Password Live Marker */}
              {currentPassword.length > 0 && (
                <g>
                  <line
                    x1={currentX}
                    y1={padTop}
                    x2={currentX}
                    y2={padTop + plotH}
                    stroke={tierAccent}
                    strokeOpacity="0.45"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={padLeft}
                    y1={currentY}
                    x2={width - padRight}
                    y2={currentY}
                    stroke={tierAccent}
                    strokeOpacity="0.35"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={currentX}
                    cy={currentY}
                    r="11"
                    fill={tierAccent}
                    fillOpacity="0.18"
                  />
                  <circle
                    cx={currentX}
                    cy={currentY}
                    r="5.5"
                    fill={tierAccent}
                    stroke="#050A06"
                    strokeWidth="2"
                  />
                  <rect
                    x={Math.min(width - 175, Math.max(padLeft + 8, currentX + 10))}
                    y={Math.max(padTop + 4, currentY - 28)}
                    width="162"
                    height="24"
                    rx="5"
                    fill="#050A06"
                    stroke={tierAccent}
                    strokeOpacity="0.7"
                  />
                  <text
                    x={Math.min(width - 175, Math.max(padLeft + 8, currentX + 10)) + 8}
                    y={Math.max(padTop + 4, currentY - 28) + 16}
                    className="fill-[#E2EFE7] text-[10.5px] font-mono font-semibold"
                  >
                    Target: {analysis.bruteforceDuration}
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Interactive Benchmark Bar / Hover Preview */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#4ADE80]/12 pt-3 text-xs">
            {hoveredBench ? (
              <div className="flex flex-wrap items-center gap-2 text-[#E2EFE7]">
                <Info className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span className="font-semibold">{hoveredBench.label}:</span>
                <span className="font-mono text-[#4ADE80]">{hoveredBench.samplePassword}</span>
                <span className="text-[#86A392]">·</span>
                <span className="text-[#86A392]">Estimasi {hoveredBench.durationLabel} (klik untuk uji)</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-[#86A392]">
                <span>Posisi saat ini:</span>
                <span className="font-semibold text-[#E2EFE7]">{analysis.tier}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{analysis.keyspaceFormatted} kemungkinan</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Mode Resistance Comparison + Composition Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Resistance per Attack Mode */}
          <div className="rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 p-5 space-y-4">
            <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
              Ketahanan Terhadap Tiap Mode Serangan
            </h3>

            <div className="space-y-3.5">
              {analysis.modeEstimates.map((est) => {
                const barColor =
                  est.resistanceScore < 35
                    ? 'bg-[#EF4444]'
                    : est.resistanceScore < 68
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#22C55E]';
                const labelColor =
                  est.resistanceScore < 35
                    ? 'text-[#FCA5A5]'
                    : est.resistanceScore < 68
                    ? 'text-[#FCD34D]'
                    : 'text-[#86EFAC]';

                return (
                  <div key={est.mode} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#E2EFE7]">{est.label}</span>
                      <span className={`font-mono font-semibold tabular-nums ${labelColor}`}>
                        {est.durationLabel}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#050A06]">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.max(4, est.resistanceScore)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#86A392]">{est.note}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Composition & Diagnostics */}
          <div className="rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 p-5 flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
                Rincian Komposisi & Kelemahan
              </h3>
              <span className="font-mono text-xs text-[#86A392] tabular-nums">
                Pool: {analysis.poolSize} jenis char
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Huruf Kecil', val: analysis.composition.lowercase },
                { label: 'Kapital', val: analysis.composition.uppercase },
                { label: 'Angka', val: analysis.composition.digits },
                { label: 'Simbol', val: analysis.composition.symbols },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-[#4ADE80]/12 bg-[#050A06]/70 px-2 py-2"
                >
                  <div className="font-mono text-base font-bold text-[#E2EFE7] tabular-nums">
                    {stat.val}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#86A392]">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              {analysis.vulnerabilities.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-[#FCA5A5]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}

              {analysis.recommendations.slice(0, 2).map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-[#86EFAC]">
                  {analysis.vulnerabilities.length === 0 ? (
                    <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                  )}
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
