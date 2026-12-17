import React, { useState, useEffect } from 'react';
import { X, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function CustomTextModal({ isOpen, onClose }) {
  const { settings, updateSetting, t } = useApp();
  const [text, setText] = useState(settings.customText || '');

  useEffect(() => {
    if (isOpen) {
      setText(settings.customText || '');
    }
  }, [isOpen, settings.customText]);

  if (!isOpen) return null;

  const handleApply = (e) => {
    e.preventDefault();
    updateSetting('customText', text.trim());
    updateSetting('mode', 'custom');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-correct)' }}>
              {t.typing.customModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg"
            style={{ color: 'var(--text-untyped)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleApply} className="space-y-4">
          <textarea
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.typing.customModalPlaceholder}
            className="w-full rounded-xl p-3.5 text-sm font-mono-typing focus:outline-none resize-none"
            style={{
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
            autoFocus
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-untyped)',
              }}
            >
              {t.typing.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#191B1F',
              }}
            >
              {t.typing.applyText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
