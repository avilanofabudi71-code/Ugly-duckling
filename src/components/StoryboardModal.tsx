import { X } from 'lucide-react';
import { CHAPTERS, ChapterId } from '../data/gameData';

interface StoryboardModalProps {
  open: boolean;
  started: boolean;
  currentChapter: ChapterId;
  completedChapters: Set<ChapterId>;
  onSelectChapter: (id: ChapterId) => void;
  onClose: () => void;
}

export function StoryboardModal({
  open,
  started,
  currentChapter,
  completedChapters,
  onSelectChapter,
  onClose
}: StoryboardModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-4xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[90vh] overflow-y-auto custom-scroll">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-amber-950">
              Interactive Storyboard Map
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              Track all 5 Narrative Text chapters or click any chapter to jump straight into its 3D scene.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Storyboard Map"
            className="w-10 h-10 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-extrabold transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-5">
          {CHAPTERS.map((ch) => {
            const isDone = completedChapters.has(ch.id);
            const isActive = currentChapter === ch.id && started;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`text-left p-3.5 rounded-2xl border transition transform hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer ${
                  isActive
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                    : isDone
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-sky-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl" aria-hidden="true">
                      {ch.icon}
                    </span>
                    <span
                      className={`text-xs font-extrabold ${
                        isDone
                          ? 'text-emerald-700'
                          : isActive
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {isDone ? '✓ Done' : isActive ? 'Active' : `Ch. ${ch.id}`}
                    </span>
                  </div>
                  <div className="font-display font-bold text-slate-900 text-sm leading-tight mb-1">
                    {ch.id}. {ch.shortTitle}
                  </div>
                  <div className="text-xs font-bold text-sky-700 mb-1.5">{ch.theme}</div>
                  <p className="text-xs text-slate-600 font-semibold leading-snug">{ch.desc}</p>
                </div>

                <div className="mt-3 text-xs font-extrabold text-amber-800">
                  Open 3D Scene →
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-xs sm:text-sm font-semibold text-sky-950 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Teacher &amp; Student Mode:</strong> Any chapter can be visited anytime for
            classroom demonstration or grammar review.
          </span>
          <span className="font-extrabold text-sky-800 tabular-nums">
            Completed: {completedChapters.size} / 5 Chapters
          </span>
        </div>
      </div>
    </div>
  );
}
