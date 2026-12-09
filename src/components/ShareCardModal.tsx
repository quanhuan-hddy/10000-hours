import { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import QRCode from 'qrcode';
import type { TranslationDict } from '../i18n/translations';
import type { Language, Project, TimelineDay } from '../types/dashboard';
import { computeStreaks, formatDateStr } from '../utils/analytics';
import { resolveProjectMilestones } from './MilestonesSection';

interface ShareCardModalProps {
  isOpen: boolean;
  project: Project | null;
  fullTimeline: TimelineDay[];
  targetTotalMinutes: number;
  lang: Language;
  dict: TranslationDict;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFlameIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(12, 2);
  ctx.bezierCurveTo(12, 2, 19, 7.5, 19, 14);
  ctx.bezierCurveTo(19, 18.4, 15.9, 22, 12, 22);
  ctx.bezierCurveTo(8.1, 22, 5, 18.4, 5, 14);
  ctx.bezierCurveTo(5, 10.7, 7.2, 7.5, 8.8, 5.8);
  ctx.bezierCurveTo(8.8, 8.2, 10.3, 9.6, 10.3, 9.6);
  ctx.bezierCurveTo(10.3, 6.4, 12, 2, 12, 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.bezierCurveTo(12, 12, 15, 14.3, 15, 17);
  ctx.bezierCurveTo(15, 18.9, 13.7, 20.3, 12, 20.3);
  ctx.bezierCurveTo(10.3, 20.3, 9, 18.9, 9, 17);
  ctx.bezierCurveTo(9, 15.1, 10.8, 13.3, 12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLinkIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(10, 13);
  ctx.bezierCurveTo(11.1, 14.5, 13.3, 14.7, 14.7, 13.3);
  ctx.lineTo(17.7, 10.3);
  ctx.bezierCurveTo(19.1, 8.9, 19.1, 6.6, 17.7, 5.2);
  ctx.bezierCurveTo(16.3, 3.8, 14, 3.8, 12.6, 5.2);
  ctx.lineTo(10.9, 6.9);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(14, 11);
  ctx.bezierCurveTo(12.9, 9.5, 10.7, 9.3, 9.3, 10.7);
  ctx.lineTo(6.3, 13.7);
  ctx.bezierCurveTo(4.9, 15.1, 4.9, 17.4, 6.3, 18.8);
  ctx.bezierCurveTo(7.7, 20.2, 10, 20.2, 11.4, 18.8);
  ctx.lineTo(13.1, 17.1);
  ctx.stroke();
  ctx.restore();
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  url: string,
  x: number,
  y: number,
  boxSize: number
) {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const count = qr.modules.size;
  const padding = 8;
  const inner = boxSize - padding * 2;
  const cell = inner / count;

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, x, y, boxSize, boxSize, 12);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.modules.get(row, col)) {
        const rx = x + padding + col * cell;
        const ry = y + padding + row * cell;
        ctx.fillRect(Math.floor(rx), Math.floor(ry), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
  }
}

export function ShareCardModal({
  isOpen,
  project,
  fullTimeline,
  targetTotalMinutes,
  lang,
  dict,
  onClose,
  onNotify,
}: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function'
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !project || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 1080;
    canvas.width = size;
    canvas.height = size;

    const totalMins = fullTimeline.reduce((s, d) => s + d.minutes, 0);
    const totalHours = totalMins / 60;
    const targetHours = targetTotalMinutes > 0 ? targetTotalMinutes / 60 : 10000;
    const pct = targetTotalMinutes > 0 ? Math.min(100, (totalMins / targetTotalMinutes) * 100) : 0;
    const startDateStr =
      fullTimeline.length > 0
        ? fullTimeline[0].date.toLocaleDateString(dict.locale)
        : project.createdAt
          ? new Date(project.createdAt).toLocaleDateString(dict.locale)
          : '--';
    const streaks = computeStreaks(fullTimeline);
    const milestones = resolveProjectMilestones(project, dict);
    const nextMilestone = milestones.find((m) => totalHours < m.targetHours) ?? null;

    const hoursFormatted = totalHours.toLocaleString(dict.locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const todayFormatted = new Date().toLocaleDateString(dict.locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const sans = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const mono = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

    // Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);

    // Subtle inner border
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 36, 36, size - 72, size - 72, 36);
    ctx.stroke();

    const padX = 96;

    // Top row: 10K badge + title + date
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, padX, 96, 68, 68, 16);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = `700 26px ${mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('10K', padX + 34, 131);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 22px ${sans}`;
    ctx.fillText('10,000 HOURS', padX + 90, 138);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748b';
    ctx.font = `600 24px ${mono}`;
    ctx.fillText(todayFormatted, size - padX, 138);

    // Project pill
    ctx.textAlign = 'left';
    ctx.font = `700 28px ${sans}`;
    const pillTextWidth = ctx.measureText(project.name).width;
    const pillW = Math.min(size - padX * 2, pillTextWidth + 72);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    drawRoundedRect(ctx, padX, 240, pillW, 56, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(padX + 28, 268, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(project.name, padX + 48, 278, pillW - 64);

    // Hero Hours
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 124px ${mono}`;
    const hoursStr = `${hoursFormatted}`;
    ctx.fillText(hoursStr, padX, 438);
    const hoursW = ctx.measureText(hoursStr).width;

    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 40px ${sans}`;
    ctx.fillText(dict.unitHourWord, padX + hoursW + 20, 434);

    // Headline sentence
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `500 32px ${sans}`;
    const headline = dict.shareHeadline(hoursFormatted, project.name);
    wrapText(ctx, headline, padX, 502, size - padX * 2, 44);

    // Secondary metrics line: e.g. 10,799 mins • Avg 3.5 hrs / day
    const spanDays = fullTimeline.length;
    const avgHrs = spanDays > 0 ? totalMins / spanDays / 60 : 0;
    const subMetricsText = dict.shareSubMetrics(
      Math.round(totalMins).toLocaleString(dict.locale),
      avgHrs.toLocaleString(dict.locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 24px ${mono}`;
    ctx.fillText(subMetricsText, padX, 594, size - padX * 2);

    // Progress bar section
    const barY = 688;
    const barW = size - padX * 2;
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 24px ${sans}`;
    ctx.fillText(
      dict.masterProgressLabel(targetHours.toLocaleString(dict.locale)),
      padX,
      barY - 22
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6ee7b7';
    ctx.font = `700 28px ${mono}`;
    ctx.fillText(`${pct.toFixed(1)}%`, size - padX, barY - 22);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, padX, barY, barW, 20, 10);
    ctx.fill();

    const fillW = totalMins > 0 ? Math.max(24, (pct / 100) * barW) : 0;
    if (fillW > 0) {
      ctx.fillStyle = '#10b981';
      drawRoundedRect(ctx, padX, barY, fillW, 20, 10);
      ctx.fill();
    }

    // Bottom 3 stats with vertical dividers
    const statsY = 795;
    const colW = barW / 3;

    // Vertical dividers between the 3 columns
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    [1, 2].forEach((dividerIdx) => {
      const dx = padX + dividerIdx * colW;
      ctx.beginPath();
      ctx.moveTo(dx, statsY - 12);
      ctx.lineTo(dx, statsY + 62);
      ctx.stroke();
    });

    // Col 1: Start Date
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 22px ${sans}`;
    ctx.fillText(dict.bannerStartDateLabel, padX, statsY, colW - 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 32px ${mono}`;
    ctx.fillText(startDateStr, padX, statsY + 48, colW - 24);

    // Col 2: Current Streak (brighter + flame icon)
    const col2X = padX + colW + 24;
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 22px ${sans}`;
    ctx.fillText(dict.shareStreakLabel, col2X, statsY, colW - 36);
    drawFlameIcon(ctx, col2X - 2, statsY + 20, 30);
    ctx.fillStyle = '#fef08a';
    ctx.font = `700 32px ${mono}`;
    ctx.fillText(`${streaks.current} ${dict.bannerDaysUnit}`, col2X + 34, statsY + 48, colW - 70);

    // Col 3: Next Milestone (e.g. 300 hrs (120.0 hrs left))
    const col3X = padX + colW * 2 + 24;
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 22px ${sans}`;
    ctx.fillText(dict.shareNextLabel, col3X, statsY, colW - 24);
    const nextVal = nextMilestone
      ? dict.bannerNextMilestoneSub(
          nextMilestone.targetHours.toLocaleString(dict.locale),
          Math.max(0, nextMilestone.targetHours - totalHours).toLocaleString(dict.locale, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })
        )
      : dict.forecastDone;
    ctx.fillStyle = '#6ee7b7';
    ctx.font = `700 23px ${mono}`;
    ctx.fillText(nextVal, col3X, statsY + 46, colW - 24);

    // Divider & Footer with Link icon + QR Code
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 898);
    ctx.lineTo(size - padX, 898);
    ctx.stroke();

    drawLinkIcon(ctx, padX, 950, 24);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 22px ${mono}`;
    ctx.fillText('10k-hours.ai.studio', padX + 34, 970);

    drawQrCode(ctx, 'https://10k-hours.ai.studio/', size - padX - 96, 916, 96);

    setPreviewUrl(canvas.toDataURL('image/png'));
  }, [isOpen, project, fullTimeline, targetTotalMinutes, lang, dict]);

  if (!isOpen || !project) return null;

  const slug = project.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  const filename = `10000hours-${slug || 'progress'}-${formatDateStr(new Date())}.png`;

  const triggerBlobDownload = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    onNotify(dict.shareSavedToast);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const isIOSStandalone =
      typeof window !== 'undefined' &&
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      // On iOS Home Screen PWA, <a download> is often ignored by WebKit; use native Share Sheet to Save Image
      if (isIOSStandalone && canNativeShare) {
        const file = new File([blob], filename, { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: project.name });
            return;
          }
        } catch {
          return;
        }
      }
      triggerBlobDownload(blob);
    }, 'image/png');
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], filename, { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: project.name,
          });
          return;
        }
      } catch {
        // User cancelled share or unsupported
        return;
      }
      handleDownload();
    }, 'image/png');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full max-h-[92vh] flex flex-col shadow-xl">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <h3 id="share-modal-title" className="text-base font-bold text-slate-900">
            {dict.shareModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
            aria-label={dict.doneModalBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col items-center gap-4">
          <canvas ref={canvasRef} className="hidden" />
          {previewUrl && (
            <img
              src={previewUrl}
              alt={project.name}
              className="w-full max-w-[340px] aspect-square rounded-xl shadow-md border border-slate-200 select-none"
            />
          )}

          <div className="flex flex-wrap items-center gap-2.5 w-full">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{dict.shareDownloadBtn}</span>
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{dict.shareNativeBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
