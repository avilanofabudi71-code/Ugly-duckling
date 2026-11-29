import { Volume2 } from 'lucide-react';
import { StoryModalAction, StoryModalData } from '../data/gameData';

interface StoryModalProps {
  data: StoryModalData | null;
  onAction: (act: StoryModalAction) => void;
  onSpeak: () => void;
}

const VARIANT_CLASSES: Record<NonNullable<StoryModalAction['variant']>, string> = {
  amber: 'bg-gradient-to-b from-amber-400 to-orange-500 text-white',
  emerald: 'bg-gradient-to-b from-emerald-500 to-teal-600 text-white',
  sky: 'bg-gradient-to-b from-sky-500 to-blue-600 text-white',
  pink: 'bg-gradient-to-b from-pink-500 to-rose-600 text-white',
  purple: 'bg-gradient-to-b from-purple-500 to-indigo-600 text-white'
};

export function StoryModal({ data, onAction, onSpeak }: StoryModalProps) {
  if (!data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[90vh] overflow-y-auto custom-scroll">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3">
            <span className="text-3xl leading-none mt-0.5" aria-hidden="true">
              {data.icon}
            </span>
            <div>
              <p className="text-xs font-extrabold text-amber-800 mb-0.5">{data.tag}</p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                {data.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onSpeak}
            aria-label="Read story aloud"
            className="shrink-0 w-10 h-10 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center transition cursor-pointer"
            title="Read Story Aloud"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <p className="text-slate-700 text-sm sm:text-base font-semibold leading-relaxed mb-4">
          {data.body}
        </p>

        {data.lesson && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 mb-5">
            <p className="text-xs font-extrabold text-emerald-800 mb-1">
              💡 Narrative Language &amp; Moral Focus
            </p>
            <p className="text-xs sm:text-sm font-bold text-emerald-950 leading-snug">
              {data.lesson}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {data.actions.map((act, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onAction(act)}
              className={`btn-story w-full py-3 px-4 rounded-2xl font-bold text-sm sm:text-base text-left sm:text-center cursor-pointer ${
                VARIANT_CLASSES[act.variant || 'amber']
              }`}
            >
              {act.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
