import { useEffect, useRef } from 'react';
import type { AIState } from '../store/useStore';

interface AIObProps {
  state: AIState;
  size?: number;
  onClick?: () => void;
}

const stateColors: Record<AIState, { inner: string; outer: string; glow: string }> = {
  idle: {
    inner: 'hsla(220, 60%, 55%, 0.5)',
    outer: 'hsla(260, 45%, 60%, 0.2)',
    glow: 'hsla(220, 60%, 55%, 0.15)',
  },
  listening: {
    inner: 'hsla(35, 85%, 60%, 0.6)',
    outer: 'hsla(35, 80%, 55%, 0.25)',
    glow: 'hsla(35, 85%, 60%, 0.2)',
  },
  thinking: {
    inner: 'hsla(260, 50%, 60%, 0.55)',
    outer: 'hsla(220, 60%, 55%, 0.3)',
    glow: 'hsla(260, 50%, 60%, 0.18)',
  },
  speaking: {
    inner: 'hsla(155, 50%, 52%, 0.55)',
    outer: 'hsla(190, 55%, 55%, 0.25)',
    glow: 'hsla(155, 50%, 52%, 0.18)',
  },
};

export default function AIOrb({ state, size = 140, onClick }: AIObProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const colors = stateColors[state];
    const cx = size / 2;
    const cy = size / 2;
    const baseRadius = size * 0.3;

    const draw = () => {
      timeRef.current += state === 'speaking' ? 0.04 : state === 'listening' ? 0.03 : 0.015;
      const t = timeRef.current;
      ctx.clearRect(0, 0, size, size);

      // Outer glow
      const glowRadius = baseRadius * (1.6 + Math.sin(t * 0.8) * 0.15);
      const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      outerGrad.addColorStop(0, colors.glow);
      outerGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Middle ring
      const midRadius = baseRadius * (1.2 + Math.sin(t * 1.2) * 0.08);
      const midGrad = ctx.createRadialGradient(cx, cy, midRadius * 0.5, cx, cy, midRadius);
      midGrad.addColorStop(0, 'transparent');
      midGrad.addColorStop(0.7, colors.outer);
      midGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, midRadius, 0, Math.PI * 2);
      ctx.fill();

      // Inner orb — organic shape using sin waves
      ctx.beginPath();
      const points = 100;
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const wobble = state === 'speaking'
          ? Math.sin(angle * 3 + t * 3) * 4 + Math.sin(angle * 5 + t * 2) * 3
          : state === 'listening'
          ? Math.sin(angle * 4 + t * 2) * 3
          : Math.sin(angle * 2 + t) * 1.5;

        const r = baseRadius + wobble;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const innerGrad = ctx.createRadialGradient(cx - baseRadius * 0.2, cy - baseRadius * 0.2, 0, cx, cy, baseRadius * 1.2);
      innerGrad.addColorStop(0, colors.inner.replace('0.5', '0.7').replace('0.55', '0.75').replace('0.6', '0.8'));
      innerGrad.addColorStop(0.6, colors.inner);
      innerGrad.addColorStop(1, colors.outer);
      ctx.fillStyle = innerGrad;
      ctx.fill();

      // Highlight dot
      const hlGrad = ctx.createRadialGradient(cx - baseRadius * 0.25, cy - baseRadius * 0.3, 0, cx - baseRadius * 0.25, cy - baseRadius * 0.3, baseRadius * 0.4);
      hlGrad.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
      hlGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = hlGrad;
      ctx.beginPath();
      ctx.arc(cx - baseRadius * 0.25, cy - baseRadius * 0.3, baseRadius * 0.4, 0, Math.PI * 2);
      ctx.fill();

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [state, size]);

  return (
    <div
      onClick={onClick}
      style={{
        width: size,
        height: size,
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          display: 'block',
        }}
      />
    </div>
  );
}
