import { useCallback, useEffect, useRef, useState } from 'react';
import { LAB_SCREENS } from './data/portfolioData';
import { AppStage, AudioSettings, ProjectileData, ScreenId } from './types/lab';
import { soundEngine } from './audio/soundEngine';
import { getDisclosedDeviceInfo } from './utils/deviceInfo';
import { StartScreen } from './components/ui/StartScreen';
import { IntroVideoStage } from './components/ui/IntroVideoStage';
import { NameGateOverlay } from './components/ui/NameGateOverlay';
import { LabScene } from './components/3d/LabScene';
import { LabHUD } from './components/ui/LabHUD';
import { PortfolioReveal } from './components/ui/PortfolioReveal';
import { AdminPortal } from './components/ui/AdminPortal';
import { WebGLErrorBoundary, WebGLFallback } from './components/ui/WebGLFallback';

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [stage, setStage] = useState<AppStage>(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
      return 'admin';
    }
    return 'start';
  });

  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [lowQuality, setLowQuality] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  // Core Laboratory State
  const [visitorName, setVisitorName] = useState('');
  const [pillarPaused, setPillarPaused] = useState(false);
  const [pillarSpeed, setPillarSpeed] = useState(1.0);
  const [scrollIndex, setScrollIndex] = useState(0); // 0..7 doors, 8 = Final Exit Door
  const [lockHint, setLockHint] = useState('');
  const [exitDoorTargeted, setExitDoorTargeted] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [firePulseCount, setFirePulseCount] = useState(0);
  const [targetedScreen, setTargetedScreen] = useState<ScreenId | null>(null);
  const [exploredScreens, setExploredScreens] = useState<Set<ScreenId>>(() => new Set());
  const [breakingScreen, setBreakingScreen] = useState<ScreenId | null>(null);
  const [activeRevealScreen, setActiveRevealScreen] = useState<ScreenId | null>(null);
  const [projectiles, setProjectiles] = useState<ProjectileData[]>([]);
  const [energyFlash, setEnergyFlash] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [skipAnimation, setSkipAnimation] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Audio Settings State
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    muted: false,
    musicVolume: 0.35,
    sfxVolume: 0.65,
  });

  const projectileSeqRef = useRef(1);
  const mobileMoveRef = useRef({ x: 0, y: 0 });
  const mobileFireTriggerRef = useRef(0);
  const mobileLookDeltaRef = useRef({ dx: 0, dy: 0 });

  // Sync audio settings to engine
  useEffect(() => {
    soundEngine.setMuted(audioSettings.muted);
    soundEngine.setMusicVolume(audioSettings.musicVolume);
    soundEngine.setSfxVolume(audioSettings.sfxVolume);
  }, [audioSettings]);

  // Transition from loading screen to Stage Two Welcome scene
  useEffect(() => {
    if (stage !== 'loading') return;
    const t = window.setTimeout(() => {
      setStage('welcome');
    }, 1250);
    return () => window.clearTimeout(t);
  }, [stage]);

  // Start ambient audio once entering the lab (never before START click!)
  useEffect(() => {
    if (stage === 'lab') {
      soundEngine.startAmbience();
    }
  }, [stage]);

  const handleStartClick = useCallback(() => {
    setStage('fullscreen');
  }, []);

  const handleEnterFullscreen = useCallback(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    setStage('welcome');
  }, []);

  const handleContinueWithoutFullscreen = useCallback(() => {
    setStage('welcome');
  }, []);

  const handleNameGateSubmit = useCallback((name: string) => {
    setVisitorName(name);
    // Log EVERY visitor immediately to the secure backend, even if they don't send a message
    const deviceInfo = getDisclosedDeviceInfo();
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: name, ...deviceInfo }),
    }).catch(() => {
      // Safe no-op if backend is offline in static preview
    });
  }, []);

  const handleEnterLab = useCallback(() => {
    setIsExiting(false);
    setExitDoorTargeted(false);
    setVisitorName('');
    setScrollIndex(0);
    setStage('lab');
  }, []);

  const handleExitLab = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    soundEngine.playWelcomeTransition();
    window.setTimeout(() => {
      setIsExiting(false);
      setExitDoorTargeted(false);
      setVisitorName('');
      setScrollIndex(0);
      setActiveRevealScreen(null);
      setBreakingScreen(null);
      setStage('start');
    }, 950);
  }, [isExiting]);

  // Trigger energy projectile toward targeted stationary screen
  const handleFireScreen = useCallback(
    (
      screenId: ScreenId,
      start: [number, number, number],
      target: [number, number, number]
    ) => {
      if (activeRevealScreen || breakingScreen) return;
      const screen = LAB_SCREENS.find((s) => s.id === screenId);
      if (!screen) return;

      if (skipAnimation) {
        soundEngine.playReveal();
        setExploredScreens((prev) => new Set(prev).add(screenId));
        setActiveRevealScreen(screenId);
        return;
      }

      soundEngine.playEnergyFire();
      setFirePulseCount((c) => c + 1);
      setEnergyFlash(true);
      window.setTimeout(() => setEnergyFlash(false), 110);

      const id = projectileSeqRef.current++;
      setProjectiles((prev) => [
        ...prev,
        {
          id,
          start,
          target,
          screenId,
          color: screen.accent,
          secondaryColor: screen.secondaryAccent,
          createdAt: Date.now(),
        },
      ]);
    },
    [activeRevealScreen, breakingScreen, skipAnimation]
  );

  // When energy projectile impacts the selected screen
  const handleProjectileImpact = useCallback((projectile: ProjectileData) => {
    setProjectiles((prev) => prev.filter((p) => p.id !== projectile.id));
    soundEngine.playScreenImpact();
    soundEngine.playFragmentation();

    // Shake + fragment ONLY this selected screen
    setBreakingScreen(projectile.screenId);
    setExploredScreens((prev) => new Set(prev).add(projectile.screenId));

    // Reveal the large 75-85% holographic portfolio interface
    window.setTimeout(() => {
      soundEngine.playReveal();
      setActiveRevealScreen(projectile.screenId);
    }, 620);
  }, []);

  // Sequential unlock: cannot advance past Door N until Screen N has been broken/explored!
  const maxUnlockedStop = (() => {
    let stop = 0;
    while (stop < LAB_SCREENS.length && exploredScreens.has(LAB_SCREENS[stop].id)) {
      stop += 1;
    }
    return stop;
  })();

  const handleBlockedAdvance = useCallback(() => {
    const active = LAB_SCREENS[scrollIndex];
    if (!active) return;
    setLockHint(`FIRE AT SCREEN ${active.number} (${active.title}) TO UNLOCK NEXT DOOR`);
    soundEngine.playTargetLock();
    window.setTimeout(() => setLockHint(''), 2200);
  }, [scrollIndex]);

  const handleQuickOpenScreen = useCallback((screenId: ScreenId) => {
    const idx = LAB_SCREENS.findIndex((s) => s.id === screenId);
    if (idx !== -1 && idx <= maxUnlockedStop) {
      setScrollIndex(idx);
    }
    soundEngine.playReveal();
    setExploredScreens((prev) => new Set(prev).add(screenId));
    setActiveRevealScreen(screenId);
  }, [maxUnlockedStop]);

  const handleReturnToLab = useCallback(() => {
    soundEngine.playReturn();
    setActiveRevealScreen(null);
    setBreakingScreen(null);
  }, []);

  const handleNextDoor = useCallback(() => {
    soundEngine.playReturn();
    setActiveRevealScreen(null);
    setBreakingScreen(null);
    setScrollIndex((prev) => Math.min(LAB_SCREENS.length, prev + 1));
  }, []);

  const handleOpenAdmin = useCallback(() => {
    window.history.pushState({}, '', '/admin');
    setStage('admin');
  }, []);

  const handleBackFromAdmin = useCallback(() => {
    window.history.pushState({}, '', '/');
    setStage('lab');
  }, []);

  if (stage === 'admin') {
    return <AdminPortal onBackToLab={handleBackFromAdmin} />;
  }

  return (
    <div className="relative w-full h-full bg-[#02050a] overflow-hidden">
      {/* Stage One: Black START screen, Fullscreen Recommendation, Loading */}
      {(stage === 'start' || stage === 'fullscreen' || stage === 'loading') && (
        <StartScreen
          stage={stage}
          onStartClick={handleStartClick}
          onEnterFullscreen={handleEnterFullscreen}
          onContinueWithoutFullscreen={handleContinueWithoutFullscreen}
        />
      )}

      {/* Stage Two: Uploaded Portfolio Intro Video -> LET'S GO > appears when finished */}
      {stage === 'welcome' && <IntroVideoStage onEnterLab={handleEnterLab} />}

      {/* Stage Three+: Circular 3D Laboratory with Independent Pillar & 8 Stationary Wall Screens */}
      {stage === 'lab' && (
        <WebGLErrorBoundary
          fallback={
            <WebGLFallback
              onSelectScreen={handleQuickOpenScreen}
              onOpenAdmin={handleOpenAdmin}
              exploredScreens={exploredScreens}
            />
          }
        >
          {webglSupported ? (
            <>
              <LabScene
                pillarPaused={pillarPaused}
                pillarSpeed={pillarSpeed}
                scrollIndex={scrollIndex}
                maxUnlockedStop={maxUnlockedStop}
                onBlockedAdvance={handleBlockedAdvance}
                onScrollIndexChange={setScrollIndex}
                targetedScreen={targetedScreen}
                exitDoorTargeted={exitDoorTargeted}
                isExiting={isExiting}
                nameGateLocked={!visitorName}
                exploredScreens={exploredScreens}
                breakingScreen={breakingScreen}
                projectiles={projectiles}
                firePulseCount={firePulseCount}
                controllerEnabled={Boolean(visitorName) && !activeRevealScreen && !breakingScreen && !isExiting}
                dimmed={Boolean(activeRevealScreen)}
                lowQuality={lowQuality}
                onTargetChange={setTargetedScreen}
                onExitDoorTargetChange={setExitDoorTargeted}
                onFireScreen={handleFireScreen}
                onExitLab={handleExitLab}
                onProjectileImpact={handleProjectileImpact}
                onPointerLockChange={setPointerLocked}
                mobileMoveRef={mobileMoveRef}
                mobileFireTriggerRef={mobileFireTriggerRef}
                mobileLookDeltaRef={mobileLookDeltaRef}
              />

              {/* Mandatory "PUT YOUR NAME TO PROCEED" floating gate over the central pillar & Entry Door */}
              {!visitorName && !activeRevealScreen && (
                <NameGateOverlay onSubmitName={handleNameGateSubmit} />
              )}

              {/* Smooth fade-out when exiting through the Entering/Exit Airlock Door */}
              {isExiting && (
                <div className="fixed inset-0 z-50 bg-[#020611] animate-pulse pointer-events-none transition-opacity duration-700 opacity-85" />
              )}

              {/* Brief cyan/gold energy flash on valid fire */}
              {energyFlash && (
                <div className="fixed inset-0 z-30 pointer-events-none bg-cyan-300/20 mix-blend-screen" />
              )}

              {/* Persistent Gaming HUD (unlocks after entering name) */}
              {visitorName && !activeRevealScreen && (
                <LabHUD
                  visitorName={visitorName}
                  scrollIndex={scrollIndex}
                  maxUnlockedStop={maxUnlockedStop}
                  lockHint={lockHint}
                  onBlockedAdvance={handleBlockedAdvance}
                  onScrollIndexChange={setScrollIndex}
                  onExitLab={handleExitLab}
                  targetedScreen={targetedScreen}
                  exploredScreens={exploredScreens}
                  pillarPaused={pillarPaused}
                  pillarSpeed={pillarSpeed}
                  audioSettings={audioSettings}
                  pointerLocked={pointerLocked}
                  showTutorial={showTutorial}
                  lowQuality={lowQuality}
                  onTogglePillarPause={() => setPillarPaused((p) => !p)}
                  onChangePillarSpeed={setPillarSpeed}
                  onToggleMute={() =>
                    setAudioSettings((s) => ({ ...s, muted: !s.muted }))
                  }
                  onChangeMusicVolume={(val) =>
                    setAudioSettings((s) => ({ ...s, musicVolume: val }))
                  }
                  onChangeSfxVolume={(val) =>
                    setAudioSettings((s) => ({ ...s, sfxVolume: val }))
                  }
                  onToggleLowQuality={() => setLowQuality((q) => !q)}
                  onQuickOpenScreen={handleQuickOpenScreen}
                  onOpenAdmin={handleOpenAdmin}
                  onDismissTutorial={() => setShowTutorial(false)}
                  mobileMoveRef={mobileMoveRef}
                  mobileFireTriggerRef={mobileFireTriggerRef}
                  mobileLookDeltaRef={mobileLookDeltaRef}
                />
              )}
            </>
          ) : (
            <WebGLFallback
              onSelectScreen={handleQuickOpenScreen}
              onOpenAdmin={handleOpenAdmin}
              exploredScreens={exploredScreens}
            />
          )}

          {/* Large 75-85% Holographic Portfolio Reveal Panel */}
          <PortfolioReveal
            activeScreen={activeRevealScreen}
            visitorName={visitorName}
            skipAnimation={skipAnimation}
            isLastScreen={activeRevealScreen === LAB_SCREENS[LAB_SCREENS.length - 1].id}
            onReturnToLab={handleReturnToLab}
            onNextDoor={handleNextDoor}
            onToggleSkipAnimation={() => setSkipAnimation((v) => !v)}
          />
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
