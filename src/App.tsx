import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { SoundEngine, VoiceNarrator } from './audio/soundEngine';
import { ChapterPracticeModal } from './components/ChapterPracticeModal';
import { CreativeCommonsFooter } from './components/CreativeCommonsFooter';
import { GameHud } from './components/GameHud';
import { LearningModal } from './components/LearningModal';
import { QuizModal } from './components/QuizModal';
import { RecapModal } from './components/RecapModal';
import {
  MoveDirection,
  SceneController,
  StorybookCallbacks,
  StorybookCanvas
} from './components/StorybookCanvas';
import { StoryModal } from './components/StoryModal';
import { StoryboardModal } from './components/StoryboardModal';
import { TitleScreen } from './components/TitleScreen';
import {
  ChapterId,
  PracticeStage,
  QUIZ_QUESTIONS,
  StoryModalAction,
  StoryModalData,
  StudentIdentity,
  StudentRecapRecord
} from './data/gameData';
import {
  ADMIN_EMAIL,
  auth,
  formatFirebaseAuthError,
  isAdminUser,
  signInWithGoogle,
  signOutGoogle
} from './firebase';
import {
  clearCloudStudentRecords,
  deleteCloudStudentRecord,
  ensureAdminProfile,
  formatFirestoreErrorMessage,
  subscribeToCloudResults,
  upsertCloudStudentRecord
} from './utils/cloudRecapService';
import {
  clearAllStudentRecords,
  deleteStudentRecord,
  loadStudentRecords,
  saveStudentRecord
} from './utils/recapStorage';

function generateAttemptId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const sound = useMemo(() => new SoundEngine(), []);
  const narrator = useMemo(() => new VoiceNarrator(), []);
  const controllerRef = useRef<SceneController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const [started, setStarted] = useState(false);
  const [chapter, setChapter] = useState<ChapterId>(1);
  const [completedChapters, setCompletedChapters] = useState<Set<ChapterId>>(() => new Set());
  const [score, setScore] = useState(0);
  const [empathy, setEmpathy] = useState(20);
  const [identity, setIdentity] = useState<StudentIdentity>({
    name: '',
    className: '',
    absenNumber: ''
  });

  const [attemptId, setAttemptId] = useState<string>(() => generateAttemptId());
  const [localRecords, setLocalRecords] = useState<StudentRecapRecord[]>(() =>
    loadStudentRecords()
  );
  const [cloudRecords, setCloudRecords] = useState<StudentRecapRecord[]>([]);
  const [cloudSynced, setCloudSynced] = useState(false);
  const pendingCloudRecordRef = useRef<StudentRecapRecord | null>(null);

  const scoreRef = useRef(score);
  const empathyRef = useRef(empathy);
  const identityRef = useRef(identity);
  const completedChaptersRef = useRef(completedChapters);
  const userRef = useRef(user);
  const attemptIdRef = useRef(attemptId);

  scoreRef.current = score;
  empathyRef.current = empathy;
  identityRef.current = identity;
  completedChaptersRef.current = completedChapters;
  userRef.current = user;
  attemptIdRef.current = attemptId;

  const isAdmin = isAdminUser(user);
  const activeRecords = user ? cloudRecords : localRecords;

  const [objectiveText, setObjectiveText] = useState(
    'Walk to the glowing nest & press E to begin the Orientation!'
  );
  const [subtitleText, setSubtitleText] = useState(
    'Once upon a time, in spring, a mother duck sat on her nest beside a peaceful pond.'
  );
  const [muted, setMuted] = useState(false);
  const [narratorEnabled, setNarratorEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [interactPrompt, setInteractPrompt] = useState<string | null>(null);

  const [storyModalData, setStoryModalData] = useState<StoryModalData | null>(null);
  const [practiceStage, setPracticeStage] = useState<PracticeStage | null>(null);
  const practiceCompleteRef = useRef<(() => void) | null>(null);
  const [storyboardOpen, setStoryboardOpen] = useState(false);
  const [learningOpen, setLearningOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);

  const modalOpen =
    Boolean(storyModalData) ||
    Boolean(practiceStage) ||
    storyboardOpen ||
    learningOpen ||
    quizOpen ||
    recapOpen;

  useEffect(() => {
    return () => {
      sound.dispose();
      narrator.stop();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [sound, narrator]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const syncRecordToCloud = useCallback(
    async (activeUser: User, targetAttemptId: string, record: StudentRecapRecord) => {
      try {
        setCloudError(null);
        await upsertCloudStudentRecord(activeUser, `${activeUser.uid}_${targetAttemptId}`, record);
        setCloudSynced(true);
      } catch (err) {
        const msg = err instanceof Error ? formatFirestoreErrorMessage(err.message) : 'Unable to sync record to cloud.';
        setCloudError(msg);
      }
    },
    []
  );

  // Firebase Auth & Real-Time Firestore Subscription
  useEffect(() => {
    let unsubCloud: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      setCloudError(null);

      if (unsubCloud) {
        unsubCloud();
        unsubCloud = null;
      }

      if (!nextUser) {
        setCloudRecords([]);
        setCloudSynced(false);
        return;
      }

      if (nextUser.displayName && !identityRef.current.name.trim()) {
        setIdentity((prev) =>
          prev.name.trim() ? prev : { ...prev, name: nextUser.displayName ?? '' }
        );
      }

      const adminFlag = isAdminUser(nextUser);
      if (adminFlag) {
        void ensureAdminProfile(nextUser).catch(() => {
          // Email admin rule still permits admin access even if profile bootstrap lags
        });
      }

      if (pendingCloudRecordRef.current) {
        const pending = pendingCloudRecordRef.current;
        pendingCloudRecordRef.current = null;
        void syncRecordToCloud(nextUser, attemptIdRef.current, pending);
      }

      unsubCloud = subscribeToCloudResults(
        nextUser,
        adminFlag,
        (records) => {
          setCloudRecords(records);
        },
        (err) => {
          setCloudError(formatFirestoreErrorMessage(err.message));
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubCloud) unsubCloud();
    };
  }, [syncRecordToCloud]);

  const handleSignIn = useCallback(async () => {
    sound.playButtonClick();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const signedInUser = await signInWithGoogle();
      if (isAdminUser(signedInUser)) {
        showToast('Signed in as Teacher Admin. Collecting all student scores.');
      } else {
        showToast(`Signed in as ${signedInUser.email}. Results sync automatically.`);
      }
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
        showToast(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  }, [sound, showToast]);

  const handleSignOut = useCallback(async () => {
    sound.playButtonClick();
    setAuthBusy(true);
    try {
      await signOutGoogle();
      showToast('Signed out.');
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      setAuthError(msg);
      showToast(msg);
    } finally {
      setAuthBusy(false);
    }
  }, [sound, showToast]);

  const handleOpenTeacherAdmin = useCallback(async () => {
    sound.playButtonClick();
    if (isAdminUser(userRef.current)) {
      setRecapOpen(true);
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      const signedInUser = await signInWithGoogle();
      if (isAdminUser(signedInUser)) {
        showToast('Teacher Admin signed in. Loading all student records.');
      } else {
        showToast(`Signed in as ${signedInUser.email}. Switch to ${ADMIN_EMAIL} for Admin view.`);
      }
      setRecapOpen(true);
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
        showToast(msg);
        setRecapOpen(true);
      }
    } finally {
      setAuthBusy(false);
    }
  }, [sound, showToast]);

  const addReward = useCallback((points: number, empathyGain: number) => {
    const nextScore = scoreRef.current + points;
    const nextEmpathy = Math.min(100, empathyRef.current + empathyGain);
    scoreRef.current = nextScore;
    empathyRef.current = nextEmpathy;
    setScore(nextScore);
    setEmpathy(nextEmpathy);
  }, []);

  const openStoryModal = useCallback(
    (data: StoryModalData) => {
      setStoryModalData(data);
      const speakText = `${data.title}. ${data.body}${data.lesson ? ' Language focus: ' + data.lesson : ''}`;
      narrator.speak(speakText);
    },
    [narrator]
  );

  const handleCompleteChapter = useCallback(
    (ch: ChapterId) => {
      const nextSet = new Set(completedChaptersRef.current);
      nextSet.add(ch);
      setCompletedChapters(nextSet);

      const activeUser = userRef.current;
      if (activeUser && activeUser.emailVerified) {
        const snapshotRecord: StudentRecapRecord = {
          id: `${activeUser.uid}_${attemptIdRef.current}`,
          name: identityRef.current.name.trim() || activeUser.displayName || 'Student',
          className: identityRef.current.className.trim() || '-',
          absenNumber: identityRef.current.absenNumber.trim() || '-',
          score: scoreRef.current,
          mastery: Math.min(100, empathyRef.current),
          completedChapters: Array.from(nextSet).sort((a, b) => a - b),
          correctCount: 0,
          totalQuestions: QUIZ_QUESTIONS.length,
          answers: [],
          completedAt: new Date().toLocaleString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        void syncRecordToCloud(activeUser, attemptIdRef.current, snapshotRecord);
      }
    },
    [syncRecordToCloud]
  );

  const handleOpenChapterPractice = useCallback(
    (stage: PracticeStage, onComplete: () => void) => {
      practiceCompleteRef.current = onComplete;
      setPracticeStage(stage);
    },
    []
  );

  const handleCompleteChapterPractice = useCallback(() => {
    sound.playButtonClick();
    narrator.stop();
    const cb = practiceCompleteRef.current;
    practiceCompleteRef.current = null;
    setPracticeStage(null);
    if (cb) cb();
  }, [sound, narrator]);

  const canvasCallbacks = useMemo<StorybookCallbacks>(
    () => ({
      onChapterChanged: (ch, objective, subtitle) => {
        setChapter(ch);
        setObjectiveText(objective);
        setSubtitleText(subtitle);
      },
      onHudUpdate: (objective, subtitle) => {
        setObjectiveText(objective);
        if (subtitle) setSubtitleText(subtitle);
      },
      onAddReward: addReward,
      onCompleteChapter: handleCompleteChapter,
      onOpenStoryModal: openStoryModal,
      onOpenChapterPractice: handleOpenChapterPractice,
      onOpenQuiz: () => {
        setQuizOpen(true);
      },
      onShowToast: showToast,
      onInteractPromptChange: setInteractPrompt,
      onControllerReady: (ctrl) => {
        controllerRef.current = ctrl;
      }
    }),
    [addReward, handleCompleteChapter, openStoryModal, handleOpenChapterPractice, showToast]
  );

  const startGameFlow = useCallback(
    (startChapter: ChapterId = 1) => {
      sound.init();
      sound.playButtonClick();
      sound.startBGM();
      setStarted(true);
      controllerRef.current?.loadChapter(startChapter, true);
    },
    [sound]
  );

  const handleStoryAction = useCallback(
    (act: StoryModalAction) => {
      sound.playButtonClick();
      setStoryModalData(null);
      narrator.stop();
      act.onClick();
    },
    [sound, narrator]
  );

  const handleSpeakStoryModal = useCallback(() => {
    if (!storyModalData) return;
    sound.playButtonClick();
    const speakText = `${storyModalData.title}. ${storyModalData.body}${
      storyModalData.lesson ? ' Language focus: ' + storyModalData.lesson : ''
    }`;
    narrator.speak(speakText);
  }, [storyModalData, sound, narrator]);

  const handleSelectStoryboardChapter = useCallback(
    (chId: ChapterId) => {
      sound.playButtonClick();
      setStoryboardOpen(false);
      if (!started) {
        startGameFlow(chId);
      } else {
        controllerRef.current?.loadChapter(chId, true);
      }
    },
    [sound, started, startGameFlow]
  );

  const handleToggleAudio = useCallback(() => {
    const nextMuted = !muted;
    sound.setMuted(nextMuted);
    setMuted(nextMuted);
  }, [muted, sound]);

  const handleToggleNarrator = useCallback(() => {
    const nextEnabled = !narratorEnabled;
    narrator.enabled = nextEnabled;
    if (!nextEnabled) narrator.stop();
    setNarratorEnabled(nextEnabled);
    sound.playButtonClick();
  }, [narratorEnabled, narrator, sound]);

  const handleMoveKey = useCallback((dir: MoveDirection, pressed: boolean) => {
    controllerRef.current?.setMoveKey(dir, pressed);
  }, []);

  const handleQuackJump = useCallback(() => {
    controllerRef.current?.doQuackJump();
  }, []);

  const handleInteract = useCallback(() => {
    controllerRef.current?.doInteract();
  }, []);

  const handleQuizSpeak = useCallback(
    (text: string) => {
      narrator.speak(text);
    },
    [narrator]
  );

  const handlePlayQuizTone = useCallback(
    (isCorrect: boolean) => {
      sound.playQuizTone(isCorrect);
    },
    [sound]
  );

  const handleQuizComplete = useCallback(
    (record: StudentRecapRecord) => {
      const nextSet = new Set(completedChaptersRef.current);
      nextSet.add(5);
      setCompletedChapters(nextSet);

      const enrichedRecord: StudentRecapRecord = {
        ...record,
        completedChapters: Array.from(nextSet).sort((a, b) => a - b)
      };

      const updatedLocal = saveStudentRecord(enrichedRecord);
      setLocalRecords(updatedLocal);
      sound.playTransformFanfare();

      const activeUser = userRef.current;
      if (activeUser && activeUser.emailVerified) {
        void syncRecordToCloud(activeUser, attemptIdRef.current, enrichedRecord);
      } else {
        pendingCloudRecordRef.current = enrichedRecord;
      }
    },
    [sound, syncRecordToCloud]
  );

  const handleDeleteRecord = useCallback(
    async (record: StudentRecapRecord) => {
      sound.playButtonClick();
      if (user && record.source === 'cloud') {
        try {
          await deleteCloudStudentRecord(record.id);
        } catch (err) {
          setCloudError(
            err instanceof Error ? formatFirestoreErrorMessage(err.message) : 'Delete failed.'
          );
        }
      } else {
        setLocalRecords(deleteStudentRecord(record.id));
      }
    },
    [sound, user]
  );

  const handleClearAll = useCallback(async () => {
    sound.playButtonClick();
    if (user && isAdmin) {
      try {
        await clearCloudStudentRecords(cloudRecords.map((r) => r.id));
      } catch (err) {
        setCloudError(
          err instanceof Error ? formatFirestoreErrorMessage(err.message) : 'Clear all failed.'
        );
      }
    } else if (!user) {
      setLocalRecords(clearAllStudentRecords());
    }
  }, [sound, user, isAdmin, cloudRecords]);

  const handleReplayGame = useCallback(() => {
    sound.playButtonClick();
    setQuizOpen(false);
    setStarted(false);
    setCompletedChapters(new Set());
    setScore(0);
    setEmpathy(20);
    setCloudSynced(false);
    pendingCloudRecordRef.current = null;
    setAttemptId(generateAttemptId());
    setIdentity({
      name: userRef.current?.displayName ?? '',
      className: '',
      absenNumber: ''
    });
    controllerRef.current?.resetAll();
  }, [sound]);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      {/* 3D WebGL World */}
      <StorybookCanvas
        started={started}
        modalOpen={modalOpen}
        sound={sound}
        narrator={narrator}
        callbacks={canvasCallbacks}
      />

      {/* Opening Title Screen */}
      {!started && (
        <TitleScreen
          identity={identity}
          recordCount={activeRecords.length}
          user={user}
          isAdmin={isAdmin}
          authBusy={authBusy}
          authError={authError}
          onChangeIdentity={setIdentity}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onOpenTeacherAdmin={() => void handleOpenTeacherAdmin()}
          onStartGame={() => startGameFlow(1)}
          onOpenStoryboard={() => {
            sound.playButtonClick();
            setStoryboardOpen(true);
          }}
          onOpenLearning={() => {
            sound.playButtonClick();
            setLearningOpen(true);
          }}
          onOpenRecap={() => {
            sound.playButtonClick();
            setRecapOpen(true);
          }}
        />
      )}

      {/* Main Gameplay HUD */}
      {started && (
        <GameHud
          chapter={chapter}
          completedCount={completedChapters.size}
          identity={identity}
          recordCount={activeRecords.length}
          isAdmin={isAdmin}
          isSignedIn={Boolean(user)}
          authBusy={authBusy}
          objectiveText={objectiveText}
          subtitleText={subtitleText}
          score={score}
          empathy={empathy}
          muted={muted}
          narratorEnabled={narratorEnabled}
          toastMessage={toastMessage}
          interactPrompt={interactPrompt}
          onOpenStoryboard={() => {
            sound.playButtonClick();
            setStoryboardOpen(true);
          }}
          onOpenLearning={() => {
            sound.playButtonClick();
            setLearningOpen(true);
          }}
          onOpenRecap={() => {
            sound.playButtonClick();
            setRecapOpen(true);
          }}
          onOpenTeacherAdmin={() => void handleOpenTeacherAdmin()}
          onToggleNarrator={handleToggleNarrator}
          onToggleAudio={handleToggleAudio}
          onSpeakSubtitle={() => {
            sound.playButtonClick();
            narrator.speak(subtitleText);
          }}
          onMoveKey={handleMoveKey}
          onQuackJump={handleQuackJump}
          onInteract={handleInteract}
        />
      )}

      {/* Narrative Dialogue Modal */}
      <StoryModal
        data={storyModalData}
        onAction={handleStoryAction}
        onSpeak={handleSpeakStoryModal}
      />

      {/* Orientation / Complication / Resolution Vocabulary & Past Tense Practice */}
      <ChapterPracticeModal
        stage={practiceStage}
        onAddReward={addReward}
        onPlayTone={handlePlayQuizTone}
        onSpeak={handleQuizSpeak}
        onCompleteStage={handleCompleteChapterPractice}
      />

      {/* Storyboard Flowchart Modal */}
      <StoryboardModal
        open={storyboardOpen}
        started={started}
        currentChapter={chapter}
        completedChapters={completedChapters}
        onSelectChapter={handleSelectStoryboardChapter}
        onClose={() => {
          sound.playButtonClick();
          setStoryboardOpen(false);
        }}
      />

      {/* Learning Corner Modal */}
      <LearningModal
        open={learningOpen}
        onClose={() => {
          sound.playButtonClick();
          narrator.stop();
          setLearningOpen(false);
        }}
        onSpeakCard={(text) => {
          sound.playButtonClick();
          narrator.speak(text);
        }}
      />

      {/* Chapter 5 Quiz & Badge Modal */}
      <QuizModal
        open={quizOpen}
        identity={identity}
        user={user}
        authBusy={authBusy}
        cloudSynced={cloudSynced}
        score={score}
        empathy={empathy}
        onChangeIdentity={setIdentity}
        onSignIn={() => void handleSignIn()}
        onAddReward={addReward}
        onQuizComplete={handleQuizComplete}
        onPlayQuizTone={handlePlayQuizTone}
        onSpeak={handleQuizSpeak}
        onOpenRecap={() => {
          sound.playButtonClick();
          setQuizOpen(false);
          setRecapOpen(true);
        }}
        onClose={() => {
          sound.playButtonClick();
          narrator.stop();
          setQuizOpen(false);
        }}
        onReplayGame={handleReplayGame}
      />

      {/* Admin / Student Recapitulation Spreadsheet Modal */}
      <RecapModal
        open={recapOpen}
        records={activeRecords}
        user={user}
        isAdmin={isAdmin}
        authBusy={authBusy}
        cloudError={cloudError || authError}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onDeleteRecord={(rec) => void handleDeleteRecord(rec)}
        onClearAll={() => void handleClearAll()}
        onClose={() => {
          sound.playButtonClick();
          setRecapOpen(false);
        }}
      />

      {/* Bottom-Right Creative Commons Attribution Footer */}
      <CreativeCommonsFooter />
    </main>
  );
}
