import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Monitor, ShieldCheck, Zap } from 'lucide-react';
import { AppStage } from '../../types/lab';
import { soundEngine } from '../../audio/soundEngine';

interface StartScreenProps {
  stage: AppStage;
  onStartClick: () => void;
  onEnterFullscreen: () => void;
  onContinueWithoutFullscreen: () => void;
}

export function StartScreen({
  stage,
  onStartClick,
  onEnterFullscreen,
  onContinueWithoutFullscreen,
}: StartScreenProps) {
  const [loadProgress, setLoadProgress] = useState(0);

  // Press any key to begin on Stage One
  useEffect(() => {
    if (stage !== 'start') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      soundEngine.unlock();
      soundEngine.playStart();
      onStartClick();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, onStartClick]);

  // Smooth loading animation progress
  useEffect(() => {
    if (stage !== 'loading') return;
    setLoadProgress(0);
    const id = window.setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return prev + 4;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [stage]);

  // Subtle floating particles for the black opening screen
  const particles = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 37) % 100}%`,
    top: `${(i * 53) % 100}%`,
    size: i % 3 === 0 ? 3 : 2,
    duration: 4 + (i % 5) * 1.2,
    delay: (i % 4) * 0.6,
    color: i % 4 === 0 ? '#f5b942' : '#00f0ff',
  }));

  return (
    <div className="fixed inset-0 z-50 bg-[#010308] overflow-hidden flex items-center justify-center">
      {/* Faint technical grid */}
      <div className="absolute inset-0 tech-grid opacity-45 pointer-events-none" />
      <div className="absolute inset-0 holo-scanlines pointer-events-none" />

      {/* Radial electric-blue atmospheric glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.14) 0%, rgba(2, 6, 18, 0.65) 45%, #010308 82%)',
        }}
      />

      {/* Floating ambient particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
            }}
            animate={{
              y: [0, -28, 0],
              opacity: [0.2, 0.85, 0.2],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {stage === 'start' && (
          <motion.div
            key="start-stage"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex flex-col items-center text-center px-6"
          >
            {/* Brand micro header */}
            <div className="font-mono-tech text-[11px] tracking-[0.42em] text-cyan-300/75 uppercase mb-8 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-electric" />
              <span>SYSTEM READY // TIYAS LAB v1.0</span>
            </div>

            {/* Large metallic futuristic START button */}
            <motion.button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playStart();
                onStartClick();
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="group relative px-16 py-7 rounded-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              style={{
                background:
                  'linear-gradient(145deg, rgba(15, 23, 42, 0.72), rgba(2, 6, 23, 0.55))',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid #00f0ff',
                boxShadow:
                  '0 0 28px rgba(0, 240, 255, 0.38), 0 0 65px rgba(0, 140, 255, 0.16), inset 0 0 24px rgba(0, 240, 255, 0.18)',
              }}
            >
              {/* Metallic outer frame corners */}
              <span className="absolute -top-1.5 -left-1.5 w-4 h-4 border-t-2 border-l-2 border-cyan-300" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 border-t-2 border-r-2 border-cyan-300" />
              <span className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-b-2 border-l-2 border-cyan-300" />
              <span className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-b-2 border-r-2 border-cyan-300" />

              {/* Subtle electric shimmer sweep */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />

              <span className="font-display text-3xl sm:text-5xl font-black tracking-[0.28em] text-white text-glow-cyan pl-[0.28em]">
                START
              </span>
            </motion.button>

            <div className="mt-10 space-y-2.5">
              <p className="font-mono-tech text-xs sm:text-sm tracking-[0.3em] text-cyan-200/85 animate-electric">
                PRESS ANY KEY TO BEGIN
              </p>
              <p className="font-display text-xs tracking-[0.36em] text-amber-300/85">
                ENTER THE LAB
              </p>
            </div>
          </motion.div>
        )}

        {stage === 'fullscreen' && (
          <motion.div
            key="fullscreen-stage"
            initial={{ opacity: 0.9, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 max-w-lg w-full mx-4 p-8 border border-cyan-400/50 bg-slate-950/90 backdrop-blur-xl neon-cyan-glow text-center"
          >
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-cyan-400/60 bg-cyan-500/10 flex items-center justify-center">
              <Maximize2 className="w-6 h-6 text-cyan-300" />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.16em] text-white text-glow-cyan mb-3">
              IMMERSIVE VIEWPORT
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Fullscreen mode is <span className="text-cyan-300 font-semibold">recommended</span> for the
              complete 3D laboratory experience. You can continue seamlessly without fullscreen at any time.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={onEnterFullscreen}
                className="flex-1 px-5 py-3.5 bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400 text-cyan-100 font-display text-xs tracking-[0.16em] uppercase transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Maximize2 className="w-4 h-4" />
                ENTER FULLSCREEN
              </button>
              <button
                type="button"
                onClick={onContinueWithoutFullscreen}
                className="flex-1 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-600 text-slate-200 font-display text-xs tracking-[0.14em] uppercase transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Monitor className="w-4 h-4" />
                CONTINUE WITHOUT
              </button>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-[11px] font-mono-tech text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Never requests screen-sharing or desktop access.</span>
            </div>
          </motion.div>
        )}

        {stage === 'loading' && (
          <motion.div
            key="loading-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 w-full max-w-md mx-6 text-center"
          >
            <p className="font-display text-2xl font-bold tracking-[0.26em] text-white text-glow-cyan mb-2">
              TIYAS LAB
            </p>
            <p className="font-mono-tech text-xs tracking-[0.22em] text-cyan-300/80 mb-6">
              INITIALIZING 3D ENVIRONMENT... {Math.min(100, loadProgress)}%
            </p>
            <div className="w-full h-1.5 bg-slate-900 border border-cyan-500/35 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300"
                style={{ width: `${Math.min(100, loadProgress)}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
