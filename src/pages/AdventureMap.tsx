import { useNavigate } from 'react-router-dom';
import { allLevels } from '@/data/levels';
import { useGameProgress } from '@/hooks/useGameProgress';
import { Star, Lock, Trophy, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { getActiveProfile } from '@/lib/profiles';
import { CHARACTER_EMOJIS } from '@/types/game';

export default function AdventureMap() {
  const navigate = useNavigate();
  const { progress, getLevelStars, isLevelUnlocked } = useGameProgress();

  const player = getActiveProfile();
  const totalStars = Object.values(progress.levelStars).reduce((a, b) => a + b, 0);
  const maxStars = allLevels.length * 3;
  const hasCompletedPhase1 = totalStars >= 9; // At least 3 levels with 3 stars each

  return (
    <div className="min-h-dvh bg-gradient-to-b from-background via-secondary/10 to-background p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header (on a phone it starts below Skolappar's Kotten in the top-left corner) */}
        <div className="text-center space-y-4 pt-[72px] sm:pt-0">
          <h1 className="text-4xl md:text-5xl font-bold text-primary">
            🎮 Kodäventyret
          </h1>
          <p className="text-xl text-muted-foreground">
            Lär dig programmera genom att guida karaktären hem!
          </p>
          
          {player && (
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span className="min-w-0 max-w-full break-words text-2xl font-bold text-foreground">
                Hej {player.name}! {CHARACTER_EMOJIS[progress.selectedCharacter]}
              </span>
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => navigate('/')}>
                Byt spelare
              </Button>
            </div>
          )}

          {/* Total Stars */}
          <div className="inline-flex items-center gap-2 bg-card px-6 py-3 rounded-full shadow-md">
            <Trophy className="w-6 h-6 text-game-coin" />
            <span className="text-xl font-bold text-foreground">
              {totalStars} / {maxStars}
            </span>
            <Star className="w-6 h-6 fill-game-coin text-game-coin" />
          </div>
        </div>

        {/* Phase 1: Arrow Code Adventure - First */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-foreground text-center">
            🎯 Fas 1: Pilkod-äventyret
          </h2>

          {/* Guided Levels */}
          <LevelSection
            title="🌱 Nivå 1–4: Första stegen"
            description="Guidat läge - lär dig grunderna!"
            levels={allLevels.slice(0, 4)}
            getLevelStars={getLevelStars}
            isLevelUnlocked={isLevelUnlocked}
            onSelectLevel={(id) => navigate(`/level/${id}`)}
          />

          {/* Plan Levels */}
          <LevelSection
            title="🧠 Nivå 5–8: Tänk först!"
            description="Planera din kod innan du kör!"
            levels={allLevels.slice(4, 8)}
            getLevelStars={getLevelStars}
            isLevelUnlocked={isLevelUnlocked}
            onSelectLevel={(id) => navigate(`/level/${id}`)}
          />

          {/* Master Levels */}
          <LevelSection
            title="🏆 Nivå 9–10: Mästarbanor"
            description="Hinder, mynt och utmaningar!"
            levels={allLevels.slice(8, 10)}
            getLevelStars={getLevelStars}
            isLevelUnlocked={isLevelUnlocked}
            onSelectLevel={(id) => navigate(`/level/${id}`)}
          />

          <LevelSection
            title="🌳 Nivå 11-14: Skogens hjälpare"
            description="Hämta saker och hälsa på vänner på vägen hem!"
            levels={allLevels.slice(10, 14)}
            getLevelStars={getLevelStars}
            isLevelUnlocked={isLevelUnlocked}
            onSelectLevel={(id) => navigate(`/level/${id}`)}
          />

          <LevelSection
            title="🔧 Nivå 15-18: Robots verkstad"
            description="Robotens kod är trasig – kan du laga den?"
            levels={allLevels.slice(14, 18)}
            getLevelStars={getLevelStars}
            isLevelUnlocked={isLevelUnlocked}
            onSelectLevel={(id) => navigate(`/level/${id}`)}
          />
        </div>

        {/* Phase 2: Scratch Programming - Locked until 9 stars */}
        {hasCompletedPhase1 ? (
          <div className="bg-secondary/20 rounded-2xl p-6 shadow-lg border-2 border-secondary animate-scale-in">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="text-5xl">✨</div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl md:text-2xl font-bold text-foreground flex items-center flex-wrap gap-2">
                  <Sparkles className="w-6 h-6 text-secondary-foreground" />
                  Fas 2: Blockprogrammering
                  <span className="text-sm bg-success text-success-foreground px-2 py-1 rounded-full">UPPLÅST!</span>
                </h2>
                <p className="text-muted-foreground mt-1">
                  Skapa egna program med block! Flytta, hoppa och upprepa.
                </p>
                <Button
                  onClick={() => navigate('/scratch')}
                  className="max-w-full whitespace-normal px-4 mt-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                  size="lg"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Öppna blockprogrammering
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-muted/50 rounded-2xl p-6 shadow-lg border-2 border-muted">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="text-5xl opacity-50">🔒</div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl md:text-2xl font-bold text-muted-foreground flex items-center flex-wrap gap-2">
                  <Lock className="w-6 h-6" />
                  Fas 2: Blockprogrammering
                </h2>
                <p className="text-muted-foreground mt-1">
                  Skapa egna program med block! Flytta, hoppa och upprepa.
                </p>
                
                {/* Progress indicator */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Star className="w-4 h-4 fill-game-coin text-game-coin" />
                    <span>Samla <strong className="text-foreground">{9 - totalStars}</strong> stjärnor till för att låsa upp!</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-game-coin h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((totalStars / 9) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground text-right">{totalStars}/9 stjärnor</p>
                </div>

                <Button
                  disabled
                  className="mt-4 bg-muted text-muted-foreground rounded-xl cursor-not-allowed"
                  size="lg"
                >
                  <Lock className="w-5 h-5 mr-2" />
                  Låst
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="text-muted-foreground"
          >
            ← Tillbaka till start
          </Button>
        </div>
      </div>
    </div>
  );
}

interface LevelSectionProps {
  title: string;
  description: string;
  levels: typeof allLevels;
  getLevelStars: (id: number) => number;
  isLevelUnlocked: (id: number) => boolean;
  onSelectLevel: (id: number) => void;
}

function LevelSection({
  title,
  description,
  levels,
  getLevelStars,
  isLevelUnlocked,
  onSelectLevel,
}: LevelSectionProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {levels.map((level) => {
          const unlocked = isLevelUnlocked(level.id);
          const stars = getLevelStars(level.id);

          return (
            <button
              key={level.id}
              onClick={() => unlocked && onSelectLevel(level.id)}
              disabled={!unlocked}
              className={cn(
                'relative p-6 rounded-2xl transition-all btn-bounce touch-target',
                'border-2 text-left',
                unlocked
                  ? 'bg-card border-primary/30 hover:border-primary hover:shadow-lg cursor-pointer'
                  : 'bg-muted border-border cursor-not-allowed opacity-60'
              )}
            >
              {/* Lock icon for locked levels */}
              {!unlocked && (
                <div className="absolute top-3 right-3">
                  <Lock className="w-6 h-6 text-muted-foreground" />
                </div>
              )}

              {/* Level number */}
              <div className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold mb-3',
                unlocked ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'
              )}>
                {level.id}
              </div>

              {/* Level info */}
              <h3 className="text-lg font-bold text-foreground mb-1">
                {level.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {level.description}
              </p>

              {/* Stars */}
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <Star
                    key={i}
                    className={cn(
                      'w-5 h-5',
                      i <= stars ? 'fill-game-coin text-game-coin' : 'text-muted'
                    )}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}