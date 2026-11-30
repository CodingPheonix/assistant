'use client';

import { useEffect, useRef } from 'react';

export type AuraVariant = 'orb' | 'wave';
export type AuraState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking';

interface AuraVisualizerProps {
  variant?: AuraVariant;
  state?: AuraState;
  volume?: number;
  className?: string;
}

export default function AuraVisualizer({
  variant = 'orb',
  state = 'idle',
  volume = 0,
  className = '',
}: AuraVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ variant, state, volume });

  useEffect(() => {
    stateRef.current = { variant, state, volume };
  }, [variant, state, volume]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let phase = 0;
    let smoothVolume = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const render = () => {
      const { variant: mode, state: activeState, volume: rawVol } =
        stateRef.current;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w === 0 || h === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const targetVol =
        activeState === 'speaking'
          ? Math.max(rawVol, 0.35 + Math.sin(phase * 3.5) * 0.2)
          : activeState === 'thinking'
            ? 0.25
            : activeState === 'connecting'
              ? 0.18
              : rawVol;

      smoothVolume += (targetVol - smoothVolume) * 0.14;
      const speed =
        activeState === 'speaking'
          ? 0.048
          : activeState === 'thinking'
            ? 0.04
            : activeState === 'listening'
              ? 0.026 + smoothVolume * 0.04
              : 0.016;
      phase += speed;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;

      // Ambient radial glow behind the rings/waves
      const glowRadius = Math.min(w, h) * (0.42 + smoothVolume * 0.14);
      const ambient = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowRadius);
      ambient.addColorStop(
        0,
        activeState === 'speaking'
          ? 'rgba(56, 189, 248, 0.35)'
          : 'rgba(37, 99, 235, 0.28)'
      );
      ambient.addColorStop(0.55, 'rgba(14, 165, 233, 0.12)');
      ambient.addColorStop(1, 'rgba(2, 8, 23, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, w, h);

      if (mode === 'orb') {
        const baseR = Math.min(w, h) * 0.29;
        const layers = 5;

        for (let l = 0; l < layers; l++) {
          ctx.beginPath();
          const steps = 140;
          const layerOffset = l * 1.15;
          const amp = baseR * (0.1 + smoothVolume * 0.25);

          for (let i = 0; i <= steps; i++) {
            const angle = (i / steps) * Math.PI * 2;
            const wave1 = Math.sin(angle * 3 + phase + layerOffset) * amp;
            const wave2 =
              Math.cos(angle * 5 - phase * 1.3 + layerOffset) * (amp * 0.45);
            const r = baseR + wave1 + wave2;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          ctx.closePath();
          ctx.strokeStyle =
            l % 2 === 0
              ? `rgba(56, 189, 248, ${0.72 - l * 0.11})`
              : `rgba(37, 99, 235, ${0.7 - l * 0.1})`;
          ctx.lineWidth = l === 0 ? 2.6 : 1.5;
          ctx.shadowColor = l % 2 === 0 ? '#38bdf8' : '#3b82f6';
          ctx.shadowBlur = l === 0 ? 18 : 10;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      } else {
        // Sweeping horizontal twin-ribbon waveform like Screen 2 & 3
        const waveCount = 6;
        const maxAmp = h * (0.16 + smoothVolume * 0.26);

        for (let l = 0; l < waveCount; l++) {
          ctx.beginPath();
          const points = 120;
          const ratio = l / waveCount;
          const freq = 2.4 + l * 0.35;

          for (let i = 0; i <= points; i++) {
            const t = i / points;
            const x = t * w;
            // Taper ends smoothly to 0
            const envelope = Math.sin(t * Math.PI);
            const yOffset =
              Math.sin(t * Math.PI * freq + phase * (1.2 + ratio * 0.6) + l) *
                maxAmp *
                envelope +
              Math.cos(t * Math.PI * 5 - phase * 1.6 + l * 0.8) *
                (maxAmp * 0.32) *
                envelope;
            const y = cy + yOffset;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          const grad = ctx.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, 'rgba(37, 99, 235, 0)');
          grad.addColorStop(
            0.25,
            l % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(37, 99, 235, 0.8)'
          );
          grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.92)');
          grad.addColorStop(
            0.75,
            l % 2 === 0 ? 'rgba(59, 130, 246, 0.85)' : 'rgba(14, 165, 233, 0.8)'
          );
          grad.addColorStop(1, 'rgba(37, 99, 235, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = l === 0 ? 2.8 : 1.4;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = l < 2 ? 16 : 6;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
