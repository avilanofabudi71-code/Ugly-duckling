import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  Heart,
  Map,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX
} from 'lucide-react';
import { CHAPTERS, ChapterId, SCHOOL_LOGO_SRC, StudentIdentity } from '../data/gameData';
import { MoveDirection } from './StorybookCanvas';

interface GameHudProps {
  chapter: ChapterId;
  completedCount: number;
  identity: StudentIdentity;
  recordCount: number;
  isAdmin: boolean;
  isSignedIn: boolean;
  authBusy: boolean;
  objectiveText: string;
  subtitleText: string;
  score: number;
  empathy: number;
  muted: boolean;
  narratorEnabled: boolean;
  toastMessage: string | null;
  interactPrompt: string | null;
  onOpenStoryboard: () => void;
  onOpenLearning: () => void;
  onOpenRecap: () => void;
  onOpenTeacherAdmin: () => void;
  onToggleNarrator: () => void;
  onToggleAudio: () => void;
  onSpeakSubtitle: () => void;
  onMoveKey: (dir: MoveDirection, pressed: boolean) => void;
  onQuackJump: () => void;
  onInteract: () => void;
}

export function GameHud({
  chapter,
  completedCount,
  identity,
  recordCount,
  isAdmin,
  isSignedIn,
  authBusy,
  objectiveText,
  subtitleText,
  score,
  empathy,
  muted,
  narratorEnabled,
  toastMessage,
  interactPrompt,
  onOpenStoryboard,
  onOpenLearning,
  onOpenRecap,
  onOpenTeacherAdmin,
  onToggleNarrator,
  onToggleAudio,
  onSpeakSubtitle,
  onMoveKey,
  onQuackJump,
  onInteract
}: GameHudProps) {
  const [zenMode, setZenMode] = useState(false);
  const currentChapter = CHAPTERS[chapter - 1];
  const progressPct = Math.max(12, Math.min(100, Math.round((completedCount / 5) * 100)));

  const dpadBtn = (dir: MoveDirection, label: string, symbol: string) => (
    <button
      type="button"
      aria-label={label}
      className="dpad-btn cursor-pointer"
      onPointerDown={(e) => {
        e.preventDefault();
        onMoveKey(dir, true);
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        onMoveKey(dir, false);
      }}
      onPointerLeave={() => onMoveKey(dir, false)}
      onPointerCancel={() => onMoveKey(dir, false)}
    >
      {symbol}
    </button>
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-2 pointer-events-auto">
        {/* Left: School Logo + Chapter & Objective Status */}
        <div className="flex items-start gap-2.5 flex-1 min-w-[260px] max-w-lg">
          <div className="story-panel rounded-2xl p-1.5 shrink-0 flex items-center justify-center">
            <img
              src={SCHOOL_LOGO_SRC}
              alt="SMP Negeri 4 Jember Logo"
              className="h-11 sm:h-13 w-auto object-contain"
            />
          </div>

          <div className="story-panel rounded-2xl px-3.5 py-2 flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1 text-xs font-extrabold">
              <span className="text-amber-800 whitespace-nowrap">
                Chapter {currentChapter.id} / 5
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="text-amber-950 truncate flex-1 text-right">
                {currentChapter.title}
              </span>
            </div>

            <div className="w-full h-1.5 bg-amber-900/15 rounded-full overflow-hidden mb-1.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <span className="text-amber-600 shrink-0" aria-hidden="true">
                🎯
              </span>
              <span className="leading-snug truncate">{objectiveText}</span>
            </div>

            {identity.name.trim() && (
              <p className="text-[11px] font-bold text-slate-500 mt-1 truncate tabular-nums">
                {identity.name} · Class {identity.className || '-'} · Absen{' '}
                {identity.absenNumber || '-'}
                {isAdmin ? ' · Admin' : isSignedIn ? ' · Cloud Sync' : ''}
              </p>
            )}
          </div>
        </div>

        {/* Right: Stats & Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="story-panel rounded-2xl px-3.5 py-2 flex items-center gap-3 text-xs sm:text-sm font-extrabold text-slate-800 tabular-nums">
            <div className="flex items-center gap-1" title="Narrative Score">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>{score}</span>
            </div>
            <div className="w-px h-4 bg-slate-300" />
            <div className="flex items-center gap-1" title="Empathy & Mastery">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>{Math.min(100, empathy)}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenStoryboard}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Storyboard Map"
          >
            <Map className="w-4 h-4" />
            <span className="hidden sm:inline">Storyboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenLearning}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Grammar & Narrative Notes"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Grammar</span>
          </button>

          <button
            type="button"
            onClick={onOpenRecap}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-indigo-500 to-purple-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            title="View & Download Student Recapitulation Spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Recap ({recordCount})</span>
          </button>

          <button
            type="button"
            disabled={authBusy}
            onClick={onOpenTeacherAdmin}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer tabular-nums disabled:opacity-60"
            title="One-Click Teacher Admin Dashboard"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span className="sm:hidden">{isAdmin ? `Admin (${recordCount})` : 'Admin'}</span>
            <span className="hidden sm:inline">
              {isAdmin ? `Teacher Admin (${recordCount})` : 'Teacher Admin'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleNarrator}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-violet-500 to-purple-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Toggle English Voice Narrator"
          >
            <span>{narratorEnabled ? '🗣️' : '🤫'}</span>
            <span className="hidden md:inline">
              {narratorEnabled ? 'Voice: ON' : 'Voice: OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="btn-story px-3 py-2 rounded-xl bg-gradient-to-b from-amber-400 to-orange-500 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center shrink-0 cursor-pointer"
            title="Toggle Music & Sound Effects"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* CENTER TOAST */}
      <div className="flex flex-col items-center justify-center gap-2 my-auto pointer-events-none">
        {toastMessage && (
          <div className="story-panel-dark text-white px-5 py-2.5 rounded-2xl text-sm sm:text-base font-bold text-center max-w-md animate-pop">
            {toastMessage}
          </div>
        )}
      </div>

      {/* BOTTOM AREA (with bottom clearance for bottom-right CC-BY credit) */}
      <div className="flex flex-col gap-2 pb-8 sm:pb-9">
        {interactPrompt && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onInteract}
              className="pointer-events-auto btn-story px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-white text-sm sm:text-base font-bold shadow-lg cursor-pointer"
            >
              {interactPrompt}
            </button>
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setZenMode((prev) => !prev)}
            className="pointer-events-auto story-panel px-3 py-1 rounded-full text-xs font-bold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
          >
            {zenMode ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!zenMode && (
          <div className="flex items-end justify-between gap-3">
            {/* Left: Virtual D-Pad */}
            <div className="pointer-events-auto grid grid-cols-3 gap-1.5 p-2 rounded-2xl bg-slate-900/35">
              <div />
              {dpadBtn('up', 'Move Forward', '▲')}
              <div />
              {dpadBtn('left', 'Move Left', '◀')}
              {dpadBtn('down', 'Move Backward', '▼')}
              {dpadBtn('right', 'Move Right', '▶')}
            </div>

            {/* Center: Story Subtitle Bar */}
            <div className="hidden md:flex pointer-events-auto story-panel rounded-2xl px-4 py-2.5 max-w-xl flex-1 items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                {subtitleText}
              </p>
              <button
                type="button"
                onClick={onSpeakSubtitle}
                aria-label="Read narration aloud"
                className="shrink-0 w-9 h-9 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center transition cursor-pointer"
                title="Read Narration Aloud"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Right: Quack/Jump & Interact */}
            <div className="pointer-events-auto flex items-center gap-2.5">
              <button
                type="button"
                onClick={onQuackJump}
                className="btn-story w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-bold flex flex-col items-center justify-center text-xs border-2 border-white/85 cursor-pointer"
              >
                <span className="text-xl leading-none mb-0.5">🦆</span>
                <span>Quack!</span>
              </button>
              <button
                type="button"
                onClick={onInteract}
                className="btn-story w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-b from-emerald-500 to-teal-600 text-white font-bold flex flex-col items-center justify-center text-xs border-2 border-white/85 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 mb-0.5" />
                <span>Action [E]</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
