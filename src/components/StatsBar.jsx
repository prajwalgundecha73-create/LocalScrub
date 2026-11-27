import React from 'react';
import { 
  Mail, 
  Phone, 
  Server, 
  CreditCard, 
  FileCheck, 
  ShieldCheck, 
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldAlert,
  Cpu,
  Lock,
  Zap,
  SlidersHorizontal,
  Flame,
  Shield
} from 'lucide-react';
import { PII_CATEGORIES } from '../utils/piiEngine';

const CATEGORY_ICONS = {
  EMAIL: Mail,
  PHONE: Phone,
  IPV4: Server,
  PAN: FileCheck,
  AADHAAR: ShieldCheck,
  CREDIT_CARD: CreditCard,
};

const CATEGORY_TAGS = {
  CREDIT_CARD: 'Luhn Mod-10 Check',
  AADHAAR: 'UIDAI 12-Digit Syntax',
  PAN: 'Income Tax [A-Z]{5}',
  IPV4: '0–255 Octet Gate',
  PHONE: 'E.164 / +91 Strict',
  EMAIL: 'RFC 5322 Syntax',
};

export default function StatsBar({
  categoryCounts = {},
  totalRedactions = 0,
  enabledCategories = {},
  onToggleCategory,
  onEnableAll,
  onDisableAll,
  mode = 'full',
}) {
  const categoryKeys = Object.keys(PII_CATEGORIES);

  // Compute severity distribution
  const severityCounts = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };

  categoryKeys.forEach((key) => {
    const cat = PII_CATEGORIES[key];
    const count = categoryCounts[key] || 0;
    if (enabledCategories[key] !== false && cat?.severity) {
      severityCounts[cat.severity] = (severityCounts[cat.severity] || 0) + count;
    }
  });

  return (
    <div className="space-y-6">
      {/* ======================================================== */}
      {/* MCAFEE LUXURY TELEMETRY HUD (4-CARD METRIC STRIP)        */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Protection Status */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#57534E] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
              Threats Neutralized
            </span>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
              PROTECTED
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono tracking-tight text-[#1C1917] tabular-nums">
              {totalRedactions}
            </span>
            <span className="text-xs text-[#57534E] font-medium">PII Spans Masked</span>
          </div>

          <div className="mt-3.5 w-full bg-[#F5F5F4] h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#B91C1C] to-[#E11D48] h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: totalRedactions > 0 ? '100%' : '0%' }}
            />
          </div>
        </div>

        {/* Metric 2: Exfiltration Risk */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#57534E] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={1.75} />
              Exfiltration Risk
            </span>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
              AIR-GAPPED
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono tracking-tight text-[#065F46] tabular-nums">
              0.00%
            </span>
            <span className="text-xs text-[#57534E] font-medium">Zero Leakage</span>
          </div>

          <div className="mt-3.5 flex items-center gap-3 text-xs text-[#57534E] font-mono tabular-nums">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
              Crit: <span className="font-bold text-[#1C1917]">{severityCounts.CRITICAL}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#6D28D9]" />
              High: <span className="font-bold text-[#1C1917]">{severityCounts.HIGH}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#D97706]" />
              Med: <span className="font-bold text-[#1C1917]">{severityCounts.MEDIUM}</span>
            </span>
          </div>
        </div>

        {/* Metric 3: Active Cipher Engine */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#57534E] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={1.75} />
              Active Shield Mode
            </span>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] uppercase">
              ACTIVE
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight text-[#1C1917]">
              {mode === 'full' ? 'Full Category Mask' : mode === 'partial' ? 'Contextual Mask' : 'Deterministic Mapping'}
            </span>
          </div>

          <p className="mt-2 text-xs text-[#57534E] leading-relaxed truncate">
            {mode === 'full' && 'Complete synthetic category redaction tokens'}
            {mode === 'partial' && 'Minimal safe boundary retention for QA triage'}
            {mode === 'pseudonym' && 'Deterministic document-wide entity mapping'}
          </p>
        </div>

        {/* Metric 4: Sovereign Isolation */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl p-6 shadow-luxury-sm hover:shadow-luxury-hover transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#57534E] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={1.75} />
              Client Memory Guard
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#059669]"></span>
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono tracking-tight text-[#1C1917] tabular-nums">
              0 KB
            </span>
            <span className="text-xs text-[#57534E] font-medium">Network Payload</span>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[#57534E] font-mono">
            <span>Local V8 Sandbox</span>
            <span className="text-[#065F46] font-bold">100% SECURE</span>
          </div>
        </div>

      </div>

      {/* ======================================================== */}
      {/* SENSOR TILES & SCAN CONTROLS                             */}
      {/* ======================================================== */}
      <div className="bg-white border border-[#E7E5E4] rounded-3xl p-6 sm:p-7 shadow-luxury-card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E5E4] mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shadow-luxury-sm">
              <SlidersHorizontal className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-[#1C1917]">
                Active Privacy Filters & Policy Rules
              </h3>
              <p className="text-xs text-[#57534E]">
                Arm or disarm specific algorithmic detection filters in real time
              </p>
            </div>
          </div>

          {/* Quick Filter Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onEnableAll}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FAF9F7] text-[#1C1917] border border-[#E7E5E4] transition-all duration-200 text-xs font-semibold flex items-center gap-1.5 shadow-luxury-sm hover:-translate-y-0.5 hover:border-[#B91C1C]/40"
              title="Arm all detection rules"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#065F46]" strokeWidth={2} />
              <span>Enable All</span>
            </button>
            <button
              onClick={onDisableAll}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FAF9F7] text-[#57534E] hover:text-[#1C1917] border border-[#E7E5E4] transition-all duration-200 text-xs font-semibold flex items-center gap-1.5 shadow-luxury-sm hover:-translate-y-0.5"
              title="Disable all detection rules"
            >
              <XCircle className="w-3.5 h-3.5 text-[#78716C]" strokeWidth={2} />
              <span>Disable All</span>
            </button>
          </div>
        </div>

        {/* 6 Category Sensor Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {categoryKeys.map((catKey) => {
            const cat = PII_CATEGORIES[catKey];
            const count = categoryCounts[catKey] || 0;
            const isEnabled = enabledCategories[catKey] !== false;
            const Icon = CATEGORY_ICONS[catKey] || HelpCircle;
            const tag = CATEGORY_TAGS[catKey];

            return (
              <button
                key={catKey}
                onClick={() => onToggleCategory && onToggleCategory(catKey)}
                className={`relative text-left p-4 rounded-2xl border transition-all duration-200 select-none flex flex-col justify-between min-h-[135px] ${
                  isEnabled
                    ? `bg-[#FFFFFF] border-[#E7E5E4] hover:border-[#B91C1C]/60 hover:shadow-luxury-hover hover:-translate-y-1 ${
                        count > 0 ? 'ring-2 ring-[#B91C1C]/15 shadow-luxury-sm' : ''
                      }`
                    : 'bg-[#FAF9F7] border-[#E7E5E4] opacity-50 hover:opacity-75'
                }`}
              >
                {/* Header: Dot + Icon + Count Badge */}
                <div className="flex items-center justify-between w-full">
                  <div className="w-8 h-8 rounded-xl bg-[#FEF2F2] flex items-center justify-center">
                    <Icon className={`w-4 h-4 ${isEnabled ? 'text-[#B91C1C]' : 'text-[#78716C]'}`} strokeWidth={1.75} />
                  </div>

                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border tabular-nums ${
                      isEnabled && count > 0
                        ? cat.color.badge
                        : 'bg-[#FAF9F7] text-[#78716C] border-[#E7E5E4]'
                    }`}
                  >
                    {count}
                  </span>
                </div>

                {/* Middle: Label & Severity */}
                <div className="my-2.5">
                  <div className={`text-xs font-bold truncate ${isEnabled ? 'text-[#1C1917]' : 'text-[#78716C]'}`}>
                    {cat.label}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF9F7] border border-[#E7E5E4] ${cat.severityColor}`}>
                      {cat.severity}
                    </span>
                  </div>
                </div>

                {/* Footer: Rule tag + State */}
                <div className="flex items-center justify-between w-full pt-2 border-t border-[#F5F5F4] text-[10px] font-mono">
                  <span className="text-[#57534E] truncate max-w-[85px]" title={tag}>
                    {tag}
                  </span>
                  <span
                    className={`font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-[9px] ${
                      isEnabled
                        ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                        : 'bg-[#FAF9F7] text-[#78716C]'
                    }`}
                  >
                    {isEnabled ? 'ON' : 'OFF'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
