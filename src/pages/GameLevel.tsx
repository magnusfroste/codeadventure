import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { allLevels } from '@/data/levels';
import { useGameProgress } from '@/hooks/useGameProgress';
import { useGameEngine } from '@/hooks/useGameEngine';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { getHint } from '@/utils/levelValidator';
import { GameGrid } from '@/components/game/GameGrid';
import { ArrowControls } from '@/components/game/ArrowControls';
import { CodeDisplay } from '@/components/game/CodeDisplay';
import { GameControls } from '@/components/game/GameControls';
import { CelebrationModal } from '@/components/game/CelebrationModal';
import { FailureModal } from '@/components/game/FailureModal';
import { LevelHeader } from '@/components/game/LevelHeader';
import { TutorialBubble } from '@/components/game/TutorialBubble';
import { Confetti } from '@/components/game/Confetti';
import { Direction } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Lightbulb, Undo2, Footprints } from 'lucide-react';
import { report } from '@/lib/skolappar';

export default function GameLevel() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { progress, completeLevel, getLevelStars, isLevelUnlocked } = useGameProgress();
  const { playSound } = useSoundEffects();

  const levelIndex = parseInt(levelId || '1', 10) - 1;
  const level = allLevels[levelIndex];

  const celebrated = useRef(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showFailure, setShowFailure] = useState(false);
  const [failureMessage, setFailureMessage] = useState<string>('');
  const [earnedStars, setEarnedStars] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Återställ lokala states när nivån ändras
  useEffect(() => {
    celebrated.current = false;
    setShowCelebration(false);
    setShowFailure(false);
    setFailureMessage('');
    setEarnedStars(0);
    setShowHint(false);
    setShaking(false);
    setShowConfetti(false);
    if (level) {
      report('round_start');
      report('level', level.id);
    }
  }, [levelId]);

  const {
    gameState,
    resetGame,
    addDirection,
    removeLastDirection,
    removeDirectionAt,
    rewind,
    clearCode,
    goalIndex,
    goals,
    runCode,
    stepCode,
    activeStep,
    nextStep,
    executeMove,
    calculateStars,
  } = useGameEngine(level, progress.selectedCharacter);

  useEffect(() => {
    if (!level || !isLevelUnlocked(level.id)) {
      navigate('/map');
    }
  }, [level, isLevelUnlocked, navigate]);

  const triggerShake = useCallback(() => {
    setShaking(true);
    setTimeout(() => setShaking(false), 500);
  }, []);

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  }, []);

  const handleDirectionGuided = useCallback(
    async (direction: Direction) => {
      if (soundEnabled) playSound('move');
      const result = await executeMove(direction);
      if (result.reachedHome) {
        // The completion effect below may already have reported this round.
        const reported = celebrated.current;
        celebrated.current = true;
        const stars = calculateStars(gameState.code.length + 1);
        setEarnedStars(stars);
        if (!reported) report('round_done', Math.round((stars / 3) * 100));
        completeLevel(level.id, stars);
        if (soundEnabled) playSound('celebrate');
        triggerConfetti();
        setShowCelebration(true);
      } else if (!result.success) {
        if (soundEnabled) playSound('error');
        triggerShake();
        setFailureMessage('Oj! Där kan du inte gå. Prova en annan väg! 🤔');
        report('hint');
        setShowFailure(true);
      }
    },
    [executeMove, calculateStars, gameState.code.length, completeLevel, level?.id, soundEnabled, playSound, triggerShake, triggerConfetti]
  );

  const handleDirectionPlan = useCallback(
    (direction: Direction) => {
      if (soundEnabled) playSound('click');
      addDirection(direction);
    },
    [addDirection, soundEnabled, playSound]
  );

  const handleUndo = useCallback(() => {
    if (soundEnabled) playSound('click');
    removeLastDirection();
  }, [removeLastDirection, soundEnabled, playSound]);

  const handleRunCode = useCallback(async () => {
    if (soundEnabled) playSound('start');
    const result = await runCode();
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (result.reachedHome) return; // firas av effekten nedan

    if (soundEnabled) playSound('error');
    triggerShake();
    if (!result.success) {
      setFailureMessage(`Hoppsan! Pil nummer ${result.stepsUsed} gick in i något. Laga koden och prova igen! 💪`);
    } else if (goals.length > 0) {
      setFailureMessage('Koden tog slut! Kom ihåg att hämta allt i uppdraget innan du går hem. 🧺');
    } else {
      setFailureMessage('Koden tog slut innan hemmet. Lägg till fler pilar! ➕');
    }
    report('hint');
    setShowFailure(true);
  }, [runCode, goals.length, soundEnabled, playSound, triggerShake]);

  const handleStep = useCallback(() => {
    if (soundEnabled) playSound('move');
    const r = stepCode();
    if (r.reachedHome || !r.done) return;
    if (soundEnabled) playSound('error');
    triggerShake();
    if (!r.success) {
      setFailureMessage(`Pil nummer ${r.step} gick in i något. Laga den pilen! 🔧`);
    } else {
      setFailureMessage(goals.length > 0
        ? 'Koden tog slut! Kom ihåg att hämta allt i uppdraget först. 🧺'
        : 'Koden tog slut innan hemmet. Lägg till fler pilar! ➕');
    }
    report('hint');
    setShowFailure(true);
  }, [stepCode, goals.length, soundEnabled, playSound, triggerShake]);

  // Monitor for completion
  useEffect(() => {
    if (gameState.isComplete && gameState.currentLevel === level.id && !celebrated.current) {
      celebrated.current = true;
      const stars = calculateStars(gameState.code.length);
      setEarnedStars(stars);
      report('round_done', Math.round((stars / 3) * 100));
      completeLevel(level.id, stars);
      if (soundEnabled) playSound('celebrate');
      triggerConfetti();
      setShowCelebration(true);
    }
  }, [gameState.isComplete, gameState.code.length, calculateStars, completeLevel, level?.id, showCelebration, soundEnabled, playSound, triggerConfetti]);

  const handleReset = useCallback(() => {
    if (soundEnabled) playSound('click');
    resetGame();
    celebrated.current = false;
    setShowCelebration(false);
    setShowFailure(false);
    setShowHint(false);
    report('round_start');
    report('level', level.id);
  }, [resetGame, soundEnabled, playSound, level?.id]);

  const handleShowHint = useCallback(() => {
    if (soundEnabled) playSound('click');
    setShowHint(true);
    report('hint');
  }, [soundEnabled, playSound]);

  const hint = level ? getHint(level) : null;

  const handleNextLevel = useCallback(() => {
    if (soundEnabled) playSound('success');
    setShowCelebration(false);
    if (levelIndex < allLevels.length - 1) {
      navigate(`/level/${level.id + 1}`);
    } else {
      navigate('/map');
    }
  }, [navigate, level?.id, levelIndex, soundEnabled, playSound]);

  // Keyboard support
  const isGuided = level?.mode === 'guided';
  const isPlanOrMaster = level?.mode === 'plan' || level?.mode === 'master';
  const canMove = !gameState.isRunning && !gameState.isComplete && !showCelebration && !showFailure;

  useEffect(() => {
    if (!level) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!canMove) return;

      const keyMap: Record<string, Direction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };

      const direction = keyMap[e.key];
      if (direction) {
        e.preventDefault();
        if (isGuided) {
          handleDirectionGuided(direction);
        } else {
          handleDirectionPlan(direction);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [level, canMove, isGuided, handleDirectionGuided, handleDirectionPlan]);

  if (!level) return null;

  return (
    <div className={`min-h-dvh bg-gradient-to-b from-background to-secondary/20 p-4 md:p-6 ${shaking ? 'animate-shake' : ''}`}>
      <Confetti active={showConfetti} />
      
      <div className="max-w-5xl mx-auto space-y-4 md:space-y-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="min-w-0 flex-1"><LevelHeader
            level={level}
            earnedStars={getLevelStars(level.id)}
            onBack={() => navigate('/map')}
          /></div>
          <div className="flex gap-2">
            {hint && !showHint && (
              <Button
                onClick={handleShowHint}
                variant="outline"
                size="icon"
                className="rounded-xl"
                aria-label="Visa ledtråd"
                title="Visa ledtråd"
              >
                <Lightbulb className="w-5 h-5 text-accent" />
              </Button>
            )}
            <Button
              onClick={() => { if (soundEnabled) report('sound_off'); setSoundEnabled(!soundEnabled); }}
              variant="outline"
              size="icon"
              className="rounded-xl"
              aria-label={soundEnabled ? 'Stäng av ljud' : 'Slå på ljud'}
              title={soundEnabled ? 'Stäng av ljud' : 'Slå på ljud'}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Tutorial bubble */}
        <TutorialBubble
          levelId={level.id}
          mode={level.mode}
          character={progress.selectedCharacter}
        />

        <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center justify-center">
          {/* Game Grid */}
          <div className="min-w-0 max-w-full md:max-w-[48%]">
            <GameGrid
              grid={level.grid}
              characterPosition={gameState.characterPosition}
              homePosition={level.homePosition}
              character={progress.selectedCharacter}
              gridSize={level.gridSize}
              goals={goals}
              goalIndex={goalIndex}
            />
            {goals.length > 0 && (
              <p className="text-center mt-2 text-lg font-medium text-foreground">
                Uppdrag: {goals.map((g, i) => (
                  <span key={i} className={i < goalIndex ? 'opacity-40 line-through' : ''}>
                    {i > 0 && ' → '}{g.emoji} {g.label}
                  </span>
                ))} → 🏠
              </p>
            )}
          </div>

          {/* Controls Panel */}
          <div className="space-y-4 w-full min-w-0 max-w-md">
            {/* Code Display */}
            <CodeDisplay
              code={gameState.code}
              activeIndex={activeStep}
              onRemove={isPlanOrMaster && !gameState.isRunning && !gameState.isComplete ? (i) => { if (soundEnabled) playSound('click'); removeDirectionAt(i); } : undefined}
            />

            {/* Arrow Controls */}
            <div className="flex justify-center">
              <ArrowControls
                onDirection={isGuided ? handleDirectionGuided : handleDirectionPlan}
                disabled={gameState.isRunning || gameState.isComplete}
              />
            </div>

            {/* Undo + Game Controls */}
            <div className="space-y-3">
              {isPlanOrMaster && gameState.code.length > 0 && !gameState.isRunning && (
                <div className="flex justify-center">
                  <Button
                    onClick={handleUndo}
                    variant="outline"
                    className="text-base px-4 py-3 rounded-xl btn-bounce"
                  >
                    <Undo2 className="w-5 h-5 mr-2" />
                    Ångra sista
                  </Button>
                </div>
              )}
              {isPlanOrMaster && gameState.code.length > 0 && !gameState.isComplete && (
                <div className="flex justify-center">
                  <Button
                    onClick={handleStep}
                    disabled={gameState.isRunning}
                    variant="secondary"
                    className="text-lg px-6 py-6 rounded-xl touch-target btn-bounce"
                  >
                    <Footprints className="w-6 h-6 mr-2" />
                    {nextStep === 0 ? 'Ett steg i taget' : `Nästa steg (${nextStep + 1}/${gameState.code.length})`}
                  </Button>
                </div>
              )}
              <GameControls
                onRun={handleRunCode}
                onReset={handleReset}
                onClear={() => {
                  if (soundEnabled) playSound('click');
                  clearCode();
                }}
                canRun={gameState.code.length > 0 && !gameState.isComplete}
                canClear={gameState.code.length > 0}
                isRunning={gameState.isRunning}
                showRunButton={isPlanOrMaster}
              />
            </div>
          </div>
        </div>

        {/* Mode-specific hint */}
        <div className="text-center space-y-2">
          {showHint && hint && (
            <div className="bg-accent/20 border-2 border-accent/40 rounded-xl p-3 inline-block">
              <p className="text-foreground text-lg font-medium">{hint}</p>
            </div>
          )}
          {isGuided && (
            <p className="text-muted-foreground text-lg">
              ⌨️ Du kan också använda piltangenterna!
            </p>
          )}
          {isPlanOrMaster && (
            <p className="text-muted-foreground text-lg">
              💡 Lägg till pilar (eller använd tangentbordet), sedan tryck KÖR!
            </p>
          )}
        </div>
      </div>

      <CelebrationModal
        open={showCelebration}
        stars={earnedStars}
        levelName={level.name}
        onNextLevel={handleNextLevel}
        onRetry={handleReset}
        onClose={() => setShowCelebration(false)}
        hasNextLevel={levelIndex < allLevels.length - 1}
      />

      <FailureModal
        open={showFailure}
        onRetry={() => {
          setShowFailure(false);
          if (isGuided) handleReset();
          else rewind();
        }}
        onClose={() => setShowFailure(false)}
        message={failureMessage}
      />
    </div>
  );
}
