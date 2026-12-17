import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function AnimatedBackground() {
  const canvasRef = useRef(null);
  const { settings, isTypingFocused } = useApp();

  useEffect(() => {
    if (!settings.bgAnimation) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particleCount = Math.min(42, Math.max(18, Math.floor((width * height) / 36000)));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.24 - 0.06,
      alpha: 0.25 + Math.random() * 0.45,
      isAccent: Math.random() < 0.28,
      phase: Math.random() * Math.PI * 2,
    }));

    let time = 0;

    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      const isDark = settings.theme === 'dark';
      const baseColor = isDark ? '156, 163, 175' : '90, 96, 110';
      const accentColor = isDark ? '217, 167, 74' : '184, 125, 35';

      // Subtle ambient wave lines
      ctx.save();
      ctx.lineWidth = 1;
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        const yBase = height * (0.35 + w * 0.32);
        for (let x = 0; x <= width; x += 28) {
          const y =
            yBase +
            Math.sin(x * 0.003 + time + w * 1.8) * 26 +
            Math.cos(x * 0.0015 - time * 0.7) * 14;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${w === 0 ? accentColor : baseColor}, ${isDark ? 0.09 : 0.08})`;
        ctx.stroke();
      }
      ctx.restore();

      // Gentle floating particles + soft nearby connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(time + p.phase) * 0.08;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.isAccent ? accentColor : baseColor}, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15000) {
            const distAlpha = (1 - Math.sqrt(distSq) / 122) * 0.14;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${baseColor}, ${distAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [settings.bgAnimation, settings.theme]);

  if (!settings.bgAnimation) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-500"
      style={{ opacity: isTypingFocused ? 0.05 : 0.22 }}
    />
  );
}
