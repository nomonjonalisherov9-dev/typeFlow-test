import { defaultWordLists, defaultQuotes, codeSnippets } from '../data/wordLists.js';

const PUNCTUATION_ENDINGS = ['.', ',', '.', ',', '?', '!', ';', ':'];

export function generateWords({
  mode,
  typingLang,
  wordCount = 25,
  quoteLength = 'all',
  punctuation = false,
  numbers = false,
  customText = '',
  customBank = {},
}) {
  if (mode === 'zen') {
    return { words: [], meta: { label: 'Zen' } };
  }

  if (mode === 'custom') {
    const cleaned = (customText || '').trim().replace(/\s+/g, ' ');
    const fallback =
      'TypeFlow custom practice mode lets you paste any paragraph, article, or study notes and test your speed with precision.';
    const source = cleaned.length > 0 ? cleaned : fallback;
    return {
      words: source.split(' '),
      meta: { label: 'Custom' },
    };
  }

  if (typingLang === 'code') {
    const customCode = customBank.codeWords || [];
    const pool = [...codeSnippets, ...customCode.map((c) => ({ lang: 'Custom', code: c }))];
    const snippet = pool[Math.floor(Math.random() * pool.length)];
    // For time mode, chain 2-3 snippets so user never runs out
    if (mode === 'time') {
      const combined = [];
      for (let i = 0; i < 4; i++) {
        const s = pool[Math.floor(Math.random() * pool.length)];
        combined.push(...s.code.split(/\s+/));
      }
      return { words: combined, meta: { label: `Code (${snippet.lang})` } };
    }
    return {
      words: snippet.code.split(/\s+/),
      meta: { label: `Code (${snippet.lang})` },
    };
  }

  if (mode === 'quote') {
    const baseQuotes = defaultQuotes[typingLang] || defaultQuotes.en;
    const extraQuotes = (customBank.quotes && customBank.quotes[typingLang]) || [];
    const allQuotes = [...baseQuotes, ...extraQuotes];
    const filtered =
      quoteLength === 'all'
        ? allQuotes
        : allQuotes.filter((q) => q.length === quoteLength);
    const list = filtered.length > 0 ? filtered : allQuotes;
    const chosen = list[Math.floor(Math.random() * list.length)];
    return {
      words: chosen.text.trim().split(/\s+/),
      meta: { author: chosen.author, length: chosen.length },
    };
  }

  // Time or Words mode
  const baseWords = defaultWordLists[typingLang] || defaultWordLists.en;
  const extraWords = (customBank.words && customBank.words[typingLang]) || [];
  const pool = [...baseWords, ...extraWords];

  const count = mode === 'time' ? 140 : wordCount;
  const result = [];
  let lastWord = '';
  let capitalizeNext = punctuation;

  for (let i = 0; i < count; i++) {
    if (numbers && Math.random() < 0.14 && i > 0) {
      const numType = Math.random();
      let numStr;
      if (numType < 0.5) numStr = String(Math.floor(Math.random() * 99) + 1);
      else if (numType < 0.85) numStr = String(Math.floor(Math.random() * 900) + 100);
      else numStr = String(Math.floor(Math.random() * 2026) + 1990);
      result.push(numStr);
      lastWord = numStr;
      capitalizeNext = false;
      continue;
    }

    let word = pool[Math.floor(Math.random() * pool.length)];
    let guard = 0;
    while (word === lastWord && guard < 5) {
      word = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    lastWord = word;

    if (punctuation) {
      if (capitalizeNext) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
        capitalizeNext = false;
      }
      if (i > 0 && Math.random() < 0.18 && i < count - 1) {
        const mark = PUNCTUATION_ENDINGS[Math.floor(Math.random() * PUNCTUATION_ENDINGS.length)];
        word += mark;
        if (mark === '.' || mark === '?' || mark === '!') {
          capitalizeNext = true;
        }
      } else if (i === count - 1) {
        word += '.';
      }
    }

    result.push(word);
  }

  return { words: result, meta: {} };
}

export function calculateConsistency(samples) {
  if (!samples || samples.length < 2) return 100;
  const values = samples.map((s) => s.raw).filter((v) => typeof v === 'number' && !Number.isNaN(v));
  if (values.length < 2) return 100;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const sd = Math.sqrt(variance);
  const cv = sd / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

export function getSkillRankKey(wpm) {
  if (wpm >= 110) return 'grandmaster';
  if (wpm >= 85) return 'master';
  if (wpm >= 65) return 'pro';
  if (wpm >= 45) return 'fast';
  if (wpm >= 25) return 'intermediate';
  return 'beginner';
}

export function generateCertificateId() {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TF-${year}-${code}`;
}

export function formatTestModeLabel(result) {
  if (!result) return '';
  if (result.mode === 'time') return `time ${result.subMode}s`;
  if (result.mode === 'words') return `words ${result.subMode}`;
  if (result.mode === 'quote') return `quote ${result.subMode}`;
  return result.mode;
}
