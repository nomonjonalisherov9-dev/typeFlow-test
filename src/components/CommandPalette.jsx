import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  RotateCcw,
  Sun,
  Volume2,
  AtSign,
  Hash,
  Globe,
  Code2,
  Type,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function CommandPalette({ isOpen, onClose, onRestart }) {
  const { settings, updateSetting, toggleTheme, t } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);

  const commands = [
    {
      id: 'restart',
      label: t.commandPalette.restart,
      icon: RotateCcw,
      action: () => {
        onRestart();
        onClose();
      },
    },
    {
      id: 'theme',
      label: t.commandPalette.toggleTheme,
      icon: Sun,
      action: () => {
        toggleTheme();
        onClose();
      },
    },
    {
      id: 'sound',
      label: t.commandPalette.toggleSound,
      icon: Volume2,
      action: () => {
        updateSetting('soundEnabled', !settings.soundEnabled);
        onClose();
      },
    },
    {
      id: 'punctuation',
      label: t.commandPalette.togglePunctuation,
      icon: AtSign,
      action: () => {
        updateSetting('punctuation', !settings.punctuation);
        onClose();
      },
    },
    {
      id: 'numbers',
      label: t.commandPalette.toggleNumbers,
      icon: Hash,
      action: () => {
        updateSetting('numbers', !settings.numbers);
        onClose();
      },
    },
    {
      id: 'caret-line',
      label: t.commandPalette.caretLine,
      icon: Type,
      action: () => {
        updateSetting('caretStyle', 'line');
        onClose();
      },
    },
    {
      id: 'caret-block',
      label: t.commandPalette.caretBlock,
      icon: Type,
      action: () => {
        updateSetting('caretStyle', 'block');
        onClose();
      },
    },
    {
      id: 'caret-underline',
      label: t.commandPalette.caretUnderline,
      icon: Type,
      action: () => {
        updateSetting('caretStyle', 'underline');
        onClose();
      },
    },
    {
      id: 'lang-en',
      label: t.commandPalette.langEn,
      icon: Globe,
      action: () => {
        updateSetting('typingLang', 'en');
        onClose();
      },
    },
    {
      id: 'lang-uz',
      label: t.commandPalette.langUz,
      icon: Globe,
      action: () => {
        updateSetting('typingLang', 'uz');
        onClose();
      },
    },
    {
      id: 'lang-ru',
      label: t.commandPalette.langRu,
      icon: Globe,
      action: () => {
        updateSetting('typingLang', 'ru');
        onClose();
      },
    },
    {
      id: 'lang-code',
      label: t.commandPalette.langCode,
      icon: Code2,
      action: () => {
        updateSetting('typingLang', 'code');
        onClose();
      },
    },
  ];

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase().trim())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter' && filtered[selectedIdx]) {
      e.preventDefault();
      filtered[selectedIdx].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.commandPalette.placeholder}
            className="w-full bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--text-correct)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md"
            style={{ color: 'var(--text-untyped)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <p className="text-center text-xs py-6" style={{ color: 'var(--text-untyped)' }}>
              {t.commandPalette.noResults}
            </p>
          ) : (
            filtered.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  className="w-full px-4 py-2.5 flex items-center gap-3 text-left text-sm transition-colors duration-100"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                    color: isSelected ? 'var(--accent)' : 'var(--text-correct)',
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0 opacity-85" />
                  <span>{cmd.label}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
