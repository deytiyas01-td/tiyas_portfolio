import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

interface IntroVideoStageProps {
  onEnterLab: () => void;
}

/**
 * Plays the owner's uploaded `portfolio_video.mp4` right after START + Fullscreen.
 * When the video finishes, displays the glowing golden `LET'S GO >` button.
 */
export function IntroVideoStage({ onEnterLab }: IntroVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback: retry muted if browser policy blocks unmuted autoplay
        vid.muted = true;
        setMuted(true);
        vid.play().catch(() => setVideoEnded(true));
      });
    }
  }, []);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    setProgress(Math.min(100, (vid.currentTime / vid.duration) * 100));
  };

  const handleEnded = () => {
    setProgress(100);
    setVideoEnded(true);
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setVideoEnded(false);
    setProgress(0);
    vid.currentTime = 0;
    vid.play().catch(() => {});
  };

  const handleSkip = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
    setProgress(100);
    setVideoEnded(true);
  };

  const handleToggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !muted;
    vid.muted = next;
    setMuted(next);
  };

  const handleLetsGo = () => {
    soundEngine.unlock();
    soundEngine.playWelcomeTransition();
    onEnterLab();
  };

  return (
    <div className="fixed inset-0 z-40 bg-black overflow-hidden flex items-center justify-center">
      {/* Fullscreen Intro Video */}
      <video
        ref={videoRef}
        src="/assets/portfolio_video.mp4"
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={() => {
          setErrorMsg(true);
          setVideoEnded(true);
        }}
        className="w-full h-full object-cover"
      />

      {/* Subtle cinematic vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 58%, rgba(0, 0, 0, 0.58) 100%)',
        }}
      />

      {/* Top-right video controls */}
      <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5">
        {!videoEnded && (
          <>
            <button
              type="button"
              onClick={handleToggleMute}
              className="p-2.5 bg-slate-950/65 hover:bg-slate-900/90 border border-cyan-400/45 text-cyan-200 backdrop-blur-md cursor-pointer transition-colors"
              title={muted ? 'Unmute video' : 'Mute video'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="px-3.5 py-2 bg-slate-950/65 hover:bg-cyan-500/20 border border-cyan-400/45 text-cyan-100 font-mono-tech text-[11px] tracking-widest uppercase backdrop-blur-md cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <span>SKIP</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom progress bar while playing */}
      {!videoEnded && (
        <div className="fixed bottom-0 left-0 right-0 h-1 bg-slate-900/80 z-50">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* LET'S GO > button appears cleanly when the video finishes */}
      <AnimatePresence>
        {videoEnded && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed inset-x-0 bottom-12 z-50 flex flex-col items-center gap-4 px-4"
          >
            {errorMsg && (
              <p className="text-xs font-mono-tech text-amber-300 bg-slate-950/80 px-3 py-1 border border-amber-400/40">
                Video could not be decoded — continue directly into TIYAS LAB.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLetsGo}
                className="group px-12 py-4 bg-slate-950/85 hover:bg-amber-500/25 border-2 border-amber-400 text-amber-100 font-display text-sm sm:text-lg font-bold tracking-[0.26em] uppercase backdrop-blur-md neon-gold-glow transition-all cursor-pointer flex items-center gap-2"
              >
                <span>LET&apos;S GO</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              {!errorMsg && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="px-4 py-4 bg-slate-950/75 hover:bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-mono-tech text-xs tracking-wider uppercase backdrop-blur-md cursor-pointer flex items-center gap-1.5"
                  title="Replay intro video"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>REPLAY</span>
                </button>
              )}
            </div>

            <p className="font-mono-tech text-[11px] tracking-[0.22em] text-cyan-200/80 bg-black/45 px-4 py-1">
              ENTER NAME → SHOOT SCREENS → SCROLL DOOR BY DOOR
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
