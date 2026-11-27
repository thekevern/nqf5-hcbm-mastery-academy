import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Square,
  RotateCcw,
  MessageSquarePlus,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { DualHostAudioLine, FeynmanChallenge } from '../types/curriculum';

interface DualHostAudioPlayerProps {
  unitTitle: string;
  script: DualHostAudioLine[];
}

function pickBestNaturalVoice(
  voices: SpeechSynthesisVoice[],
  preferFemale = false
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length > 0 ? enVoices : voices;

  const scored = pool.map((v) => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (name.includes('natural')) score += 100;
    if (name.includes('online')) score += 80;
    if (name.includes('neural')) score += 80;
    if (name.includes('enhanced') || name.includes('premium')) score += 70;
    if (name.includes('siri')) score += 60;
    if (name.includes('google')) score += 45;
    if (
      preferFemale &&
      (name.includes('sonia') ||
        name.includes('aria') ||
        name.includes('jenny') ||
        name.includes('samantha') ||
        name.includes('libby') ||
        name.includes('female') ||
        name.includes('uk english female'))
    ) {
      score += 35;
    }
    if (
      !preferFemale &&
      (name.includes('ryan') ||
        name.includes('guy') ||
        name.includes('christopher') ||
        name.includes('daniel') ||
        name.includes('male') ||
        name.includes('uk english male'))
    ) {
      score += 35;
    }
    return { v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.v || pool[0];
}

export const DualHostAudioPlayer: React.FC<DualHostAudioPlayerProps> = ({ unitTitle, script }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [playbackRate, setPlaybackRate] = useState<number>(1.05);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [interruptQuestion, setInterruptQuestion] = useState<string>('');
  const [interruptReply, setInterruptReply] = useState<string | null>(null);

  // Critical ref to prevent `cancel()` from triggering `onend` infinite loop!
  const isPlayingRef = useRef<boolean>(false);
  const wordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearWordTimer = () => {
    if (wordTimerRef.current) {
      clearInterval(wordTimerRef.current);
      wordTimerRef.current = null;
    }
  };

  const stopAllSpeech = () => {
    isPlayingRef.current = false;
    clearWordTimer();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setActiveWordIdx(-1);
  };

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      stopAllSpeech();
    };
  }, [unitTitle]);

  const speakLine = (index: number) => {
    if (!('speechSynthesis' in window)) return;
    clearWordTimer();
    window.speechSynthesis.cancel();

    if (!isPlayingRef.current || index >= script.length) {
      stopAllSpeech();
      return;
    }

    const line = script[index];
    const words = line.text.trim().split(/\s+/);
    setActiveLineIdx(index);
    setActiveWordIdx(0);

    const utterance = new SpeechSynthesisUtterance(line.text);
    const bestVoice = pickBestNaturalVoice(
      voices,
      line.speaker !== 'HOST_A_PRAGMATIST'
    );
    if (bestVoice) utterance.voice = bestVoice;
    utterance.rate = playbackRate;
    utterance.pitch = line.speaker === 'HOST_A_PRAGMATIST' ? 0.98 : 1.05;

    let boundaryFired = false;
    utterance.onboundary = (ev: SpeechSynthesisEvent) => {
      if (!isPlayingRef.current) return;
      if (ev.name === 'word' || typeof ev.charIndex === 'number') {
        boundaryFired = true;
        const prefix = line.text.slice(0, ev.charIndex);
        const wIdx = Math.max(0, prefix.trim() ? prefix.trim().split(/\s+/).length : 0);
        setActiveWordIdx(Math.min(words.length - 1, wIdx));
      }
    };

    // Fallback word-highlight runner if browser voice doesn't emit word boundaries
    const avgMsPerWord = Math.max(150, Math.round(310 / playbackRate));
    wordTimerRef.current = setInterval(() => {
      if (!isPlayingRef.current) {
        clearWordTimer();
        return;
      }
      if (!boundaryFired) {
        setActiveWordIdx((prev) => (prev < words.length - 1 ? prev + 1 : prev));
      }
    }, avgMsPerWord);

    utterance.onend = () => {
      clearWordTimer();
      if (!isPlayingRef.current) return;
      speakLine(index + 1);
    };

    utterance.onerror = () => {
      clearWordTimer();
      if (!isPlayingRef.current) return;
      stopAllSpeech();
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (!('speechSynthesis' in window)) return;
    if (isPlaying || isPlayingRef.current) {
      stopAllSpeech();
    } else {
      isPlayingRef.current = true;
      setIsPlaying(true);
      speakLine(activeLineIdx);
    }
  };

  const handleInterruptAndAsk = () => {
    if (!interruptQuestion.trim()) return;
    stopAllSpeech();

    const answer = `Instructor & Prof. Van Der Merwe on "${interruptQuestion}": In NQF 5 assessments, always state the first-principles definition clearly first: ${script[0]?.text} Then apply the governing statutory or quantitative rule: ${script[3]?.text}`;
    setInterruptReply(answer);

    if ('speechSynthesis' in window) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      const u = new SpeechSynthesisUtterance(answer);
      const bestVoice = pickBestNaturalVoice(voices, false);
      if (bestVoice) u.voice = bestVoice;
      u.rate = playbackRate;
      u.onend = () => stopAllSpeech();
      u.onerror = () => stopAllSpeech();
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
              Dual-Host Neural Audio Lecture & Running Word Highlight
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
          <div className="flex items-center gap-1 bg-[#081711] border border-[#285240] rounded-lg px-2 py-1">
            {[0.95, 1.05, 1.25, 1.5].map((rate) => (
              <button
                key={rate}
                onClick={() => setPlaybackRate(rate)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-[#C88A2B] text-[#0C221A] font-bold'
                    : 'text-[#9CA8A1] hover:text-white'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>

          <button
            onClick={handleTogglePlay}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold text-xs transition cursor-pointer shadow ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-[#C88A2B] hover:bg-[#E5A93C] text-[#0C221A]'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-4 h-4" />}
            <span>{isPlaying ? 'Stop Voice' : 'Play 2-Host Audio'}</span>
          </button>

          <button
            onClick={() => {
              stopAllSpeech();
              setActiveLineIdx(0);
            }}
            className="p-2 rounded-xl bg-[#081711] border border-[#285240] text-[#9CA8A1] hover:text-white cursor-pointer"
            title="Restart Dialogue"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Synchronized Dialogue Lines with Live Word-by-Word Running Highlight */}
      <div className="space-y-2.5">
        {script.map((line, idx) => {
          const isCurrentLine = idx === activeLineIdx;
          const words = line.text.trim().split(/\s+/);
          return (
            <div
              key={idx}
              onClick={() => {
                setActiveLineIdx(idx);
                isPlayingRef.current = true;
                setIsPlaying(true);
                speakLine(idx);
              }}
              className={`p-3.5 rounded-xl border transition cursor-pointer ${
                isCurrentLine && isPlaying
                  ? 'bg-[#14382A] border-2 border-[#FFD60A] text-white shadow-lg'
                  : isCurrentLine
                  ? 'bg-[#14382A]/60 border-[#C88A2B] text-white'
                  : 'bg-[#081711]/80 border-[#285240] text-[#D5E0DA] hover:border-[#C88A2B]/60'
              }`}
            >
              <div className="text-[11px] font-mono font-bold text-[#E5A93C] mb-1">
                {line.speakerLabel}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed">
                {isCurrentLine && isPlaying
                  ? words.map((w, wIdx) => {
                      const isSpokenWord = wIdx === activeWordIdx;
                      const isPastWord = wIdx < activeWordIdx;
                      return (
                        <span
                          key={wIdx}
                          className={
                            isSpokenWord
                              ? 'bg-[#FFD60A] text-[#0A0E0C] font-extrabold px-1.5 py-0.5 rounded shadow-sm ring-2 ring-white inline-block'
                              : isPastWord
                              ? 'text-[#FFD60A] font-semibold'
                              : 'text-white'
                          }
                        >
                          {w}{' '}
                        </span>
                      );
                    })
                  : line.text}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive "Join / Interrupt Hosts" Bar */}
      <div className="p-3.5 rounded-xl bg-[#081711] border border-[#285240] space-y-2">
        <div className="text-xs font-bold text-[#52D19C] flex items-center gap-1.5">
          <MessageSquarePlus className="w-4 h-4" />
          <span>Interrupt the Hosts & Ask a Question</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={interruptQuestion}
            onChange={(e) => setInterruptQuestion(e.target.value)}
            placeholder="Ask a question about this lesson..."
            className="flex-1 bg-[#14382A] border border-[#285240] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#C88A2B]"
          />
          <button
            onClick={handleInterruptAndAsk}
            className="px-3.5 py-1.5 rounded-lg bg-[#C88A2B] hover:bg-[#E5A93C] text-[#0C221A] font-bold text-xs cursor-pointer"
          >
            Ask
          </button>
        </div>
        {interruptReply && (
          <div className="p-3 rounded-lg bg-[#14382A] border border-[#C88A2B]/40 text-xs text-[#F5F0E6] leading-relaxed">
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
        ? 'Verified! Your explanation uses concrete cause-and-effect logic without hiding behind unexplained textbook buzzwords.'
        : 'Expand your explanation with a concrete cause-and-effect ("If X happens, then Y happens because...") and unpack any flagged jargon.',
    });

    if (passed) {
      onPassFeynman(combined, score);
    }
  };

  return (
    <div className="bg-[#0C221A] border-2 border-[#C88A2B] rounded-2xl p-6 space-y-5 text-[#FFFDF9]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#285240] pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[#C88A2B]/20 text-[#E5A93C] border border-[#C88A2B]/40">
            SELF-EXPLANATION & CLARITY AUDIT
          </span>
          <h3
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            className="text-lg font-bold text-white mt-1"
          >
            Explain the Concept in Clear, Accessible Language
          </h3>
        </div>

        <button
          onClick={handleToggleMic}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            isListening
              ? 'bg-rose-600 text-white border-rose-300 animate-pulse'
              : 'bg-[#14382A] text-[#E5A93C] border-[#C88A2B]/50 hover:bg-[#1B4B38]'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{isListening ? 'Stop Dictation' : 'Speak Explanation (Mic)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#E5A93C]">
            1. First-Principles Explanation: {challenge.promptToApprentice}
          </label>
          <textarea
            value={explanationText}
            onChange={(e) => setExplanationText(e.target.value)}
            rows={4}
            placeholder="Write a clear, structured explanation of what this concept is and how it works..."
            className="w-full bg-[#081711] border border-[#285240] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C88A2B]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#52D19C]">
            2. {challenge.elaborativeWhyQuestion}
          </label>
          <textarea
            value={whyText}
            onChange={(e) => setWhyText(e.target.value)}
            rows={4}
            placeholder="Explain WHY this rule exists and what breaks if a manager ignores it..."
            className="w-full bg-[#081711] border border-[#285240] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#52D19C]"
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
          className="text-xs font-mono text-[#9CA8A1] hover:text-[#E5A93C] underline cursor-pointer"
        >
          Load Benchmark Explanation
        </button>

        <button
          onClick={handleEvaluateFeynman}
          className="px-5 py-2.5 rounded-xl bg-[#C88A2B] hover:bg-[#E5A93C] text-[#0C221A] font-extrabold text-xs transition cursor-pointer"
        >
          Verify Explanation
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
              <span>Clarity Score: {evaluationResult.score}%</span>
            </div>
            <span className="text-xs font-mono">
              {evaluationResult.passed ? 'PASSED (>=75%)' : 'NEEDS EXPANSION'}
            </span>
          </div>
          <p className="text-xs leading-relaxed">{evaluationResult.feedback}</p>
        </div>
      )}
    </div>
  );
};
