import { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Download,
  Lock,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LAB_SCREENS } from '../../data/portfolioData';
import { CV_DOWNLOADS } from '../../config/portfolioLinks';
import { AudioSettings, ScreenId } from '../../types/lab';

interface LabHUDProps {
  visitorName?: string;
  scrollIndex: number;
  maxUnlockedStop: number;
  lockHint?: string;
  onBlockedAdvance: () => void;
  onScrollIndexChange: (nextIndex: number) => void;
  onExitLab: () => void;
  targetedScreen: ScreenId | null;
  exploredScreens: Set<ScreenId>;
  pillarPaused: boolean;
  pillarSpeed: number;
  audioSettings: AudioSettings;
  pointerLocked: boolean;
  showTutorial: boolean;
  lowQuality: boolean;
  onTogglePillarPause: () => void;
  onChangePillarSpeed: (speed: number) => void;
  onToggleMute: () => void;
  onChangeMusicVolume: (val: number) => void;
  onChangeSfxVolume: (val: number) => void;
  onToggleLowQuality: () => void;
  onQuickOpenScreen: (id: ScreenId) => void;
  onOpenAdmin: () => void;
  onDismissTutorial: () => void;
  mobileMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  mobileFireTriggerRef: React.MutableRefObject<number>;
  mobileLookDeltaRef: React.MutableRefObject<{ dx: number; dy: number }>;
}

export function LabHUD({
  visitorName = '',
  scrollIndex,
  maxUnlockedStop,
  lockHint = '',
  onBlockedAdvance,
  onScrollIndexChange,
  onExitLab,
  targetedScreen,
  exploredScreens,
  pillarPaused,
  pillarSpeed,
  audioSettings,
  pointerLocked,
  showTutorial,
  lowQuality,
  onTogglePillarPause,
  onChangePillarSpeed,
  onToggleMute,
  onChangeMusicVolume,
  onChangeSfxVolume,
  onToggleLowQuality,
  onQuickOpenScreen,
  onOpenAdmin,
  onDismissTutorial,
  mobileMoveRef,
  mobileFireTriggerRef,
  mobileLookDeltaRef,
}: LabHUDProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lookTouchRef = useRef<{ x: number; y: number } | null>(null);

  const activeTarget = LAB_SCREENS.find((s) => s.id === targetedScreen) ?? null;
  const discoveryCount = exploredScreens.size;

  // Touch handlers for mobile virtual joystick
  const onJoyStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    joyOriginRef.current = { x: t.clientX, y: t.clientY };
  };
  const onJoyMove = (e: React.TouchEvent) => {
    if (!joyOriginRef.current) return;
    const t = e.touches[0];
    const maxR = 32;
    const dx = Math.max(-maxR, Math.min(maxR, t.clientX - joyOriginRef.current.x));
    const dy = Math.max(-maxR, Math.min(maxR, t.clientY - joyOriginRef.current.y));
    setJoyKnob({ x: dx, y: dy });
    mobileMoveRef.current = { x: dx / maxR, y: dy / maxR };
  };
  const onJoyEnd = () => {
    joyOriginRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    mobileMoveRef.current = { x: 0, y: 0 };
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Top-Left Persistent Brand & Discovery Progress HUD */}
      <div className="absolute top-4 left-4 pointer-events-auto space-y-2">
        <div className="px-4 py-2.5 bg-slate-950/75 backdrop-blur-md border border-cyan-400/45 neon-cyan-glow">
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-sm sm:text-base font-black tracking-[0.22em] text-white text-glow-cyan">
              TIYAS LAB
            </span>
            <span className="font-mono-tech text-[11px] px-2 py-0.5 border border-amber-400/50 bg-amber-500/15 text-amber-200">
              {discoveryCount}/{LAB_SCREENS.length}
            </span>
          </div>
          <p className="font-mono-tech text-[10px] tracking-[0.18em] text-cyan-200 mt-1">
            PORTFOLIO DISCOVERY: {discoveryCount}/{LAB_SCREENS.length}
          </p>
          <div className="w-44 h-1 bg-slate-900 mt-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-amber-300 transition-all duration-500"
              style={{ width: `${(discoveryCount / LAB_SCREENS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="hidden sm:block px-3 py-1.5 bg-slate-950/65 border border-cyan-500/25 font-mono-tech text-[9.5px] tracking-[0.16em] text-slate-300">
          {visitorName && (
            <p className="text-amber-300 mb-0.5">EXPLORER: {visitorName.toUpperCase()}</p>
          )}
          <p className="text-cyan-300">MISSION: EXPLORE TIYAS LAB</p>
          <p>OBJECTIVE: DISCOVER ALL EIGHT PORTFOLIO SECTIONS</p>
        </div>
      </div>

      {/* Top-Right Persistent Utility Bar (Audio, Controls, Quick Nav, CV, Admin) */}
      <div className="absolute top-4 right-4 pointer-events-auto flex flex-wrap justify-end items-center gap-2 max-w-[60vw]">
        <button
          type="button"
          onClick={() => setNavOpen((v) => !v)}
          className="px-2.5 py-2 bg-slate-950/75 hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-100 font-mono-tech text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          title="Quick-access portfolio menu"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden md:inline">SCREENS</span>
        </button>

        <a
          href={CV_DOWNLOADS.pdfPath}
          download={CV_DOWNLOADS.pdfFilename}
          className="px-2.5 py-2 bg-slate-950/75 hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-100 font-mono-tech text-[10px] uppercase tracking-wider flex items-center gap-1.5"
          title="Download CV PDF"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CV PDF</span>
        </a>

        <a
          href={CV_DOWNLOADS.jpgPath}
          download={CV_DOWNLOADS.jpgFilename}
          className="hidden sm:flex px-2.5 py-2 bg-slate-950/75 hover:bg-amber-500/20 border border-amber-400/45 text-amber-200 font-mono-tech text-[10px] uppercase tracking-wider items-center gap-1.5"
          title="Download CV JPG"
        >
          <Download className="w-3.5 h-3.5" />
          <span>JPG</span>
        </a>

        <button
          type="button"
          onClick={onToggleMute}
          className="p-2 bg-slate-950/75 hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 cursor-pointer"
          title={audioSettings.muted ? 'Unmute audio' : 'Mute audio'}
        >
          {audioSettings.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setControlsOpen((v) => !v)}
          className="p-2 bg-slate-950/75 hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 cursor-pointer"
          title="Lab & Audio Controls"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="p-2 bg-slate-950/75 hover:bg-amber-500/20 border border-amber-400/45 text-amber-300 cursor-pointer"
          title="Secure Admin Access"
        >
          <Lock className="w-4 h-4" />
        </button>
      </div>

      {/* Expandable Lab Controls Drawer (Pillar Rotation Speed, Audio Volumes, Graphics Quality) */}
      {controlsOpen && (
        <div className="absolute top-16 right-4 pointer-events-auto w-72 p-4 bg-slate-950/92 backdrop-blur-xl border border-cyan-400/50 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-display text-xs tracking-[0.18em] text-cyan-300 uppercase">
              LAB SYSTEMS
            </span>
            <button
              type="button"
              onClick={() => setControlsOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Central Pillar Rotation Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] text-slate-300 uppercase">
                Central Pillar Rotation
              </span>
              <button
                type="button"
                onClick={onTogglePillarPause}
                className="px-2 py-1 border border-cyan-400/50 bg-cyan-500/15 text-cyan-200 font-mono-tech text-[10px] flex items-center gap-1 cursor-pointer"
              >
                {pillarPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {pillarPaused ? 'RESUME' : 'PAUSE'}
              </button>
            </div>
            <label className="flex items-center justify-between text-[10px] font-mono-tech text-slate-400">
              <span>SPEED</span>
              <span>{pillarSpeed.toFixed(1)}x</span>
            </label>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={pillarSpeed}
              onChange={(e) => onChangePillarSpeed(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* Audio Channel Volumes */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="flex items-center justify-between text-[10px] font-mono-tech text-slate-300">
              <span>AMBIENT MUSIC</span>
              <span>{Math.round(audioSettings.musicVolume * 100)}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.musicVolume}
              onChange={(e) => onChangeMusicVolume(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />

            <label className="flex items-center justify-between text-[10px] font-mono-tech text-slate-300 pt-1">
              <span>SOUND EFFECTS</span>
              <span>{Math.round(audioSettings.sfxVolume * 100)}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.sfxVolume}
              onChange={(e) => onChangeSfxVolume(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          {/* Adaptive Quality Toggle */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <span className="font-mono-tech text-[10px] text-slate-300 uppercase">
              Graphics Quality
            </span>
            <button
              type="button"
              onClick={onToggleLowQuality}
              className="px-2.5 py-1 border border-slate-600 hover:border-cyan-400 text-[10px] font-mono-tech text-cyan-200 cursor-pointer"
            >
              {lowQuality ? 'OPTIMIZED' : 'HIGH'}
            </button>
          </div>
        </div>
      )}

      {/* Accessible Quick-Navigation Screen Menu (fallback / fast exploration) */}
      {navOpen && (
        <div className="absolute top-16 right-4 sm:right-20 pointer-events-auto w-64 p-3 bg-slate-950/92 backdrop-blur-xl border border-cyan-400/50 space-y-1.5">
          <div className="flex items-center justify-between px-1 pb-1.5 border-b border-slate-800">
            <span className="font-display text-[11px] tracking-[0.16em] text-cyan-300">
              DOORS ({LAB_SCREENS.length})
            </span>
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {LAB_SCREENS.map((s) => {
            const done = exploredScreens.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setNavOpen(false);
                  onQuickOpenScreen(s.id);
                }}
                className="w-full px-2.5 py-2 text-left hover:bg-cyan-500/15 border border-transparent hover:border-cyan-400/40 flex items-center justify-between text-xs font-mono-tech cursor-pointer transition-colors"
              >
                <span className="text-slate-100">
                  <span style={{ color: s.accent }}>{s.number}</span> {s.shortTitle}
                </span>
                <span className={`text-[9px] ${done ? 'text-amber-300' : 'text-slate-500'}`}>
                  {done ? 'EXPLORED' : `${s.angleDeg}°`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Center Targeting Reticle (clean minimal crosshair so 100% of the 3D screen stays readable!) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <div
          className={`transition-all duration-150 ${
            activeTarget ? 'scale-125' : 'scale-100 opacity-65'
          }`}
        >
          <Crosshair
            className="w-7 h-7"
            style={{
              color: activeTarget ? activeTarget.accent : '#67e8f9',
              filter: activeTarget ? `drop-shadow(0 0 8px ${activeTarget.accent})` : 'none',
            }}
          />
        </div>
      </div>

      {/* Bottom Scroll Exploration Bar (Must break current screen to unlock next door → Exit Door) */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center gap-2">
        {activeTarget && !lockHint && (
          <div
            className="px-4 py-1 bg-slate-950/88 backdrop-blur-md border text-center"
            style={{
              borderColor: `${activeTarget.accent}aa`,
              boxShadow: `0 0 14px ${activeTarget.accent}44`,
            }}
          >
            <p className="font-mono-tech text-[10px] tracking-[0.18em] uppercase" style={{ color: activeTarget.accent }}>
              TARGET LOCKED · {activeTarget.number} {activeTarget.title} — <span className="text-amber-300">CLICK TO FIRE</span>
            </p>
          </div>
        )}
        {lockHint && (
          <div className="px-4 py-1.5 bg-amber-950/90 border border-amber-400 text-amber-200 font-mono-tech text-[10px] tracking-wider uppercase animate-pulse">
            {lockHint}
          </div>
        )}
        <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/82 backdrop-blur-md border border-cyan-400/45 neon-cyan-glow">
          <button
            type="button"
            disabled={scrollIndex === 0}
            onClick={() => onScrollIndexChange(Math.max(0, scrollIndex - 1))}
            className="p-1.5 border border-cyan-400/35 hover:bg-cyan-500/20 text-cyan-200 cursor-pointer disabled:opacity-35"
            title="Previous door (Scroll Up)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {scrollIndex >= LAB_SCREENS.length ? (
            <button
              type="button"
              onClick={onExitLab}
              className="px-4 py-1 text-center min-w-[180px] sm:min-w-[230px] border border-amber-400/80 bg-amber-500/20 hover:bg-amber-500/35 transition-colors cursor-pointer"
            >
              <p className="font-mono-tech text-[9.5px] tracking-[0.2em] text-amber-300 uppercase">
                THANKS FOR EXPLORING
              </p>
              <p className="font-display text-xs sm:text-sm font-bold tracking-[0.16em] text-white">
                CLICK TO EXIT LAB →
              </p>
            </button>
          ) : (
            <div className="px-3 text-center min-w-[170px] sm:min-w-[220px]">
              <p className="font-mono-tech text-[9.5px] tracking-[0.2em] text-cyan-300 uppercase">
                DOOR {LAB_SCREENS[scrollIndex].number}/0{LAB_SCREENS.length} ·{' '}
                {scrollIndex < maxUnlockedStop ? 'UNLOCKED ✓' : 'BREAK SCREEN FIRST'}
              </p>
              <p className="font-display text-xs sm:text-sm font-bold tracking-[0.14em] text-white">
                {LAB_SCREENS[scrollIndex].title}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const next = Math.min(LAB_SCREENS.length, scrollIndex + 1);
              if (next > maxUnlockedStop) {
                onBlockedAdvance();
                return;
              }
              onScrollIndexChange(next);
            }}
            className={`p-1.5 border cursor-pointer transition-colors ${
              scrollIndex < maxUnlockedStop
                ? 'border-cyan-400/60 hover:bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 text-slate-500'
            }`}
            title={
              scrollIndex < maxUnlockedStop
                ? 'Next door (Scroll Down)'
                : 'Break the current screen with your gun to unlock the next door'
            }
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {showTutorial && (
          <div className="hidden md:flex items-center gap-4 px-4 py-1.5 bg-slate-950/75 border border-cyan-500/25 font-mono-tech text-[10px] tracking-wider text-slate-300">
            <span><strong className="text-cyan-300">SCROLL / W·S</strong> Next Door → Exit</span>
            <span><strong className="text-amber-300">CLICK SCREEN</strong> Fire Gun &amp; Breach</span>
            <span><strong className="text-cyan-300">DRAG</strong> Look Around</span>
            <button
              type="button"
              onClick={onDismissTutorial}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss controls hint"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls: Virtual Joystick + Touch Look Pad + Fire Button */}
      <div className="md:hidden fixed bottom-5 left-5 pointer-events-auto">
        <div
          onTouchStart={onJoyStart}
          onTouchMove={onJoyMove}
          onTouchEnd={onJoyEnd}
          className="w-24 h-24 rounded-full border border-cyan-400/50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center touch-none"
        >
          <div
            className="w-10 h-10 rounded-full bg-cyan-400/40 border border-cyan-200"
            style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
          />
        </div>
      </div>

      <div className="md:hidden fixed bottom-5 right-5 pointer-events-auto flex flex-col items-end gap-3">
        <div
          onTouchStart={(e) => {
            const t = e.touches[0];
            lookTouchRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchMove={(e) => {
            if (!lookTouchRef.current) return;
            const t = e.touches[0];
            mobileLookDeltaRef.current.dx += t.clientX - lookTouchRef.current.x;
            mobileLookDeltaRef.current.dy += t.clientY - lookTouchRef.current.y;
            lookTouchRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={() => {
            lookTouchRef.current = null;
          }}
          className="px-3 py-2 border border-slate-600/60 bg-slate-950/45 text-[9px] font-mono-tech text-slate-300 uppercase touch-none"
        >
          Swipe to Look
        </div>
        <button
          type="button"
          onClick={() => {
            mobileFireTriggerRef.current += 1;
          }}
          className="px-5 py-3 rounded-full border-2 border-cyan-300 bg-cyan-500/25 text-white font-display text-xs tracking-widest uppercase neon-cyan-glow"
        >
          {activeTarget ? `BREACH ${activeTarget.number}` : 'INTERACT'}
        </button>
      </div>
    </div>
  );
}
