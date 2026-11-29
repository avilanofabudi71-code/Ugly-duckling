import { useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { LEARNING_CORNER, LearningTabKey } from '../data/gameData';

interface LearningModalProps {
  open: boolean;
  onClose: () => void;
  onSpeakCard: (text: string) => void;
}

const TABS: { key: LearningTabKey; label: string }[] = [
  { key: 'moral', label: 'Nilai Moral' },
  { key: 'sains', label: 'Fakta Alam: Bebek vs Angsa' },
  { key: 'narasi', label: 'Struktur Cerita (Narrative Text)' }
];

export function LearningModal({ open, onClose, onSpeakCard }: LearningModalProps) {
  const [activeTab, setActiveTab] = useState<LearningTabKey>('moral');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-3xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[90vh] overflow-y-auto custom-scroll">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950">
              Pojok Belajar Interaktif
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              Pelajari nilai karakter, sains alam, dan struktur teks narasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pojok Belajar"
            className="w-10 h-10 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-extrabold transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Cards */}
        <div className="space-y-3">
          {LEARNING_CORNER[activeTab].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start justify-between gap-3 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl sm:text-3xl shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-base mb-0.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSpeakCard(`${item.title}. ${item.text}`)}
                aria-label={`Bacakan materi ${item.title}`}
                className="shrink-0 w-9 h-9 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center transition cursor-pointer"
                title="Bacakan Materi"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
