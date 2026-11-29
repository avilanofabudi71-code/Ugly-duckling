import { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Volume2 } from 'lucide-react';
import { CHAPTER_PRACTICE_DATA, PracticeStage } from '../data/gameData';

interface ChapterPracticeModalProps {
  stage: PracticeStage | null;
  onAddReward: (points: number, empathy: number) => void;
  onPlayTone: (isCorrect: boolean) => void;
  onSpeak: (text: string) => void;
  onCompleteStage: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function ChapterPracticeModal({
  stage,
  onAddReward,
  onPlayTone,
  onSpeak,
  onCompleteStage
}: ChapterPracticeModalProps) {
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (stage) {
      setIndex(0);
      setSelectedIdx(null);
      setCorrectCount(0);
      const first = CHAPTER_PRACTICE_DATA[stage].questions[0];
      onSpeak(`${CHAPTER_PRACTICE_DATA[stage].title}. ${first.prompt}`);
    }
  }, [stage, onSpeak]);

  if (!stage) return null;

  const stageData = CHAPTER_PRACTICE_DATA[stage];
  const current = stageData.questions[index];
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === current.correct;
  const isLast = index >= stageData.questions.length - 1;

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    const ok = idx === current.correct;
    if (ok) {
      setCorrectCount((c) => c + 1);
      onAddReward(25, 3);
      onPlayTone(true);
    } else {
      onAddReward(10, 1);
      onPlayTone(false);
    }
    onSpeak(current.explain);
  };

  const handleNext = () => {
    if (!isLast) {
      const nextIdx = index + 1;
      setIndex(nextIdx);
      setSelectedIdx(null);
      const nextQ = stageData.questions[nextIdx];
      onSpeak(`${nextQ.category}. ${nextQ.prompt}`);
    } else {
      onCompleteStage();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-2xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[92vh] overflow-y-auto custom-scroll">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-extrabold text-amber-800 mb-0.5 tabular-nums">
              {stageData.tag} · Task {index + 1} / {stageData.questions.length} · {current.category}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {stageData.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSpeak(`${current.prompt} ${current.contextSentence}`)}
            aria-label="Read practice task aloud"
            className="shrink-0 w-10 h-10 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center cursor-pointer"
            title="Read Aloud"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-3">
          {stageData.subtitle}
        </p>

        {/* Story Context Sentence */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 mb-4">
          <p className="text-xs font-extrabold text-sky-800 mb-1">Story Context</p>
          <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
            {current.contextSentence}
          </p>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3">{current.prompt}</h3>

        <div className="grid grid-cols-1 gap-2.5 mb-4">
          {current.options.map((opt, idx) => {
            let style =
              'border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50 text-slate-800';
            if (answered) {
              if (idx === current.correct) {
                style = 'border-emerald-500 bg-emerald-100 text-emerald-950';
              } else if (idx === selectedIdx && !isCorrect) {
                style = 'border-rose-400 bg-rose-100 text-rose-950';
              } else {
                style = 'border-slate-200 bg-white/70 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left p-3 rounded-2xl border-2 font-bold text-sm sm:text-base transition flex items-center gap-3 cursor-pointer disabled:cursor-default ${style}`}
              >
                <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center shrink-0 font-extrabold text-xs">
                  {LETTERS[idx]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`rounded-2xl p-3.5 text-sm font-bold mb-4 border ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            {isCorrect ? `✅ ${current.explain}` : `💡 Good try! ${current.explain}`}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-slate-500 tabular-nums inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>
              Practice Score: {correctCount}/{stageData.questions.length}
            </span>
          </span>

          {answered && (
            <button
              type="button"
              onClick={handleNext}
              className="btn-story px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isLast ? stageData.nextButtonLabel : 'Next Practice Task →'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
