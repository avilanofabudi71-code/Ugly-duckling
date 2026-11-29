import { useState } from 'react';
import { Check, Download, FileSpreadsheet, Trash2, X } from 'lucide-react';
import { StudentRecapRecord } from '../data/gameData';
import { downloadRecapCsv, downloadRecapExcel } from '../utils/recapStorage';

interface RecapModalProps {
  open: boolean;
  records: StudentRecapRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function RecapModal({
  open,
  records,
  onDeleteRecord,
  onClearAll,
  onClose
}: RecapModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const avgCorrect =
    records.length > 0
      ? (records.reduce((acc, r) => acc + r.correctCount, 0) / records.length).toFixed(1)
      : '0.0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
      <div className="story-panel max-w-5xl w-full rounded-3xl p-5 sm:p-7 animate-pop max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Student Work Recapitulation
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
              View recorded student answers (Right / Wrong per number) and export as a spreadsheet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Close Recapitulation Menu"
            className="w-10 h-10 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center font-extrabold transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary & Export Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-amber-900/10">
          <div className="flex items-center gap-4 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
            <span>
              Total Records: <strong className="text-slate-950">{records.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>
              Avg Quiz Correct: <strong className="text-emerald-700">{avgCorrect} / 5</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={records.length === 0}
              onClick={() => downloadRecapCsv(records)}
              className="btn-story px-4 py-2 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Download Spreadsheet (.csv)</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0}
              onClick={() => downloadRecapExcel(records)}
              className="btn-story px-4 py-2 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download Excel (.xls)</span>
            </button>

            {records.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto custom-scroll rounded-2xl border border-slate-200 bg-white">
          {records.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-base font-bold text-slate-700 mb-1">
                No student quiz records saved yet.
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                Enter a student&apos;s Name, Class, and Absen Number on the home screen, then
                complete Chapter 5 Quiz to record their Right/Wrong answers automatically.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
              <thead className="bg-slate-100 text-slate-700 font-extrabold sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-3 border-b border-slate-200">#</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Name</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Class</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Absen</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Score</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q1</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q2</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q3</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q4</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Q5</th>
                  <th className="py-2.5 px-3 border-b border-slate-200 text-center">Correct</th>
                  <th className="py-2.5 px-3 border-b border-slate-200">Date</th>
                  <th className="py-2.5 px-2 border-b border-slate-200 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {records.map((rec, idx) => (
                  <tr key={rec.id} className="hover:bg-amber-50/50">
                    <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{rec.name}</td>
                    <td className="py-2.5 px-3">{rec.className}</td>
                    <td className="py-2.5 px-3">{rec.absenNumber}</td>
                    <td className="py-2.5 px-3 font-bold text-amber-800">{rec.score}</td>
                    {[1, 2, 3, 4, 5].map((qNum) => {
                      const ans = rec.answers.find((a) => a.questionNumber === qNum);
                      if (!ans) {
                        return (
                          <td key={qNum} className="py-2.5 px-2 text-center text-slate-400">
                            -
                          </td>
                        );
                      }
                      return (
                        <td
                          key={qNum}
                          title={`Answer ${ans.selectedLetter}: ${ans.selectedText}`}
                          className={`py-2.5 px-2 text-center font-bold ${
                            ans.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {ans.isCorrect ? '✓ Right' : '✗ Wrong'}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-center font-extrabold text-slate-900">
                      {rec.correctCount}/{rec.totalQuestions}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                      {rec.completedAt}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`Delete record for ${rec.name}`}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
