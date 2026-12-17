import React, { useState } from 'react';
import {
  X,
  Lock,
  BarChart2,
  History,
  BookOpen,
  Sliders,
  Trash2,
  Download,
  Search,
  LogOut,
  Plus,
  RotateCcw,
  Award,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatTestModeLabel } from '../utils/typingUtils.js';

const ADMIN_PASS = 'n1monjon_alisherov';

export default function AdminPanel({ isOpen, onClose, onViewCertificate }) {
  const {
    settings,
    updateSetting,
    results,
    deleteResult,
    clearAllResults,
    customBank,
    addCustomWords,
    removeCustomWord,
    addCustomQuote,
    removeCustomQuote,
    resetCustomBankForLang,
    t,
  } = useApp();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Word bank management state
  const [bankLang, setBankLang] = useState('uz');
  const [wordsInput, setWordsInput] = useState('');
  const [quoteText, setQuoteText] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASS) {
      setIsAuthenticated(true);
      setAuthError(false);
      setPassword('');
    } else {
      setAuthError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    setAuthError(false);
    onClose();
  };

  // Dashboard metrics
  const totalTests = results.length;
  const avgWpm =
    totalTests > 0
      ? Math.round(results.reduce((s, r) => s + (r.wpm || 0), 0) / totalTests)
      : 0;
  const bestWpm = results.reduce((m, r) => Math.max(m, r.wpm || 0), 0);
  const avgAcc =
    totalTests > 0
      ? Math.round(results.reduce((s, r) => s + (r.accuracy || 0), 0) / totalTests)
      : 0;

  // Filtered history
  const filteredResults = results.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const dateStr = new Date(r.timestamp).toLocaleString().toLowerCase();
    const modeStr = formatTestModeLabel(r).toLowerCase();
    return (
      (r.typingLang || '').toLowerCase().includes(q) ||
      modeStr.includes(q) ||
      dateStr.includes(q) ||
      String(r.wpm).includes(q)
    );
  });

  // Export CSV
  const exportCsv = () => {
    const headers = ['Date', 'Mode', 'Language', 'WPM', 'Raw WPM', 'Accuracy %', 'Consistency %', 'Duration (s)', 'Errors'];
    const rows = results.map((r) => [
      new Date(r.timestamp).toISOString(),
      formatTestModeLabel(r),
      r.typingLang,
      r.wpm,
      r.raw,
      r.accuracy,
      r.consistency,
      r.duration,
      r.errors,
    ]);
    const csvContent =
      [headers, ...rows].map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typeflow-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export JSON
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typeflow-results-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const flashSaved = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleAddWords = (e) => {
    e.preventDefault();
    const parsed = wordsInput
      .split(/[\s,;]+/)
      .map((w) => w.trim())
      .filter(Boolean);
    if (parsed.length === 0) return;
    addCustomWords(bankLang, parsed);
    setWordsInput('');
    flashSaved();
  };

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (!quoteText.trim()) return;
    addCustomQuote(bankLang, quoteText, quoteAuthor);
    setQuoteText('');
    setQuoteAuthor('');
    flashSaved();
  };

  // Login Modal
  if (!isAuthenticated) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)' }}
        onClick={onClose}
      >
        <div
          className="w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-fade-up"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-correct)' }}>
                {t.admin.loginTitle}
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

          <p className="text-xs mb-4 leading-relaxed" style={{ color: 'var(--text-untyped)' }}>
            {t.admin.loginDesc}
          </p>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (authError) setAuthError(false);
              }}
              placeholder={t.admin.passwordPlaceholder}
              autoFocus
              className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-typing focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-correct)',
                border: authError
                  ? '1px solid var(--text-error)'
                  : '1px solid var(--border-subtle)',
              }}
            />

            {authError && (
              <p className="text-xs font-medium" style={{ color: 'var(--text-error)' }}>
                {t.admin.wrongPassword}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-mono-typing font-semibold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#191B1F',
              }}
            >
              {t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin Console
  const tabs = [
    { id: 'dashboard', label: t.admin.tabs.dashboard, icon: BarChart2 },
    { id: 'history', label: t.admin.tabs.history, icon: History },
    { id: 'words', label: t.admin.tabs.words, icon: BookOpen },
    { id: 'visuals', label: t.admin.tabs.visuals, icon: Sliders },
  ];

  const customWordsForLang = customBank.words[bankLang] || [];
  const customQuotesForLang = customBank.quotes[bankLang] || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden animate-fade-up"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div
          className="px-5 py-4 flex items-center justify-between gap-3 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-bold font-mono-typing" style={{ color: 'var(--text-correct)' }}>
              {t.admin.panelTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-typing"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-untyped)',
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.admin.logout}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg"
              style={{ color: 'var(--text-untyped)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          className="px-5 py-2.5 flex items-center gap-1.5 overflow-x-auto shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-typing whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-untyped)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto flex-1">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 font-mono-typing">
                {[
                  { label: t.admin.stats.totalTests, value: totalTests },
                  { label: t.admin.stats.avgWpm, value: avgWpm },
                  { label: t.admin.stats.bestWpm, value: bestWpm, accent: true },
                  { label: t.admin.stats.avgAcc, value: `${avgAcc}%` },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="rounded-xl p-4"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="text-[11px]" style={{ color: 'var(--text-untyped)' }}>
                      {card.label}
                    </div>
                    <div
                      className="text-3xl font-bold mt-1.5"
                      style={{ color: card.accent ? 'var(--accent)' : 'var(--text-correct)' }}
                    >
                      {card.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent 5 tests quick view */}
              <div
                className="rounded-xl p-4"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <h4 className="text-xs font-mono-typing mb-3" style={{ color: 'var(--text-untyped)' }}>
                  {t.admin.tabs.history} (Latest 5)
                </h4>
                {results.length === 0 ? (
                  <p className="text-xs py-4 text-center" style={{ color: 'var(--text-untyped)' }}>
                    {t.admin.history.empty}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {results.slice(0, 5).map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-mono-typing"
                        style={{ backgroundColor: 'var(--bg-panel)' }}
                      >
                        <span style={{ color: 'var(--accent)' }} className="font-bold">
                          {r.wpm} WPM
                        </span>
                        <span style={{ color: 'var(--text-correct)' }}>{r.accuracy}% acc</span>
                        <span style={{ color: 'var(--text-untyped)' }}>
                          {formatTestModeLabel(r)} • {r.typingLang?.toUpperCase()}
                        </span>
                        <span style={{ color: 'var(--text-untyped)' }}>
                          {new Date(r.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. RESULTS HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-[200px]"
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-untyped)' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.admin.history.searchPlaceholder}
                    className="w-full bg-transparent text-xs focus:outline-none"
                    style={{ color: 'var(--text-correct)' }}
                  />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={exportCsv}
                    disabled={results.length === 0}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-typing disabled:opacity-40"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-correct)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>{t.admin.history.exportCsv}</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportJson}
                    disabled={results.length === 0}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-typing disabled:opacity-40"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-correct)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <span>{t.admin.history.exportJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.admin.history.confirmClear)) {
                        clearAllResults();
                      }
                    }}
                    disabled={results.length === 0}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-typing disabled:opacity-40"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-error)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.admin.history.clearAll}</span>
                  </button>
                </div>
              </div>

              {filteredResults.length === 0 ? (
                <p className="text-center text-xs py-10" style={{ color: 'var(--text-untyped)' }}>
                  {t.admin.history.empty}
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid var(--border-subtle)' }}>
                  <table className="w-full text-left text-xs font-mono-typing">
                    <thead style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-untyped)' }}>
                      <tr>
                        <th className="px-3.5 py-2.5">{t.admin.history.date}</th>
                        <th className="px-3.5 py-2.5">{t.admin.history.mode}</th>
                        <th className="px-3.5 py-2.5">{t.admin.history.lang}</th>
                        <th className="px-3.5 py-2.5">{t.admin.history.wpm}</th>
                        <th className="px-3.5 py-2.5">{t.admin.history.raw}</th>
                        <th className="px-3.5 py-2.5">{t.admin.history.acc}</th>
                        <th className="px-3.5 py-2.5 text-right">{t.admin.history.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResults.map((r) => (
                        <tr
                          key={r.id}
                          style={{ borderTop: '1px solid var(--border-subtle)' }}
                        >
                          <td className="px-3.5 py-2.5 whitespace-nowrap" style={{ color: 'var(--text-untyped)' }}>
                            {new Date(r.timestamp).toLocaleString()}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap" style={{ color: 'var(--text-correct)' }}>
                            {formatTestModeLabel(r)}
                          </td>
                          <td className="px-3.5 py-2.5 uppercase" style={{ color: 'var(--text-untyped)' }}>
                            {r.typingLang}
                          </td>
                          <td className="px-3.5 py-2.5 font-bold" style={{ color: 'var(--accent)' }}>
                            {r.wpm}
                          </td>
                          <td className="px-3.5 py-2.5" style={{ color: 'var(--text-correct)' }}>
                            {r.raw}
                          </td>
                          <td className="px-3.5 py-2.5" style={{ color: 'var(--text-correct)' }}>
                            {r.accuracy}%
                          </td>
                          <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onViewCertificate(r)}
                              title={t.results.getCertificate}
                              className="p-1.5 rounded-lg mr-1"
                              style={{ color: 'var(--accent)' }}
                            >
                              <Award className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteResult(r.id)}
                              className="p-1.5 rounded-lg"
                              style={{ color: 'var(--text-error)' }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. WORD & QUOTE BANK */}
          {activeTab === 'words' && (
            <div className="space-y-5">
              {/* Language selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono-typing" style={{ color: 'var(--text-untyped)' }}>
                    {t.admin.words.selectLang}:
                  </span>
                  {[
                    { id: 'uz', label: 'O‘zbekcha' },
                    { id: 'en', label: 'English' },
                    { id: 'ru', label: 'Русский' },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setBankLang(l.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono-typing"
                      style={{
                        backgroundColor: bankLang === l.id ? 'var(--accent-soft)' : 'var(--bg-primary)',
                        color: bankLang === l.id ? 'var(--accent)' : 'var(--text-untyped)',
                      }}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => resetCustomBankForLang(bankLang)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-typing"
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-untyped)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.admin.words.resetLang}</span>
                </button>
              </div>

              {savedNotice && (
                <div
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-mono-typing animate-fade-up"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Check className="w-4 h-4" />
                  <span>{t.admin.words.savedNotice}</span>
                </div>
              )}

              {/* Add Words */}
              <form
                onSubmit={handleAddWords}
                className="rounded-xl p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--text-correct)' }}>
                    {t.admin.words.addWordsTitle}
                  </label>
                  <span className="text-[11px] font-mono-typing" style={{ color: 'var(--accent)' }}>
                    {t.admin.words.customWordsCount}: {customWordsForLang.length}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={wordsInput}
                    onChange={(e) => setWordsInput(e.target.value)}
                    placeholder={t.admin.words.addWordsPlaceholder}
                    className="flex-1 rounded-xl px-3.5 py-2 text-xs font-mono-typing focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-panel)',
                      color: 'var(--text-correct)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono-typing font-semibold"
                    style={{ backgroundColor: 'var(--accent)', color: '#191B1F' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.words.addWordsBtn}</span>
                  </button>
                </div>

                {customWordsForLang.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {customWordsForLang.map((w) => (
                      <span
                        key={w}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono-typing"
                        style={{
                          backgroundColor: 'var(--bg-panel)',
                          color: 'var(--text-correct)',
                        }}
                      >
                        {w}
                        <button
                          type="button"
                          onClick={() => removeCustomWord(bankLang, w)}
                          className="hover:opacity-100 opacity-60"
                          style={{ color: 'var(--text-error)' }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </form>

              {/* Add Quote */}
              <form
                onSubmit={handleAddQuote}
                className="rounded-xl p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--text-correct)' }}>
                    {t.admin.words.addQuoteTitle}
                  </label>
                  <span className="text-[11px] font-mono-typing" style={{ color: 'var(--accent)' }}>
                    {t.admin.words.customQuotesCount}: {customQuotesForLang.length}
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  placeholder={t.admin.words.quoteTextPlaceholder}
                  className="w-full rounded-xl px-3.5 py-2 text-xs font-mono-typing focus:outline-none resize-none"
                  style={{
                    backgroundColor: 'var(--bg-panel)',
                    color: 'var(--text-correct)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={quoteAuthor}
                    onChange={(e) => setQuoteAuthor(e.target.value)}
                    placeholder={t.admin.words.quoteAuthorPlaceholder}
                    className="flex-1 rounded-xl px-3.5 py-2 text-xs font-mono-typing focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-panel)',
                      color: 'var(--text-correct)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono-typing font-semibold"
                    style={{ backgroundColor: 'var(--accent)', color: '#191B1F' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.words.addQuoteBtn}</span>
                  </button>
                </div>

                {customQuotesForLang.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {customQuotesForLang.map((q, idx) => (
                      <div
                        key={q.id || idx}
                        className="flex items-start justify-between gap-3 px-3 py-2 rounded-lg text-xs"
                        style={{ backgroundColor: 'var(--bg-panel)' }}
                      >
                        <div>
                          <p style={{ color: 'var(--text-correct)' }}>"{q.text}"</p>
                          <span className="text-[11px]" style={{ color: 'var(--text-untyped)' }}>
                            — {q.author}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCustomQuote(bankLang, idx)}
                          className="p-1"
                          style={{ color: 'var(--text-error)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* 4. VISUAL SETTINGS */}
          {activeTab === 'visuals' && (
            <div className="space-y-3">
              {[
                {
                  key: 'bgAnimation',
                  title: t.admin.visuals.bgAnimTitle,
                  desc: t.admin.visuals.bgAnimDesc,
                },
                {
                  key: 'customCursor',
                  title: t.admin.visuals.cursorTitle,
                  desc: t.admin.visuals.cursorDesc,
                },
                {
                  key: 'sliderAutoPlay',
                  title: t.admin.visuals.sliderAutoTitle,
                  desc: t.admin.visuals.sliderAutoDesc,
                },
                {
                  key: 'focusModeEnabled',
                  title: t.admin.visuals.focusModeTitle,
                  desc: t.admin.visuals.focusModeDesc,
                },
              ].map((item) => {
                const enabled = Boolean(settings[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-correct)' }}>
                        {item.title}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-untyped)' }}>
                        {item.desc}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateSetting(item.key, !enabled)}
                      className="w-12 h-6 rounded-full p-0.5 transition-colors duration-200 shrink-0"
                      style={{
                        backgroundColor: enabled ? 'var(--accent)' : 'var(--bg-panel)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span
                        className="block w-5 h-5 rounded-full transition-transform duration-200"
                        style={{
                          backgroundColor: enabled ? '#191B1F' : 'var(--text-untyped)',
                          transform: enabled ? 'translateX(22px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
