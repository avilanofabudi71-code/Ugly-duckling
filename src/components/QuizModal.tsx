import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  FileSpreadsheet,
  LogIn,
  Printer,
  RotateCcw,
  Volume2,
  X
} from 'lucide-react';
import {
  QUIZ_QUESTIONS,
  QuestionAnswerRecord,
  StudentIdentity,
  StudentRecapRecord
} from '../data/gameData';

interface QuizModalProps {
  open: boolean;
  identity: StudentIdentity;
  user: User | null;
  authBusy: boolean;
  cloudSynced: boolean;
  score: number;
  empathy: number;
  onChangeIdentity: (next: StudentIdentity) => void;
  onSignIn: () => void;
  onAddReward: (points: number, empathy: number) => void;
  onQuizComplete: (record: StudentRecapRecord) => void;
  onPlayQuizTone: (isCorrect: boolean) => void;
  onSpeak: (text: string) => void;
  onOpenRecap: () => void;
  onClose: () => void;
  onReplayGame: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizModal({
  open,
  identity,
  user,
  authBusy,
  cloudSynced,
  score,
  empathy,
  onChangeIdentity,
  onSignIn,
  onAddReward,
  onQuizComplete,
  onPlayQuizTone,
  onSpeak,
  onOpenRecap,
  onClose,
  onReplayGame
}: QuizModalProps) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuestionAnswerRecord[]>([]);
  const [showResult, setShowResult] = useState(false);
  const badgeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const savedAttemptRef = useRef(false);

  const totalQuestions = QUIZ_QUESTIONS.length;

  useEffect(() => {
    if (open) {
      setQuizIndex(0);
      setQuizCorrect(0);
      setSelectedIdx(null);
      setAnswers([]);
      setShowResult(false);
      savedAttemptRef.current = false;
      const q0 = QUIZ_QUESTIONS[0];
      onSpeak(`Question 1. ${q0.passage ? q0.passage + ' ' : ''}${q0.q}`);
    }
  }, [open, onSpeak]);

  const drawCompletionBadge = useCallback(() => {
    const bCanvas = badgeCanvasRef.current;
    if (!bCanvas) return;
    const ctx = bCanvas.getContext('2d');
    if (!ctx) return;

    const name = (identity.name || 'Star Student').trim();
    const cls = (identity.className || '-').trim();
    const absen = (identity.absenNumber || '-').trim();
    const starsCount =
      quizCorrect >= Math.ceil(totalQuestions * 0.8)
        ? 3
        : quizCorrect >= Math.ceil(totalQuestions * 0.5)
          ? 2
          : 1;

    const grad = ctx.createLinearGradient(0, 0, 640, 360);
    grad.addColorStop(0, '#fffbeb');
    grad.addColorStop(0.5, '#fef3c7');
    grad.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 612, 332);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 592, 312);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(95, 34, 450, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ENGLISH NARRATIVE & READING COMPREHENSION BADGE', 320, 55);

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 26px Fredoka, sans-serif';
    ctx.fillText('The Ugly Duckling 3D Adventure', 320, 102);

    ctx.fillStyle = '#475569';
    ctx.font = '600 14px Nunito, sans-serif';
    ctx.fillText('Proudly awarded to:', 320, 132);

    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 32px Fredoka, sans-serif';
    ctx.fillText(name, 320, 170);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.fillText(`Class: ${cls}   ·   Absen Number: ${absen}`, 320, 195);

    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(160, 208);
    ctx.lineTo(480, 208);
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.font = '30px sans-serif';
    ctx.fillText('★'.repeat(starsCount) + '☆'.repeat(3 - starsCount), 320, 246);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 15px Nunito, sans-serif';
    ctx.fillText(
      `Score: ${score}   ·   Quiz: ${quizCorrect}/${totalQuestions}   ·   Mastery: ${Math.min(100, empathy)}%`,
      320,
      282
    );

    ctx.fillStyle = '#64748b';
    ctx.font = '600 12px Nunito, sans-serif';
    ctx.fillText(
      'Orientation · Complication · Resolution · Vocabulary · Past Tense · Reading Comprehension',
      320,
      315
    );
  }, [identity, quizCorrect, score, empathy, totalQuestions]);

  useEffect(() => {
    if (showResult) {
      drawCompletionBadge();
    }
  }, [showResult, drawCompletionBadge]);

  if (!open) return null;

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === currentQuestion.correct;
  const starsCount =
    quizCorrect >= Math.ceil(totalQuestions * 0.8)
      ? 3
      : quizCorrect >= Math.ceil(totalQuestions * 0.5)
        ? 2
        : 1;

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    const correct = idx === currentQuestion.correct;

    const recordItem: QuestionAnswerRecord = {
      questionNumber: quizIndex + 1,
      selectedLetter: LETTERS[idx],
      selectedText: currentQuestion.options[idx],
      isCorrect: correct
    };
    setAnswers((prev) => [...prev, recordItem]);

    if (correct) {
      setQuizCorrect((c) => c + 1);
      onAddReward(30, 2);
      onPlayQuizTone(true);
    } else {
      onPlayQuizTone(false);
    }
    onSpeak(currentQuestion.explain);
  };

  const handleNext = () => {
    if (quizIndex < totalQuestions - 1) {
      const nextIdx = quizIndex + 1;
      setQuizIndex(nextIdx);
      setSelectedIdx(null);
      const nextQ = QUIZ_QUESTIONS[nextIdx];
      onSpeak(`Question ${nextIdx + 1}. ${nextQ.passage ? nextQ.passage + ' ' : ''}${nextQ.q}`);
    } else {
      setShowResult(true);
      if (!savedAttemptRef.current) {
        savedAttemptRef.current = true;
        const record: StudentRecapRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: identity.name.trim() || 'Star Student',
          className: identity.className.trim() || '-',
          absenNumber: identity.absenNumber.trim() || '-',
          score,
          mastery: Math.min(100, empathy),
          correctCount: quizCorrect,
          totalQuestions,
          answers,
          completedAt: new Date().toLocaleString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        onQuizComplete(record);
      }
      onSpeak(
        `Congratulations! Adventure complete. You answered ${quizCorrect} out of ${totalQuestions} questions correctly with a total score of ${score}.`
      );
    }
  };

  const handleDownloadBadge = () => {
    drawCompletionBadge();
    const bCanvas = badgeCanvasRef.current;
    if (!bCanvas) return;
    const link = document.createElement('a');
    link.download = 'The_Ugly_Duckling_Narrative_Badge.png';
    link.href = bCanvas.toDataURL('image/png');
    link.click();
  };

  const handlePrintBadge = () => {
    drawCompletionBadge();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-2xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[92vh] overflow-y-auto custom-scroll">
        {!showResult ? (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-extrabold text-purple-800 tabular-nums">
                {currentQuestion.skillTag || 'Narrative Text Quiz'} · Question {quizIndex + 1} /{' '}
                {totalQuestions}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSpeak(
                      `${currentQuestion.passage ? currentQuestion.passage + ' ' : ''}${currentQuestion.q}`
                    )
                  }
                  aria-label="Read question aloud"
                  className="w-9 h-9 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Quiz"
                  className="w-9 h-9 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-bold cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-purple-900/15 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.round(((quizIndex + 1) / totalQuestions) * 100)}%` }}
              />
            </div>

            {/* Student identity inline confirmation / quick edit */}
            <div className="grid grid-cols-3 gap-2 mb-3.5 p-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs">
              <div>
                <label htmlFor="quiz-id-name" className="block font-bold text-slate-600 mb-0.5">
                  Name:
                </label>
                <input
                  id="quiz-id-name"
                  type="text"
                  maxLength={60}
                  value={identity.name}
                  placeholder="Full Name"
                  onChange={(e) => onChangeIdentity({ ...identity, name: e.target.value })}
                  className="w-full px-2 py-1 rounded-lg border border-amber-300 bg-white font-bold text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="quiz-id-class" className="block font-bold text-slate-600 mb-0.5">
                  Class:
                </label>
                <input
                  id="quiz-id-class"
                  type="text"
                  maxLength={20}
                  value={identity.className}
                  placeholder="e.g. 8A"
                  onChange={(e) => onChangeIdentity({ ...identity, className: e.target.value })}
                  className="w-full px-2 py-1 rounded-lg border border-amber-300 bg-white font-bold text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="quiz-id-absen" className="block font-bold text-slate-600 mb-0.5">
                  Absen Number:
                </label>
                <input
                  id="quiz-id-absen"
                  type="text"
                  maxLength={12}
                  value={identity.absenNumber}
                  placeholder="e.g. 12"
                  onChange={(e) => onChangeIdentity({ ...identity, absenNumber: e.target.value })}
                  className="w-full px-2 py-1 rounded-lg border border-amber-300 bg-white font-bold text-slate-900 tabular-nums"
                />
              </div>
            </div>

            {/* Reading Comprehension Passage Box */}
            {currentQuestion.passage && (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 mb-3.5">
                <p className="text-[11px] font-extrabold text-sky-800 uppercase tracking-wide mb-1">
                  Reading Passage
                </p>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                  {currentQuestion.passage}
                </p>
              </div>
            )}

            <h2 className="text-base sm:text-xl font-bold text-slate-900 mb-3.5 leading-snug">
              {currentQuestion.q}
            </h2>

            <div className="grid grid-cols-1 gap-2 mb-4">
              {currentQuestion.options.map((optText, idx) => {
                let btnStyle =
                  'border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50 text-slate-800';
                if (answered) {
                  if (idx === currentQuestion.correct) {
                    btnStyle = 'border-emerald-500 bg-emerald-100 text-emerald-950';
                  } else if (idx === selectedIdx && !isCorrect) {
                    btnStyle = 'border-rose-400 bg-rose-100 text-rose-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-white/70 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-3 rounded-2xl border-2 font-bold text-sm sm:text-base transition flex items-center gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0 font-extrabold text-xs">
                      {LETTERS[idx]}
                    </span>
                    <span>{optText}</span>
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
                {isCorrect ? `✅ ${currentQuestion.explain}` : `💡 Not quite. ${currentQuestion.explain}`}
              </div>
            )}

            {answered && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-story px-6 py-2.5 rounded-2xl bg-gradient-to-b from-purple-500 to-indigo-600 text-white font-bold cursor-pointer"
                >
                  {quizIndex < totalQuestions - 1
                    ? 'Next Question →'
                    : 'View Results & Save Record 🏆'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-xs font-extrabold text-amber-800 mb-1">
              Adventure Complete · Work Recorded
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-amber-950 mb-1">
              Well Done, {identity.name || 'White Swan Scholar'}!
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600 mb-2 tabular-nums">
              Class {identity.className || '-'} · Absen Number {identity.absenNumber || '-'}
            </p>

            {/* Cloud Submission Status */}
            <div className="mb-3 flex justify-center">
              {user ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <Cloud className="w-4 h-4" />
                  <span>
                    {cloudSynced
                      ? `Synced to Teacher Admin Database (${user.email})`
                      : `Syncing result as ${user.email}...`}
                  </span>
                </p>
              ) : (
                <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2 flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold text-slate-700">
                  <span>Saved locally. Sign in with Google to submit this score to your teacher.</span>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{authBusy ? 'Signing in...' : 'Sign in & Submit Score'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="text-4xl sm:text-5xl mb-3 tracking-widest" aria-label={`${starsCount} out of 3 stars`}>
              {'⭐'.repeat(starsCount) + '☆'.repeat(3 - starsCount)}
            </div>

            {/* Per-Number Right/Wrong Summary (Q1–Q20) */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 mb-4 text-[11px] font-extrabold tabular-nums max-w-xl mx-auto">
              {answers.map((ans) => (
                <span
                  key={ans.questionNumber}
                  title={`Q${ans.questionNumber} (${ans.selectedLetter}): ${ans.selectedText}`}
                  className={`px-1.5 py-1 rounded-lg border ${
                    ans.isCorrect
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  Q{ans.questionNumber} {ans.isCorrect ? '✓' : '✗'}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto mb-4 tabular-nums">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
                <div className="text-xs font-bold text-amber-800">Total Score</div>
                <div className="text-xl font-extrabold text-amber-950">{score}</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5">
                <div className="text-xs font-bold text-emerald-800">Quiz Correct</div>
                <div className="text-xl font-extrabold text-emerald-950">
                  {quizCorrect}/{totalQuestions}
                </div>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-2.5">
                <div className="text-xs font-bold text-rose-800">Mastery</div>
                <div className="text-xl font-extrabold text-rose-950">
                  {Math.min(100, empathy)}%
                </div>
              </div>
            </div>

            <div id="print-badge-area" className="flex justify-center mb-5">
              <canvas
                ref={badgeCanvasRef}
                width={640}
                height={360}
                className="w-full max-w-md rounded-2xl shadow-lg border-2 border-amber-300"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadBadge}
                className="btn-story px-4 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Badge</span>
              </button>
              <button
                type="button"
                onClick={handlePrintBadge}
                className="btn-story px-4 py-2.5 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                type="button"
                onClick={onOpenRecap}
                className="btn-story px-4 py-2.5 rounded-2xl bg-gradient-to-b from-indigo-500 to-purple-600 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>View Recap</span>
              </button>
              <button
                type="button"
                onClick={onReplayGame}
                className="btn-story px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
