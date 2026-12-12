import type {
  DifficultyBenchmark,
  ModeCrackEstimate,
  PasswordAnalysis,
  ScenarioPreset,
  StrengthTier,
} from '../types/simulation';

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'weak-dict',
    label: 'Kamus Populer',
    email: 'andi.pratama@surat.id',
    password: 'rahasia123',
    recommendedMode: 'dictionary',
    difficultyLabel: 'Sangat Lemah',
    description: 'Kata umum yang sering ditemukan dalam daftar kebocoran data.',
  },
  {
    id: 'short-pin',
    label: 'PIN 4 Digit',
    email: 'kasir.toko@niaga.co.id',
    password: '4829',
    recommendedMode: 'bruteforce',
    difficultyLabel: 'Sangat Lemah',
    description: 'Kombinasi angka pendek yang mudah disapu dalam hitungan detik.',
  },
  {
    id: 'hybrid-leet',
    label: 'Mutasi Hybrid',
    email: 'sari.dewi@kantor.id',
    password: 'R4h4si4!2024',
    recommendedMode: 'hybrid',
    difficultyLabel: 'Sedang',
    description: 'Menggunakan leet-speak dan akhiran tahun di atas kata kamus.',
  },
  {
    id: 'strong-passphrase',
    label: 'Kombinasi Kuat',
    email: 'keamanan@perusahaan.id',
    password: 'Kopi#Pagi94!Langit',
    recommendedMode: 'bruteforce',
    difficultyLabel: 'Sangat Kuat',
    description: 'Panjang 17 karakter dengan campuran huruf besar, kecil, angka, dan simbol.',
  },
];

export const COMMON_DICTIONARY_WORDS: string[] = [
  '123456',
  '12345678',
  '123456789',
  '12345',
  '1234',
  '000000',
  '111111',
  '112233',
  'password',
  'password123',
  'qwerty',
  'qwerty123',
  'admin',
  'admin123',
  'rahasia',
  'rahasia123',
  'bismillah',
  'indonesia',
  'jakarta',
  'bandung',
  'surabaya',
  'merdeka',
  'garuda',
  'sayang',
  'sayangku',
  'cintaku',
  'akucintakamu',
  'sandi123',
  'masuk123',
  'kopi',
  'kopihitam',
  'selamat',
  'sukses',
  'bahagia',
  'kucing',
  'harimau',
  'elang',
  'matahari',
  'rembulan',
  'bintang',
  'pelangi',
  'samudra',
  'nusantara',
  'semangat',
  'welcome',
  'letmein',
  'iloveyou',
  'dragon',
  'monkey',
  'sunshine',
  'princess',
  'football',
  'baseball',
  'superman',
  'batman',
  'matrix',
  'cyber',
  'hacker',
  'security',
  'access',
  'master',
  'shadow',
  'freedom',
  'starlight',
  'thunder',
  'phoenix',
  'januari',
  'februari',
  'agustus',
  'oktober',
  'desember',
  'test123',
  'user123',
  'email123',
  'akun123',
  'login123',
  'qwertyuiop',
  'asdfgh',
  'zxcvbn',
  'abc123',
  'pass123',
  'root',
  'toor',
  'guest',
  'default',
  'changeme',
  'p@ssword',
  'rahasia1',
  'rahasia99',
  '123123',
  '654321',
  '888888',
  '999999',
  'sakura',
  'naruto',
  'persib',
  'persija',
  'arema',
  'persebaya',
  'bali',
  'jogja',
  'semarang',
  'medan',
  'makassar',
  'malang',
  'mantap',
  'jaya',
  'abadi',
  'sentosa',
  'mulia',
  'harapan',
  'impian',
];

const SEQUENTIAL_PATTERNS = [
  '0123456789',
  '9876543210',
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiopasdfghjklzxcvbnm',
];

export function formatBigKeyspace(poolSize: number, length: number): string {
  if (length <= 0 || poolSize <= 0) return '0';
  if (length <= 12) {
    const exact = Math.pow(poolSize, length);
    if (Number.isSafeInteger(exact) && exact < 1e12) {
      return exact.toLocaleString('id-ID');
    }
  }
  const log10Val = length * Math.log10(poolSize);
  const exponent = Math.floor(log10Val);
  const mantissa = Math.pow(10, log10Val - exponent);
  return `${mantissa.toFixed(2).replace('.', ',')} × 10^${exponent}`;
}

export function formatDurationFromLog10Seconds(log10Sec: number): string {
  if (!Number.isFinite(log10Sec) || log10Sec < -3) return '< 1 milidetik';
  const seconds = log10Sec < 12 ? Math.pow(10, log10Sec) : Infinity;

  if (seconds < 0.001) return '< 1 milidetik';
  if (seconds < 1) return `${Math.max(1, Math.round(seconds * 1000))} milidetik`;
  if (seconds < 60) return `${Math.round(seconds)} detik`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} menit`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} jam`;
  if (seconds < 86400 * 30) return `${Math.round(seconds / 86400)} hari`;
  if (seconds < 86400 * 365) return `${Math.round(seconds / (86400 * 30))} bulan`;

  const yearsLog10 = log10Sec - Math.log10(31557600);
  if (yearsLog10 < 3) {
    const years = Math.pow(10, yearsLog10);
    return `${Math.max(1, Math.round(years)).toLocaleString('id-ID')} tahun`;
  }
  if (yearsLog10 < 6) {
    const thousandYears = Math.pow(10, yearsLog10 - 3);
    return `${thousandYears.toFixed(1).replace('.', ',')} ribu tahun`;
  }
  if (yearsLog10 < 9) {
    const millionYears = Math.pow(10, yearsLog10 - 6);
    return `${millionYears.toFixed(1).replace('.', ',')} juta tahun`;
  }
  if (yearsLog10 < 12) {
    const billionYears = Math.pow(10, yearsLog10 - 9);
    return `${billionYears.toFixed(1).replace('.', ',')} miliar tahun`;
  }
  const exp = Math.floor(yearsLog10);
  const man = Math.pow(10, yearsLog10 - exp);
  return `${man.toFixed(1).replace('.', ',')} × 10^${exp} tahun`;
}

export function getTierFromScore(score: number): StrengthTier {
  if (score < 25) return 'Sangat Lemah';
  if (score < 45) return 'Lemah';
  if (score < 68) return 'Sedang';
  if (score < 86) return 'Kuat';
  return 'Sangat Kuat';
}

export function analyzePassword(password: string, email: string): PasswordAnalysis {
  const length = password.length;
  let lowercase = 0;
  let uppercase = 0;
  let digits = 0;
  let symbols = 0;

  for (const ch of password) {
    if (/[a-z]/.test(ch)) lowercase++;
    else if (/[A-Z]/.test(ch)) uppercase++;
    else if (/[0-9]/.test(ch)) digits++;
    else symbols++;
  }

  let poolSize = 0;
  if (lowercase > 0) poolSize += 26;
  if (uppercase > 0) poolSize += 26;
  if (digits > 0) poolSize += 10;
  if (symbols > 0) poolSize += 32;

  const uniqueChars = new Set(password).size;
  const lowerPwd = password.toLowerCase();
  const normalizedLeet = lowerPwd
    .replace(/4/g, 'a')
    .replace(/@/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/5/g, 's')
    .replace(/\$/g, 's')
    .replace(/7/g, 't');

  const emailLocal = (email.split('@')[0] || '').toLowerCase();
  const emailTokens = emailLocal
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const hasEmailOverlap =
    emailTokens.some((tok) => lowerPwd.includes(tok) || normalizedLeet.includes(tok));

  const hasCommonWord = COMMON_DICTIONARY_WORDS.some(
    (w) =>
      w.length >= 4 &&
      (lowerPwd === w ||
        lowerPwd.includes(w) ||
        normalizedLeet === w ||
        normalizedLeet.includes(w)),
  );

  let hasSequenceOrRepeat = /(.)\1\1/.test(password);
  if (!hasSequenceOrRepeat && length >= 3) {
    for (let i = 0; i <= lowerPwd.length - 3; i++) {
      const sub = lowerPwd.slice(i, i + 3);
      if (SEQUENTIAL_PATTERNS.some((seq) => seq.includes(sub))) {
        hasSequenceOrRepeat = true;
        break;
      }
    }
  }

  const rawEntropyBits = length > 0 && poolSize > 0 ? length * Math.log2(poolSize) : 0;

  // Apply realistic entropy penalties for predictable structures
  let penalty = 0;
  if (length > 0 && uniqueChars / length < 0.5) penalty += 14;
  if (hasCommonWord) penalty += 22;
  if (hasEmailOverlap) penalty += 18;
  if (hasSequenceOrRepeat) penalty += 10;

  const effectiveEntropyBits = Math.max(0, Math.round((rawEntropyBits - penalty) * 10) / 10);

  // Assume fast offline GPU rig at 10^10 guesses/sec (10 billion/s) for brute-force benchmark
  const guessesPerSecLog10 = 10;
  // Average crack time is half the keyspace (subtract log10(2) ≈ 0.301)
  const keyspaceLog10 = effectiveEntropyBits * Math.log10(2);
  const crackSecondsLog10 =
    length === 0 ? -4 : Math.max(-3.5, keyspaceLog10 - Math.log10(2) - guessesPerSecLog10);

  const bruteforceDuration =
    length === 0 ? '0 detik' : formatDurationFromLog10Seconds(crackSecondsLog10);

  // Score 0-100 calibrated across 0 to 100 bits of effective entropy
  let score = Math.min(100, Math.round((effectiveEntropyBits / 92) * 100));
  if (length === 0) score = 0;
  else if (length < 6) score = Math.min(score, 22);
  else if (hasCommonWord && length < 12) score = Math.min(score, 34);

  const tier = getTierFromScore(score);

  // Mode-specific estimates
  const dictResistance = hasCommonWord || hasEmailOverlap ? 8 : length < 8 ? 45 : 92;
  const hybridResistance =
    hasCommonWord || hasEmailOverlap
      ? symbols > 0 && length >= 12
        ? 48
        : 18
      : length >= 11
      ? 90
      : 68;
  const bruteResistance = Math.min(100, Math.max(4, Math.round((rawEntropyBits / 88) * 100)));

  const modeEstimates: ModeCrackEstimate[] = [
    {
      mode: 'dictionary',
      label: 'Dictionary Attack',
      durationLabel:
        hasCommonWord || hasEmailOverlap ? '< 1 detik' : 'Tidak ditemukan di kamus',
      resistanceScore: dictResistance,
      note:
        hasCommonWord || hasEmailOverlap
          ? 'Cocok dengan kata umum atau bagian alamat email.'
          : 'Tahan terhadap daftar kata populer standar.',
    },
    {
      mode: 'hybrid',
      label: 'Hybrid Attack',
      durationLabel:
        hasCommonWord || hasEmailOverlap
          ? symbols > 0 && length >= 12
            ? 'Beberapa jam'
            : 'Detik – menit'
          : 'Sangat sulit ditembus',
      resistanceScore: hybridResistance,
      note:
        hasCommonWord || hasEmailOverlap
          ? 'Rentan terhadap variasi angka, tahun, atau substitusi leet.'
          : 'Tidak memiliki akar kata kamus untuk dimutasi.',
    },
    {
      mode: 'bruteforce',
      label: 'Karakter Acak',
      durationLabel: bruteforceDuration,
      resistanceScore: bruteResistance,
      note: `Ruang kunci ${formatBigKeyspace(poolSize, length)} kombinasi (${poolSize} jenis karakter).`,
    },
  ];

  const vulnerabilities: string[] = [];
  if (length === 0) vulnerabilities.push('Password belum diisi.');
  else if (length < 8) vulnerabilities.push(`Panjang hanya ${length} karakter (di bawah batas aman minimum 12).`);
  else if (length < 12) vulnerabilities.push(`Panjang ${length} karakter masih bisa diperkuat menjadi minimal 12–14 karakter.`);

  if (hasCommonWord) vulnerabilities.push('Mengandung kata populer atau pola bocor yang langsung terdeteksi Dictionary Attack.');
  if (hasEmailOverlap) vulnerabilities.push('Menggunakan kata yang sama dengan nama akun email target.');
  if (hasSequenceOrRepeat) vulnerabilities.push('Memiliki urutan karakter (seperti 123 / abc) atau pengulangan huruf beruntun.');
  if (uppercase === 0 && length > 0) vulnerabilities.push('Belum memiliki huruf kapital (A–Z).');
  if (digits === 0 && length > 0) vulnerabilities.push('Belum menyertakan angka (0–9).');
  if (symbols === 0 && length > 0) vulnerabilities.push('Belum menyertakan simbol khusus (!@#$...).');

  const recommendations: string[] = [];
  if (length < 12) recommendations.push('Perpanjang minimal 12–16 karakter atau gunakan passphrase 3–4 kata acak.');
  if (hasCommonWord || hasEmailOverlap) recommendations.push('Hindari kata kamus populer, tanggal lahir, atau potongan nama email.');
  if (uppercase === 0 || digits === 0 || symbols === 0) {
    recommendations.push('Kombinasikan huruf besar, huruf kecil, angka, dan simbol untuk melipatgandakan ruang kunci.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Kombinasi sudah sangat kuat. Pastikan password ini unik dan tidak dipakai ulang di layanan lain.');
  }

  return {
    length,
    poolSize,
    rawEntropyBits: Math.round(rawEntropyBits * 10) / 10,
    effectiveEntropyBits,
    keyspaceFormatted: formatBigKeyspace(poolSize, length),
    score,
    tier,
    crackSecondsLog10,
    bruteforceDuration,
    modeEstimates,
    composition: {
      lowercase,
      uppercase,
      digits,
      symbols,
      uniqueChars,
      hasCommonWord,
      hasEmailOverlap,
      hasSequenceOrRepeat,
    },
    vulnerabilities,
    recommendations,
  };
}

export const DIFFICULTY_BENCHMARKS: DifficultyBenchmark[] = [
  {
    id: 'bench-pin',
    label: 'PIN 4 Digit',
    samplePassword: '4829',
    email: 'kasir.toko@niaga.co.id',
    tier: 'Sangat Lemah',
    entropyBits: 13.3,
    crackSecondsLog10: -3.2,
    durationLabel: '< 1 milidetik',
    recommendedMode: 'bruteforce',
  },
  {
    id: 'bench-dict',
    label: 'Kata Umum',
    samplePassword: 'rahasia123',
    email: 'andi.pratama@surat.id',
    tier: 'Sangat Lemah',
    entropyBits: 25.0,
    crackSecondsLog10: -2.8,
    durationLabel: '2 milidetik',
    recommendedMode: 'dictionary',
  },
  {
    id: 'bench-hybrid',
    label: 'Mutasi 12 Char',
    samplePassword: 'R4h4si4!2024',
    email: 'sari.dewi@kantor.id',
    tier: 'Sedang',
    entropyBits: 54.0,
    crackSecondsLog10: 5.9,
    durationLabel: '9 hari',
    recommendedMode: 'hybrid',
  },
  {
    id: 'bench-strong',
    label: 'Acak 12 Char',
    samplePassword: 'Gx9#mK2!pQ7z',
    email: 'admin@sistem.id',
    tier: 'Kuat',
    entropyBits: 78.6,
    crackSecondsLog10: 13.3,
    durationLabel: '630 ribu tahun',
    recommendedMode: 'bruteforce',
  },
  {
    id: 'bench-ultra',
    label: 'Passphrase 17 Char',
    samplePassword: 'Kopi#Pagi94!Langit',
    email: 'keamanan@perusahaan.id',
    tier: 'Sangat Kuat',
    entropyBits: 111.4,
    crackSecondsLog10: 23.2,
    durationLabel: '5,0 × 10^15 tahun',
    recommendedMode: 'bruteforce',
  },
];
