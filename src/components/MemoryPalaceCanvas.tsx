import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  EyeOff,
  Eye,
  CheckCircle2,
  Sparkles,
  Store,
  Wrench,
  Building2,
  HelpCircle,
} from 'lucide-react';
import { MemoryPalaceRoom, MemoryPalaceLocus } from '../types/curriculum';

interface MemoryPalaceCanvasProps {
  room: MemoryPalaceRoom;
  walkedLociIds: string[];
  onInspectLocus: (locusId: string) => void;
  initialBlindMode?: boolean;
}

export const MemoryPalaceCanvas: React.FC<MemoryPalaceCanvasProps> = ({
  room,
  walkedLociIds,
  onInspectLocus,
  initialBlindMode = false,
}) => {
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedLocusId, setSelectedLocusId] = useState<string>(room.loci[0]?.id || '');
  const [blindRecallMode, setBlindRecallMode] = useState<boolean>(initialBlindMode);
  const [blindGuessInput, setBlindGuessInput] = useState<string>('');
  const [blindRevealedIds, setBlindRevealedIds] = useState<Record<string, boolean>>({});
  const [activeScenarioTab, setActiveScenarioTab] = useState<'STREET' | 'FIELD_OPS' | 'BOARDROOM'>('STREET');

  const selectedLocus: MemoryPalaceLocus =
    room.loci.find((l) => l.id === selectedLocusId) || room.loci[0];

  const handleSelectLocus = (locus: MemoryPalaceLocus) => {
    setSelectedLocusId(locus.id);
    setBlindGuessInput('');
    onInspectLocus(locus.id);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPan({
      x: Math.max(-220, Math.min(220, e.clientX - dragStart.x)),
      y: Math.max(-140, Math.min(140, e.clientY - dragStart.y)),
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleResetCamera = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  const handleVerifyBlindRecall = () => {
    if (!selectedLocus) return;
    setBlindRevealedIds((prev) => ({ ...prev, [selectedLocus.id]: true }));
    onInspectLocus(selectedLocus.id);
  };

  const isLocusRevealedInBlindMode = !blindRecallMode || Boolean(blindRevealedIds[selectedLocus?.id]);

  return (
    <div className="bg-[#0C221A] border-2 border-[#C88A2B] rounded-2xl overflow-hidden shadow-xl text-[#FFFDF9]">
      {/* Top Bar: Room Title, Master Hook & Controls (No floating overlap!) */}
      <div className="bg-[#081711] border-b border-[#285240] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-amber-400">
              VISUAL MEMORY PALACE
            </span>
            <span className="text-xs font-mono text-emerald-400">
              • {walkedLociIds.length}/{room.loci.length} Stations Walked
            </span>
          </div>
          <h3 className="text-sm md:text-base font-bold text-white mt-0.5 truncate">
            {room.roomTitle}
          </h3>
          <p className="text-xs text-slate-400 font-mono truncate">
            Hook: <strong className="text-amber-300">{room.acrosticMasterMnemonic}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setBlindRecallMode((prev) => !prev);
              setBlindRevealedIds({});
              setBlindGuessInput('');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
              blindRecallMode
                ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            {blindRecallMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{blindRecallMode ? 'Blind Recall: ON' : 'Blind Recall: OFF'}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-300 px-1">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.2).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetCamera}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Non-Overlapping Wing Legend Strip + Touch Station Selector */}
      <div className="bg-slate-950/70 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            Wing I: Street Courtyard
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
            Wing II: Field Ops Bay
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            Wing III: Boardroom Vault
          </span>
        </div>

        {/* Direct Touch Station Buttons (Perfect for iPhone & iPad) */}
        <div className="flex items-center gap-1">
          {room.loci.map((locus) => {
            const isSel = locus.id === selectedLocus?.id;
            const isW = walkedLociIds.includes(locus.id);
            return (
              <button
                key={locus.id}
                onClick={() => handleSelectLocus(locus)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                  isSel
                    ? 'bg-amber-400 text-slate-950 border-white'
                    : isW
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                #{locus.stationNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Split: Illustrated Canvas + Station Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left 7 Cols: Illustrated Architectural Room Canvas */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="lg:col-span-7 relative h-[320px] sm:h-[400px] lg:h-[460px] bg-slate-950 overflow-hidden select-none cursor-grab active:cursor-grabbing border-b lg:border-b-0 lg:border-r border-slate-800"
        >
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            }}
            className="w-full h-full relative"
          >
            <svg
              viewBox="0 0 1200 700"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="floorGlow" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#020617" stopOpacity="1" />
                </radialGradient>
                <linearGradient id="wingStreet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#78350f" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#451a03" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="wingField" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0c4a6e" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#082f49" stopOpacity="0.12" />
                </linearGradient>
                <linearGradient id="wingVault" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#064e3b" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#022c22" stopOpacity="0.12" />
                </linearGradient>
                <pattern id="isoGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="0.7"
                    strokeOpacity="0.35"
                  />
                </pattern>
              </defs>

              <rect width="1200" height="700" fill="url(#floorGlow)" />
              <rect width="1200" height="700" fill="url(#isoGrid)" />

              {/* WING 1: STREET COURTYARD */}
              <g>
                <polygon
                  points="30,60 390,60 390,640 30,640"
                  fill="url(#wingStreet)"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <rect x="70" y="380" width="180" height="140" rx="10" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" />
                <polygon points="60,380 260,380 240,340 80,340" fill="#d97706" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2" />
                <circle cx="160" cy="450" r="32" fill="#f59e0b" fillOpacity="0.2" stroke="#fbbf24" strokeWidth="2" />
                <rect x="255" y="140" width="105" height="110" rx="8" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
                <line x1="275" y1="205" x2="340" y2="185" stroke="#fde68a" strokeWidth="3" />
                <circle cx="308" cy="195" r="8" fill="#f59e0b" />
                <text x="50" y="95" fill="#fbbf24" fontSize="16" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING I: STREET
                </text>
              </g>

              {/* WING 2: FIELD OPERATIONS BAY */}
              <g>
                <polygon
                  points="410,60 790,60 790,640 410,640"
                  fill="url(#wingField)"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <rect x="460" y="200" width="280" height="290" rx="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                <line x1="460" y1="295" x2="740" y2="295" stroke="#0284c7" strokeWidth="2" strokeDasharray="8 4" />
                <line x1="460" y1="395" x2="740" y2="395" stroke="#0284c7" strokeWidth="2" strokeDasharray="8 4" />
                <circle cx="600" cy="345" r="55" fill="#0ea5e9" fillOpacity="0.18" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="435" y="95" fill="#38bdf8" fontSize="16" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING II: FIELD OPS
                </text>
              </g>

              {/* WING 3: BOARDROOM & VAULT */}
              <g>
                <polygon
                  points="810,60 1170,60 1170,640 810,640"
                  fill="url(#wingVault)"
                  stroke="#10b981"
                  strokeWidth="2"
                />
                <ellipse cx="905" cy="200" rx="75" ry="45" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
                <circle cx="1035" cy="465" r="70" fill="#064e3b" fillOpacity="0.5" stroke="#10b981" strokeWidth="4" />
                <circle cx="1035" cy="465" r="46" fill="none" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="10 6" />
                <text x="835" y="95" fill="#34d399" fontSize="16" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING III: VAULT
                </text>
              </g>

              {/* Golden Loci Trajectory */}
              <polyline
                points={room.loci
                  .map((l) => `${(l.xPercent / 100) * 1200},${(l.yPercent / 100) * 700}`)
                  .join(' ')}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="4"
                strokeDasharray="10 6"
                strokeOpacity="0.75"
              />
            </svg>

            {/* Non-Overlapping Responsive Hotspot Pins */}
            {room.loci.map((locus) => {
              const isSelected = locus.id === selectedLocus?.id;
              const isWalked = walkedLociIds.includes(locus.id);
              const isRevealed = !blindRecallMode || Boolean(blindRevealedIds[locus.id]);

              return (
                <button
                  key={locus.id}
                  onClick={() => handleSelectLocus(locus)}
                  style={{
                    left: `${locus.xPercent}%`,
                    top: `${locus.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 focus:outline-none cursor-pointer"
                >
                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 shadow-xl transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white scale-110 font-extrabold ring-4 ring-amber-400/30'
                        : isWalked
                        ? 'bg-emerald-950/95 text-emerald-200 border-emerald-400 hover:scale-105'
                        : 'bg-slate-900/95 text-amber-200 border-amber-400/80 hover:scale-105'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-slate-950 text-amber-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                      {locus.stationNumber}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-bold whitespace-nowrap max-w-[115px] truncate">
                      {isRevealed
                        ? (locus.landmarkTitle.split(':')[1] || locus.landmarkTitle).trim()
                        : '???'}
                    </span>
                    {isWalked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 5 Cols: Active Station Inspector */}
        <div className="lg:col-span-5 p-4 sm:p-5 bg-slate-900 flex flex-col justify-between space-y-4">
          {selectedLocus && (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    STATION {selectedLocus.stationNumber} OF {room.loci.length}
                  </span>
                  {walkedLociIds.includes(selectedLocus.id) && (
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Walked
                    </span>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-indigo-500/15 border border-indigo-400/40">
                  <div className="text-[11px] font-mono uppercase font-bold text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Visual Memory Anchor</span>
                  </div>
                  <p className="text-xs text-white font-medium mt-1 leading-relaxed">
                    {selectedLocus.vonRestorffVisualCue}
                  </p>
                </div>

                {!isLocusRevealedInBlindMode ? (
                  <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-3">
                    <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      <span>Blind Recall Test (Labels Hidden)</span>
                    </div>
                    <p className="text-xs text-slate-200">{selectedLocus.blindRecallQuestion}</p>
                    <textarea
                      value={blindGuessInput}
                      onChange={(e) => setBlindGuessInput(e.target.value)}
                      rows={3}
                      placeholder="Type what concept or rule lives at this station..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-rose-400"
                    />
                    <button
                      onClick={handleVerifyBlindRecall}
                      className="w-full py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                    >
                      Reveal Station Answer
                    </button>
                  </div>
                ) : (
                  <>
                    <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {selectedLocus.landmarkTitle}
                    </h4>

                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <button
                        onClick={() => setActiveScenarioTab('STREET')}
                        className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'STREET'
                            ? 'bg-indigo-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Store className="w-3 h-3 shrink-0" />
                        <span className="truncate">1. Plain English</span>
                      </button>
                      <button
                        onClick={() => setActiveScenarioTab('FIELD_OPS')}
                        className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'FIELD_OPS'
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Wrench className="w-3 h-3 shrink-0" />
                        <span className="truncate">2. Mechanics</span>
                      </button>
                      <button
                        onClick={() => setActiveScenarioTab('BOARDROOM')}
                        className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'BOARDROOM'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Building2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">3. Exam Mastery</span>
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      {activeScenarioTab === 'STREET' && (
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {selectedLocus.streetStoryPlainEnglish}
                        </p>
                      )}
                      {activeScenarioTab === 'FIELD_OPS' && (
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {selectedLocus.fieldOpsAnalogStory}
                        </p>
                      )}
                      {activeScenarioTab === 'BOARDROOM' && (
                        <p className="text-xs text-slate-200 leading-relaxed">
                          {selectedLocus.corporateBoardroomStory}
                        </p>
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-1.5">
                      <div className="text-xs font-bold text-emerald-400">
                        Textbook Definition & Statutory Rule
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {selectedLocus.formalTextbookDefinition}
                      </p>
                      <div className="p-2 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-amber-300 break-words">
                        {selectedLocus.statutoryOrFormulaAnchor}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  Station {selectedLocus.stationNumber}/{room.loci.length}
                </span>
                <button
                  onClick={() => {
                    onInspectLocus(selectedLocus.id);
                    const nextIdx = selectedLocus.stationNumber % room.loci.length;
                    handleSelectLocus(room.loci[nextIdx]);
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Next Station ({(selectedLocus.stationNumber % room.loci.length) + 1}) →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
