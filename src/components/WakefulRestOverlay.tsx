import React, { useEffect } from 'react';
import { Brain, Volume2, XCircle } from 'lucide-react';

interface WakefulRestOverlayProps {
  secondsRemaining: number | null;
  onClose: () => void;
}

/**
 * Arnold Schwarzenegger & Matthew Walker (Vitality Council) + Dewar et al. (2012):
 * Full-Screen Pitch-Black (#000000) Eyes-Closed Wakeful Rest Overlay.
 * Eliminates visual/verbal retroactive interference for 6 minutes after encoding
 * and plays a gentle synthesized Web Audio API harmonic chime when finished.
 */
export const WakefulRestOverlay: React.FC<WakefulRestOverlayProps> = ({
  secondsRemaining,
  onClose,
}) => {
  useEffect(() => {
    if (secondsRemaining === 0) {
      // Play soft harmonic completion chime via Web Audio API
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(528, ctx.currentTime);
          gain.gain.setValueAtTime(0.18, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 2.5);
        }
      } catch {
        // Ignore audio context restriction if un-interacted
      }
    }
  }, [secondsRemaining]);

  if (secondsRemaining === null) return null;

  const mins = Math.floor(secondsRemaining / 60);
  const secs = String(secondsRemaining % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="max-w-lg space-y-6">
        <div className="w-16 h-16 rounded-full bg-indigo-950/60 border border-indigo-500/40 flex items-center justify-center mx-auto text-indigo-400">
          <Brain className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-indigo-400">
            DEWAR ET AL. (2012) • HIPPOCAMPAL SHARP-WAVE RIPPLE CONSOLIDATION
          </div>
          <h2 className="text-2xl font-bold text-slate-200">
            {secondsRemaining > 0
              ? 'Close Your Eyes & Lean Back (Zero Screen Input)'
              : 'Hippocampal Replay Complete — Synaptic Trace Protected'}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Checking your phone, reading messages, or jumping immediately to a new screen triggers
            retroactive interference and destroys 15%–30% of newly encoded memory traces. Keep your
            eyes closed; a soft 528 Hz chime will sound when the timer reaches 0:00.
          </p>
        </div>

        <div className="text-6xl font-mono font-extrabold text-indigo-300/90 tracking-wider">
          {mins}:{secs}
        </div>

        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 flex items-center gap-2 cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>{secondsRemaining > 0 ? 'End Wakeful Rest Early' : 'Return to Lesson Engine'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
