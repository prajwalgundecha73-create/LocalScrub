import React, { useState } from 'react';
import { 
  X, 
  Key, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  Download, 
  Search, 
  ArrowRight,
  Cpu,
  Lock
} from 'lucide-react';
import { PII_CATEGORIES } from '../utils/piiEngine';

export default function PseudonymDrawer({
  isOpen = false,
  onClose,
  pseudonymMap = [],
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState({});
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const toggleReveal = (token) => {
    setRevealedIds(prev => ({
      ...prev,
      [token]: !prev[token]
    }));
  };

  const filteredMap = pseudonymMap.filter(item => {
    const q = searchQuery.toLowerCase();
    return (
      item.token.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.raw.toLowerCase().includes(q)
    );
  });

  const handleCopyJSON = () => {
    const json = JSON.stringify(pseudonymMap, null, 2);
    navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCSV = () => {
    const header = 'Pseudonym_Token,Category,Occurrences_Count,Masked_Preview\n';
    const rows = pseudonymMap
      .map(item => `"${item.token}","${item.category}",${item.count},"${item.maskedPreview}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pseudonym_mapping_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/25 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Background click to dismiss */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Container */}
      <div className="relative w-full max-w-xl h-full bg-white border-l border-[#E7E5E4] shadow-luxury-modal flex flex-col z-10 animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#E7E5E4] flex items-center justify-between bg-[#FAF9F6]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E7E5E4] text-[#B8924A] flex items-center justify-center shadow-luxury-sm">
              <Key className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight text-[#18181B]">
                  Deterministic Pseudonym Vault
                </h3>
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF9F6] text-[#B8924A] border border-[#E7E5E4] tabular-nums">
                  {pseudonymMap.length} Unique
                </span>
              </div>
              <p className="text-xs text-[#57534E] mt-0.5">
                Relational cross-document consistency mapping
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

        {/* Security Callout & Action Bar */}
        <div className="p-5 bg-[#FAF9F6] border-b border-[#E7E5E4] space-y-3.5">
          <div className="flex items-start gap-3 text-xs text-[#57534E] bg-white border border-[#E7E5E4] p-4 rounded-xl shadow-luxury-sm">
            <Cpu className="w-4 h-4 text-[#B8924A] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <span className="font-semibold text-[#18181B] block mb-0.5">Relational Cryptographic Integrity:</span>
              If the same identity appears multiple times across your data, it consistently maps to the exact same pseudonym token (e.g. <code className="text-[#065F46] font-mono font-semibold">EMAIL_01</code>) to preserve analytics integrity without exposing raw PII.
            </div>
          </div>

          {/* Search Bar & Export Buttons */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search token, category, or value..."
                className="w-full bg-white border border-[#E7E5E4] rounded-xl pl-9 pr-3 py-2 text-xs text-[#18181B] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#B8924A]/25 focus:border-[#B8924A] shadow-luxury-sm"
              />
            </div>

            <button
              onClick={handleCopyJSON}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F4] text-[#18181B] text-xs font-mono font-semibold flex items-center gap-1.5 transition-all border border-[#E7E5E4] shadow-luxury-sm hover:-translate-y-0.5"
              title="Copy vault as JSON"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#065F46]" strokeWidth={2.5} /> : <Copy className="w-3.5 h-3.5 text-[#57534E]" strokeWidth={1.75} />}
              <span>{copied ? 'Copied' : 'JSON'}</span>
            </button>

            <button
              onClick={handleDownloadCSV}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F4] text-[#18181B] text-xs font-mono font-semibold flex items-center gap-1.5 transition-all border border-[#E7E5E4] shadow-luxury-sm hover:-translate-y-0.5"
              title="Download vault as CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#57534E]" strokeWidth={1.75} />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* Mappings Cards List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAF9F6]">
          {filteredMap.length === 0 ? (
            <div className="text-center py-16 text-[#A8A29E] text-xs font-mono">
              No pseudonym mappings found matching search query.
            </div>
          ) : (
            filteredMap.map((item) => {
              const cat = PII_CATEGORIES[item.category];
              const isRevealed = revealedIds[item.token];

              return (
                <div
                  key={item.token}
                  className="p-4 rounded-xl bg-white border border-[#E7E5E4] hover:border-[#D6D3D1] shadow-luxury-sm hover:shadow-luxury transition-all flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-md bg-[#FAF9F6] text-[#065F46] border border-[#E7E5E4]">
                        {item.token}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#A8A29E]" strokeWidth={1.75} />
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cat?.color?.badge}`}>
                        {item.label}
                      </span>
                    </div>

                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#FAF9F6] text-[#57534E] border border-[#E7E5E4] tabular-nums">
                      {item.count} {item.count === 1 ? 'occurrence' : 'occurrences'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-[#FAF9F6] px-3.5 py-2.5 rounded-xl border border-[#E7E5E4] text-xs">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-[#78716C] text-[10px] uppercase tracking-wider">Preview:</span>
                      <span className={isRevealed ? 'text-[#92400E] font-semibold break-all' : 'text-[#18181B] font-medium break-all'}>
                        {isRevealed ? item.raw : item.maskedPreview}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleReveal(item.token)}
                      className="p-1 rounded text-[#78716C] hover:text-[#18181B] transition-colors"
                      title={isRevealed ? "Hide raw value" : "Reveal raw value for forensic verification"}
                    >
                      {isRevealed ? <EyeOff className="w-3.5 h-3.5 text-[#B8924A]" strokeWidth={1.75} /> : <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-5 border-t border-[#E7E5E4] bg-[#FAF9F6] flex items-center justify-between text-xs text-[#57534E]">
          <span className="font-mono text-[11px]">Volatile Memory Table • Never Persisted</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium text-xs transition-all shadow-luxury-sm hover:-translate-y-0.5"
          >
            Close Vault
          </button>
        </div>

      </div>
    </div>
  );
}
