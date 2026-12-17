import React, { useState, useMemo } from 'react';
import { X, Download, Printer, Award, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
  formatTestModeLabel,
  generateCertificateId,
  getSkillRankKey,
} from '../utils/typingUtils.js';

export default function CertificateModal({ isOpen, onClose, result }) {
  const { settings, t } = useApp();
  const [recipientName, setRecipientName] = useState('');

  const certId = useMemo(() => generateCertificateId(), [result?.id]);

  if (!isOpen || !result) return null;

  const displayName = recipientName.trim() || "No'monjon Alisherov";
  const rankKey = getSkillRankKey(result.wpm);
  const rankLabel = t.certificate.rank[rankKey] || rankKey;
  const modeStr = `${formatTestModeLabel(result)} • ${result.typingLang.toUpperCase()}`;
  const formattedDate = new Date(result.timestamp || Date.now()).toLocaleDateString(
    settings.uiLang === 'ru' ? 'ru-RU' : settings.uiLang === 'uz' ? 'uz-UZ' : 'en-US',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  // High-resolution PNG generator via HTML5 Canvas (crisp 1600x1100 export)
  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const W = 1600;
    const H = 1100;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const isDark = settings.theme === 'dark';
    const bg = isDark ? '#191B1F' : '#F4F3EE';
    const panel = isDark ? '#22252B' : '#EAE8E1';
    const textMain = isDark ? '#E5E7EB' : '#23262D';
    const textMuted = isDark ? '#8B919E' : '#717580';
    const accent = isDark ? '#D9A74A' : '#B87D23';

    // Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow
    const grad = ctx.createRadialGradient(W / 2, 220, 40, W / 2, 220, 760);
    grad.addColorStop(0, isDark ? 'rgba(217,167,74,0.11)' : 'rgba(184,125,35,0.10)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Outer & inner frames
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.strokeStyle = isDark ? 'rgba(217,167,74,0.35)' : 'rgba(184,125,35,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // Corner accents
    const corners = [
      [48, 48, 1, 1],
      [W - 48, 48, -1, 1],
      [48, H - 48, 1, -1],
      [W - 48, H - 48, -1, -1],
    ];
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    corners.forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * 42);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * 42, y);
      ctx.stroke();
    });

    // Brand top
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('TYPEFLOW', W / 2, 145);

    // Heading
    ctx.fillStyle = textMain;
    ctx.font = 'bold 46px "Inter", sans-serif';
    ctx.fillText(t.certificate.certHeading, W / 2, 225);

    // Subtitle
    ctx.fillStyle = textMuted;
    ctx.font = '22px "Inter", sans-serif';
    ctx.fillText(t.certificate.certSubtitle, W / 2, 278);

    // Awarded to label
    ctx.fillStyle = accent;
    ctx.font = '600 19px "JetBrains Mono", monospace';
    ctx.fillText(t.certificate.awardedTo.toUpperCase(), W / 2, 355);

    // Recipient name
    ctx.fillStyle = textMain;
    ctx.font = 'bold 64px "Inter", sans-serif';
    ctx.fillText(displayName, W / 2, 435);

    // Divider line under name
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 260, 468);
    ctx.lineTo(W / 2 + 260, 468);
    ctx.stroke();

    // Rank pill
    const pillW = 300;
    const pillH = 44;
    ctx.fillStyle = isDark ? 'rgba(217,167,74,0.16)' : 'rgba(184,125,35,0.16)';
    ctx.beginPath();
    ctx.roundRect(W / 2 - pillW / 2, 495, pillW, pillH, 22);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText(`★  ${rankLabel.toUpperCase()}  ★`, W / 2, 524);

    // 4 Stat cards
    const stats = [
      { label: t.certificate.speedLabel, val: `${result.wpm} WPM` },
      { label: t.certificate.accuracyLabel, val: `${result.accuracy}%` },
      { label: t.certificate.consistencyLabel, val: `${result.consistency}%` },
      { label: t.certificate.modeLabel, val: modeStr },
    ];

    const cardW = 305;
    const cardH = 148;
    const gap = 28;
    const totalW = stats.length * cardW + (stats.length - 1) * gap;
    const startX = (W - totalW) / 2;
    const cardY = 595;

    stats.forEach((st, i) => {
      const cx = startX + i * (cardW + gap);
      ctx.fillStyle = panel;
      ctx.beginPath();
      ctx.roundRect(cx, cardY, cardW, cardH, 18);
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(35,38,45,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = textMuted;
      ctx.font = '18px "Inter", sans-serif';
      ctx.fillText(st.label, cx + cardW / 2, cardY + 52);

      ctx.fillStyle = i === 0 ? accent : textMain;
      ctx.font = i === 3 ? 'bold 24px "JetBrains Mono", monospace' : 'bold 38px "JetBrains Mono", monospace';
      ctx.fillText(st.val, cx + cardW / 2, cardY + 106);
    });

    // Bottom verification footer
    const footY = 890;
    ctx.textAlign = 'left';
    ctx.fillStyle = textMuted;
    ctx.font = '18px "JetBrains Mono", monospace';
    ctx.fillText(`${t.certificate.dateLabel}: ${formattedDate}`, 120, footY);
    ctx.fillText(`${t.certificate.idLabel}: ${certId}`, 120, footY + 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText("No'monjon Alisherov", W - 120, footY + 2);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(35,38,45,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W - 410, footY + 14);
    ctx.lineTo(W - 120, footY + 14);
    ctx.stroke();
    ctx.fillStyle = textMuted;
    ctx.font = '17px "Inter", sans-serif';
    ctx.fillText(`${t.certificate.verifiedBy} • TypeFlow (@nomonjon_alisherov)`, W - 120, footY + 42);

    const link = document.createElement('a');
    link.download = `TypeFlow-Certificate-${displayName.replace(/\s+/g, '_')}-${result.wpm}WPM.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl p-5 sm:p-6 shadow-2xl animate-fade-up my-auto"
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: '1px solid var(--border-subtle)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-correct)' }}>
              {t.certificate.modalTitle}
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

        {/* Name Input */}
        <div className="mb-4">
          <label className="block text-xs font-mono-typing mb-1.5" style={{ color: 'var(--text-untyped)' }}>
            {t.certificate.nameLabel}
          </label>
          <input
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder={t.certificate.namePlaceholder}
            maxLength={48}
            className="w-full rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        {/* Live Certificate Preview */}
        <div
          id="certificate-print-area"
          className="rounded-2xl p-6 sm:p-8 relative overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-primary)',
            border: '2px solid var(--accent)',
          }}
        >
          <div
            className="rounded-xl p-5 sm:p-7 text-center relative"
            style={{
              border: '1px solid var(--accent-glow)',
            }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span
                className="text-xs font-mono-typing tracking-[0.22em] font-bold uppercase"
                style={{ color: 'var(--accent)' }}
              >
                TYPEFLOW
              </span>
            </div>

            <h2
              className="text-xl sm:text-2xl font-bold tracking-wide"
              style={{ color: 'var(--text-correct)' }}
            >
              {t.certificate.certHeading}
            </h2>
            <p className="text-xs mt-1.5 max-w-md mx-auto" style={{ color: 'var(--text-untyped)' }}>
              {t.certificate.certSubtitle}
            </p>

            <div
              className="mt-5 text-[11px] font-mono-typing uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              {t.certificate.awardedTo}
            </div>
            <div
              className="text-2xl sm:text-3xl font-bold mt-1 pb-2.5 mx-auto max-w-md truncate"
              style={{
                color: 'var(--text-correct)',
                borderBottom: '1px solid var(--accent-glow)',
              }}
            >
              {displayName}
            </div>

            <div className="mt-3">
              <span
                className="inline-block px-3.5 py-1 rounded-full text-xs font-mono-typing font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                ★ {rankLabel} ★
              </span>
            </div>

            {/* 4 Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6">
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  {t.certificate.speedLabel}
                </div>
                <div className="text-lg font-bold font-mono-typing mt-0.5" style={{ color: 'var(--accent)' }}>
                  {result.wpm} WPM
                </div>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  {t.certificate.accuracyLabel}
                </div>
                <div className="text-lg font-bold font-mono-typing mt-0.5" style={{ color: 'var(--text-correct)' }}>
                  {result.accuracy}%
                </div>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  {t.certificate.consistencyLabel}
                </div>
                <div className="text-lg font-bold font-mono-typing mt-0.5" style={{ color: 'var(--text-correct)' }}>
                  {result.consistency}%
                </div>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="text-[10px]" style={{ color: 'var(--text-untyped)' }}>
                  {t.certificate.modeLabel}
                </div>
                <div className="text-xs font-bold font-mono-typing mt-1.5" style={{ color: 'var(--text-correct)' }}>
                  {modeStr}
                </div>
              </div>
            </div>

            {/* Footer Signature */}
            <div
              className="mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono-typing"
              style={{ borderTop: '1px solid var(--border-subtle)' }}
            >
              <div className="text-left" style={{ color: 'var(--text-untyped)' }}>
                <div>
                  {t.certificate.dateLabel}: <span style={{ color: 'var(--text-correct)' }}>{formattedDate}</span>
                </div>
                <div>
                  {t.certificate.idLabel}: <span style={{ color: 'var(--text-correct)' }}>{certId}</span>
                </div>
              </div>

              <div className="text-center sm:text-right">
                <div className="italic font-serif text-base" style={{ color: 'var(--accent)' }}>
                  No'monjon Alisherov
                </div>
                <div style={{ color: 'var(--text-untyped)' }}>
                  {t.certificate.verifiedBy} • TypeFlow
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Export actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-mono-typing"
            style={{
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-untyped)',
            }}
          >
            {t.certificate.close}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono-typing font-medium"
            style={{
              backgroundColor: 'var(--bg-primary)',
              color: 'var(--text-correct)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Printer className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>{t.certificate.printPdf}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono-typing font-semibold"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#191B1F',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.certificate.downloadPng}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
