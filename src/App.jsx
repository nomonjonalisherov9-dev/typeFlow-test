import React, { useState, useEffect } from 'react';
import AnimatedBackground from './components/AnimatedBackground.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import TypingArea from './components/TypingArea.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import TipsSlider from './components/TipsSlider.jsx';
import Footer from './components/Footer.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import CustomTextModal from './components/CustomTextModal.jsx';
import CertificateModal from './components/CertificateModal.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { useTypingTest } from './hooks/useTypingTest.js';

export default function App() {
  const {
    words,
    meta,
    typedWords,
    wordIndex,
    zenText,
    status,
    timeLeft,
    liveWpm,
    liveAcc,
    lastResult,
    handleKeyInput,
    restartTest,
    repeatTest,
    finishZen,
  } = useTypingTest();

  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [certificateResult, setCertificateResult] = useState(null);

  const isAnyModalOpen =
    isCommandOpen || isCustomModalOpen || isAdminOpen || Boolean(certificateResult);

  // Global Esc / Ctrl+Shift+P shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        if (certificateResult) {
          setCertificateResult(null);
        } else if (isCustomModalOpen) {
          setIsCustomModalOpen(false);
        } else if (isAdminOpen) {
          setIsAdminOpen(false);
        } else {
          setIsCommandOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificateResult, isCustomModalOpen, isAdminOpen]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Subtle animated Canvas background */}
      <AnimatedBackground />

      {/* Desktop custom animated cursor + trail */}
      <CustomCursor />

      {/* Top Navigation */}
      <Header
        onOpenCommands={() => setIsCommandOpen(true)}
        onLogoClick={restartTest}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center py-2 sm:py-4">
        {status === 'finished' && lastResult ? (
          <ResultsScreen
            result={lastResult}
            onRestart={restartTest}
            onRepeat={repeatTest}
            onOpenCertificate={() => setCertificateResult(lastResult)}
          />
        ) : (
          <>
            <Toolbar onOpenCustomModal={() => setIsCustomModalOpen(true)} />
            <TypingArea
              words={words}
              meta={meta}
              typedWords={typedWords}
              wordIndex={wordIndex}
              zenText={zenText}
              status={status}
              timeLeft={timeLeft}
              liveWpm={liveWpm}
              liveAcc={liveAcc}
              handleKeyInput={handleKeyInput}
              onRestart={restartTest}
              onFinishZen={finishZen}
              isModalOpen={isAnyModalOpen}
            />
          </>
        )}

        {/* Interactive Slider + AutoPlay below typing area */}
        <TipsSlider />
      </main>

      {/* Footer with Author, Telegram, Shortcuts & subtle Admin Panel trigger */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {/* Modals */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onRestart={restartTest}
      />

      <CustomTextModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
      />

      <CertificateModal
        isOpen={Boolean(certificateResult)}
        onClose={() => setCertificateResult(null)}
        result={certificateResult}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onViewCertificate={(res) => {
          setIsAdminOpen(false);
          setCertificateResult(res);
        }}
      />
    </div>
  );
}
