import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundEngine, VoiceNarrator } from './audio/soundEngine';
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
  StoryModalAction,
  StoryModalData,
  StudentIdentity,
  StudentRecapRecord
} from './data/gameData';
import {
  clearAllStudentRecords,
  deleteStudentRecord,
  loadStudentRecords,
  saveStudentRecord
} from './utils/recapStorage';

export default function App() {
  const sound = useMemo(() => new SoundEngine(), []);
  const narrator = useMemo(() => new VoiceNarrator(), []);
  const controllerRef = useRef<SceneController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
  const [records, setRecords] = useState<StudentRecapRecord[]>(() => loadStudentRecords());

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
  const [storyboardOpen, setStoryboardOpen] = useState(false);
  const [learningOpen, setLearningOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);

  const modalOpen =
    Boolean(storyModalData) || storyboardOpen || learningOpen || quizOpen || recapOpen;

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

  const addReward = useCallback((points: number, empathyGain: number) => {
    setScore((prev) => prev + points);
    setEmpathy((prev) => Math.min(100, prev + empathyGain));
  }, []);

  const openStoryModal = useCallback(
    (data: StoryModalData) => {
      setStoryModalData(data);
      const speakText = `${data.title}. ${data.body}${data.lesson ? ' Language focus: ' + data.lesson : ''}`;
      narrator.speak(speakText);
    },
    [narrator]
  );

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
      onCompleteChapter: (ch) => {
        setCompletedChapters((prev) => {
          const next = new Set(prev);
          next.add(ch);
          return next;
        });
      },
      onOpenStoryModal: openStoryModal,
      onOpenQuiz: () => {
        setQuizOpen(true);
      },
      onShowToast: showToast,
      onInteractPromptChange: setInteractPrompt,
      onControllerReady: (ctrl) => {
        controllerRef.current = ctrl;
      }
    }),
    [addReward, openStoryModal, showToast]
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
      setCompletedChapters((prev) => {
        const next = new Set(prev);
        next.add(5);
        return next;
      });
      const updated = saveStudentRecord(record);
      setRecords(updated);
      sound.playTransformFanfare();
    },
    [sound]
  );

  const handleReplayGame = useCallback(() => {
    sound.playButtonClick();
    setQuizOpen(false);
    setStarted(false);
    setCompletedChapters(new Set());
    setScore(0);
    setEmpathy(20);
    setIdentity({ name: '', className: '', absenNumber: '' });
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
          recordCount={records.length}
          onChangeIdentity={setIdentity}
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
          recordCount={records.length}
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
        score={score}
        empathy={empathy}
        onChangeIdentity={setIdentity}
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

      {/* Student Recapitulation Spreadsheet Modal */}
      <RecapModal
        open={recapOpen}
        records={records}
        onDeleteRecord={(id) => {
          sound.playButtonClick();
          setRecords(deleteStudentRecord(id));
        }}
        onClearAll={() => {
          sound.playButtonClick();
          setRecords(clearAllStudentRecords());
        }}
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
