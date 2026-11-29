import { useState } from 'react';
import { User } from 'firebase/auth';
import { BookOpen, FileSpreadsheet, LogIn, LogOut, Map, Play, ShieldCheck } from 'lucide-react';
import { CHAPTERS, SCHOOL_LOGO_SRC, StudentIdentity } from '../data/gameData';
import { FIREBASE_AUTH_SETTINGS_URL } from '../firebase';

interface TitleScreenProps {
  identity: StudentIdentity;
  recordCount: number;
  user: User | null;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  onChangeIdentity: (next: StudentIdentity) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenTeacherAdmin: () => void;
  onStartGame: () => void;
  onOpenStoryboard: () => void;
  onOpenLearning: () => void;
  onOpenRecap: () => void;
}

export function TitleScreen({
  identity,
  recordCount,
  user,
  isAdmin,
  authBusy,
  authError,
  onChangeIdentity,
  onSignIn,
  onSignOut,
  onOpenTeacherAdmin,
  onStartGame,
  onOpenStoryboard,
  onOpenLearning,
  onOpenRecap
}: TitleScreenProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleStartClick = () => {
    if (!identity.name.trim() || !identity.className.trim() || !identity.absenNumber.trim()) {
      setValidationError('Please enter your Name, Class, and Absen Number before starting.');
      return;
    }
    setValidationError(null);
    onStartGame();
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-start sm:justify-center p-4 pt-3 pb-14 bg-gradient-to-b from-sky-950/45 via-amber-950/20 to-emerald-950/60 overflow-y-auto custom-scroll">
      {/* Dedicated One-Click Teacher Admin Access Button */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50">
        <button
          type="button"
          disabled={authBusy}
          onClick={onOpenTeacherAdmin}
          className="btn-story px-3.5 py-2 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 border border-amber-300/60 shadow-lg cursor-pointer tabular-nums disabled:opacity-60"
          title="Teacher Admin Login & Student Scores Dashboard"
        >
          <ShieldCheck className="w-4 h-4 text-amber-300" />
          <span>{isAdmin ? `Teacher Admin (${recordCount})` : 'Teacher Admin'}</span>
        </button>
      </div>

      {/* Top-of-page School Logo */}
      <div className="mb-2.5 flex flex-col items-center shrink-0">
        <img
          src={SCHOOL_LOGO_SRC}
          alt="SMP Negeri 4 Jember Logo"
          className="h-16 sm:h-20 w-auto object-contain drop-shadow-md"
        />
      </div>

      <div className="story-panel max-w-2xl w-full rounded-3xl p-5 sm:p-7 text-center animate-pop shrink-0">
        <p className="text-xs sm:text-sm font-extrabold tracking-wide text-amber-800 mb-1.5">
          Interactive 3D Educational Game · English Narrative Text
        </p>

        <h1 className="text-2xl sm:text-4xl font-bold text-amber-950 leading-tight mb-2 text-balance">
          The Ugly Duckling <span className="text-sky-600">3D</span>
        </h1>

        <p className="text-slate-700 text-xs sm:text-sm font-semibold max-w-xl mx-auto mb-3.5 leading-relaxed">
          Master <strong>Narrative Text</strong> structure (Orientation, Complication, Resolution,
          Coda) and language features like <strong>Simple Past Tense</strong>,{' '}
          <strong>Time Connectives</strong>, and <strong>Direct Speech</strong>.
        </p>

        {/* Clean unboxed chapter sequence overview */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mb-3.5 text-xs font-bold text-slate-600">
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

        {/* Cloud Account & Teacher Admin Access Bar */}
        <div className="rounded-2xl bg-sky-50/90 border border-sky-200 px-3.5 py-2.5 mb-3.5 flex flex-wrap items-center justify-between gap-2 text-left">
          <div className="min-w-0 flex-1">
            {user ? (
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-800">
                {isAdmin && <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />}
                <span className="truncate">
                  {isAdmin ? 'Teacher Admin:' : 'Signed in:'}{' '}
                  <strong className="text-slate-950">{user.email}</strong>
                </span>
                <span className="text-emerald-700">
                  · {isAdmin ? 'Collecting All Student Scores' : 'Cloud Sync Ready'}
                </span>
              </div>
            ) : (
              <p className="text-xs font-bold text-slate-700">
                Sign in with Google to submit scores to your teacher (or sign in as Teacher Admin).
              </p>
            )}
            {authError && (
              <div className="text-xs font-bold text-rose-700 mt-1" role="alert">
                <p>{authError}</p>
                {authError.includes('Authorized Domains') && (
                  <a
                    href={FIREBASE_AUTH_SETTINGS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 underline text-sky-700 hover:text-sky-900"
                  >
                    Open Firebase Authorized Domains Settings →
                  </a>
                )}
              </div>
            )}
          </div>

          {user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{authBusy ? 'Signing in...' : 'Google Sign-In'}</span>
            </button>
          )}
        </div>

        {/* Student Identity Entry Form */}
        <div className="rounded-2xl bg-white/85 border border-amber-200 p-3.5 sm:p-4 mb-4 text-left">
          <p className="text-xs font-extrabold text-amber-900 mb-2.5">Student Identity Entry</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="entry-name" className="block text-xs font-bold text-slate-700 mb-1">
                Name:
              </label>
              <input
                id="entry-name"
                type="text"
                maxLength={60}
                placeholder="Full Name"
                value={identity.name}
                onChange={(e) => {
                  setValidationError(null);
                  onChangeIdentity({ ...identity, name: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label htmlFor="entry-class" className="block text-xs font-bold text-slate-700 mb-1">
                Class:
              </label>
              <input
                id="entry-class"
                type="text"
                maxLength={20}
                placeholder="e.g. 8A"
                value={identity.className}
                onChange={(e) => {
                  setValidationError(null);
                  onChangeIdentity({ ...identity, className: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label htmlFor="entry-absen" className="block text-xs font-bold text-slate-700 mb-1">
                Absen Number:
              </label>
              <input
                id="entry-absen"
                type="text"
                maxLength={12}
                placeholder="e.g. 12"
                value={identity.absenNumber}
                onChange={(e) => {
                  setValidationError(null);
                  onChangeIdentity({ ...identity, absenNumber: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 tabular-nums focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {validationError && (
            <p className="mt-2 text-xs font-bold text-rose-700" role="alert">
              {validationError}
            </p>
          )}
        </div>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3.5">
          <button
            type="button"
            onClick={handleStartClick}
            className="btn-story w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white text-base sm:text-lg font-bold tracking-wide inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Start Adventure</span>
          </button>

          <button
            type="button"
            onClick={onOpenStoryboard}
            className="btn-story w-full sm:w-auto px-4 py-3 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Map className="w-4 h-4" />
            <span>Storyboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenLearning}
            className="btn-story w-full sm:w-auto px-4 py-3 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Grammar</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecap}
            className="btn-story w-full sm:w-auto px-4 py-3 rounded-2xl bg-gradient-to-b from-indigo-500 to-purple-600 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>
              {isAdmin ? `Admin Recap (${recordCount})` : `Student Recap (${recordCount})`}
            </span>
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
