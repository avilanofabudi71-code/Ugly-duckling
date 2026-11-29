import { BookOpen, Map, Play } from 'lucide-react';
import { CHAPTERS } from '../data/gameData';

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenStoryboard: () => void;
  onOpenLearning: () => void;
}

export function TitleScreen({ onStartGame, onOpenStoryboard, onOpenLearning }: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-gradient-to-b from-sky-950/45 via-amber-950/20 to-emerald-950/60">
      <div className="story-panel max-w-2xl w-full rounded-3xl p-6 sm:p-8 text-center animate-pop">
        <p className="text-xs sm:text-sm font-extrabold tracking-wide text-amber-800 mb-2">
          Interactive 3D Educational Game · English Narrative Text
        </p>

        <h1 className="text-3xl sm:text-5xl font-bold text-amber-950 leading-tight mb-3 text-balance">
          The Ugly Duckling <span className="text-sky-600">3D</span>
        </h1>

        <p className="text-slate-700 text-sm sm:text-base font-semibold max-w-xl mx-auto mb-5 leading-relaxed">
          Explore an interactive 3D storybook across the seasons to master{' '}
          <strong>Narrative Text</strong> structure (Orientation, Complication, Resolution, Coda) and
          key language features like <strong>Simple Past Tense</strong>,{' '}
          <strong>Time Connectives</strong>, and <strong>Direct Speech</strong>.
        </p>

        {/* Clean unboxed chapter sequence overview */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mb-6 text-xs sm:text-sm font-bold text-slate-600">
          {CHAPTERS.map((ch, idx) => (
            <span key={ch.id} className="inline-flex items-center gap-1.5">
              <span>
                {ch.id}. {ch.shortTitle}
              </span>
              {idx < CHAPTERS.length - 1 && (
                <span aria-hidden="true" className="text-amber-500">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-5">
          <button
            type="button"
            onClick={onStartGame}
            className="btn-story w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white text-lg font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Start Adventure</span>
          </button>

          <button
            type="button"
            onClick={onOpenStoryboard}
            className="btn-story w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 text-white text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Map className="w-4 h-4" />
            <span>Storyboard Map</span>
          </button>

          <button
            type="button"
            onClick={onOpenLearning}
            className="btn-story w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Grammar &amp; Notes</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 font-semibold">
          Controls: <strong>WASD / Arrows</strong> move · <strong>Space</strong> jump/quack ·{' '}
          <strong>E</strong> interact · <strong>Drag Mouse</strong> orbit camera
        </p>
      </div>
    </div>
  );
}
