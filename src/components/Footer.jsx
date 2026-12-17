import React from 'react';
import { Send, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Footer({ onOpenAdmin }) {
  const { t, isTypingFocused } = useApp();

  return (
    <footer
      className={`w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-8 mt-auto relative z-20 focus-dim ${
        isTypingFocused ? 'is-focused' : ''
      }`}
    >
      {/* Keyboard shortcuts hint bar */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-6 text-xs font-mono-typing">
        <div className="flex items-center gap-1.5" style={{ color: 'var(--text-untyped)' }}>
          <kbd
            className="px-1.5 py-0.5 rounded text-[11px]"
            style={{
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            Tab
          </kbd>
          <span>+</span>
          <kbd
            className="px-1.5 py-0.5 rounded text-[11px]"
            style={{
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            Enter
          </kbd>
          <span className="ml-1">— {t.footer.shortcutRestart}</span>
        </div>

        <div className="flex items-center gap-1.5" style={{ color: 'var(--text-untyped)' }}>
          <kbd
            className="px-1.5 py-0.5 rounded text-[11px]"
            style={{
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            Esc
          </kbd>
          <span className="ml-1">— {t.footer.shortcutCmd}</span>
        </div>
      </div>

      {/* Main footer info */}
      <div
        className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono-typing"
        style={{
          borderTop: '1px solid var(--border-subtle)',
          color: 'var(--text-untyped)',
        }}
      >
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5">
          <span>
            {t.footer.authorLabel}{' '}
            <strong style={{ color: 'var(--text-correct)' }}>{t.footer.authorName}</strong>
          </span>

          <a
            href="https://t.me/nomonjon_alisherov"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{t.footer.telegram}</span>
          </a>
        </div>

        <div className="text-[11px] text-center sm:text-right">{t.footer.fontsInfo}</div>
      </div>

      {/* Subtle Admin Panel button at the very bottom */}
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono-typing opacity-55 hover:opacity-100 transition-opacity duration-200"
          style={{
            color: 'var(--text-untyped)',
          }}
        >
          <Shield className="w-3 h-3" />
          <span>{t.footer.adminBtn}</span>
        </button>
      </div>
    </footer>
  );
}
