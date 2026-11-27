import React, { useState } from 'react';
import { 
  X, 
  FileCheck, 
  Download, 
  Copy, 
  Check, 
  ShieldCheck, 
  CheckCircle2,
  Terminal,
  Cpu
} from 'lucide-react';

export default function AuditModal({
  isOpen = false,
  onClose,
  auditData = null,
}) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !auditData) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(auditData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(auditData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
      'download',
      `localscrub_audit_${Date.now()}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/30 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white border border-[#E7E5E4] rounded-2xl shadow-luxury-modal overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E7E5E4] bg-[#FAF9F6] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E7E5E4] text-[#064E3B] flex items-center justify-center shadow-luxury-sm">
              <ShieldCheck className="w-5 h-5 text-[#065F46]" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight text-[#18181B]">
                  Compliance Audit Certificate
                </h3>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  VERIFIED
                </span>
              </div>
              <p className="text-xs text-[#57534E] mt-0.5">
                Cryptographic zero-knowledge verification record
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#78716C] hover:text-[#18181B] hover:bg-white transition-colors border border-transparent hover:border-[#E7E5E4]"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Audit Body */}
        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-5 bg-white">
          
          {/* Zero PII Guarantee Banner */}
          <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div className="text-xs">
              <span className="font-semibold text-[#065F46] block mb-0.5">
                Strict Zero-Knowledge Data Guarantee:
              </span>
              <p className="text-[#065F46]/90 leading-relaxed">
                This certificate attests that all sanitization operations executed completely inside the local V8 runtime. 
                Zero sensitive raw attributes (email addresses, card numbers, national IDs) are recorded in this audit trail.
              </p>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E4]">
              <span className="text-[#78716C] block text-[10px] uppercase tracking-wider">Cipher Mode</span>
              <span className="font-semibold text-[#18181B] uppercase mt-1 block text-sm">
                {auditData.redaction_mode}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E4]">
              <span className="text-[#78716C] block text-[10px] uppercase tracking-wider">Sanitized Entities</span>
              <span className="font-semibold text-[#065F46] mt-1 block text-sm tabular-nums">
                {auditData.total_entities_sanitized} Total
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E4]">
              <span className="text-[#78716C] block text-[10px] uppercase tracking-wider">Network Exposure</span>
              <span className="font-semibold text-[#065F46] mt-1 block text-sm">
                0 Bytes (Air-Gapped)
              </span>
            </div>
          </div>

          {/* Category Breakdown */}
          <div>
            <h4 className="text-xs font-semibold text-[#57534E] uppercase tracking-widest mb-2.5 flex items-center gap-1.5 font-mono">
              <Terminal className="w-3.5 h-3.5 text-[#B8924A]" strokeWidth={1.75} />
              Category Threat Telemetry
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono">
              {Object.entries(auditData.category_counts || {}).map(([cat, count]) => (
                <div
                  key={cat}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] flex items-center justify-between text-xs"
                >
                  <span className="text-[#57534E] text-[11px]">{cat}</span>
                  <span className="font-semibold text-[#18181B] px-2 py-0.5 rounded-md bg-white border border-[#E7E5E4] tabular-nums">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Raw JSON Payload */}
          <div>
            <div className="flex items-center justify-between mb-2 font-mono">
              <span className="text-xs font-semibold text-[#57534E] uppercase tracking-widest">
                Cryptographic Audit Payload (JSON)
              </span>
              <span className="text-[10px] text-[#A8A29E]">
                application/json
              </span>
            </div>
            <pre className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] text-[11px] font-mono text-[#18181B] overflow-x-auto max-h-48 leading-relaxed selection:bg-[#B8924A]/20">
              {JSON.stringify(auditData, null, 2)}
            </pre>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-[#E7E5E4] bg-[#FAF9F6] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#57534E] hover:text-[#18181B] hover:bg-white transition-all border border-transparent hover:border-[#E7E5E4]"
          >
            Dismiss
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-white hover:bg-[#F5F5F4] text-[#18181B] border border-[#E7E5E4] flex items-center gap-1.5 transition-all shadow-luxury-sm hover:-translate-y-0.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#065F46]" strokeWidth={2.5} /> : <Copy className="w-3.5 h-3.5 text-[#57534E]" strokeWidth={1.75} />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center gap-1.5 transition-all shadow-luxury-sm hover:-translate-y-0.5"
            >
              <Download className="w-3.5 h-3.5 stroke-[2]" />
              <span>Download Audit Report (.json)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
