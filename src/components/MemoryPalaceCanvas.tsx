import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  EyeOff,
  Eye,
  CheckCircle2,
  Sparkles,
  MapPin,
  Shield,
  Wrench,
  Building2,
  Store,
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
      x: Math.max(-280, Math.min(280, e.clientX - dragStart.x)),
      y: Math.max(-180, Math.min(180, e.clientY - dragStart.y)),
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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Palace Header & Controls */}
      <div className="bg-slate-950/90 border-b border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              ILLUSTRATED CINEMATIC MEMORY PALACE (METHOD OF LOCI + TRIAD ANALOGICAL ENCODING)
            </span>
            <span className="text-xs font-mono text-emerald-400">
              Walked: {walkedLociIds.length}/{room.loci.length} Stations
            </span>
          </div>
          <h3 className="text-base font-bold text-white mt-1">{room.roomTitle}</h3>
          <p className="text-xs text-slate-400 font-mono">
            Master Acrostic Hook: <strong className="text-amber-300">{room.acrosticMasterMnemonic}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 24-Hour Blind-Recall Overlay Switch */}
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
            <span>{blindRecallMode ? '24h Blind-Recall Overlay: ON' : '24h Blind-Recall Overlay: OFF'}</span>
          </button>

          {/* Pan & Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.2).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-300 px-1.5">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetCamera}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Reset Pan & Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive Pan-and-Zoom Illustrated Canvas (Left 7 cols) + Active Station Inspector (Right 5 cols) */}
      <div className="grid grid-cols-12">
        {/* Pan & Zoom Illustrated Architectural Canvas */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="col-span-12 lg:col-span-7 relative h-[460px] bg-slate-950 overflow-hidden select-none cursor-grab active:cursor-grabbing border-b lg:border-b-0 lg:border-r border-slate-800"
        >
          {/* Floating Wing Legend */}
          <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 backdrop-blur">
              LEFT WING: STREET COURTYARD (STORY)
            </span>
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 backdrop-blur">
              CENTER BAY: FIELD ENGINEERING OPS
            </span>
            <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur">
              RIGHT VAULT: JSE BOARDROOM & STATUTE
            </span>
          </div>

          {/* Transformable Architectural Scene */}
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            }}
            className="w-full h-full relative"
          >
            {/* Rich Multi-Wing Illustrated Isometric SVG Architecture */}
            <svg
              viewBox="0 0 1200 700"
              className="w-full h-full object-cover"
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

              {/* Base Architectural Floor */}
              <rect width="1200" height="700" fill="url(#floorGlow)" />
              <rect width="1200" height="700" fill="url(#isoGrid)" />

              {/* WING 1: LEFT — STREET ENTREPRENEUR COURTYARD */}
              <g>
                <polygon
                  points="30,90 390,90 390,630 30,630"
                  fill="url(#wingStreet)"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                {/* Illustrated Market Canopy & Street Workshop Stall */}
                <rect x="70" y="380" width="180" height="140" rx="10" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" />
                <polygon points="60,380 260,380 240,340 80,340" fill="#d97706" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2" />
                <circle cx="160" cy="450" r="32" fill="#f59e0b" fillOpacity="0.2" stroke="#fbbf24" strokeWidth="2" />
                {/* Balance Scale at Courtyard Gate */}
                <rect x="270" y="180" width="95" height="110" rx="8" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
                <line x1="285" y1="235" x2="350" y2="215" stroke="#fde68a" strokeWidth="3" />
                <circle cx="318" cy="225" r="8" fill="#f59e0b" />
                <text x="55" y="125" fill="#fbbf24" fontSize="15" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING I: STREET COURTYARD
                </text>
              </g>

              {/* WING 2: CENTER — FIELD OPERATIONS & ENGINEERING BAY */}
              <g>
                <polygon
                  points="410,90 790,90 790,630 410,630"
                  fill="url(#wingField)"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                {/* Illustrated High-Voltage Gantry, Server Racks & Armored Field Vehicle Bay */}
                <rect x="460" y="210" width="280" height="290" rx="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                <line x1="460" y1="300" x2="740" y2="300" stroke="#0284c7" strokeWidth="2" strokeDasharray="8 4" />
                <line x1="460" y1="400" x2="740" y2="400" stroke="#0284c7" strokeWidth="2" strokeDasharray="8 4" />
                <circle cx="600" cy="355" r="55" fill="#0ea5e9" fillOpacity="0.18" stroke="#38bdf8" strokeWidth="2.5" />
                <polygon points="575,355 600,320 625,355 600,390" fill="#38bdf8" fillOpacity="0.4" />
                <text x="440" y="125" fill="#38bdf8" fontSize="15" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING II: FIELD OPERATIONS BAY
                </text>
              </g>

              {/* WING 3: RIGHT — JSE CORPORATE BOARDROOM & STATUTORY VAULT */}
              <g>
                <polygon
                  points="810,90 1170,90 1170,630 810,630"
                  fill="url(#wingVault)"
                  stroke="#10b981"
                  strokeWidth="2"
                />
                {/* Illustrated Obsidian Boardroom Table */}
                <ellipse cx="920" cy="255" rx="85" ry="50" fill="#0f172a" stroke="#34d399" strokeWidth="2.5" />
                {/* Titanium Statutory & Formula Vault Door */}
                <circle cx="1035" cy="455" r="72" fill="#064e3b" fillOpacity="0.5" stroke="#10b981" strokeWidth="4" />
                <circle cx="1035" cy="455" r="48" fill="none" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="10 6" />
                <line x1="1035" y1="407" x2="1035" y2="503" stroke="#34d399" strokeWidth="3" />
                <line x1="987" y1="455" x2="1083" y2="455" stroke="#34d399" strokeWidth="3" />
                <text x="835" y="125" fill="#34d399" fontSize="15" fontWeight="bold" fontFamily="JetBrains Mono">
                  WING III: BOARDROOM & VAULT
                </text>
              </g>

              {/* Glowing Golden Path Connecting Loci 1 -> 2 -> 3 -> 4 -> 5 */}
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

            {/* Interactive Glowing Von Restorff Hotspot Loci Buttons */}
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
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group focus:outline-none cursor-pointer`}
                >
                  <div
                    className={`relative flex items-center gap-2 px-3 py-2 rounded-full border-2 shadow-xl transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white scale-110 font-extrabold ring-4 ring-amber-400/40'
                        : isWalked
                        ? 'bg-emerald-950/95 text-emerald-200 border-emerald-400 hover:scale-105'
                        : 'bg-slate-900/95 text-amber-200 border-amber-400/80 hover:scale-105 animate-pulse'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-950 text-amber-300 font-mono text-xs font-bold flex items-center justify-center">
                      {locus.stationNumber}
                    </span>
                    <span className="text-xs font-bold whitespace-nowrap max-w-[165px] truncate">
                      {isRevealed ? locus.landmarkTitle.split(':')[1] || locus.landmarkTitle : '??? [Blind Recall]'}
                    </span>
                    {isWalked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="absolute bottom-2.5 right-3 z-20 text-[11px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded border border-slate-800">
            Drag to Pan • Use +/- to Zoom • Click Stations 1 to {room.loci.length} in order
          </div>
        </div>

        {/* Right 5 Cols: Active Spatial Station Inspector & Triad Scenario Comparator */}
        <div className="col-span-12 lg:col-span-5 p-5 bg-slate-900 flex flex-col justify-between space-y-4">
          {selectedLocus && (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    STATION {selectedLocus.stationNumber} OF {room.loci.length} • {selectedLocus.wing}
                  </span>
                  {walkedLociIds.includes(selectedLocus.id) && (
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Encoded in Palace
                    </span>
                  )}
                </div>

                {/* Von Restorff Bizarre Visual Cue Box (Always visible to cue spatial memory!) */}
                <div className="p-3.5 rounded-xl bg-indigo-500/15 border border-indigo-400/40">
                  <div className="text-[11px] font-mono uppercase font-bold text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Von Restorff Bizarre Visual Landmark (Spatial Retrieval Trigger)</span>
                  </div>
                  <p className="text-xs text-white font-medium mt-1 leading-relaxed">
                    {selectedLocus.vonRestorffVisualCue}
                  </p>
                </div>

                {/* If in 24-Hour Blind-Recall Mode and not yet revealed, ask the user to recall first! */}
                {!isLocusRevealedInBlindMode ? (
                  <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-3">
                    <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4" />
                      <span>24-Hour Blind Memory Palace Recall Test (Labels Stripped)</span>
                    </div>
                    <p className="text-xs text-slate-200">{selectedLocus.blindRecallQuestion}</p>
                    <textarea
                      value={blindGuessInput}
                      onChange={(e) => setBlindGuessInput(e.target.value)}
                      rows={3}
                      placeholder="Type what concept, story, or statutory rule you placed at this visual landmark..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-rose-400"
                    />
                    <button
                      onClick={handleVerifyBlindRecall}
                      className="w-full py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                    >
                      Reveal & Compare Against Spatial Locus
                    </button>
                  </div>
                ) : (
                  <>
                    <h4 className="text-base font-bold text-white">{selectedLocus.landmarkTitle}</h4>

                    {/* Triad Scenario Tabs (Street vs Field Ops vs Boardroom) */}
                    <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <button
                        onClick={() => setActiveScenarioTab('STREET')}
                        className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'STREET'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>1. Street Story</span>
                      </button>
                      <button
                        onClick={() => setActiveScenarioTab('FIELD_OPS')}
                        className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'FIELD_OPS'
                            ? 'bg-sky-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>2. Field Ops</span>
                      </button>
                      <button
                        onClick={() => setActiveScenarioTab('BOARDROOM')}
                        className={`flex-1 py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                          activeScenarioTab === 'BOARDROOM'
                            ? 'bg-emerald-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        <span>3. Boardroom</span>
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      {activeScenarioTab === 'STREET' && (
                        <div>
                          <div className="text-xs font-bold text-amber-300">
                            Everyday Street Entrepreneur Scenario (Zero Jargon)
                          </div>
                          <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                            {selectedLocus.streetStoryPlainEnglish}
                          </p>
                        </div>
                      )}
                      {activeScenarioTab === 'FIELD_OPS' && (
                        <div>
                          <div className="text-xs font-bold text-sky-300">
                            High-Stakes Field Operations & Engineering Scenario
                          </div>
                          <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                            {selectedLocus.fieldOpsAnalogStory}
                          </p>
                        </div>
                      )}
                      {activeScenarioTab === 'BOARDROOM' && (
                        <div>
                          <div className="text-xs font-bold text-emerald-300">
                            Corporate Boardroom & JSE Case Scenario
                          </div>
                          <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                            {selectedLocus.corporateBoardroomStory}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Formal Textbook Definition & Statutory/Formula Lock */}
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2">
                      <div className="text-xs font-bold text-emerald-400">
                        Formal NQF 5 Textbook Definition & Statutory/Formula Lock
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        {selectedLocus.formalTextbookDefinition}
                      </p>
                      <div className="p-2 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-amber-300">
                        {selectedLocus.statutoryOrFormulaAnchor}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Next Station Stepper Button */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  Station {selectedLocus.stationNumber} of {room.loci.length}
                </span>
                <button
                  onClick={() => {
                    onInspectLocus(selectedLocus.id);
                    const nextIdx = (selectedLocus.stationNumber % room.loci.length);
                    handleSelectLocus(room.loci[nextIdx]);
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Mark Station Walked & Step to Station {(selectedLocus.stationNumber % room.loci.length) + 1} →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
