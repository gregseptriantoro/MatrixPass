import { useEffect, useRef } from 'react';
import type { SimulationStatus } from '../types/simulation';

interface MatrixRainCanvasProps {
  status: SimulationStatus;
  speedMultiplier: number;
}

const MATRIX_GLYPHS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF@#$%*';

export function MatrixRainCanvas({ status, speedMultiplier }: MatrixRainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusRef = useRef<SimulationStatus>(status);
  const speedRef = useRef<number>(speedMultiplier);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fontSize = 14;
    let columns = 0;
    let drops: number[] = [];
    let animationId = 0;
    let lastTime = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      columns = Math.max(1, Math.floor(width / fontSize));
      const nextDrops = new Array(columns);
      for (let i = 0; i < columns; i++) {
        nextDrops[i] = drops[i] ?? Math.random() * -40;
      }
      drops = nextDrops;
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStaticFrame = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.fillStyle = 'rgba(5, 10, 6, 1)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
      for (let i = 0; i < columns; i += 2) {
        const rows = Math.floor(height / fontSize);
        for (let r = 0; r < rows; r += 3) {
          const ch = MATRIX_GLYPHS[(i * 7 + r * 3) % MATRIX_GLYPHS.length];
          ctx.fillText(ch, i * fontSize, r * fontSize);
        }
      }
    };

    if (prefersReducedMotion) {
      drawStaticFrame();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const render = (timestamp: number) => {
      const activeStatus = statusRef.current;
      const isRunning = activeStatus === 'running';
      const isCracked = activeStatus === 'cracked';

      // Adjust frame cadence based on simulation state
      const targetInterval = isRunning
        ? Math.max(24, 58 - speedRef.current * 4)
        : isCracked
        ? 65
        : 85;

      if (timestamp - lastTime >= targetInterval) {
        lastTime = timestamp;
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        ctx.fillStyle = isRunning ? 'rgba(5, 10, 6, 0.16)' : 'rgba(5, 10, 6, 0.22)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;

        for (let i = 0; i < drops.length; i++) {
          const char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;

          if (y > 0 && y < height + fontSize) {
            // Bright head glyph occasionally when running
            const isLead = Math.random() > (isRunning ? 0.84 : 0.94);
            if (isLead) {
              ctx.fillStyle = isRunning
                ? 'rgba(134, 239, 172, 0.55)'
                : 'rgba(74, 222, 128, 0.28)';
            } else {
              ctx.fillStyle = isRunning
                ? 'rgba(34, 197, 94, 0.24)'
                : 'rgba(34, 197, 94, 0.12)';
            }
            ctx.fillText(char, x, y);
          }

          if (y > height && Math.random() > 0.975) {
            drops[i] = 0;
          } else {
            drops[i] += isRunning ? 1.15 : 0.65;
          }
        }
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}
