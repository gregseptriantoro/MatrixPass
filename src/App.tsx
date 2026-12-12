import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AttackModesAndGuide } from './components/AttackModesAndGuide';
import { ControlDeck } from './components/ControlDeck';
import { DecoderStage } from './components/DecoderStage';
import { DifficultyChartSection } from './components/DifficultyChartSection';
import { MatrixRainCanvas } from './components/MatrixRainCanvas';
import { MatrixTerminal } from './components/MatrixTerminal';
import { QuickGuideDrawer, type QuickExperiment } from './components/QuickGuideDrawer';
import { TopBar } from './components/TopBar';
import { UsageGuideSection, type GuidedScenario } from './components/UsageGuideSection';
import type {
  AttackMode,
  CharsetFlags,
  DifficultyBenchmark,
  ScenarioPreset,
  SimulationBehavior,
  SimulationStatus,
  TerminalLogEntry,
} from './types/simulation';
import {
  type AttackEngineState,
  createAttackEngineState,
  stepAttackEngine,
} from './utils/attackEngine';
import { analyzePassword, SCENARIO_PRESETS } from './utils/passwordAnalysis';

const MAX_LOG_ENTRIES = 75;

const RANDOM_EMAIL_POOL = [
  'rizky.fajar@surat.id',
  'nadia.putri@kantor.co.id',
  'admin.keuangan@perusahaan.id',
  'dimas.wijaya@mail.id',
];

const RANDOM_PASSWORD_POOL: { pwd: string; mode: AttackMode }[] = [
  { pwd: 'bismillah', mode: 'dictionary' },
  { pwd: 'indonesia', mode: 'dictionary' },
  { pwd: '7391', mode: 'bruteforce' },
  { pwd: 'S4y4ng!2025', mode: 'hybrid' },
  { pwd: 'Kopi#Pagi94!Langit', mode: 'bruteforce' },
];

function generateRandomStrongPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*?';
  const all = upper + lower + digits + symbols;

  const chars: string[] = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];

  for (let i = 0; i < 11; i++) {
    chars.push(all[Math.floor(Math.random() * all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export default function App() {
  const initialPreset = SCENARIO_PRESETS[0];

  const [email, setEmail] = useState<string>(initialPreset.email);
  const [password, setPassword] = useState<string>(initialPreset.password);
  const [showPassword, setShowPassword] = useState<boolean>(true);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(initialPreset.id);

  const [mode, setMode] = useState<AttackMode>(initialPreset.recommendedMode);
  const [behavior, setBehavior] = useState<SimulationBehavior>('realistic');
  const [charsetFlags, setCharsetFlags] = useState<CharsetFlags>({
    lowercase: true,
    uppercase: false,
    digits: true,
    symbols: false,
  });
  const [speed, setSpeed] = useState<number>(60);

  const [status, setStatus] = useState<SimulationStatus>('idle');
  const [attempts, setAttempts] = useState<number>(0);
  const [attemptsPerSec, setAttemptsPerSec] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [currentCandidate, setCurrentCandidate] = useState<string>('');
  const [lockedIndices, setLockedIndices] = useState<boolean[]>([]);
  const [logs, setLogs] = useState<TerminalLogEntry[]>([]);
  const [isQuickGuideOpen, setIsQuickGuideOpen] = useState<boolean>(false);

  const engineRef = useRef<AttackEngineState | null>(null);
  const logIdRef = useRef<number>(1);
  const attemptsRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  const analysis = useMemo(() => analyzePassword(password, email), [password, email]);

  const resetSimulationState = useCallback(() => {
    engineRef.current = null;
    attemptsRef.current = 0;
    elapsedRef.current = 0;
    setStatus('idle');
    setAttempts(0);
    setAttemptsPerSec(0);
    setElapsedMs(0);
    setCurrentCandidate('');
    setLockedIndices([]);
    setLogs([]);
  }, []);

  const ensureEngineInitialized = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = createAttackEngineState(
        mode,
        behavior,
        email,
        password,
        charsetFlags,
      );
    }
    return engineRef.current;
  }, [mode, behavior, email, password, charsetFlags]);

  const runBatchSteps = useCallback(
    (count: number, deltaMs: number) => {
      const engine = ensureEngineInitialized();
      const newLogs: TerminalLogEntry[] = [];
      let finalCandidate = '';
      let finalLocked: boolean[] = [];
      let nextStatus: SimulationStatus | null = null;

      for (let i = 0; i < count; i++) {
        const res = stepAttackEngine(engine);

        if (res.exhausted) {
          nextStatus = 'exhausted';
          break;
        }

        attemptsRef.current += 1;
        finalCandidate = res.candidate;
        finalLocked = res.lockedIndices;

        newLogs.push({
          id: logIdRef.current++,
          attemptNumber: attemptsRef.current,
          candidate: res.candidate,
          strategyTag: res.strategyTag,
          matched: res.matched,
          timestampMs: elapsedRef.current,
        });

        if (res.matched) {
          nextStatus = 'cracked';
          break;
        }
      }

      elapsedRef.current += deltaMs;

      if (newLogs.length > 0) {
        setAttempts(attemptsRef.current);
        setCurrentCandidate(finalCandidate);
        setLockedIndices(finalLocked);
        setLogs((prev) => {
          const combined = [...prev, ...newLogs];
          if (combined.length > MAX_LOG_ENTRIES) {
            return combined.slice(combined.length - MAX_LOG_ENTRIES);
          }
          return combined;
        });
      }

      setElapsedMs(elapsedRef.current);

      if (nextStatus) {
        setStatus(nextStatus);
        setAttemptsPerSec(0);
      }
    },
    [ensureEngineInitialized],
  );

  // Real-time simulation loop
  useEffect(() => {
    if (status !== 'running') return;

    let rafId = 0;
    let lastFrameTime = performance.now();
    let attemptAccumulator = 0;
    let rateWindowStart = performance.now();
    let rateWindowCount = 0;

    const tick = (now: number) => {
      const dt = Math.min(100, now - lastFrameTime);
      lastFrameTime = now;

      attemptAccumulator += (speed * dt) / 1000;
      const stepsToRun = Math.floor(attemptAccumulator);

      if (stepsToRun >= 1) {
        attemptAccumulator -= stepsToRun;
        const cappedSteps = Math.min(stepsToRun, 25);
        rateWindowCount += cappedSteps;
        runBatchSteps(cappedSteps, dt);
      } else {
        elapsedRef.current += dt;
        setElapsedMs(elapsedRef.current);
      }

      const rateElapsed = now - rateWindowStart;
      if (rateElapsed >= 250) {
        setAttemptsPerSec(Math.round((rateWindowCount * 1000) / rateElapsed));
        rateWindowStart = now;
        rateWindowCount = 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [status, speed, runBatchSteps]);

  // Handlers
  const handleEmailChange = (nextEmail: string) => {
    setEmail(nextEmail);
    setSelectedPresetId(null);
    resetSimulationState();
  };

  const handlePasswordChange = (nextPassword: string) => {
    setPassword(nextPassword);
    setSelectedPresetId(null);
    resetSimulationState();

    // Auto-enable uppercase/symbols flags if target contains them so Brute-Force can test accurately
    setCharsetFlags((prev) => ({
      lowercase: prev.lowercase || /[a-z]/.test(nextPassword),
      uppercase: prev.uppercase || /[A-Z]/.test(nextPassword),
      digits: prev.digits || /[0-9]/.test(nextPassword),
      symbols: prev.symbols || /[^a-zA-Z0-9]/.test(nextPassword),
    }));
  };

  const handleSelectPreset = (preset: ScenarioPreset) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setSelectedPresetId(preset.id);
    setMode(preset.recommendedMode);
    setBehavior('realistic');
    setCharsetFlags({
      lowercase: /[a-z]/.test(preset.password) || true,
      uppercase: /[A-Z]/.test(preset.password),
      digits: /[0-9]/.test(preset.password),
      symbols: /[^a-zA-Z0-9]/.test(preset.password),
    });
    resetSimulationState();
  };

  const handleGenerateStrongPassword = () => {
    const generated = generateRandomStrongPassword();
    setPassword(generated);
    setSelectedPresetId(null);
    setCharsetFlags({
      lowercase: true,
      uppercase: true,
      digits: true,
      symbols: true,
    });
    resetSimulationState();
  };

  const handlePickRandomScenario = () => {
    const randomEmail =
      RANDOM_EMAIL_POOL[Math.floor(Math.random() * RANDOM_EMAIL_POOL.length)];
    const randomPick =
      RANDOM_PASSWORD_POOL[Math.floor(Math.random() * RANDOM_PASSWORD_POOL.length)];

    setEmail(randomEmail);
    setPassword(randomPick.pwd);
    setMode(randomPick.mode);
    setSelectedPresetId(null);
    setBehavior('realistic');
    setCharsetFlags({
      lowercase: /[a-z]/.test(randomPick.pwd) || true,
      uppercase: /[A-Z]/.test(randomPick.pwd),
      digits: /[0-9]/.test(randomPick.pwd),
      symbols: /[^a-zA-Z0-9]/.test(randomPick.pwd),
    });
    resetSimulationState();

    const simSection = document.getElementById('simulasi');
    simSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectBenchmark = (bench: DifficultyBenchmark) => {
    setEmail(bench.email);
    setPassword(bench.samplePassword);
    setMode(bench.recommendedMode);
    setSelectedPresetId(null);
    setBehavior('realistic');
    setCharsetFlags({
      lowercase: /[a-z]/.test(bench.samplePassword) || true,
      uppercase: /[A-Z]/.test(bench.samplePassword),
      digits: /[0-9]/.test(bench.samplePassword),
      symbols: /[^a-zA-Z0-9]/.test(bench.samplePassword),
    });
    resetSimulationState();

    const simSection = document.getElementById('simulasi');
    simSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleModeChange = (nextMode: AttackMode) => {
    setMode(nextMode);
    resetSimulationState();
  };

  const handleBehaviorChange = (nextBehavior: SimulationBehavior) => {
    setBehavior(nextBehavior);
    resetSimulationState();
  };

  const handleToggleCharset = (key: keyof CharsetFlags) => {
    setCharsetFlags((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Guard: at least one charset must remain selected
      if (!next.lowercase && !next.uppercase && !next.digits && !next.symbols) {
        return prev;
      }
      return next;
    });
    resetSimulationState();
  };

  const handleStartOrResume = () => {
    if (!password) return;
    if (status === 'cracked' || status === 'exhausted') {
      resetSimulationState();
      setTimeout(() => {
        setStatus('running');
      }, 0);
      return;
    }
    ensureEngineInitialized();
    setStatus('running');
  };

  const handlePause = () => {
    setStatus('paused');
    setAttemptsPerSec(0);
  };

  const handleStep = () => {
    if (!password || status === 'running' || status === 'cracked' || status === 'exhausted') {
      return;
    }
    if (status === 'idle') {
      setStatus('paused');
    }
    runBatchSteps(1, Math.round(1000 / Math.max(1, speed)));
  };

  const handleSwitchToVisualDemo = () => {
    resetSimulationState();
    setBehavior('visual_unlock');
    setTimeout(() => {
      setStatus('running');
    }, 0);
  };

  const handleSwitchToBruteForce = () => {
    resetSimulationState();
    setMode('bruteforce');
    setTimeout(() => {
      setStatus('running');
    }, 0);
  };

  const handleSelectModeAndScroll = (nextMode: AttackMode) => {
    setMode(nextMode);
    resetSimulationState();
    const simSection = document.getElementById('simulasi');
    simSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLaunchQuickScenario = (
    target: Pick<QuickExperiment | GuidedScenario, 'email' | 'password' | 'mode' | 'behavior'>,
  ) => {
    resetSimulationState();
    setEmail(target.email);
    setPassword(target.password);
    setMode(target.mode);
    setBehavior(target.behavior);
    setSelectedPresetId(null);
    setCharsetFlags({
      lowercase: /[a-z]/.test(target.password) || true,
      uppercase: /[A-Z]/.test(target.password),
      digits: /[0-9]/.test(target.password),
      symbols: /[^a-zA-Z0-9]/.test(target.password),
    });

    const simSection = document.getElementById('simulasi');
    simSection?.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      setStatus('running');
    }, 50);
  };

  return (
    <div className="relative min-h-screen bg-[#050A06] text-[#E2EFE7]">
      {/* Live Matrix Rain Canvas */}
      <MatrixRainCanvas status={status} speedMultiplier={Math.max(1, Math.round(speed / 40))} />

      {/* Top Navigation Contract */}
      <TopBar onPickRandomScenario={handlePickRandomScenario} />

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-16">
        {/* Intro + Two-Zone Interactive Sandbox */}
        <section id="simulasi" className="scroll-mt-20 space-y-6">
          <div className="max-w-3xl space-y-2">
            <div className="text-xs font-mono text-[#4ADE80]">
              Sandbox Edukasi Keamanan Kredensial · 100% Lokal di Browser
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#E2EFE7] text-balance">
              Simulasi Brute-Force Password Email Secara Real-Time
            </h1>
            <p className="text-sm sm:text-base text-[#86A392] leading-relaxed">
              Uji ketahanan password email Anda terhadap strategi Dictionary, Karakter Acak, dan Hybrid. Amati aliran percobaan pada terminal Matrix dan pantau posisi kekuatan password pada grafik kesulitan.
            </p>
          </div>

          <QuickGuideDrawer
            isOpen={isQuickGuideOpen}
            onToggle={() => setIsQuickGuideOpen((v) => !v)}
            onRunExperiment={handleLaunchQuickScenario}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Zone (~62%): Interactive Visual Stage + Matrix Terminal */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-5">
              <DecoderStage
                targetEmail={email}
                targetPassword={password}
                currentCandidate={currentCandidate}
                lockedIndices={lockedIndices}
                status={status}
                mode={mode}
                behavior={behavior}
                attempts={attempts}
                attemptsPerSec={attemptsPerSec}
                elapsedMs={elapsedMs}
                analysis={analysis}
                onSwitchToVisualDemo={handleSwitchToVisualDemo}
                onSwitchToBruteForce={handleSwitchToBruteForce}
              />

              <MatrixTerminal
                logs={logs}
                status={status}
                onClearLogs={() => setLogs([])}
              />
            </div>

            {/* Right Zone (~38%): Control Deck */}
            <div className="lg:col-span-5 xl:col-span-4">
              <ControlDeck
                email={email}
                password={password}
                showPassword={showPassword}
                selectedPresetId={selectedPresetId}
                mode={mode}
                behavior={behavior}
                charsetFlags={charsetFlags}
                speed={speed}
                status={status}
                analysis={analysis}
                onEmailChange={handleEmailChange}
                onPasswordChange={handlePasswordChange}
                onToggleShowPassword={() => setShowPassword((v) => !v)}
                onSelectPreset={handleSelectPreset}
                onGenerateStrongPassword={handleGenerateStrongPassword}
                onModeChange={handleModeChange}
                onBehaviorChange={handleBehaviorChange}
                onToggleCharset={handleToggleCharset}
                onSpeedChange={setSpeed}
                onStartOrResume={handleStartOrResume}
                onPause={handlePause}
                onStep={handleStep}
                onReset={resetSimulationState}
              />
            </div>
          </div>
        </section>

        {/* Interactive Password Difficulty Chart */}
        <DifficultyChartSection
          analysis={analysis}
          currentPassword={password}
          onSelectBenchmark={handleSelectBenchmark}
        />

        {/* Dokumentasi Cara Penggunaan Simulasi */}
        <UsageGuideSection onLaunchGuidedScenario={handleLaunchQuickScenario} />

        {/* Educational Attack Mode Breakdown & Security Guide */}
        <AttackModesAndGuide
          activeMode={mode}
          onSelectModeAndScroll={handleSelectModeAndScroll}
        />
      </main>

      <footer className="relative z-10 border-t border-[#4ADE80]/15 bg-[#050A06]/95 py-6 mt-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-[#86A392]">
          <span>
            MatrixPass · Alat simulasi edukasi keamanan password (tidak mengirim data atau menyerang server eksternal).
          </span>
          <a href="#simulasi" className="text-[#4ADE80] hover:underline">
            Kembali ke atas
          </a>
        </div>
      </footer>
    </div>
  );
}
