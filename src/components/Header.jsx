import React from 'react';
import {
  Keyboard,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Terminal,
  Trophy,
  Globe,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const UI_LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
];

const CARET_STYLES = [
  { id: 'line', symbol: '|', label: 'Line' },
  { id: 'block', symbol: '▮', label: 'Block' },
  { id: 'underline', symbol: '_', label: 'Underline' },
];

export default function Header({ onOpenCommands, onLogoClick }) {
  const { settings, updateSetting, toggleTheme, t, personalBest, isTypingFocused } = useApp();

  const cycleCaret = () => {
    const idx = CARET_STYLES.findIndex((c) => c.id === settings.caretStyle);
    const next = CARET_STYLES[(idx + 1) % CARET_STYLES.length];
    updateSetting('caretStyle', next.id);
  };

  const currentCaret = CARET_STYLES.find((c) => c.id === settings.caretStyle) || CARET_STYLES[0];

  return (
    <header
      className={`w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-4 relative z-20 focus-dim ${
        isTypingFocused ? 'is-focused' : ''
      }`}
    >
      {/* Brand */}
      <button
        type="button"
        onClick={onLogoClick}
        className="flex items-center gap-3 group text-left focus:outline-none"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
          style={{
            backgroundColor: 'var(--accent-soft)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Keyboard className="w-5 h-5" style={{ color: 'var(--accent)' }} />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span
              className="text-xl font-bold tracking-tight font-mono-typing"
              style={{ color: 'var(--text-correct)' }}
            >
              {t.brand}
            </span>
            <span
              className="text-[11px] font-mono-typing px-1.5 py-0.5 rounded-md hidden sm:inline-block"
              style={{
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--accent)',
              }}
            >
              v2.0
            </span>
          </div>
          <p className="text-[11px] leading-none mt-0.5 hidden sm:block" style={{ color: 'var(--text-untyped)' }}>
            {t.tagline}
          </p>
        </div>
      </button>

      {/* Right controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* Personal Best pill */}
        {personalBest > 0 && (
          <div
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono-typing"
            style={{
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-untyped)',
              border: '1px solid var(--border-subtle)',
            }}
            title={t.nav.personalBest}
          >
            <Trophy className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span style={{ color: 'var(--text-correct)' }} className="font-semibold">
              {personalBest}
            </span>
            <span>wpm</span>
          </div>
        )}

        {/* UI Language switcher */}
        <div
          className="flex items-center rounded-lg p-0.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
          title={t.nav.uiLang}
        >
          <Globe className="w-3.5 h-3.5 ml-2 mr-1 hidden sm:block" style={{ color: 'var(--text-untyped)' }} />
          {UI_LANGS.map((l) => {
            const active = settings.uiLang === l.code;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => updateSetting('uiLang', l.code)}
                className="px-2 py-1 rounded-md text-xs font-mono-typing font-medium transition-all duration-150"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-untyped)',
                }}
              >
                {l.label}
              </button>
            );
          })}
        </div>

        {/* Caret style quick cycle */}
        <button
          type="button"
          onClick={cycleCaret}
          title={`${t.nav.caretStyle}: ${currentCaret.label}`}
          className="h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-mono-typing transition-colors duration-150"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-untyped)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span style={{ color: 'var(--accent)' }} className="font-bold text-sm leading-none">
            {currentCaret.symbol}
          </span>
          <span className="hidden lg:inline">{currentCaret.label}</span>
        </button>

        {/* Sound toggle */}
        <button
          type="button"
          onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
          title={settings.soundEnabled ? t.nav.soundOn : t.nav.soundOff}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: settings.soundEnabled ? 'var(--accent)' : 'var(--text-untyped)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Command Palette trigger */}
        <button
          type="button"
          onClick={onOpenCommands}
          title={`${t.nav.commands} (Esc)`}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-untyped)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Terminal className="w-4 h-4" />
        </button>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          title={settings.theme === 'dark' ? t.nav.lightMode : t.nav.darkMode}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--accent)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
