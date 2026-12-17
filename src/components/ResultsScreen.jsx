import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Crown,
  Copy,
  Check,
  Award,
  RotateCcw,
  Repeat,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatTestModeLabel } from '../utils/typingUtils.js';

function CustomTooltip({ active, payload, label, t }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div
      className="rounded-xl px-3.5 py-2.5 text-xs font-mono-typing shadow-xl"
      style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--text-correct)',
      }}
    >
      <div className="mb-1.5 font-semibold" style={{ color: 'var(--text-untyped)' }}>
        {label} {t.results.second}
      </div>
      <div className="flex items-center justify-between gap-4">
        <span style={{ color: 'var(--accent)' }}>{t.results.chartWpm}:</span>
        <strong>{row.wpm}</strong>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span style={{ color: 'var(--text-untyped)' }}>{t.results.chartRaw}:</span>
        <strong>{row.raw}</strong>
      </div>
      {row.errors > 0 && (
        <div className="flex items-center justify-between gap-4 mt-0.5">
          <span style={{ color: 'var(--text-error)' }}>{t.results.chartErrors}:</span>
          <strong style={{ color: 'var(--text-error)' }}>{row.errors}</strong>
        </div>
      )}
    </div>
  );
}

export default function ResultsScreen({ result, onRestart, onRepeat, onOpenCertificate }) {
  const { settings, t } = useApp();
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const isDark = settings.theme === 'dark';
  const accentColor = isDark ? '#D9A74A' : '#B87D23';
  const mutedColor = isDark ? '#646A76' : '#8E929B';
  const errorColor = isDark ? '#E06C75' : '#C94A4A';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(35,38,45,0.08)';

  const chartData = (result.chartData || []).map((pt) => ({
    ...pt,
    errorDot: pt.errors > 0 ? pt.wpm : null,
  }));

  const handleCopy = async () => {
    const modeStr = formatTestModeLabel(result);
    const summary = `TypeFlow — ${result.wpm} WPM | ${result.accuracy}% Acc | Raw: ${result.raw} | Consistency: ${result.consistency}% | Mode: ${modeStr} (${result.typingLang.toUpperCase()})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = summary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-2 relative z-20 animate-fade-up">
      {/* Main top grid: Left big WPM/Acc + Right Recharts graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left big KPIs */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col justify-between lg:justify-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-mono-typing" style={{ color: 'var(--text-untyped)' }}>
                {t.results.wpm}
              </span>
              {result.isPB && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-typing font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Crown className="w-3 h-3" />
                  PB
                </span>
              )}
            </div>
            <div
              className="text-5xl sm:text-6xl font-bold font-mono-typing leading-none tracking-tight"
              style={{ color: 'var(--accent)' }}
            >
              {result.wpm}
            </div>
            {result.isPB && (
              <p className="text-xs mt-1.5 font-medium" style={{ color: 'var(--accent)' }}>
                {t.results.newPB}
              </p>
            )}
          </div>

          <div>
            <div className="text-lg font-mono-typing mb-1" style={{ color: 'var(--text-untyped)' }}>
              {t.results.acc}
            </div>
            <div
              className="text-4xl sm:text-5xl font-bold font-mono-typing leading-none tracking-tight"
              style={{ color: 'var(--accent)' }}
            >
              {result.accuracy}%
            </div>
          </div>
        </div>

        {/* Right Recharts Interactive Graph */}
        <div
          className="lg:col-span-9 rounded-2xl p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="w-full h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="second"
                  stroke={mutedColor}
                  tick={{ fill: mutedColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke={mutedColor}
                  tick={{ fill: mutedColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip t={t} />} />
                <Line
                  type="monotone"
                  dataKey="raw"
                  name={t.results.chartRaw}
                  stroke={mutedColor}
                  strokeWidth={1.8}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 4, fill: mutedColor }}
                />
                <Line
                  type="monotone"
                  dataKey="wpm"
                  name={t.results.chartWpm}
                  stroke={accentColor}
                  strokeWidth={2.6}
                  dot={{ r: 2.5, fill: accentColor, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: accentColor }}
                />
                <Scatter
                  dataKey="errorDot"
                  name={t.results.chartErrors}
                  fill={errorColor}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5 font-mono-typing">
        <div
          className="rounded-xl p-3.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-[11px] mb-1" style={{ color: 'var(--text-untyped)' }}>
            {t.results.testType}
          </div>
          <div className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            {formatTestModeLabel(result)}
          </div>
          <div className="text-[11px] mt-0.5 uppercase" style={{ color: 'var(--text-untyped)' }}>
            {result.typingLang}
            {result.punctuation ? ' • punct' : ''}
            {result.numbers ? ' • num' : ''}
          </div>
        </div>

        <div
          className="rounded-xl p-3.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-[11px] mb-1" style={{ color: 'var(--text-untyped)' }}>
            {t.results.raw}
          </div>
          <div className="text-2xl font-semibold" style={{ color: 'var(--text-correct)' }}>
            {result.raw}
          </div>
        </div>

        <div
          className="rounded-xl p-3.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
          title={t.results.charsTooltip}
        >
          <div className="text-[11px] mb-1" style={{ color: 'var(--text-untyped)' }}>
            {t.results.characters}
          </div>
          <div className="text-lg font-semibold tracking-tight">
            <span style={{ color: 'var(--text-correct)' }}>{result.chars?.correct ?? 0}</span>
            <span style={{ color: 'var(--text-untyped)' }}>/</span>
            <span style={{ color: 'var(--text-error)' }}>{result.chars?.incorrect ?? 0}</span>
            <span style={{ color: 'var(--text-untyped)' }}>/</span>
            <span style={{ color: 'var(--text-error-extra)' }}>{result.chars?.extra ?? 0}</span>
            <span style={{ color: 'var(--text-untyped)' }}>/</span>
            <span style={{ color: 'var(--text-untyped)' }}>{result.chars?.missed ?? 0}</span>
          </div>
        </div>

        <div
          className="rounded-xl p-3.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-[11px] mb-1" style={{ color: 'var(--text-untyped)' }}>
            {t.results.consistency}
          </div>
          <div className="text-2xl font-semibold" style={{ color: 'var(--text-correct)' }}>
            {result.consistency}%
          </div>
        </div>

        <div
          className="rounded-xl p-3.5 col-span-2 sm:col-span-1"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-[11px] mb-1" style={{ color: 'var(--text-untyped)' }}>
            {t.results.time}
          </div>
          <div className="text-2xl font-semibold" style={{ color: 'var(--text-correct)' }}>
            {result.duration}s
          </div>
        </div>
      </div>

      {/* Action bar: Next test, Repeat, Copy, Get Certificate */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-mono-typing font-semibold transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--accent)',
            color: '#191B1F',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.results.restart}</span>
        </button>

        <button
          type="button"
          onClick={onRepeat}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-mono-typing transition-all duration-150 hover:scale-[1.02]"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-correct)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Repeat className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>{t.results.repeat}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-mono-typing transition-all duration-150 hover:scale-[1.02]"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-correct)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {copied ? (
            <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          ) : (
            <Copy className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          )}
          <span>{copied ? t.results.copied : t.results.copyResult}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCertificate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-mono-typing font-semibold transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            border: '1px solid var(--accent-glow)',
          }}
        >
          <Award className="w-4 h-4" />
          <span>{t.results.getCertificate}</span>
        </button>
      </div>
    </section>
  );
}
