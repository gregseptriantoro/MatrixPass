import { BookOpen, Cpu, KeyRound, Layers, Lock, ShieldCheck } from 'lucide-react';
import type { AttackMode } from '../types/simulation';

interface AttackModesAndGuideProps {
  activeMode: AttackMode;
  onSelectModeAndScroll: (mode: AttackMode) => void;
}

export function AttackModesAndGuide({
  activeMode,
  onSelectModeAndScroll,
}: AttackModesAndGuideProps) {
  const modes: {
    id: AttackMode;
    title: string;
    subtitle: string;
    mechanism: string;
    weakAgainst: string;
    Icon: typeof BookOpen;
  }[] = [
    {
      id: 'dictionary',
      title: 'Dictionary Attack',
      subtitle: 'Kamus Kata Bocor & Konteks Email',
      mechanism:
        'Menguji jutaan kata populer dari kebocoran data masa lalu serta kata yang diturunkan langsung dari nama depan atau domain alamat email target.',
      weakAgainst: 'Sangat cepat menjebol kata tunggal atau password pendek yang bermakna.',
      Icon: BookOpen,
    },
    {
      id: 'bruteforce',
      title: 'Brute-Force Karakter Acak',
      subtitle: 'Enumerasi Kombinasi Matematis',
      mechanism:
        'Mencoba setiap kemungkinan karakter secara sistematis mulai dari panjang 1 karakter hingga menemukan kecocokan persis.',
      weakAgainst: 'Efektif pada PIN atau password pendek (< 7 karakter), tetapi melambat secara eksponensial jika panjang bertambah.',
      Icon: Cpu,
    },
    {
      id: 'hybrid',
      title: 'Hybrid Attack',
      subtitle: 'Mutasi Aturan & Leet-Speak',
      mechanism:
        'Menggabungkan kata kamus dengan pola manusia seperti huruf kapital awal, penggantian huruf dengan angka (a → 4, o → 0), serta akhiran tahun.',
      weakAgainst: 'Menangkap kebiasaan pengguna yang hanya memodifikasi kata umum dengan simbol atau angka di akhir.',
      Icon: Layers,
    },
  ];

  const tips = [
    {
      title: '01. Prioritaskan Panjang Minimal 12–16 Karakter',
      detail:
        'Setiap penambahan 1 karakter acak melipatgandakan ruang kombinasi hingga puluhan kali lipat, jauh lebih efektif daripada password 8 karakter yang rumit.',
      Icon: KeyRound,
    },
    {
      title: '02. Gunakan Passphrase Acak Tanpa Pola Email',
      detail:
        'Gabungkan 4 kata acak yang tidak berhubungan dan tidak mengandung nama akun, tanggal lahir, atau tahun berjalan.',
      Icon: Lock,
    },
    {
      title: '03. Hindari Substitusi Leet yang Mudah Ditebak',
      detail:
        'Mengubah "rahasia" menjadi "R4h4si4!2024" tetap rentan karena mesin Hybrid Attack sudah memprogram aturan substitusi tersebut.',
      Icon: Layers,
    },
    {
      title: '04. Aktifkan Autentikasi Dua Faktor (2FA)',
      detail:
        'Bahkan jika password berhasil ditebak atau bocor, 2FA berbasis aplikasi autentikator atau kunci fisik memblokir akses masuk secara menyeluruh.',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-14">
      {/* Mode Serangan Section */}
      <section id="mode" aria-label="Penjelasan tiga mode serangan" className="scroll-mt-20 space-y-6">
        <div className="border-b border-[#4ADE80]/15 pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E2EFE7] text-balance">
            Cara Kerja Tiga Strategi Serangan
          </h2>
          <p className="mt-1.5 text-sm text-[#86A392] max-w-2xl">
            Peretas modern tidak hanya menebak secara membabi buta. Mereka menggabungkan statistik bahasa manusia, mutasi pola, dan komputasi paralel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {modes.map((item) => {
            const Icon = item.Icon;
            const isSelected = activeMode === item.id;
            return (
              <article
                key={item.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-[#4ADE80]/50 bg-[#101B14]'
                    : 'border-[#4ADE80]/18 bg-[#0B120E]/90'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="h-5 w-5 text-[#4ADE80]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#86A392]">
                      {isSelected ? 'Sedang Dipilih' : 'Strategi Uji'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#E2EFE7]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4ADE80] mt-0.5">{item.subtitle}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-[#86A392]">{item.mechanism}</p>
                  <p className="text-xs leading-relaxed text-[#E2EFE7]/85 border-t border-[#4ADE80]/10 pt-3">
                    {item.weakAgainst}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectModeAndScroll(item.id)}
                  className="mt-5 w-full rounded-lg border border-[#4ADE80]/30 bg-[#050A06]/80 px-4 py-2 text-xs font-semibold text-[#4ADE80] hover:bg-[#22C55E] hover:text-[#050A06] transition-colors cursor-pointer"
                >
                  Uji Mode {item.title.split(' ')[0]} di Simulator
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Panduan Keamanan Section */}
      <section id="panduan" aria-label="Panduan membangun password tangguh" className="scroll-mt-20 space-y-6">
        <div className="border-b border-[#4ADE80]/15 pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#E2EFE7] text-balance">
            Langkah Praktis Mengamankan Akun Email
          </h2>
          <p className="mt-1.5 text-sm text-[#86A392] max-w-2xl">
            Terapkan empat prinsip berikut agar akun email Anda berada di zona aman miliaran tahun pada grafik kesulitan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tips.map((tip) => {
            const Icon = tip.Icon;
            return (
              <div
                key={tip.title}
                className="rounded-xl border border-[#4ADE80]/18 bg-[#0B120E]/90 p-5 flex items-start gap-4"
              >
                <div className="rounded-lg border border-[#4ADE80]/20 bg-[#050A06] p-2.5 shrink-0">
                  <Icon className="h-5 w-5 text-[#4ADE80]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#E2EFE7]">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#86A392]">{tip.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
