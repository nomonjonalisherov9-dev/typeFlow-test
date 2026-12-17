import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Sparkles,
  Keyboard,
  BarChart3,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const SLIDE_DURATION_MS = 6000;
const SLIDE_ICONS = [Sparkles, Keyboard, BarChart3, Award];

export default function TipsSlider() {
  const { settings, updateSetting, results, personalBest, t, isTypingFocused } = useApp();
  const slides = t.slider.slides;

  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastTickRef = useRef(Date.now());

  const isPlaying = settings.sliderAutoPlay && !isHovered && !isTypingFocused;

  useEffect(() => {
    lastTickRef.current = Date.now();
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setProgress((prev) => {
        const next = prev + (delta / SLIDE_DURATION_MS) * 100;
        if (next >= 100) {
          setCurrent((c) => (c + 1) % slides.length);
          return 0;
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, slides.length]);

  const goTo = (index) => {
    setCurrent((index + slides.length) % slides.length);
    setProgress(0);
    lastTickRef.current = Date.now();
  };

  const avgWpm =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + (r.wpm || 0), 0) / results.length)
      : 0;
  const avgAcc =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + (r.accuracy || 0), 0) / results.length)
      : 0;

  const slide = slides[current] || slides[0];
  const Icon = SLIDE_ICONS[current % SLIDE_ICONS.length];

  return (
    <section
      className={`w-full max-w-4xl mx-auto px-4 sm:px-6 mt-12 mb-6 relative z-20 focus-dim ${
        isTypingFocused ? 'is-focused' : ''
      }`}
    >
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="rounded-2xl overflow-hidden transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Top bar */}
        <div
          className="px-5 py-3 flex items-center justify-between gap-2"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: isPlaying ? 'var(--accent)' : 'var(--text-untyped)',
              }}
            />
            <span className="text-xs font-mono-typing" style={{ color: 'var(--text-untyped)' }}>
              {t.slider.sectionTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateSetting('sliderAutoPlay', !settings.sliderAutoPlay)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono-typing transition-colors"
              style={{
                backgroundColor: settings.sliderAutoPlay ? 'var(--accent-soft)' : 'var(--bg-primary)',
                color: settings.sliderAutoPlay ? 'var(--accent)' : 'var(--text-untyped)',
              }}
            >
              {settings.sliderAutoPlay ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
              <span>
                {t.slider.autoPlay}: {settings.sliderAutoPlay ? (isHovered ? t.slider.paused : t.slider.playing) : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => goTo(current - 1)}
              aria-label="Previous slide"
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-untyped)',
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              aria-label="Next slide"
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-untyped)',
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slide Content */}
        <div
          key={current}
          className="px-5 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 animate-fade-up"
        >
          <div className="flex items-start gap-4 max-w-xl">
            <div
              className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span
                className="inline-block text-[11px] font-mono-typing font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'var(--accent)' }}
              >
                {slide.badge}
              </span>
              <h3 className="text-base sm:text-lg font-semibold" style={{ color: 'var(--text-correct)' }}>
                {slide.title}
              </h3>
              <p className="text-xs sm:text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-untyped)' }}>
                {slide.desc}
              </p>
            </div>
          </div>

          {/* Right metric badge or live stats */}
          {slide.isStatsSlide ? (
            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto shrink-0 font-mono-typing">
              <div
                className="rounded-xl px-3 py-2.5 text-center"
                style={{ backgroundColor: 'var(--bg-primary)' }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  PB
                </div>
                <div className="text-base font-bold" style={{ color: 'var(--accent)' }}>
                  {personalBest || '—'}
                </div>
              </div>
              <div
                className="rounded-xl px-3 py-2.5 text-center"
                style={{ backgroundColor: 'var(--bg-primary)' }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  AVG
                </div>
                <div className="text-base font-bold" style={{ color: 'var(--text-correct)' }}>
                  {avgWpm || '—'}
                </div>
              </div>
              <div
                className="rounded-xl px-3 py-2.5 text-center"
                style={{ backgroundColor: 'var(--bg-primary)' }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  ACC
                </div>
                <div className="text-base font-bold" style={{ color: 'var(--text-correct)' }}>
                  {avgAcc ? `${avgAcc}%` : '—'}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl px-4 py-3 text-left sm:text-right shrink-0 font-mono-typing w-full sm:w-auto"
              style={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="text-[10px] uppercase" style={{ color: 'var(--text-untyped)' }}>
                {slide.metricLabel}
              </div>
              <div className="text-lg font-bold mt-0.5" style={{ color: 'var(--accent)' }}>
                {slide.metricValue}
              </div>
            </div>
          )}
        </div>

        {/* Bottom dots + AutoPlay progress bar */}
        <div className="px-5 pb-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => {
              const active = idx === current;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: active ? 22 : 7,
                    backgroundColor: active ? 'var(--accent)' : 'var(--text-untyped)',
                    opacity: active ? 1 : 0.35,
                  }}
                />
              );
            })}
          </div>

          <div
            className="flex-1 max-w-[140px] h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-75 ease-linear"
              style={{
                width: `${settings.sliderAutoPlay ? progress : 0}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
