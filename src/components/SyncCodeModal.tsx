import { useEffect, useState } from 'react';
import { Check, ClipboardPaste, Copy, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { BackupData } from '../types/dashboard';
import { decodeSyncCode, encodeSyncCode } from '../utils/syncCode';

interface SyncCodeModalProps {
  isOpen: boolean;
  appData: BackupData;
  dict: TranslationDict;
  onClose: () => void;
  onImportData: (data: BackupData) => void;
}

export function SyncCodeModal({
  isOpen,
  appData,
  dict,
  onClose,
  onImportData,
}: SyncCodeModalProps) {
  const [exportCode, setExportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setImportText('');
      setImportError(null);
      return;
    }
    let cancelled = false;
    encodeSyncCode(appData)
      .then((code) => {
        if (!cancelled) setExportCode(code);
      })
      .catch(() => {
        if (!cancelled) setExportCode('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, appData]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!exportCode) return;
    try {
      await navigator.clipboard.writeText(exportCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = exportCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setImportText(text);
        setImportError(null);
      }
    } catch {
      // Clipboard read permission denied or unsupported; user can paste manually
    }
  };

  const handleApply = async () => {
    if (!importText.trim()) return;
    setIsApplying(true);
    setImportError(null);
    try {
      const parsed = await decodeSyncCode(importText);
      onImportData(parsed);
      onClose();
    } catch {
      setImportError(dict.syncBadCodeToast);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full max-h-[88vh] flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <h3 id="sync-modal-title" className="text-base font-bold text-slate-900">
            {dict.syncModalTitle}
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

        <div className="p-5 overflow-y-auto space-y-6">
          {/* Export Sync Code */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                {dict.syncExportHeading}
              </h4>
              {exportCode && (
                <span className="text-[11px] font-mono text-slate-400">
                  {dict.syncLengthLabel(exportCode.length)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{dict.syncExportDesc}</p>
            <textarea
              readOnly
              value={exportCode}
              rows={3}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full font-mono text-[11px] leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={handleCopy}
              disabled={!exportCode}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? dict.syncCopiedBtn : dict.syncCopyBtn}</span>
            </button>
          </div>

          <hr className="border-slate-100" />

          {/* Import Sync Code */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                {dict.syncImportHeading}
              </h4>
              {typeof navigator !== 'undefined' && typeof navigator.clipboard?.readText === 'function' && (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-600 transition-colors"
                >
                  <ClipboardPaste className="w-3 h-3" />
                  <span>{dict.syncPasteBtn}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">{dict.syncImportDesc}</p>
            <textarea
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                if (importError) setImportError(null);
              }}
              placeholder={dict.syncPlaceholder}
              rows={3}
              className="w-full font-mono text-[11px] leading-relaxed bg-white border border-slate-200 rounded-lg p-3 text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {importError && <p className="text-xs font-medium text-red-600">{importError}</p>}
            <button
              type="button"
              onClick={handleApply}
              disabled={!importText.trim() || isApplying}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <span>{dict.syncApplyBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
