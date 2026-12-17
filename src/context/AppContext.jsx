import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from '../data/translations.js';

const STORAGE_KEYS = {
  SETTINGS: 'typeflow_settings_v1',
  RESULTS: 'typeflow_results_v1',
  CUSTOM_BANK: 'typeflow_custom_bank_v1',
};

const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light'
  uiLang: 'uz', // 'uz' | 'en' | 'ru'
  typingLang: 'en', // 'en' | 'uz' | 'ru' | 'code'
  mode: 'time', // 'time' | 'words' | 'quote' | 'zen' | 'custom'
  timeOption: 30, // 15 | 30 | 60 | 120
  wordsOption: 25, // 10 | 25 | 50 | 100
  quoteOption: 'all', // 'all' | 'short' | 'medium' | 'long'
  punctuation: false,
  numbers: false,
  caretStyle: 'line', // 'line' | 'block' | 'underline'
  soundEnabled: true,
  customText: '',
  // Visual settings (controllable in Admin Panel)
  bgAnimation: true,
  customCursor: true,
  sliderAutoPlay: true,
  focusModeEnabled: true,
};

const DEFAULT_CUSTOM_BANK = {
  words: { en: [], uz: [], ru: [] },
  quotes: { en: [], uz: [], ru: [] },
  codeWords: [],
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function readArrayStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => readStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS));
  const [results, setResults] = useState(() => readArrayStorage(STORAGE_KEYS.RESULTS));
  const [customBank, setCustomBank] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.CUSTOM_BANK, DEFAULT_CUSTOM_BANK);
    return {
      words: { ...DEFAULT_CUSTOM_BANK.words, ...(stored.words || {}) },
      quotes: { ...DEFAULT_CUSTOM_BANK.quotes, ...(stored.quotes || {}) },
      codeWords: Array.isArray(stored.codeWords) ? stored.codeWords : [],
    };
  });

  // Focus mode live state (true while user is actively typing)
  const [isTypingFocused, setIsTypingFocused] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [settings.theme]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Persist results
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(results));
    } catch {
      // ignore
    }
  }, [results]);

  // Persist custom bank
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_BANK, JSON.stringify(customBank));
    } catch {
      // ignore
    }
  }, [customBank]);

  // Exit focus mode gently when mouse moves
  useEffect(() => {
    const handleMouseMove = () => {
      setIsTypingFocused((prev) => (prev ? false : prev));
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const addResult = useCallback((newResult) => {
    let isPB = false;
    setResults((prev) => {
      const sameCategory = prev.filter(
        (r) =>
          r.mode === newResult.mode &&
          r.subMode === newResult.subMode &&
          r.typingLang === newResult.typingLang
      );
      const bestBefore = sameCategory.reduce((max, r) => Math.max(max, r.wpm || 0), 0);
      if (newResult.wpm > bestBefore && newResult.wpm > 0) {
        isPB = true;
      }
      const entry = { ...newResult, isPB };
      return [entry, ...prev].slice(0, 500);
    });
    return isPB;
  }, []);

  const deleteResult = useCallback((id) => {
    setResults((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const clearAllResults = useCallback(() => {
    setResults([]);
  }, []);

  const addCustomWords = useCallback((lang, wordsArray) => {
    const cleaned = wordsArray
      .map((w) => w.trim())
      .filter((w) => w.length > 0);
    if (cleaned.length === 0) return;

    setCustomBank((prev) => {
      if (lang === 'code') {
        return {
          ...prev,
          codeWords: [...prev.codeWords, ...cleaned],
        };
      }
      const existing = prev.words[lang] || [];
      const merged = Array.from(new Set([...existing, ...cleaned]));
      return {
        ...prev,
        words: { ...prev.words, [lang]: merged },
      };
    });
  }, []);

  const removeCustomWord = useCallback((lang, wordToRemove) => {
    setCustomBank((prev) => {
      if (lang === 'code') {
        return {
          ...prev,
          codeWords: prev.codeWords.filter((w) => w !== wordToRemove),
        };
      }
      return {
        ...prev,
        words: {
          ...prev.words,
          [lang]: (prev.words[lang] || []).filter((w) => w !== wordToRemove),
        },
      };
    });
  }, []);

  const addCustomQuote = useCallback((lang, text, author = '') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const wordLen = trimmed.split(/\s+/).length;
    const length = wordLen <= 15 ? 'short' : wordLen <= 35 ? 'medium' : 'long';
    const quoteObj = {
      id: Date.now(),
      text: trimmed,
      author: author.trim() || 'Custom',
      length,
    };
    setCustomBank((prev) => ({
      ...prev,
      quotes: {
        ...prev.quotes,
        [lang]: [...(prev.quotes[lang] || []), quoteObj],
      },
    }));
  }, []);

  const removeCustomQuote = useCallback((lang, index) => {
    setCustomBank((prev) => ({
      ...prev,
      quotes: {
        ...prev.quotes,
        [lang]: (prev.quotes[lang] || []).filter((_, i) => i !== index),
      },
    }));
  }, []);

  const resetCustomBankForLang = useCallback((lang) => {
    setCustomBank((prev) => ({
      ...prev,
      words: { ...prev.words, [lang]: [] },
      quotes: { ...prev.quotes, [lang]: [] },
    }));
  }, []);

  const t = translations[settings.uiLang] || translations.uz;

  const personalBest = results.reduce((max, r) => Math.max(max, r.wpm || 0), 0);

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSetting,
        toggleTheme,
        results,
        addResult,
        deleteResult,
        clearAllResults,
        customBank,
        addCustomWords,
        removeCustomWord,
        addCustomQuote,
        removeCustomQuote,
        resetCustomBankForLang,
        t,
        personalBest,
        isTypingFocused: settings.focusModeEnabled && isTypingFocused,
        setIsTypingFocused,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
