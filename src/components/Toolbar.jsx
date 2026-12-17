import React from 'react';
import {
  Clock,
  Type,
  Quote,
  Wind,
  Wrench,
  Hash,
  AtSign,
  Code2,
  Edit3,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];
const QUOTE_OPTIONS = ['all', 'short', 'medium', 'long'];

const TYPING_LANGS = [
  { id: 'en', label: 'English' },
  { id: 'uz', label: 'O‘zbekcha' },
  { id: 'ru', label: 'Русский' },
  { id: 'code', label: 'Code' },
];

export default function Toolbar({ onOpenCustomModal }) {
  const { settings, updateSetting, t, isTypingFocused } = useApp();

  const showModifiers =
    (settings.mode === 'time' || settings.mode === 'words') && settings.typingLang !== 'code';

  const modes = [
    { id: 'time', label: t.toolbar.time, icon: Clock },
    { id: 'words', label: t.toolbar.words, icon: Type },
    { id: 'quote', label: t.toolbar.quote, icon: Quote },
    { id: 'zen', label: t.toolbar.zen, icon: Wind },
    { id: 'custom', label: t.toolbar.custom, icon: Wrench },
  ];

  const quoteLabels = {
    all: t.toolbar.quoteAll,
    short: t.toolbar.quoteShort,
    medium: t.toolbar.quoteMedium,
    long: t.toolbar.quoteLong,
  };

  return (
    <div
      className={`w-full max-w-5xl mx-auto px-4 sm:px-6 mt-2 mb-6 flex flex-col items-center gap-3 relative z-20 focus-dim ${
        isTypingFocused ? 'is-focused' : ''
      }`}
    >
      {/* Main Monkeytype-style pill toolbar */}
      <div
        className="w-full sm:w-auto flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono-typing"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Punctuation & Numbers */}
        {showModifiers && (
          <>
            <button
              type="button"
              onClick={() => updateSetting('punctuation', !settings.punctuation)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg transition-colors duration-150"
              style={{
                color: settings.punctuation ? 'var(--accent)' : 'var(--text-untyped)',
                backgroundColor: settings.punctuation ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <AtSign className="w-3.5 h-3.5" />
              <span>{t.toolbar.punctuation}</span>
            </button>
            <button
              type="button"
              onClick={() => updateSetting('numbers', !settings.numbers)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg transition-colors duration-150"
              style={{
                color: settings.numbers ? 'var(--accent)' : 'var(--text-untyped)',
                backgroundColor: settings.numbers ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <Hash className="w-3.5 h-3.5" />
              <span>{t.toolbar.numbers}</span>
            </button>

            <span
              className="hidden sm:inline-block w-0.5 h-4 mx-1 rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />
          </>
        )}

        {/* Mode buttons */}
        {modes.map((m) => {
          const Icon = m.icon;
          const active = settings.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                updateSetting('mode', m.id);
                if (m.id === 'custom' && !settings.customText) {
                  onOpenCustomModal();
                }
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors duration-150"
              style={{
                color: active ? 'var(--accent)' : 'var(--text-untyped)',
                backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}

        {/* Sub-options divider & values */}
        {settings.mode !== 'zen' && (
          <>
            <span
              className="hidden sm:inline-block w-0.5 h-4 mx-1 rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />

            {settings.mode === 'time' &&
              TIME_OPTIONS.map((sec) => {
                const active = settings.timeOption === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => updateSetting('timeOption', sec)}
                    className="px-2 py-1.5 rounded-lg transition-colors duration-150"
                    style={{
                      color: active ? 'var(--accent)' : 'var(--text-untyped)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {sec}
                  </button>
                );
              })}

            {settings.mode === 'words' &&
              WORD_OPTIONS.map((cnt) => {
                const active = settings.wordsOption === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => updateSetting('wordsOption', cnt)}
                    className="px-2 py-1.5 rounded-lg transition-colors duration-150"
                    style={{
                      color: active ? 'var(--accent)' : 'var(--text-untyped)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {cnt}
                  </button>
                );
              })}

            {settings.mode === 'quote' &&
              QUOTE_OPTIONS.map((opt) => {
                const active = settings.quoteOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateSetting('quoteOption', opt)}
                    className="px-2 py-1.5 rounded-lg transition-colors duration-150"
                    style={{
                      color: active ? 'var(--accent)' : 'var(--text-untyped)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {quoteLabels[opt]}
                  </button>
                );
              })}

            {settings.mode === 'custom' && (
              <button
                type="button"
                onClick={onOpenCustomModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors duration-150"
                style={{
                  color: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                }}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.toolbar.changeCustom}</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Typing language selector (separate from UI language!) */}
      {settings.mode !== 'zen' && settings.mode !== 'custom' && (
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          <span className="text-[11px] font-mono-typing mr-1" style={{ color: 'var(--text-untyped)' }}>
            {t.toolbar.typingLang}:
          </span>
          {TYPING_LANGS.map((lang) => {
            const active = settings.typingLang === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => updateSetting('typingLang', lang.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono-typing transition-all duration-150"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-untyped)',
                  border: active
                    ? '1px solid var(--accent-glow)'
                    : '1px solid transparent',
                }}
              >
                {lang.id === 'code' && <Code2 className="w-3.5 h-3.5" />}
                <span>{lang.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
