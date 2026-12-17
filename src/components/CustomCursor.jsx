import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function CustomCursor() {
  const { settings } = useApp();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [ripples, setRipples] = useState([]);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailCanvasRef = useRef(null);

  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const trailPoints = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = settings.customCursor && isFinePointer;

  useEffect(() => {
    if (enabled) {
      document.body.classList.add('custom-cursor-active');
    } else {
      document.body.classList.remove('custom-cursor-active');
    }
    return () => document.body.classList.remove('custom-cursor-active');
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const canvas = trailCanvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas || !ctx) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let lastTrailTime = 0;

    const onMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      setIsVisible(true);

      const now = performance.now();
      if (now - lastTrailTime > 16) {
        lastTrailTime = now;
        trailPoints.current.push({
          x: e.clientX,
          y: e.clientY,
          r: 2.2 + Math.random() * 1.4,
          alpha: 0.42,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
        });
        if (trailPoints.current.length > 26) {
          trailPoints.current.shift();
        }
      }

      const target = e.target;
      const interactive =
        target &&
        target.closest(
          'button, a, input, textarea, select, [role="button"], [data-cursor="pointer"]'
        );
      setIsHovering(Boolean(interactive));
    };

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    const onMouseDown = (e) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 480);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    let animId;
    const accentRgb = settings.theme === 'dark' ? '217, 167, 74' : '184, 125, 35';

    const animate = () => {
      // Smooth lerp for outer ring
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.2;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      // Draw smooth fade-out trail particles
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = trailPoints.current.length - 1; i >= 0; i--) {
          const p = trailPoints.current[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.024;
          p.r *= 0.97;
          if (p.alpha <= 0.01) {
            trailPoints.current.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.r), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${accentRgb}, ${p.alpha})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, [enabled, settings.theme]);

  if (!enabled) return null;

  return (
    <>
      {/* Trail particles canvas */}
      <canvas
        ref={trailCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9996]"
      />

      {/* Click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="fixed pointer-events-none z-[9997] rounded-full border cursor-ripple"
          style={{
            left: r.x,
            top: r.y,
            width: 24,
            height: 24,
            borderColor: 'var(--accent)',
          }}
        />
      ))}

      {/* Outer trailing ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full transition-[width,height,opacity,background-color,border-color] duration-200 ease-out"
        style={{
          width: isHovering ? 40 : 28,
          height: isHovering ? 40 : 28,
          border: `1.5px solid var(--accent)`,
          backgroundColor: isHovering ? 'var(--accent-soft)' : 'transparent',
          opacity: isVisible ? (isHovering ? 0.9 : 0.55) : 0,
        }}
      />

      {/* Crisp inner dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full transition-[width,height,opacity] duration-150"
        style={{
          width: isHovering ? 5 : 6,
          height: isHovering ? 5 : 6,
          backgroundColor: 'var(--accent)',
          opacity: isVisible ? 1 : 0,
        }}
      />
    </>
  );
}
