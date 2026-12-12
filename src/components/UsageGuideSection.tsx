import { BookOpen, Cpu, Gauge, Play, Terminal } from 'lucide-react';
import type { AttackMode, SimulationBehavior } from '../types/simulation';

export interface GuidedScenario {
  id: string;
  title: string;
  goal: string;
  email: string;
  password: string;
  mode: AttackMode;
  behavior: SimulationBehavior;
  expectedOutcome: string;
}

const GUIDED_SCENARIOS: GuidedScenario[] = [
  {
    id: 'guide-dict',
    title: 'Eksperimen 1: Menembus Kata Kamus',
    goal: 'Membuktikan seberapa cepat Dictionary Attack menemukan password umum yang sering dipakai.',
    email: 'andi.pratama@surat.id',
    password: 'rahasia123',
    mode: 'dictionary',
    behavior: 'realistic',
    expectedOutcome: 'Berhasil ditebak dalam hitungan belasan percobaan di terminal.',
  },
  {
    id: 'guide-hybrid',
    title: 'Eksperimen 2: Menguji Mutasi Leet-Speak',
    goal: 'Melihat bagaimana Hybrid Attack memecahkan password yang mengganti huruf dengan angka dan menambah tahun.',
    email: 'sari.dewi@kantor.id',
    password: 'R4h4si4!2024',
    mode: 'hybrid',
    behavior: 'realistic',
    expectedOutcome: 'Dictionary biasa gagal, namun Hybrid Attack dapat menembus aturan mutasinya.',
  },
  {
    id: 'guide-strong',
    title: 'Eksperimen 3: Mengamati Ketahanan Password Kuat',
    goal: 'Membandingkan Mode Realistis vs Demonstrasi Visual pada passphrase 17 karakter campuran.',
    email: 'keamanan@perusahaan.id',
    password: 'Kopi#Pagi94!Langit',
    mode: 'bruteforce',
    behavior: 'visual_unlock',
    expectedOutcome: 'Demonstrasi Visual menampilkan dekoder per posisi, sementara grafik menunjukkan waktu retas triliunan tahun.',
  },
];

interface UsageGuideSectionProps {
  onLaunchGuidedScenario: (scenario: GuidedScenario) => void;
}

export function UsageGuideSection({ onLaunchGuidedScenario }: UsageGuideSectionProps) {
  return (
    <section
      id="cara-pakai"
      aria-label="Dokumentasi cara penggunaan simulasi"
      className="scroll-mt-20 space-y-8"
    >
      <div className="border-b border-[#4ADE80]/15 pb-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E2EFE7] text-balance">
          Dokumentasi Cara Penggunaan Simulasi
        </h2>
        <p className="mt-1.5 text-sm text-[#86A392] max-w-2xl">
          Panduan lengkap untuk mengoperasikan panel kontrol, memahami aliran terminal Matrix, dan membandingkan hasil antar strategi serangan.
        </p>
      </div>

      {/* 1. Anatomi Antarmuka */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#4ADE80]">
            <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
              Slot Dekoder Karakter
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-[#86A392]">
            Menampilkan posisi tiap karakter target. Kotak berkedip hijau muda saat memindai kandidat dan mengunci warna hijau solid saat posisi cocok, atau merah penuh ketika seluruh password berhasil ditebak.
          </p>
        </div>

        <div className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#4ADE80]">
            <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
              Terminal Aliran Percobaan
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-[#86A392]">
            Mencatat 75 baris kandidat terbaru beserta nomor urut percobaan (<span className="font-mono text-[#E2EFE7]">#00001</span>), tag metode, dan status eksplisit <span className="font-mono text-[#F87171]">DITOLAK</span> atau <span className="font-mono text-[#4ADE80]">COCOK</span>.
          </p>
        </div>

        <div className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#4ADE80]">
            <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
              Kontrol Kecepatan & Langkah
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-[#86A392]">
            Atur kecepatan dari <span className="font-mono text-[#E2EFE7]">5</span> hingga <span className="font-mono text-[#E2EFE7]">240 percobaan/dtk</span>. Gunakan tombol <span className="text-[#E2EFE7] font-medium">Langkah</span> saat dijeda untuk mengamati satu tebakan per klik.
          </p>
        </div>

        <div className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#4ADE80]">
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
              Mode Realistis vs Demo Visual
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-[#86A392]">
            <span className="text-[#E2EFE7] font-medium">Mode Realistis</span> melakukan pencarian nyata dan berhenti jika kamus habis. <span className="text-[#E2EFE7] font-medium">Demonstrasi Visual</span> menayangkan animasi penguncian tiap slot agar alur dekode tetap terlihat pada password panjang.
          </p>
        </div>
      </div>

      {/* 2. Tabel Panduan Strategi & Kapan Menggunakannya */}
      <div className="rounded-xl border border-[#4ADE80]/20 bg-[#0B120E]/92 overflow-hidden">
        <div className="border-b border-[#4ADE80]/15 px-5 py-3.5">
          <h3 className="font-display text-sm font-semibold text-[#E2EFE7]">
            Panduan Memilih Strategi & Pengaturan Simulasi
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#4ADE80]/12 bg-[#050A06]/70 text-[#86A392]">
              <tr>
                <th className="px-5 py-3 font-semibold">Pengaturan</th>
                <th className="px-5 py-3 font-semibold">Cara Kerja</th>
                <th className="px-5 py-3 font-semibold">Kapan Sebaiknya Dipilih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4ADE80]/10 text-[#E2EFE7]/90">
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-[#4ADE80] whitespace-nowrap">
                  Dictionary
                </td>
                <td className="px-5 py-3 text-[#86A392]">
                  Menguji potongan nama dari alamat email target lalu menyapu daftar kata umum populer.
                </td>
                <td className="px-5 py-3">
                  Untuk menguji password berupa kata kamus, nama, atau angka populer seperti <span className="font-mono">rahasia123</span>.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-[#4ADE80] whitespace-nowrap">
                  Karakter Acak
                </td>
                <td className="px-5 py-3 text-[#86A392]">
                  Menyusun kombinasi huruf kecil (<span className="font-mono">a-z</span>), kapital (<span className="font-mono">A-Z</span>), angka (<span className="font-mono">0-9</span>), dan simbol (<span className="font-mono">!@#</span>) secara berurutan.
                </td>
                <td className="px-5 py-3">
                  Ideal untuk menguji PIN 4 digit atau menunjukkan mengapa password acak 12+ karakter tahan terhadap sapuan menyeluruh.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-[#4ADE80] whitespace-nowrap">
                  Hybrid
                </td>
                <td className="px-5 py-3 text-[#86A392]">
                  Mengubah huruf kata kamus menjadi angka leet (<span className="font-mono">a→4, e→3, i→1, o→0</span>) dan menambahkan akhiran tahun/simbol.
                </td>
                <td className="px-5 py-3">
                  Untuk menguji kebiasaan memodifikasi kata umum seperti <span className="font-mono">R4h4si4!2024</span> atau <span className="font-mono">S4y4ng!2025</span>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Skenario Latihan Terpandu */}
      <div className="space-y-4">
        <h3 className="font-display text-base font-semibold text-[#E2EFE7]">
          Skenario Latihan Terpandu (Klik untuk Langsung Menjalankan)
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {GUIDED_SCENARIOS.map((sc) => (
            <div
              key={sc.id}
              className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h4 className="font-display text-sm font-semibold text-[#E2EFE7]">
                  {sc.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#86A392]">{sc.goal}</p>
                <div className="rounded-lg border border-[#4ADE80]/12 bg-[#050A06]/80 px-3 py-2 font-mono text-[11px] text-[#E2EFE7] space-y-0.5">
                  <div className="truncate">Target: {sc.password}</div>
                  <div className="text-[#4ADE80]">
                    {sc.mode === 'dictionary'
                      ? 'Mode Dictionary'
                      : sc.mode === 'hybrid'
                      ? 'Mode Hybrid'
                      : 'Mode Karakter Acak'}{' '}
                    · {sc.behavior === 'visual_unlock' ? 'Demo Visual' : 'Realistis'}
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-[#86A392]">
                  <span className="text-[#E2EFE7] font-medium">Hasil yang diamati:</span> {sc.expectedOutcome}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onLaunchGuidedScenario(sc)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-3.5 py-2 text-xs font-semibold text-[#050A06] hover:bg-[#4ADE80] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Jalankan Eksperimen Ini</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
