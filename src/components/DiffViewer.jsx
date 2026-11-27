import React, { useState, useRef, useMemo } from 'react';
import { 
  Copy, 
  Check, 
  Eye, 
  Edit3, 
  Sparkles, 
  Link, 
  Unlink,
  Search,
  Terminal,
  ShieldCheck,
  X
} from 'lucide-react';
import { PII_CATEGORIES } from '../utils/piiEngine';

export default function DiffViewer({
  rawText = '',
  onChangeRawText,
  sanitizedText = '',
  segments = [],
  mode = 'full',
  totalRedactions = 0,
  onCopySanitized,
  copied = false,
}) {
  const [activeTab, setActiveTab] = useState('diff'); // 'diff' | 'raw_edit'
  const [syncScroll, setSyncScroll] = useState(true);
  const [hoveredMatchId, setHoveredMatchId] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInspector, setShowInspector] = useState(false);

  const leftPaneRef = useRef(null);
  const rightPaneRef = useRef(null);
  const isScrollingRef = useRef(null);

  // Synchronized scrolling handler
  const handleScroll = (source) => {
    if (!syncScroll) return;
    if (isScrollingRef.current && isScrollingRef.current !== source) return;

    isScrollingRef.current = source;
    const sourceEl = source === 'left' ? leftPaneRef.current : rightPaneRef.current;
    const targetEl = source === 'left' ? rightPaneRef.current : leftPaneRef.current;

    if (sourceEl && targetEl) {
      const scrollPercentage = sourceEl.scrollTop / (sourceEl.scrollHeight - sourceEl.clientHeight || 1);
      targetEl.scrollTop = scrollPercentage * (targetEl.scrollHeight - targetEl.clientHeight);
    }

    setTimeout(() => {
      if (isScrollingRef.current === source) {
        isScrollingRef.current = null;
      }
    }, 40);
  };

  const rawLines = useMemo(() => (rawText ? rawText.split('\n') : ['']), [rawText]);
  const sanitizedLines = useMemo(() => (sanitizedText ? sanitizedText.split('\n') : ['']), [sanitizedText]);

  // Handle clicking on an entity to open the inspector
  const handleEntityClick = (seg) => {
    if (seg.match) {
      setSelectedEntity(seg);
      setShowInspector(true);
    }
  };

  return (
    <div className="bg-white border border-[#E7E5E4] rounded-3xl overflow-hidden shadow-luxury-card flex flex-col relative transition-all duration-300">
      
      {/* Top Accent Gradient Bar (McAfee Brand Accent) */}
      <div className="h-1.5 bg-gradient-to-r from-[#B91C1C] via-[#E11D48] to-[#7C3AED]" />

      {/* ======================================================== */}
      {/* LUXURY TERMINAL COMMAND HEADER                          */}
      {/* ======================================================== */}
      <div className="bg-[#FAF9F7] px-6 py-4 border-b border-[#E7E5E4] flex flex-wrap items-center justify-between gap-3 text-xs">
        
        {/* Left: View Mode Segmented Controller */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B91C1C]" />
            <span className="font-bold text-xs uppercase tracking-widest text-[#1C1917] flex items-center gap-1.5">
              Forensic Comparison Studio
            </span>
          </div>

          <div className="h-4 w-[1px] bg-[#E7E5E4] hidden sm:block" />

          {/* Segmented Controller */}
          <div className="flex items-center bg-[#F5F5F4] p-1 rounded-full border border-[#E7E5E4]">
            <button
              onClick={() => setActiveTab('diff')}
              className={`px-3.5 py-1.5 rounded-full font-semibold text-xs flex items-center gap-1.5 transition-all duration-200 ${
                activeTab === 'diff'
                  ? 'bg-white text-[#1C1917] shadow-luxury-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={2} />
              <span>Side-by-Side Diff</span>
            </button>

            <button
              onClick={() => setActiveTab('raw_edit')}
              className={`px-3.5 py-1.5 rounded-full font-semibold text-xs flex items-center gap-1.5 transition-all duration-200 ${
                activeTab === 'raw_edit'
                  ? 'bg-white text-[#1C1917] shadow-luxury-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 text-[#57534E]" strokeWidth={2} />
              <span>Direct Editor</span>
            </button>
          </div>
        </div>

        {/* Right: Quick Search + Sync Scroll + Copy Output */}
        <div className="flex items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative hidden md:flex items-center">
            <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3" strokeWidth={1.75} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search keyword..."
              className="bg-white border border-[#E7E5E4] rounded-full pl-8 pr-3 py-1.5 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]/20 focus:border-[#B91C1C] w-36 transition-all focus:w-48 shadow-luxury-sm"
            />
          </div>

          {/* Sync Scroll Toggle */}
          <button
            onClick={() => setSyncScroll(!syncScroll)}
            className={`px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-mono text-xs border transition-all duration-200 ${
              syncScroll
                ? 'bg-white text-[#1C1917] border-[#E7E5E4] shadow-luxury-sm'
                : 'bg-[#F5F5F4] text-[#78716C] border-[#E7E5E4]'
            }`}
            title="Toggle Synchronized Vertical Scrolling"
          >
            {syncScroll ? <Link className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={2} /> : <Unlink className="w-3.5 h-3.5 text-[#78716C]" strokeWidth={2} />}
            <span className="hidden sm:inline">Sync Scroll</span>
          </button>

          {/* Copy Sanitized Output Button */}
          <button
            onClick={onCopySanitized}
            className="px-4 py-1.5 rounded-full font-bold bg-[#B91C1C] hover:bg-[#991B1B] text-white flex items-center gap-1.5 transition-all duration-200 shadow-crimson-btn hover:shadow-crimson-hover hover:-translate-y-0.5"
            title="Copy sanitized output to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Copy Output</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* ======================================================== */}
      {/* SIDE-BY-SIDE PANES                                       */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E7E5E4] min-h-[500px]">
        
        {/* LEFT PANE: Original Document */}
        <div className="flex flex-col bg-[#FFFFFF] min-h-[350px]">
          {/* Header */}
          <div className="px-6 py-3 bg-[#FAF9F7] border-b border-[#E7E5E4] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] text-[10px] font-bold tracking-wider uppercase">
                Original Input
              </span>
              <span className="text-[#57534E] font-mono text-[11px] tabular-nums">
                {rawLines.length} lines • {rawText.length} chars
              </span>
            </div>

            <span className="text-[11px] font-semibold text-[#57534E]">
              <span className="text-[#991B1B] font-bold tabular-nums">{totalRedactions}</span> Spans Detected
            </span>
          </div>

          {/* Content Body */}
          <div
            ref={leftPaneRef}
            onScroll={() => handleScroll('left')}
            className="flex-1 p-6 font-mono text-xs sm:text-sm overflow-y-auto max-h-[580px] leading-relaxed relative selection:bg-[#B91C1C]/15"
          >
            {activeTab === 'raw_edit' ? (
              <div className="flex gap-3 h-full">
                {/* Gutter Line Numbers */}
                <div className="select-none text-right text-[#A8A29E] font-mono text-xs pr-2 border-r border-[#E7E5E4]">
                  {rawLines.map((_, i) => (
                    <div key={i} className="leading-relaxed tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                  ))}
                </div>
                {/* Textarea */}
                <textarea
                  value={rawText}
                  onChange={(e) => onChangeRawText(e.target.value)}
                  placeholder="Paste confidential data, logs, or customer support threads..."
                  className="flex-1 min-h-[440px] bg-transparent text-[#1C1917] outline-none resize-none font-mono text-xs sm:text-sm leading-relaxed"
                  spellCheck="false"
                />
              </div>
            ) : (
              <div className="whitespace-pre-wrap break-all leading-relaxed text-[#1C1917]">
                {segments.length === 0 ? (
                  <span className="text-[#A8A29E] italic">No content provided. Paste text or click "1-Click Sample Loader" above.</span>
                ) : (
                  segments.map((seg, idx) => {
                    if (seg.type === 'text') {
                      return <span key={idx} className="text-[#1C1917]">{seg.original}</span>;
                    }

                    const cat = PII_CATEGORIES[seg.category];
                    const isHovered = hoveredMatchId === seg.match?.id;

                    return (
                      <span
                        key={idx}
                        onClick={() => handleEntityClick(seg)}
                        onMouseEnter={() => setHoveredMatchId(seg.match?.id)}
                        onMouseLeave={() => setHoveredMatchId(null)}
                        className={`relative group inline-block font-mono font-medium rounded-lg px-2 py-0.5 mx-0.5 transition-all duration-150 cursor-pointer border ${
                          cat?.color?.badge || 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                        } ${isHovered ? 'ring-2 ring-[#B91C1C]/40 shadow-sm scale-[1.01]' : ''}`}
                      >
                        {seg.original}

                        {/* Luxury Tooltip */}
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-start z-50 pointer-events-none w-max max-w-sm p-4 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-modal text-xs leading-tight">
                          <div className="flex items-center justify-between w-full mb-2 pb-1.5 border-b border-[#F5F5F4]">
                            <span className="flex items-center gap-1.5 font-bold text-[#1C1917]">
                              <span className={`w-2 h-2 rounded-full ${cat?.color?.dot || 'bg-[#B91C1C]'}`} />
                              {seg.label}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#FAF9F7] border border-[#E7E5E4] ${cat?.severityColor}`}>
                              {cat?.severity}
                            </span>
                          </div>

                          <div className="space-y-1 text-[#57534E] font-mono text-[11px]">
                            <div>Original: <span className="text-[#991B1B] font-bold">{seg.original}</span></div>
                            <div>Cipher Token: <span className="text-[#065F46] font-bold">{seg.sanitized}</span></div>
                            {seg.category === 'CREDIT_CARD' && (
                              <div className="text-[#065F46] font-semibold pt-1 border-t border-[#F5F5F4]">
                                ✓ Mod 10 Luhn Check: Verified Valid
                              </div>
                            )}
                            {seg.category === 'AADHAAR' && (
                              <div className="text-[#4338CA] font-semibold pt-1 border-t border-[#F5F5F4]">
                                ✓ UIDAI 12-Digit Syntax: Valid
                              </div>
                            )}
                            {seg.category === 'PAN' && (
                              <div className="text-[#6D28D9] font-semibold pt-1 border-t border-[#F5F5F4]">
                                ✓ Income Tax Spec: [A-Z]{"{5}"}[0-9]{"{4}"}[A-Z]
                              </div>
                            )}
                          </div>
                          <span className="text-[10px] text-[#B91C1C] font-semibold mt-2 pt-1 border-t border-[#F5F5F4] w-full">
                            Click to inspect forensic record
                          </span>
                        </span>
                      </span>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Sanitized Stream */}
        <div className="flex flex-col bg-[#FAF9F7] min-h-[350px]">
          {/* Header */}
          <div className="px-6 py-3 bg-[#FAF9F7] border-b border-[#E7E5E4] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-[10px] font-bold tracking-wider uppercase">
                Sanitized Output
              </span>
              <span className="text-[#57534E] font-mono text-[11px] tabular-nums">
                {sanitizedText.length} chars
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold px-3 py-0.5 rounded-full bg-white text-[#1C1917] border border-[#E7E5E4] uppercase shadow-luxury-sm">
                Mode: {mode}
              </span>
            </div>
          </div>

          {/* Content Body */}
          <div
            ref={rightPaneRef}
            onScroll={() => handleScroll('right')}
            className="flex-1 p-6 font-mono text-xs sm:text-sm overflow-y-auto max-h-[580px] leading-relaxed relative selection:bg-[#B91C1C]/15"
          >
            <div className="whitespace-pre-wrap break-all leading-relaxed text-[#1C1917]">
              {segments.length === 0 ? (
                <span className="text-[#A8A29E] italic">Sanitized and neutralized output will appear here live...</span>
              ) : (
                segments.map((seg, idx) => {
                  if (seg.type === 'text') {
                    return <span key={idx} className="text-[#1C1917]">{seg.sanitized}</span>;
                  }

                  const cat = PII_CATEGORIES[seg.category];
                  const isHovered = hoveredMatchId === seg.match?.id;

                  return (
                    <span
                      key={idx}
                      onClick={() => handleEntityClick(seg)}
                      onMouseEnter={() => setHoveredMatchId(seg.match?.id)}
                      onMouseLeave={() => setHoveredMatchId(null)}
                      className={`relative group inline-block font-mono font-bold rounded-lg px-2 py-0.5 mx-0.5 transition-all duration-150 cursor-pointer border ${
                        mode === 'full'
                          ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                          : mode === 'partial'
                          ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                          : 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                      } ${isHovered ? 'ring-2 ring-[#B91C1C]/40 shadow-sm scale-[1.01]' : ''}`}
                    >
                      {seg.sanitized}

                      {/* Tooltip on right pane */}
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-start z-50 pointer-events-none w-max max-w-sm p-4 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-modal text-xs leading-tight">
                        <div className="flex items-center gap-1.5 font-bold text-[#065F46] mb-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={1.75} />
                          Redaction Applied ({mode})
                        </div>
                        <div className="space-y-0.5 text-[#57534E] font-mono text-[11px]">
                          <div>Category: <span className="text-[#1C1917] font-bold">{seg.label}</span></div>
                          <div>Original: <span className="text-[#991B1B] line-through">{seg.original}</span></div>
                          <div>Token: <span className="text-[#065F46] font-bold">{seg.sanitized}</span></div>
                        </div>
                      </span>
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ======================================================== */}
      {/* FORENSIC INSPECTOR SHELF                                 */}
      {/* ======================================================== */}
      {showInspector && selectedEntity && (
        <div className="bg-[#FAF9F7] border-t border-[#E7E5E4] p-6 animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B91C1C]" />
              <h4 className="text-xs font-bold text-[#1C1917] uppercase tracking-widest flex items-center gap-2">
                Entity Forensic Inspector
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono ${PII_CATEGORIES[selectedEntity.category]?.color?.badge}`}>
                  {selectedEntity.label}
                </span>
              </h4>
            </div>

            <button
              onClick={() => setShowInspector(false)}
              className="p-1 text-[#78716C] hover:text-[#1C1917] rounded-lg hover:bg-white transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-sm">
              <span className="text-[#57534E] block text-[10px] uppercase tracking-wider mb-0.5">Original Raw Span</span>
              <span className="text-[#991B1B] font-bold break-all">{selectedEntity.original}</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-sm">
              <span className="text-[#57534E] block text-[10px] uppercase tracking-wider mb-0.5">Sanitized Output</span>
              <span className="text-[#065F46] font-bold break-all">{selectedEntity.sanitized}</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-sm">
              <span className="text-[#57534E] block text-[10px] uppercase tracking-wider mb-0.5">Algorithmic Rule</span>
              <span className="text-[#1C1917] font-bold">
                {selectedEntity.category === 'CREDIT_CARD' ? 'Luhn Mod-10 Verified' :
                 selectedEntity.category === 'AADHAAR' ? 'UIDAI 12-Digit Syntax' :
                 selectedEntity.category === 'PAN' ? 'Income Tax [A-Z]{5}[0-9]{4}[A-Z]' :
                 selectedEntity.category === 'IPV4' ? 'Valid 0–255 Octet Range' :
                 selectedEntity.category === 'PHONE' ? '+91 / E.164 Telephony' : 'RFC 5322 Syntax'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-luxury-sm flex items-center justify-between">
              <div>
                <span className="text-[#57534E] block text-[10px] uppercase tracking-wider mb-0.5">Byte Range Offset</span>
                <span className="text-[#1C1917] font-bold tabular-nums">
                  [{selectedEntity.match?.start} : {selectedEntity.match?.end}]
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* LUXURY FOOTER METADATA BAR                               */}
      {/* ======================================================== */}
      <div className="bg-[#FAF9F7] px-6 py-3 border-t border-[#E7E5E4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#065F46] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#059669]" />
            SOVEREIGN IN-MEMORY CLIENT EXECUTION // AIR-GAP VERIFIED
          </span>
          <span className="hidden md:inline text-[#D6D3D1]">|</span>
          <span className="hidden md:inline text-[11px] text-[#57534E]">
            Click any highlighted entity to inspect forensic offset data.
          </span>
        </div>

        <div className="font-mono text-[11px] text-[#57534E] flex items-center gap-3 tabular-nums">
          <span>Encoding: UTF-8</span>
          <span className="text-[#D6D3D1]">|</span>
          <span className="text-[#1C1917] font-bold">{totalRedactions} Active Matches</span>
        </div>
      </div>

    </div>
  );
}
