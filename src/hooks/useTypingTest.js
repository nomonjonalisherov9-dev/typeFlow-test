import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { generateWords, calculateConsistency } from '../utils/typingUtils.js';
import { playKeySound } from '../utils/sound.js';

export function useTypingTest() {
  const { settings, customBank, addResult, setIsTypingFocused } = useApp();

  const [words, setWords] = useState([]);
  const [meta, setMeta] = useState({});
  const [typedWords, setTypedWords] = useState(['']);
  const [wordIndex, setWordIndex] = useState(0);
  const [zenText, setZenText] = useState('');

  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(settings.timeOption);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAcc, setLiveAcc] = useState(100);
  const [lastResult, setLastResult] = useState(null);

  const startTimeRef = useRef(null);
  const timerRef = useRef(null);
  const statsRef = useRef({
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errorKeystrokes: 0,
    errorsThisSecond: 0,
    samples: [],
  });

  // Refs to access latest state inside timer interval cleanly
  const latestRef = useRef({ words, typedWords, wordIndex, zenText, status });
  latestRef.current = { words, typedWords, wordIndex, zenText, status };

  const initTest = useCallback(
    (reuseSameWords = false) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      if (!reuseSameWords) {
        const generated = generateWords({
          mode: settings.mode,
          typingLang: settings.typingLang,
          wordCount: settings.wordsOption,
          quoteLength: settings.quoteOption,
          punctuation: settings.punctuation,
          numbers: settings.numbers,
          customText: settings.customText,
          customBank,
        });
        setWords(generated.words);
        setMeta(generated.meta);
      }

      setTypedWords(['']);
      setWordIndex(0);
      setZenText('');
      setStatus('idle');
      setElapsedSeconds(0);
      setTimeLeft(settings.timeOption);
      setLiveWpm(0);
      setLiveAcc(100);
      setLastResult(null);
      setIsTypingFocused(false);

      startTimeRef.current = null;
      statsRef.current = {
        totalKeystrokes: 0,
        correctKeystrokes: 0,
        errorKeystrokes: 0,
        errorsThisSecond: 0,
        samples: [],
      };
    },
    [
      settings.mode,
      settings.typingLang,
      settings.wordsOption,
      settings.quoteOption,
      settings.punctuation,
      settings.numbers,
      settings.customText,
      settings.timeOption,
      customBank,
      setIsTypingFocused,
    ]
  );

  // Re-initialize whenever test configuration changes
  useEffect(() => {
    initTest(false);
  }, [initTest]);

  const computeCharBreakdown = useCallback((targetWords, typedArr, currentIdx, isZen, zenStr) => {
    if (isZen) {
      const len = zenStr.length;
      return { correct: len, incorrect: 0, extra: 0, missed: 0 };
    }

    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let missed = 0;

    for (let i = 0; i <= currentIdx && i < targetWords.length; i++) {
      const target = targetWords[i] || '';
      const typed = typedArr[i] || '';
      const isFinishedWord = i < currentIdx;

      const minLen = Math.min(target.length, typed.length);
      for (let j = 0; j < minLen; j++) {
        if (typed[j] === target[j]) correct++;
        else incorrect++;
      }

      if (typed.length > target.length) {
        extra += typed.length - target.length;
      } else if (isFinishedWord && typed.length < target.length) {
        missed += target.length - typed.length;
      }

      if (isFinishedWord) {
        if (typed === target) correct++; // space counts as correct char in Monkeytype
      }
    }

    return { correct, incorrect, extra, missed };
  }, []);

  const finishTest = useCallback(
    (overrideTypedWords = null, overrideWordIdx = null, overrideZen = null) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const endTime = performance.now();
      const elapsedMs = startTimeRef.current ? Math.max(1000, endTime - startTimeRef.current) : 1000;
      const actualSec =
        settings.mode === 'time'
          ? settings.timeOption
          : Math.max(1, Math.round(elapsedMs / 1000));
      const minutes =
        settings.mode === 'time' ? settings.timeOption / 60 : Math.max(1 / 60, elapsedMs / 60000);

      const tWords = overrideTypedWords ?? latestRef.current.typedWords;
      const wIdx = overrideWordIdx ?? latestRef.current.wordIndex;
      const zStr = overrideZen ?? latestRef.current.zenText;
      const targetW = latestRef.current.words;

      const isZen = settings.mode === 'zen';
      const breakdown = computeCharBreakdown(targetW, tWords, wIdx, isZen, zStr);

      const { totalKeystrokes, correctKeystrokes, errorKeystrokes, samples } = statsRef.current;

      const finalWpm = Math.max(0, Math.round(breakdown.correct / 5 / minutes));
      const finalRaw = Math.max(
        finalWpm,
        Math.round(Math.max(totalKeystrokes, breakdown.correct) / 5 / minutes)
      );
      const finalAcc =
        totalKeystrokes > 0
          ? Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)))
          : 100;

      // Ensure chart has at least 2 points
      const finalSamples = [...samples];
      if (
        finalSamples.length === 0 ||
        finalSamples[finalSamples.length - 1].second < actualSec
      ) {
        finalSamples.push({
          second: actualSec,
          wpm: finalWpm,
          raw: finalRaw,
          errors: statsRef.current.errorsThisSecond,
        });
      }

      const consistency = calculateConsistency(finalSamples);

      const subMode =
        settings.mode === 'time'
          ? settings.timeOption
          : settings.mode === 'words'
            ? settings.wordsOption
            : settings.mode === 'quote'
              ? settings.quoteOption
              : '';

      const resultObj = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        mode: settings.mode,
        subMode,
        typingLang: settings.typingLang,
        punctuation: settings.punctuation,
        numbers: settings.numbers,
        wpm: finalWpm,
        raw: finalRaw,
        accuracy: finalAcc,
        consistency,
        duration: actualSec,
        errors: errorKeystrokes,
        chars: breakdown,
        chartData: finalSamples,
        meta,
      };

      const isPB = addResult(resultObj);
      setLastResult({ ...resultObj, isPB });
      setStatus('finished');
      setIsTypingFocused(false);
    },
    [
      settings.mode,
      settings.timeOption,
      settings.wordsOption,
      settings.quoteOption,
      settings.typingLang,
      settings.punctuation,
      settings.numbers,
      meta,
      computeCharBreakdown,
      addResult,
      setIsTypingFocused,
    ]
  );

  const startTimer = useCallback(() => {
    if (startTimeRef.current) return;
    startTimeRef.current = performance.now();
    setStatus('running');
    setIsTypingFocused(true);

    timerRef.current = setInterval(() => {
      const now = performance.now();
      const sec = Math.floor((now - startTimeRef.current) / 1000);
      if (sec <= 0) return;

      setElapsedSeconds(sec);

      const { words: curWords, typedWords: curTyped, wordIndex: curIdx, zenText: curZen } =
        latestRef.current;
      const isZen = settings.mode === 'zen';
      const breakdown = computeCharBreakdown(curWords, curTyped, curIdx, isZen, curZen);

      const mins = sec / 60;
      const wpmNow = Math.max(0, Math.round(breakdown.correct / 5 / mins));
      const rawNow = Math.max(
        wpmNow,
        Math.round(statsRef.current.totalKeystrokes / 5 / mins)
      );
      const accNow =
        statsRef.current.totalKeystrokes > 0
          ? Math.round((statsRef.current.correctKeystrokes / statsRef.current.totalKeystrokes) * 100)
          : 100;

      setLiveWpm(wpmNow);
      setLiveAcc(accNow);

      const prevSamples = statsRef.current.samples;
      if (prevSamples.length === 0 || prevSamples[prevSamples.length - 1].second < sec) {
        prevSamples.push({
          second: sec,
          wpm: wpmNow,
          raw: rawNow,
          errors: statsRef.current.errorsThisSecond,
        });
        statsRef.current.errorsThisSecond = 0;
      }

      if (settings.mode === 'time') {
        const remaining = Math.max(0, settings.timeOption - sec);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          finishTest();
        }
      }
    }, 200);
  }, [settings.mode, settings.timeOption, computeCharBreakdown, finishTest, setIsTypingFocused]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleKeyInput = useCallback(
    (e) => {
      if (status === 'finished') return;

      // Zen mode finish shortcut: Shift + Enter
      if (settings.mode === 'zen' && e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        if (status === 'running' && zenText.trim().length > 0) {
          finishTest(null, null, zenText);
        }
        return;
      }

      // Ignore modifier shortcuts (except Backspace with Ctrl)
      if ((e.ctrlKey || e.metaKey || e.altKey) && e.key !== 'Backspace') return;

      // Zen mode input handling
      if (settings.mode === 'zen') {
        if (e.key === 'Backspace') {
          e.preventDefault();
          if (settings.soundEnabled) playKeySound('key');
          setZenText((prev) => prev.slice(0, -1));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (status === 'idle') startTimer();
          if (settings.soundEnabled) playKeySound('space');
          statsRef.current.totalKeystrokes++;
          statsRef.current.correctKeystrokes++;
          setZenText((prev) => prev + '\n');
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          if (status === 'idle') startTimer();
          if (settings.soundEnabled) playKeySound(e.key === ' ' ? 'space' : 'key');
          statsRef.current.totalKeystrokes++;
          statsRef.current.correctKeystrokes++;
          setZenText((prev) => prev + e.key);
        }
        return;
      }

      // Standard modes (time, words, quote, custom)
      const currentTarget = words[wordIndex] || '';
      const currentTyped = typedWords[wordIndex] || '';

      // Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (settings.soundEnabled) playKeySound('key');

        if (e.ctrlKey || e.metaKey) {
          // Delete current word
          if (currentTyped.length > 0) {
            const next = [...typedWords];
            next[wordIndex] = '';
            setTypedWords(next);
          } else if (wordIndex > 0) {
            const prevWord = typedWords[wordIndex - 1] || '';
            const prevTarget = words[wordIndex - 1] || '';
            if (prevWord !== prevTarget) {
              const next = [...typedWords];
              next[wordIndex - 1] = '';
              setTypedWords(next);
              setWordIndex(wordIndex - 1);
            }
          }
          return;
        }

        if (currentTyped.length > 0) {
          const next = [...typedWords];
          next[wordIndex] = currentTyped.slice(0, -1);
          setTypedWords(next);
        } else if (wordIndex > 0) {
          // Allow jumping back to previous word if it had mistakes or was incomplete
          const prevTyped = typedWords[wordIndex - 1] || '';
          const prevTarget = words[wordIndex - 1] || '';
          if (prevTyped !== prevTarget) {
            setWordIndex(wordIndex - 1);
          }
        }
        return;
      }

      // Space -> advance to next word
      if (e.key === ' ') {
        e.preventDefault();
        if (currentTyped.length === 0) return; // Don't skip empty words

        if (status === 'idle') startTimer();
        if (settings.soundEnabled) playKeySound('space');

        statsRef.current.totalKeystrokes++;
        if (currentTyped === currentTarget) {
          statsRef.current.correctKeystrokes++;
        } else {
          statsRef.current.errorKeystrokes++;
          statsRef.current.errorsThisSecond++;
        }

        const nextIdx = wordIndex + 1;

        // If time mode and running low on words, append more seamlessly
        if (settings.mode === 'time' && nextIdx >= words.length - 30) {
          const more = generateWords({
            mode: 'time',
            typingLang: settings.typingLang,
            punctuation: settings.punctuation,
            numbers: settings.numbers,
            customBank,
          });
          setWords((prev) => [...prev, ...more.words.slice(0, 60)]);
        }

        // Check completion for non-time modes
        if (settings.mode !== 'time' && nextIdx >= words.length) {
          finishTest(typedWords, words.length - 1);
          return;
        }

        const nextTyped = [...typedWords];
        if (nextTyped.length <= nextIdx) {
          nextTyped.push('');
        }
        setTypedWords(nextTyped);
        setWordIndex(nextIdx);
        return;
      }

      // Regular printable character
      if (e.key.length === 1) {
        e.preventDefault();
        if (status === 'idle') startTimer();

        // Cap extra letters at 12 per word
        if (currentTyped.length >= currentTarget.length + 12) return;

        const charPos = currentTyped.length;
        const expectedChar = currentTarget[charPos];
        const isCorrect = expectedChar !== undefined && e.key === expectedChar;

        statsRef.current.totalKeystrokes++;
        if (isCorrect) {
          statsRef.current.correctKeystrokes++;
          if (settings.soundEnabled) playKeySound('key');
        } else {
          statsRef.current.errorKeystrokes++;
          statsRef.current.errorsThisSecond++;
          if (settings.soundEnabled) playKeySound('error');
        }

        const updatedWord = currentTyped + e.key;
        const nextTyped = [...typedWords];
        nextTyped[wordIndex] = updatedWord;
        setTypedWords(nextTyped);

        // Instant finish on last word when typed completely & accurately (Monkeytype behavior)
        if (
          settings.mode !== 'time' &&
          wordIndex === words.length - 1 &&
          updatedWord === currentTarget
        ) {
          finishTest(nextTyped, wordIndex);
        }
      }
    },
    [
      status,
      settings.mode,
      settings.soundEnabled,
      settings.typingLang,
      settings.punctuation,
      settings.numbers,
      customBank,
      words,
      wordIndex,
      typedWords,
      zenText,
      startTimer,
      finishTest,
    ]
  );

  return {
    words,
    meta,
    typedWords,
    wordIndex,
    zenText,
    status,
    elapsedSeconds,
    timeLeft,
    liveWpm,
    liveAcc,
    lastResult,
    handleKeyInput,
    restartTest: () => initTest(false),
    repeatTest: () => initTest(true),
    finishZen: () => {
      if (status === 'running' && zenText.trim().length > 0) {
        finishTest(null, null, zenText);
      }
    },
  };
}
