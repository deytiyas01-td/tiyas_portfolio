import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

interface NameGateOverlayProps {
  onSubmitName: (name: string) => void;
}

/**
 * Floating holographic "PUT YOUR NAME TO PROCEED" box positioned directly over
 * the glowing central rotating energy pillar, matching the owner's sample image.
 * Movement, scrolling, and gun firing remain strictly locked until submitted.
 */
export function NameGateOverlay({ onSubmitName }: NameGateOverlayProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('Please enter your name (at least 2 characters) to proceed.');
      return;
    }
    setError('');
    soundEngine.unlock();
    soundEngine.playContactConfirm();
    onSubmitName(cleaned);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none px-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.9, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: -18 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="pointer-events-auto relative w-full max-w-md px-7 py-6 text-center -mt-12"
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 18, 36, 0.84) 0%, rgba(3, 10, 22, 0.88) 100%)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(0, 240, 255, 0.75)',
          boxShadow:
            '0 0 36px rgba(0, 240, 255, 0.35), 0 0 70px rgba(245, 185, 66, 0.16), inset 0 0 26px rgba(0, 240, 255, 0.14)',
        }}
      >
        {/* Amber/Gold holographic corner plates matching reference image */}
        <span className="absolute -top-1 -left-1 w-6 h-1.5 bg-amber-400" />
        <span className="absolute -top-1 -left-1 w-1.5 h-6 bg-amber-400" />
        <span className="absolute -top-1 -right-1 w-6 h-1.5 bg-amber-400" />
        <span className="absolute -top-1 -right-1 w-1.5 h-6 bg-amber-400" />
        <span className="absolute -bottom-1 -left-1 w-6 h-1.5 bg-amber-400" />
        <span className="absolute -bottom-1 -left-1 w-1.5 h-6 bg-amber-400" />
        <span className="absolute -bottom-1 -right-1 w-6 h-1.5 bg-amber-400" />
        <span className="absolute -bottom-1 -right-1 w-1.5 h-6 bg-amber-400" />

        {/* Subtle side chevrons */}
        <ChevronLeft className="w-5 h-5 text-cyan-300/80 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        <ChevronRight className="w-5 h-5 text-cyan-300/80 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />

        <div className="flex items-center justify-center gap-1.5 font-mono-tech text-[10px] tracking-[0.26em] text-cyan-300 uppercase mb-2">
          <Lock className="w-3 h-3 text-amber-300" />
          <span>ACCESS VERIFICATION REQUIRED</span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-black tracking-[0.14em] text-amber-200 text-glow-gold leading-tight mb-4">
          PUT YOUR NAME
          <br />
          TO PROCEED
        </h2>

        <div className="relative px-2">
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Enter your name..."
            maxLength={60}
            className="w-full px-4 py-2.5 bg-slate-950/85 border border-cyan-400/70 focus:border-amber-300 focus:outline-none text-center font-mono-tech text-sm text-white placeholder:text-slate-500 shadow-[inset_0_0_12px_rgba(0,240,255,0.2)]"
          />
          {error && (
            <p className="mt-2 text-[11px] font-mono-tech text-rose-400">{error}</p>
          )}
        </div>

        <button
          type="submit"
          className="mt-4 px-7 py-2.5 bg-gradient-to-r from-cyan-500/25 via-sky-500/25 to-amber-500/25 hover:from-cyan-500/40 hover:to-amber-500/40 border border-cyan-300 text-white font-display text-xs font-bold tracking-[0.22em] uppercase transition-all cursor-pointer inline-flex items-center gap-1.5 neon-cyan-glow"
        >
          <span>ENTER &amp; EXPLORE</span>
          <ChevronRight className="w-4 h-4 text-amber-300" />
        </button>

        <p className="mt-3 font-mono-tech text-[9.5px] tracking-[0.14em] text-slate-400">
          Movement &amp; scrolling unlock after entering your name.
        </p>
      </motion.form>
    </div>
  );
}
