import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Pause,
  Play,
  RotateCcw,
  MessageSquarePlus,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { DualHostAudioLine, FeynmanChallenge } from '../types/curriculum';

interface DualHostAudioPlayerProps {
  unitTitle: string;
  script: DualHostAudioLine[];
}

export const DualHostAudioPlayer: React.FC<DualHostAudioPlayerProps> = ({ unitTitle, script }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.1);
  const [interruptQuestion, setInterruptQuestion] = useState<string>('');
  const [interruptReply, setInterruptReply] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [unitTitle]);

  const speakLine = (index: number) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (index >= script.length) {
      setIsPlaying(false);
      setActiveLineIdx(0);
      return;
    }

    const line = script[index];
    setActiveLineIdx(index);
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.rate = playbackRate;
    utterance.pitch = line.speaker === 'HOST_A_PRAGMATIST' ? 0.95 : 1.12;

    utterance.onend = () => {
      speakLine(index + 1);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (!('speechSynthesis' in window)) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakLine(activeLineIdx);
    }
  };

  const handleInterruptAndAsk = () => {
    if (!interruptQuestion.trim()) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);

    const answer = `Instructor & Prof. Van Der Merwe on "${interruptQuestion}": In NQF 5 assessments, always state the first-principles definition clearly first: ${script[0]?.text} Then apply the governing statutory or quantitative rule: ${script[3]?.text}`;
    setInterruptReply(answer);

    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(answer);
      u.rate = playbackRate;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="bg-[#0C221A] border-2 border-[#C88A2B] rounded-2xl p-5 space-y-4 text-[#FFFDF9] shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#285240] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#C88A2B]/20 border border-[#C88A2B] flex items-center justify-center text-[#E5A93C]">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-[#E5A93C]">
              Dual-Host Audio Lecture & Interactive Q&A
            </div>
            <div
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-sm font-bold text-white"
            >
              {unitTitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
            {[1.0, 1.25, 1.5, 1.75].map((rate) => (
              <button
                key={rate}
                onClick={() => setPlaybackRate(rate)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>

          <button
            onClick={handleTogglePlay}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause Hosts' : 'Play 2-Host Audio Overview'}</span>
          </button>

          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              setIsPlaying(false);
              setActiveLineIdx(0);
            }}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
            title="Restart Dialogue"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Synchronized Dialogue Lines */}
      <div className="space-y-2.5">
        {script.map((line, idx) => {
          const isCurrent = idx === activeLineIdx;
          return (
            <div
              key={idx}
              onClick={() => {
                setActiveLineIdx(idx);
                if (isPlaying) speakLine(idx);
              }}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                isCurrent
                  ? 'bg-amber-500/15 border-amber-400 text-white'
                  : 'bg-slate-950/70 border-slate-800/80 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono font-bold text-amber-300">
                {line.speakerLabel}
              </div>
              <p className="text-xs mt-1 leading-relaxed">{line.text}</p>
            </div>
          );
        })}
      </div>

      {/* Interactive "Join / Interrupt Hosts" Bar */}
      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
        <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
          <MessageSquarePlus className="w-4 h-4" />
          <span>Interrupt the Hosts & Ask a Question In-App</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={interruptQuestion}
            onChange={(e) => setInterruptQuestion(e.target.value)}
            placeholder="Interrupt hosts: e.g. 'How do I tell if a contract defect makes it Void vs Voidable?'"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-400"
          />
          <button
            onClick={handleInterruptAndAsk}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Interrupt & Ask
          </button>
        </div>
        {interruptReply && (
          <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-xs text-slate-200 leading-relaxed">
            {interruptReply}
          </div>
        )}
      </div>
    </div>
  );
};

interface FeynmanVoiceExaminerProps {
  challenge: FeynmanChallenge;
  savedTranscript?: string;
  onPassFeynman: (transcript: string, score: number) => void;
}

export const FeynmanVoiceExaminer: React.FC<FeynmanVoiceExaminerProps> = ({
  challenge,
  savedTranscript = '',
  onPassFeynman,
}) => {
  const [explanationText, setExplanationText] = useState<string>(savedTranscript);
  const [whyText, setWhyText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    score: number;
    passed: boolean;
    flaggedJargon: { term: string; fix: string }[];
    feedback: string;
  } | null>(null);

  const recognitionRef = useRef<any>(null);

  const handleToggleMic = () => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert(
        'Browser speech recognition is unavailable in this webview; type or use iPhone/Windows voice dictation (Win + H) directly into the box below.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-ZA';
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      setExplanationText((prev) => (prev + ' ' + transcript).trim());
    };

    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);

    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const handleEvaluateFeynman = () => {
    const combined = `${explanationText} ${whyText}`.trim();
    const lower = combined.toLowerCase();
    const wordCount = combined.split(/\s+/).filter(Boolean).length;

    const flagged: { term: string; fix: string }[] = [];
    for (const j of challenge.bannedUnhandledJargon) {
      if (lower.includes(j.term.toLowerCase()) && !lower.includes('mean') && !lower.includes('like')) {
        flagged.push({ term: j.term, fix: j.plainEnglishMeaning });
      }
    }

    const hasCausal =
      lower.includes('because') ||
      lower.includes('so that') ||
      lower.includes('if ') ||
      lower.includes('means') ||
      lower.includes('example') ||
      lower.includes('when ');

    let score = 40;
    if (wordCount >= 18) score += 30;
    if (hasCausal) score += 25;
    if (flagged.length === 0 && wordCount >= 12) score += 15;
    if (flagged.length > 0) score -= flagged.length * 15;
    score = Math.max(15, Math.min(100, score));

    const passed = score >= 75;
    setEvaluationResult({
      score,
      passed,
      flaggedJargon: flagged,
      feedback: passed
        ? 'Apprentice Verified! Your explanation uses concrete cause-and-effect logic without hiding behind unexplained textbook buzzwords.'
        : 'The 16-year-old apprentice is still confused: expand your explanation with a concrete everyday cause-and-effect ("If X happens, then Y happens because...") and unpack any flagged jargon.',
    });

    if (passed) {
      onPassFeynman(combined, score);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            SELF-EXPLANATION & CLARITY AUDIT (FIORELLA & MAYER, 2016)
          </span>
          <h3 className="text-lg font-bold text-white mt-1">
            Explain the Concept in Clear, Accessible Language That Makes Sense to Any Intellect
          </h3>
        </div>

        <button
          onClick={handleToggleMic}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            isListening
              ? 'bg-rose-500 text-white border-rose-300 animate-pulse'
              : 'bg-slate-950 text-amber-300 border-amber-500/40 hover:bg-amber-500/15'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isListening ? 'Stop Microphone Dictation' : 'Speak Explanation Aloud (Mic)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-amber-300">
            1. First-Principles Explanation: {challenge.promptToApprentice}
          </label>
          <textarea
            value={explanationText}
            onChange={(e) => setExplanationText(e.target.value)}
            rows={4}
            placeholder="Write a clear, structured explanation of what this concept is and how it works..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-sky-300">
            2. {challenge.elaborativeWhyQuestion}
          </label>
          <textarea
            value={whyText}
            onChange={(e) => setWhyText(e.target.value)}
            rows={4}
            placeholder="Explain WHY this rule exists and what breaks if a manager ignores it ('Because if you don't...')"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-sky-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            setExplanationText(challenge.modelPlainEnglishAnswer);
            setWhyText(
              'Because without this rule, operational risk, financial loss, or statutory penalties destroy the enterprise.'
            );
          }}
          className="text-xs font-mono text-slate-400 hover:text-amber-300 underline cursor-pointer"
        >
          Load Benchmark Plain-English Explanation to Inspect
        </button>

        <button
          onClick={handleEvaluateFeynman}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
        >
          Run Apprentice Jargon & Causal-Logic Audit
        </button>
      </div>

      {evaluationResult && (
        <div
          className={`p-4 rounded-xl border space-y-2 ${
            evaluationResult.passed
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
              : 'bg-amber-500/10 border-amber-500/40 text-amber-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              {evaluationResult.passed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              )}
              <span>Feynman Plain-English Clarity Score: {evaluationResult.score}%</span>
            </div>
            <span className="text-xs font-mono">
              {evaluationResult.passed ? 'GATE PASSED (>=75%)' : 'NEEDS CAUSAL EXPANSION'}
            </span>
          </div>
          <p className="text-xs leading-relaxed">{evaluationResult.feedback}</p>

          {evaluationResult.flaggedJargon.length > 0 && (
            <div className="pt-2 space-y-1">
              <div className="text-xs font-bold text-rose-300">
                Flagged Unexplained Textbook Buzzwords:
              </div>
              {evaluationResult.flaggedJargon.map((f, i) => (
                <div key={i} className="text-xs text-slate-200">
                  • <strong>"{f.term}"</strong> → Apprentice says: <em>"Wait, {f.fix}!"</em>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
