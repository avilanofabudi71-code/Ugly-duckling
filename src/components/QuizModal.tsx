import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Printer, RotateCcw, Volume2, X } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/gameData';

interface QuizModalProps {
  open: boolean;
  score: number;
  empathy: number;
  onAddReward: (points: number, empathy: number) => void;
  onQuizComplete: (correctCount: number) => void;
  onPlayQuizTone: (isCorrect: boolean) => void;
  onSpeak: (text: string) => void;
  onClose: () => void;
  onReplayGame: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizModal({
  open,
  score,
  empathy,
  onAddReward,
  onQuizComplete,
  onPlayQuizTone,
  onSpeak,
  onClose,
  onReplayGame
}: QuizModalProps) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [studentName, setStudentName] = useState('Siswa Hebat');
  const badgeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset quiz when opened
  useEffect(() => {
    if (open) {
      setQuizIndex(0);
      setQuizCorrect(0);
      setSelectedIdx(null);
      setShowResult(false);
      onSpeak(`Pertanyaan 1. ${QUIZ_QUESTIONS[0].q}`);
    }
  }, [open, onSpeak]);

  const drawCompletionBadge = useCallback(() => {
    const bCanvas = badgeCanvasRef.current;
    if (!bCanvas) return;
    const ctx = bCanvas.getContext('2d');
    if (!ctx) return;

    const name = (studentName || 'Siswa Hebat').trim();
    const starsCount = quizCorrect >= 4 ? 3 : quizCorrect >= 2 ? 2 : 1;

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
    ctx.fillRect(140, 38, 360, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LENCANA PENYELESAIAN GAME EDUKASI 3D', 320, 60);

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 27px Fredoka, sans-serif';
    ctx.fillText('Petualangan Si Itik Buruk Rupa 3D', 320, 112);

    ctx.fillStyle = '#475569';
    ctx.font = '600 15px Nunito, sans-serif';
    ctx.fillText('Diberikan dengan bangga kepada:', 320, 146);

    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 34px Fredoka, sans-serif';
    ctx.fillText(name, 320, 190);

    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(160, 202);
    ctx.lineTo(480, 202);
    ctx.stroke();

    ctx.fillStyle = '#f59e0b';
    ctx.font = '32px sans-serif';
    ctx.fillText('★'.repeat(starsCount) + '☆'.repeat(3 - starsCount), 320, 245);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 15px Nunito, sans-serif';
    ctx.fillText(
      `Skor: ${score}   ·   Kuis Benar: ${quizCorrect}/5   ·   Empati: ${Math.min(100, empathy)}%`,
      320,
      282
    );

    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px Nunito, sans-serif';
    ctx.fillText(
      'Nilai Karakter: Menghargai Perbedaan · Empati · Ketangguhan · Percaya Diri',
      320,
      315
    );
  }, [studentName, quizCorrect, score, empathy]);

  useEffect(() => {
    if (showResult) {
      drawCompletionBadge();
    }
  }, [showResult, drawCompletionBadge]);

  if (!open) return null;

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === currentQuestion.correct;
  const starsCount = quizCorrect >= 4 ? 3 : quizCorrect >= 2 ? 2 : 1;

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    const correct = idx === currentQuestion.correct;
    if (correct) {
      setQuizCorrect((c) => c + 1);
      onAddReward(40, 5);
      onPlayQuizTone(true);
    } else {
      onPlayQuizTone(false);
    }
    onSpeak(currentQuestion.explain);
  };

  const handleNext = () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      const nextIdx = quizIndex + 1;
      setQuizIndex(nextIdx);
      setSelectedIdx(null);
      onSpeak(`Pertanyaan ${nextIdx + 1}. ${QUIZ_QUESTIONS[nextIdx].q}`);
    } else {
      setShowResult(true);
      onQuizComplete(quizCorrect);
      onSpeak(
        `Selamat! Petualangan selesai. Kamu menjawab benar ${quizCorrect} dari 5 pertanyaan dengan skor total ${score}.`
      );
    }
  };

  const handleDownloadBadge = () => {
    drawCompletionBadge();
    const bCanvas = badgeCanvasRef.current;
    if (!bCanvas) return;
    const link = document.createElement('a');
    link.download = 'Lencana_Petualangan_Si_Itik_3D.png';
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
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-extrabold text-purple-800 tabular-nums">
                Kuis &amp; Refleksi · Pertanyaan {quizIndex + 1} / {QUIZ_QUESTIONS.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(currentQuestion.q)}
                  aria-label="Bacakan Pertanyaan"
                  className="w-9 h-9 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup Kuis"
                  className="w-9 h-9 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-bold cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mb-4 leading-snug">
              {currentQuestion.q}
            </h2>

            <div className="grid grid-cols-1 gap-2.5 mb-4">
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
                    className={`w-full text-left p-3.5 rounded-2xl border-2 font-bold text-sm sm:text-base transition flex items-center gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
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
                {isCorrect ? `✅ ${currentQuestion.explain}` : `💡 Belum tepat. ${currentQuestion.explain}`}
              </div>
            )}

            {answered && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-story px-6 py-2.5 rounded-2xl bg-gradient-to-b from-purple-500 to-indigo-600 text-white font-bold cursor-pointer"
                >
                  {quizIndex < QUIZ_QUESTIONS.length - 1
                    ? 'Pertanyaan Berikutnya →'
                    : 'Lihat Hasil & Lencana 🏆'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <p className="text-xs font-extrabold text-amber-800 mb-1">Petualangan Selesai</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-amber-950 mb-1">
              Selamat, Sahabat Angsa Putih!
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-4">
              {starsCount === 3
                ? 'Luar biasa! Kamu menguasai seluruh cerita, nilai empati, dan fakta alam!'
                : 'Bagus sekali! Kamu telah menyelesaikan petualangan dengan penuh semangat!'}
            </p>

            <div className="text-4xl sm:text-5xl mb-3 tracking-widest" aria-label={`${starsCount} dari 3 bintang`}>
              {'⭐'.repeat(starsCount) + '☆'.repeat(3 - starsCount)}
            </div>

            <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto mb-5 tabular-nums">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
                <div className="text-xs font-bold text-amber-800">Skor Total</div>
                <div className="text-xl font-extrabold text-amber-950">{score}</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5">
                <div className="text-xs font-bold text-emerald-800">Benar Kuis</div>
                <div className="text-xl font-extrabold text-emerald-950">
                  {quizCorrect}/{QUIZ_QUESTIONS.length}
                </div>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-2.5">
                <div className="text-xs font-bold text-rose-800">Empati</div>
                <div className="text-xl font-extrabold text-rose-950">
                  {Math.min(100, empathy)}%
                </div>
              </div>
            </div>

            <div className="max-w-sm mx-auto mb-4">
              <label
                htmlFor="student-name-input"
                className="block text-xs font-bold text-slate-600 mb-1"
              >
                Tulis Namamu untuk Lencana Penyelesaian:
              </label>
              <input
                id="student-name-input"
                type="text"
                maxLength={28}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border-2 border-amber-300 bg-white text-center font-bold text-slate-800 focus:outline-none focus:border-amber-500"
              />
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
                className="btn-story px-5 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Lencana (PNG)</span>
              </button>
              <button
                type="button"
                onClick={handlePrintBadge}
                className="btn-story px-5 py-2.5 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Sertifikat</span>
              </button>
              <button
                type="button"
                onClick={onReplayGame}
                className="btn-story px-5 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
