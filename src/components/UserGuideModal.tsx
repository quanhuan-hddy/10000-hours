import { useEffect } from 'react';
import { BookOpen, ExternalLink, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language } from '../types/dashboard';
import { APP_CHANGELOG, APP_VERSION } from '../version';

interface UserGuideModalProps {
  isOpen: boolean;
  lang: Language;
  dict: TranslationDict;
  onClose: () => void;
}

const GITHUB_URL = 'https://github.com/quanhuan-hddy/10000-hours';

export function UserGuideModal({ isOpen, lang, dict, onClose }: UserGuideModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-xl w-full max-h-[88vh] flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 id="guide-modal-title" className="text-base font-bold text-slate-900">
              {dict.guideModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
            aria-label={dict.doneModalBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700">
          {dict.guideSections.map((section) => (
            <div key={section.title} className="space-y-2">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{section.title}</h4>
              <ul className="space-y-1.5 pl-4 list-disc text-slate-600 leading-relaxed">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
              {dict.guideChangelogTitle}
            </h4>
            <ul className="space-y-2 text-slate-600 leading-relaxed">
              {APP_CHANGELOG.map((entry) => (
                <li key={entry.version} className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-mono text-[11px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md mr-2">
                    version {entry.version}
                  </span>{' '}
                  <span>{entry.summary[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-slate-900">{dict.guideGithubLabel}</div>
                <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                  {GITHUB_URL}
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 shrink-0" />
            </a>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-slate-400 select-all">
            version {APP_VERSION}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            {dict.doneModalBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
