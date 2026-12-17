import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function TypingArea({
  words,
  meta,
  typedWords,
  wordIndex,
  zenText,
  status,
  timeLeft,
  liveWpm,
  liveAcc,
  handleKeyInput,
  onRestart,
  onFinishZen,
  isModalOpen,
}) {
  const { settings, t } = useApp();

  const containerRef = useRef(null);
  const wordsInnerRef = useRef(null);
  const activeWordRef = useRef(null);
  const hiddenInputRef = useRef(null);

  const [capsLock, setCapsLock] = useState(false);
  const [tabArmed, setTabArmed] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [caretPos, setCaretPos] = useState({ left: 0, top: 4, height: 30, width: 14 });
  const tabTimeoutRef = useRef(null);

  // Focus hidden input for mobile/desktop seamless typing
  const focusTyping = () => {
    if (!isModalOpen) {
      hiddenInputRef.current?.focus({ preventScroll: true });
    }
  };

  // Global keydown listener (when no modal is open)
  useEffect(() => {
    if (isModalOpen) return;

    const onKeyDown = (e) => {
      // Caps lock detection
      if (typeof e.getModifierState === 'function') {
        setCapsLock(e.getModifierState('CapsLock'));
      }

      // Don't hijack if user is typing inside an input/textarea other than our hidden input
      const tag = document.activeElement?.tagName;
      if (
        (tag === 'INPUT' || tag === 'TEXTAREA') &&
        document.activeElement !== hiddenInputRef.current
      ) {
        return;
      }

      // Tab + Enter quick restart (Monkeytype signature)
      if (e.key === 'Tab') {
        e.preventDefault();
        setTabArmed(true);
        if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
        tabTimeoutRef.current = setTimeout(() => setTabArmed(false), 2500);
        return;
      }

      if (e.key === 'Enter' && tabArmed) {
        e.preventDefault();
        setTabArmed(false);
        if (tabTimeoutRef.current) clearTimeout(tabTimeoutRef.current);
        onRestart();
        return;
      }

      if (tabArmed && e.key !== 'Shift') {
        setTabArmed(false);
      }

      handleKeyInput(e);
    };

    const onKeyUp = (e) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLock(e.getModifierState('CapsLock'));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isModalOpen, tabArmed, handleKeyInput, onRestart]);

  // Reset scroll offset on restart
  useEffect(() => {
    if (wordIndex === 0 && status === 'idle') {
      setScrollOffset(0);
    }
  }, [wordIndex, status, words]);

  // Measure caret position & smooth 3-line scroll
  useLayoutEffect(() => {
    if (settings.mode === 'zen') return;
    const wordEl = activeWordRef.current;
    const innerEl = wordsInnerRef.current;
    if (!wordEl || !innerEl) return;

    const currentTyped = typedWords[wordIndex] || '';
    const letterSpans = wordEl.querySelectorAll('[data-letter]');
    const charIdx = currentTyped.length;

    let left = wordEl.offsetLeft;
    let top = wordEl.offsetTop;
    let height = wordEl.offsetHeight || 34;
    let width = 14;

    if (charIdx < letterSpans.length) {
      const targetSpan = letterSpans[charIdx];
      left = wordEl.offsetLeft + targetSpan.offsetLeft;
      top = wordEl.offsetTop + targetSpan.offsetTop;
      height = targetSpan.offsetHeight || height;
      width = targetSpan.offsetWidth || 14;
    } else if (letterSpans.length > 0) {
      const lastSpan = letterSpans[letterSpans.length - 1];
      left = wordEl.offsetLeft + lastSpan.offsetLeft + lastSpan.offsetWidth;
      top = wordEl.offsetTop + lastSpan.offsetTop;
      height = lastSpan.offsetHeight || height;
      width = lastSpan.offsetWidth || 14;
    }

    setCaretPos({ left, top, height, width });

    // Smooth Monkeytype line scrolling: keep active line on line 1 (second row) once past line 1
    const lineHeight = 46;
    if (wordEl.offsetTop > lineHeight * 1.4) {
      setScrollOffset(wordEl.offsetTop - lineHeight);
    } else {
      setScrollOffset(0);
    }
  }, [wordIndex, typedWords, words, settings.mode]);

  const caretStyleObj = () => {
    const base = {
      position: 'absolute',
      left: 0,
      top: 0,
      pointerEvents: 'none',
      transition: 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1), width 85ms ease',
      zIndex: 10,
    };

    if (settings.caretStyle === 'block') {
      return {
        ...base,
        width: `${caretPos.width}px`,
        height: `${caretPos.height - 2}px`,
        backgroundColor: 'var(--accent)',
        opacity: 0.32,
        borderRadius: '4px',
        transform: `translate3d(${caretPos.left}px, ${caretPos.top + 1}px, 0)`,
      };
    }

    if (settings.caretStyle === 'underline') {
      return {
        ...base,
        width: `${caretPos.width}px`,
        height: '3px',
        backgroundColor: 'var(--accent)',
        borderRadius: '2px',
        transform: `translate3d(${caretPos.left}px, ${caretPos.top + caretPos.height - 4}px, 0)`,
      };
    }

    // Default: 'line'
    return {
      ...base,
      width: '2.5px',
      height: `${caretPos.height - 4}px`,
      backgroundColor: 'var(--accent)',
      borderRadius: '2px',
      boxShadow: '0 0 8px var(--accent-glow)',
      transform: `translate3d(${caretPos.left - 1}px, ${caretPos.top + 2}px, 0)`,
    };
  };

  // Top live metric counter (timer / word progress / zen words)
  const renderLiveHeader = () => {
    let primaryMetric = '';
    if (settings.mode === 'time') {
      primaryMetric = `${timeLeft}`;
    } else if (settings.mode === 'zen') {
      const zWords = zenText.trim() ? zenText.trim().split(/\s+/).length : 0;
      primaryMetric = `${zWords}`;
    } else {
      primaryMetric = `${Math.min(wordIndex, words.length)} / ${words.length}`;
    }

    return (
      <div className="flex items-center justify-between mb-4 min-h-[32px] font-mono-typing">
        <div className="flex items-center gap-5">
          <span
            className="text-2xl font-semibold tracking-tight transition-opacity duration-200"
            style={{
              color: 'var(--accent)',
              opacity: status === 'running' ? 1 : 0.72,
            }}
          >
            {primaryMetric}
          </span>

          {status === 'running' && (
            <div className="flex items-center gap-4 text-sm animate-fade-up">
              <span style={{ color: 'var(--text-untyped)' }}>
                {t.typing.wpmLive}:{' '}
                <strong style={{ color: 'var(--text-correct)' }}>{liveWpm}</strong>
              </span>
              <span style={{ color: 'var(--text-untyped)' }}>
                {t.typing.accLive}:{' '}
                <strong style={{ color: 'var(--text-correct)' }}>{liveAcc}%</strong>
              </span>
            </div>
          )}
        </div>

        {/* Caps Lock & Tab+Enter armed indicators */}
        <div className="flex items-center gap-2">
          {capsLock && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium animate-fade-up"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--accent-glow)',
              }}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{t.typing.capsLockWarning}</span>
            </div>
          )}

          {tabArmed && (
            <div
              className="px-2.5 py-1 rounded-lg text-xs font-medium animate-fade-up"
              style={{
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--accent)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {t.typing.tabRestartReady}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 relative z-20">
      {/* Hidden input for mobile virtual keyboard support */}
      <input
        ref={hiddenInputRef}
        type="text"
        aria-label="Typing input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
        className="sr-only"
        onChange={() => {}}
      />

      {renderLiveHeader()}

      {/* Main Typing Viewport */}
      {settings.mode === 'zen' ? (
        <div
          onClick={focusTyping}
          className="w-full min-h-[155px] max-h-[220px] overflow-y-auto rounded-2xl p-5 font-mono-typing text-xl sm:text-2xl leading-relaxed transition-colors duration-200"
          style={{
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-correct)',
          }}
        >
          {zenText.length === 0 ? (
            <span style={{ color: 'var(--text-untyped)' }} className="text-base sm:text-lg">
              {t.typing.zenHint}
            </span>
          ) : (
            <span className="whitespace-pre-wrap break-words">
              {zenText}
              <span
                className="inline-block align-middle ml-0.5 caret-idle"
                style={{
                  width: settings.caretStyle === 'line' ? '2.5px' : '11px',
                  height: settings.caretStyle === 'underline' ? '3px' : '26px',
                  backgroundColor: 'var(--accent)',
                }}
              />
            </span>
          )}
        </div>
      ) : (
        <div
          ref={containerRef}
          onClick={focusTyping}
          className="relative w-full overflow-hidden select-none rounded-xl py-1"
          style={{ height: '142px' }}
        >
          <div
            ref={wordsInnerRef}
            className="relative flex flex-wrap gap-x-3.5 gap-y-2.5 font-mono-typing text-[22px] sm:text-[26px] leading-[36px] transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(0, -${scrollOffset}px, 0)`,
            }}
          >
            {/* Smooth Animated Caret */}
            <div
              style={caretStyleObj()}
              className={status === 'idle' ? 'caret-idle' : ''}
            />

            {words.map((word, wIdx) => {
              const typed = typedWords[wIdx] || '';
              const isPast = wIdx < wordIndex;
              const isActive = wIdx === wordIndex;
              const hasWordError = isPast && typed !== word;
              const extraChars = typed.length > word.length ? typed.slice(word.length) : '';

              return (
                <div
                  key={`${wIdx}-${word}`}
                  ref={isActive ? activeWordRef : null}
                  className="relative inline-flex"
                  style={{
                    borderBottom: hasWordError
                      ? '2px solid var(--text-error)'
                      : '2px solid transparent',
                  }}
                >
                  {word.split('').map((char, cIdx) => {
                    let color = 'var(--text-untyped)';
                    if (cIdx < typed.length) {
                      color =
                        typed[cIdx] === char
                          ? 'var(--text-correct)'
                          : 'var(--text-error)';
                    }
                    return (
                      <span
                        key={cIdx}
                        data-letter="true"
                        style={{ color }}
                        className="transition-colors duration-75"
                      >
                        {char}
                      </span>
                    );
                  })}

                  {/* Extra mistyped letters */}
                  {extraChars.split('').map((char, eIdx) => (
                    <span
                      key={`extra-${eIdx}`}
                      data-letter="true"
                      style={{ color: 'var(--text-error-extra)', opacity: 0.9 }}
                    >
                      {char}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quote / Code attribution */}
      {(meta?.author || meta?.label) && settings.mode !== 'zen' && (
        <div
          className="mt-3 text-right text-xs font-mono-typing"
          style={{ color: 'var(--text-untyped)' }}
        >
          {meta.author ? `— ${meta.author}` : meta.label}
        </div>
      )}

      {/* Action buttons below typing box */}
      <div className="mt-7 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRestart}
          title={`${t.typing.restartHint} (Tab + Enter)`}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono-typing transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-untyped)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <RotateCcw className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>{t.typing.restartHint}</span>
        </button>

        {settings.mode === 'zen' && status === 'running' && zenText.trim().length > 0 && (
          <button
            type="button"
            onClick={onFinishZen}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono-typing font-medium transition-all duration-150"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#191B1F',
            }}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.typing.finishZen}</span>
          </button>
        )}
      </div>
    </section>
  );
}
