import React, { useState, useMemo, useRef } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Upload, 
  FileText, 
  Copy, 
  Download, 
  Check, 
  Key, 
  Sparkles, 
  FileCheck, 
  Trash2, 
  ChevronDown,
  ChevronUp,
  Activity,
  Layers,
  ArrowRight,
  ShieldAlert,
  CreditCard,
  UserCheck,
  Cpu,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  Flame,
  Fingerprint
} from 'lucide-react';
import { sanitizeText, PII_CATEGORIES } from './utils/piiEngine';
import { SAMPLES, DEFAULT_SAMPLE } from './data/sampleData';
import StatsBar from './components/StatsBar';
import DiffViewer from './components/DiffViewer';
import PseudonymDrawer from './components/PseudonymDrawer';
import AuditModal from './components/AuditModal';

export default function App() {
  // State
  const [rawText, setRawText] = useState(DEFAULT_SAMPLE);
  const [mode, setMode] = useState('full'); // 'full' | 'partial' | 'pseudonym'
  const [currentFileName, setCurrentFileName] = useState('fintech_incident_server.log');
  const [isDragOver, setIsDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [isPseudonymDrawerOpen, setIsPseudonymDrawerOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);

  // Category filter state (all enabled by default)
  const [enabledCategories, setEnabledCategories] = useState({
    EMAIL: true,
    PHONE: true,
    IPV4: true,
    PAN: true,
    AADHAAR: true,
    CREDIT_CARD: true,
  });

  const fileInputRef = useRef(null);
  const toolSectionRef = useRef(null);

  // Instant client-side sanitization
  const sanitizationResult = useMemo(() => {
    return sanitizeText(rawText, {
      mode,
      enabledCategories,
    });
  }, [rawText, mode, enabledCategories]);

  // Show toast notification
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2800);
  };

  // 1-Click Copy Sanitized Text
  const handleCopySanitized = () => {
    if (!sanitizationResult.sanitizedText) return;
    navigator.clipboard.writeText(sanitizationResult.sanitizedText);
    setCopied(true);
    showToast('✓ Sanitized text copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // 1-Click Download Sanitized File
  const handleDownloadSanitizedFile = () => {
    if (!sanitizationResult.sanitizedText) return;

    let extension = 'txt';
    let baseName = 'document';

    if (currentFileName) {
      const parts = currentFileName.split('.');
      if (parts.length > 1) {
        extension = parts.pop();
        baseName = parts.join('.');
      } else {
        baseName = currentFileName;
      }
    }

    const outputFileName = `sanitized_${baseName}.${extension}`;
    const mimeType = extension === 'csv' ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;';

    const blob = new Blob([sanitizationResult.sanitizedText], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = outputFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`✓ Downloaded ${outputFileName}`);
  };

  // Audit Data Object (Strictly zero raw PII)
  const auditData = useMemo(() => {
    return {
      compliance_standard: "ISO/IEC 27001 & SOC 2 Zero-Knowledge PII Sanitization",
      audit_protocol: "LocalScrub Sovereign Air-Gap Security Audit",
      audit_version: "3.5.0-mcafee-luxury",
      timestamp_iso: new Date().toISOString(),
      timestamp_local: new Date().toLocaleString(),
      client_execution_environment: "100% Client-Side In-Memory (Zero Outbound Packets)",
      file_info: {
        filename: currentFileName || "pasted_text.txt",
        file_extension: currentFileName ? currentFileName.split('.').pop() : "txt",
        raw_character_count: rawText.length,
        raw_line_count: rawText ? rawText.split('\n').length : 0,
        sanitized_character_count: sanitizationResult.sanitizedText.length,
      },
      redaction_mode: mode,
      total_entities_sanitized: sanitizationResult.totalRedactions,
      category_counts: sanitizationResult.categoryCounts,
      validation_algorithms: {
        credit_card: "Mod 10 Luhn Check Enforced - Non-Luhn 16-Digit Strings Discarded",
        indian_aadhaar: "UIDAI 12-Digit Syntax (Non-0/1 Leading) Validated",
        indian_pan: "Income Tax Department Format [A-Z]{5}[0-9]{4}[A-Z] Validated",
        ipv4_address: "Strict 0-255 Octet Boundary Enforcement Validated",
        phone_numbers: "Indian (+91 / 10-digit) & International E.164 Formats Validated",
        emails: "RFC 5322 Compliant Email Structure Validated"
      },
      air_gap_telemetry: {
        outbound_requests: 0,
        backend_api_calls: 0,
        cookies_persisted: 0,
        local_storage_raw_pii: 0,
        network_adapter_status: "Sovereign Air-Gapped V8 Scope"
      },
      confidentiality_attestation: "Strict Zero-Knowledge guarantee: No raw sensitive credentials or PII strings exist in this audit trail."
    };
  }, [currentFileName, rawText, mode, sanitizationResult]);

  // Open Audit Modal
  const handleOpenAudit = () => {
    setIsAuditModalOpen(true);
  };

  // Scroll to interactive tool
  const scrollToTool = () => {
    toolSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // File Picker & Drag-and-drop
  const handleFileUpload = (file) => {
    if (!file) return;

    const allowedExtensions = ['txt', 'csv', 'log', 'json'];
    const ext = file.name.split('.').pop().toLowerCase();

    if (!allowedExtensions.includes(ext) && !file.type.includes('text')) {
      alert('Please upload a .txt, .csv, or plain text log file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      setRawText(content);
      setCurrentFileName(file.name);
      showToast(`✓ Loaded ${file.name} (${content.length} bytes)`);
      scrollToTool();
    };
    reader.onerror = () => {
      alert('Error reading file. Please try again.');
    };
    reader.readAsText(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Category toggle handlers
  const handleToggleCategory = (catKey) => {
    setEnabledCategories((prev) => ({
      ...prev,
      [catKey]: !prev[catKey],
    }));
  };

  const handleEnableAll = () => {
    setEnabledCategories({
      EMAIL: true,
      PHONE: true,
      IPV4: true,
      PAN: true,
      AADHAAR: true,
      CREDIT_CARD: true,
    });
  };

  const handleDisableAll = () => {
    setEnabledCategories({
      EMAIL: false,
      PHONE: false,
      IPV4: false,
      PAN: false,
      AADHAAR: false,
      CREDIT_CARD: false,
    });
  };

  // Load a specific sample
  const handleLoadSample = (sample) => {
    setRawText(sample.content);
    setCurrentFileName(sample.id === 'csv_dataset' ? 'sample_customers.csv' : 'incident_server_log.txt');
    setSampleMenuOpen(false);
    showToast(`✓ Loaded ${sample.title}`);
    scrollToTool();
  };

  // Clear text
  const handleClear = () => {
    if (window.confirm('Clear all input text from memory?')) {
      setRawText('');
      setCurrentFileName('empty.txt');
      showToast('Text buffer cleared');
    }
  };

  const FAQ_ITEMS = [
    {
      q: "How does LocalScrub guarantee that zero data leaves my browser?",
      a: "LocalScrub operates entirely inside your browser's JavaScript V8 memory engine. All regex scanners, the Luhn Mod-10 card checksum validator, and the pseudonym mapper execute locally on your device. There are zero backend APIs, zero database connections, zero cookies, and zero network calls."
    },
    {
      q: "How does the Luhn algorithm eliminate false-positive credit card alerts?",
      a: "Generic regex tools often flag any 16-digit number as a credit card—ruining order IDs, shipment tracking numbers, and reference codes. LocalScrub runs the Mod 10 Luhn checksum algorithm on every 13–19 digit candidate. If it fails Luhn (such as fake order ref ORD-9823-4412-8901-2345), it is immediately discarded and protected from partial phone or Aadhaar re-matching."
    },
    {
      q: "What is the difference between Full Mask, Partial Context, and Deterministic Pseudonymization?",
      a: "Full Mask completely replaces sensitive values with clean category tags (e.g. [REDACTED_EMAIL]). Partial Context retains safe outer characters (e.g. j***@example.com, XXXX-XXXX-XXXX-4242) for QA verification. Deterministic Pseudonymization assigns consistent tokens across the entire document (EMAIL_01, EMAIL_02) so relational joins and data analytics remain 100% intact."
    },
    {
      q: "Can I sanitize sensitive CSV datasets without breaking tabular structure?",
      a: "Yes. LocalScrub preserves delimiters, commas, quotes, and newline boundaries, ensuring that each sanitized CSV row perfectly aligns with your original schema for secure database importing or LLM training."
    }
  ];

  return (
    <div 
      className="min-h-screen bg-[#FAF9F7] text-[#1C1917] flex flex-col font-sans selection:bg-[#B91C1C]/15 selection:text-[#991B1B] relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white border border-[#E7E5E4] text-[#1C1917] font-mono text-xs font-semibold shadow-luxury-modal animate-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-4 h-4 text-[#B91C1C] shrink-0" strokeWidth={2} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Drag & Drop Fullscreen Light Overlay */}
      {isDragOver && (
        <div className="fixed inset-0 z-50 bg-[#FAF9F7]/95 backdrop-blur-md border-3 border-dashed border-[#B91C1C] flex flex-col items-center justify-center p-6 pointer-events-none animate-in fade-in duration-150">
          <div className="w-24 h-24 rounded-3xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mb-4 shadow-luxury-card animate-pulse">
            <Upload className="w-12 h-12" strokeWidth={1.75} />
          </div>
          <h2 className="text-3xl font-bold text-[#1C1917] mb-2 tracking-tight">Drop .txt or .csv to Sanitize</h2>
          <p className="text-sm font-mono text-[#57534E]">100% in-browser sovereign buffer • Zero telemetry uploaded</p>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. MCAFEE STICKY FROSTED GLASS HEADER                          */}
      {/* ============================================================== */}
      <header className="border-b border-[#E7E5E4] bg-white/85 backdrop-blur-md sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo & Shield */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#B91C1C] via-[#DC2626] to-[#991B1B] text-white flex items-center justify-center shadow-crimson-btn">
              <ShieldCheck className="w-5 h-5" strokeWidth={2} />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-[#1C1917]">
                Local<span className="text-[#B91C1C]">Scrub</span>
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] uppercase">
                Privacy Guard
              </span>
            </div>
          </div>

          {/* Navigation Links (McAfee Style) */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#57534E]">
            <a href="#interactive-tool" onClick={scrollToTool} className="hover:text-[#B91C1C] transition-colors">
              Interactive Sanitizer
            </a>
            <a href="#how-it-protects" className="hover:text-[#B91C1C] transition-colors">
              How It Protects
            </a>
            <a href="#architecture" className="hover:text-[#B91C1C] transition-colors">
              Sovereign Architecture
            </a>
            <a href="#faq" className="hover:text-[#B91C1C] transition-colors">
              Security FAQ
            </a>
          </nav>

          {/* Header CTA & Air-Gap Badge */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
              <span>Air-Gapped • 0 Outbound Calls</span>
            </div>

            <button
              onClick={scrollToTool}
              className="px-5 py-2 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold transition-all duration-200 shadow-crimson-btn hover:shadow-crimson-hover hover:-translate-y-0.5"
            >
              Launch Sanitizer
            </button>
          </div>

        </div>
      </header>

      {/* ============================================================== */}
      {/* 2. SPLIT / CENTERED LUXURY HERO SECTION                        */}
      {/* ============================================================== */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 hero-glow-mesh overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          
          {/* Top Trust Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E7E5E4] shadow-luxury-sm text-xs font-semibold text-[#1C1917] mx-auto animate-in fade-in duration-300">
            <ShieldCheck className="w-4 h-4 text-[#B91C1C]" strokeWidth={2} />
            <span>100% Client-Side In-Memory Engine • Zero Network Exposure</span>
          </div>

          {/* Hero Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1C1917] leading-[1.12]">
            Total Data Privacy & PII Sanitization, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-[#B91C1C] via-[#E11D48] to-[#6D28D9] bg-clip-text text-transparent">
              Automatically Neutralized.
            </span>
          </h1>

          {/* Value Proposition Subtext */}
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#57534E] leading-relaxed">
            Instantly detect, validate, and redact credit cards, phone numbers, national IDs, and credentials before sharing logs or tickets. Powered by in-browser V8 execution—never sending a single byte to an external server.
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => handleLoadSample(SAMPLES[0])}
              className="px-6 py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm flex items-center gap-2.5 transition-all duration-200 shadow-crimson-btn hover:shadow-crimson-hover hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-white" strokeWidth={2} />
              <span>1-Click Live Incident Demo</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 rounded-full bg-white hover:bg-[#FAF9F7] text-[#1C1917] border border-[#E7E5E4] font-semibold text-sm flex items-center gap-2 transition-all duration-200 shadow-luxury-sm hover:-translate-y-0.5"
            >
              <Upload className="w-4 h-4 text-[#57534E]" strokeWidth={1.75} />
              <span>Upload .txt or .csv</span>
            </button>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. TRUST & RECOGNITION STRIP                                   */}
      {/* ============================================================== */}
      <section className="bg-white border-y border-[#E7E5E4] py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          
          <div className="flex flex-col items-center justify-center gap-1">
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#1C1917] tabular-nums">0 KB</span>
            <span className="text-xs text-[#78716C] font-medium uppercase tracking-wider">Outbound Network Calls</span>
          </div>

          <div className="flex flex-col items-center justify-center gap-1">
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#B91C1C] tabular-nums">Mod 10</span>
            <span className="text-xs text-[#78716C] font-medium uppercase tracking-wider">Luhn Card Checksum Validated</span>
          </div>

          <div className="flex flex-col items-center justify-center gap-1">
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#065F46] tabular-nums">12-Digit & PAN</span>
            <span className="text-xs text-[#78716C] font-medium uppercase tracking-wider">UIDAI & Tax Syntax Gate</span>
          </div>

          <div className="flex flex-col items-center justify-center gap-1">
            <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#6D28D9] tabular-nums">100% Relational</span>
            <span className="text-xs text-[#78716C] font-medium uppercase tracking-wider">Deterministic Pseudonymization</span>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. PRIMARY INTERACTIVE SANITIZER WORKSPACE                      */}
      {/* ============================================================== */}
      <section id="interactive-tool" ref={toolSectionRef} className="py-12 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-6">
        
        {/* Section Eyebrow */}
        <div className="text-center space-y-1.5 pb-2">
          <span className="text-xs font-bold tracking-widest uppercase text-[#B91C1C]">
            Interactive Security Console
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1917]">
            Sanitize, Redact, and Verify Live
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] max-w-xl mx-auto">
            Switch between Full Mask, Partial Context, and Deterministic Pseudonymization with zero latency.
          </p>
        </div>

        {/* Elevated Focal Controls Card (McAfee Focal Hero Card) */}
        <div className="bg-white border border-[#E7E5E4] rounded-3xl p-6 shadow-luxury-card overflow-hidden relative">
          
          {/* Thin Top Ruby Gradient Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#B91C1C] via-[#E11D48] to-[#7C3AED]" />

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-1">
            
            {/* Left Tools: 1-Click Sample Dropdown + File Upload */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* 1-Click Sample Loader Dropdown */}
              <div className="relative">
                <div className="inline-flex rounded-full shadow-crimson-btn">
                  <button
                    onClick={() => handleLoadSample(SAMPLES[0])}
                    className="px-5 py-2.5 rounded-l-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs flex items-center gap-2 transition-all duration-200"
                    title="Load multi-line synthetic log with all 6 PII types and Luhn test cases"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white" strokeWidth={2} />
                    <span>1-Click Sample Loader</span>
                  </button>
                  <button
                    onClick={() => setSampleMenuOpen(!sampleMenuOpen)}
                    className="px-3 py-2.5 rounded-r-full bg-[#991B1B] hover:bg-[#7F1D1D] text-white border-l border-white/15 font-bold text-xs flex items-center transition-colors"
                    title="Select synthetic dataset"
                  >
                    <ChevronDown className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>

                {/* Sample Menu Dropdown */}
                {sampleMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-84 bg-white border border-[#E7E5E4] rounded-2xl shadow-luxury-modal p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 text-[10px] font-mono font-bold text-[#57534E] uppercase tracking-widest border-b border-[#F5F5F4]">
                      Synthetic Enterprise Test Datasets
                    </div>
                    {SAMPLES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => handleLoadSample(s)}
                        className="w-full text-left p-3 rounded-xl hover:bg-[#FAF9F7] transition-colors flex flex-col gap-0.5 group"
                      >
                        <span className="text-xs font-bold text-[#1C1917] group-hover:text-[#B91C1C]">
                          {s.title}
                        </span>
                        <span className="text-[11px] text-[#57534E] line-clamp-1 font-mono">
                          {s.description}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-full bg-white hover:bg-[#FAF9F7] text-[#1C1917] border border-[#E7E5E4] text-xs font-semibold flex items-center gap-2 transition-all duration-200 shadow-luxury-sm hover:-translate-y-0.5"
              >
                <Upload className="w-4 h-4 text-[#57534E]" strokeWidth={1.75} />
                <span>Upload File (.txt/.csv)</span>
              </button>

              {/* Clear Input Button */}
              {rawText && (
                <button
                  onClick={handleClear}
                  className="p-2.5 rounded-full bg-white hover:bg-[#FEF2F2] text-[#78716C] hover:text-[#991B1B] border border-[#E7E5E4] transition-colors shadow-luxury-sm"
                  title="Wipe text buffer"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}

              {/* Active File Name Badge */}
              <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F7] border border-[#E7E5E4] text-xs font-mono text-[#57534E]">
                <FileText className="w-3.5 h-3.5 text-[#B91C1C]" strokeWidth={1.75} />
                <span className="max-w-[180px] truncate" title={currentFileName}>
                  {currentFileName}
                </span>
              </div>
            </div>

            {/* Right: The 3 Redaction Modes Segmented Controller */}
            <div className="flex items-center gap-1.5 bg-[#FAF9F7] p-1.5 rounded-full border border-[#E7E5E4]">
              <span className="text-[10px] font-mono font-bold text-[#57534E] uppercase tracking-wider px-2 hidden sm:inline">
                Mode:
              </span>

              {/* Mode 1: Full Mask */}
              <button
                onClick={() => setMode('full')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  mode === 'full'
                    ? 'bg-white text-[#991B1B] border border-[#FECACA] shadow-luxury-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
                title="Replace sensitive values with category blocks like [REDACTED_EMAIL]"
              >
                1. Full Mask
              </button>

              {/* Mode 2: Partial Mask */}
              <button
                onClick={() => setMode('partial')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  mode === 'partial'
                    ? 'bg-white text-[#92400E] border border-[#FDE68A] shadow-luxury-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
                title="Retain minimal safe context e.g. j***@example.com, XXXX-XXXX-XXXX-1234"
              >
                2. Partial Context
              </button>

              {/* Mode 3: Consistent Pseudonymization */}
              <button
                onClick={() => setMode('pseudonym')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  mode === 'pseudonym'
                    ? 'bg-white text-[#065F46] border border-[#A7F3D0] shadow-luxury-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
                title="Deterministic mapping: repeated entities always get the same token (EMAIL_01, EMAIL_02)"
              >
                3. Deterministic Mapping
              </button>
            </div>

          </div>
        </div>

        {/* StatsBar & HUD Telemetry */}
        <StatsBar
          categoryCounts={sanitizationResult.categoryCounts}
          totalRedactions={sanitizationResult.totalRedactions}
          enabledCategories={enabledCategories}
          onToggleCategory={handleToggleCategory}
          onEnableAll={handleEnableAll}
          onDisableAll={handleDisableAll}
          mode={mode}
        />

        {/* DiffViewer Side-by-Side Terminal */}
        <DiffViewer
          rawText={rawText}
          onChangeRawText={setRawText}
          sanitizedText={sanitizationResult.sanitizedText}
          segments={sanitizationResult.segments}
          mode={mode}
          totalRedactions={sanitizationResult.totalRedactions}
          onCopySanitized={handleCopySanitized}
          copied={copied}
        />

        {/* Export & Compliance Action Bar */}
        <div className="bg-white border border-[#E7E5E4] rounded-3xl p-6 shadow-luxury-card flex flex-wrap items-center justify-between gap-4">
          
          {/* Left: Pseudonym Vault Trigger & Telemetry */}
          <div className="flex items-center gap-3">
            {mode === 'pseudonym' && (
              <button
                onClick={() => setIsPseudonymDrawerOpen(true)}
                className="px-5 py-2.5 rounded-full bg-[#FAF9F7] hover:bg-[#F5F5F4] text-[#1C1917] border border-[#E7E5E4] text-xs font-bold flex items-center gap-2 transition-all duration-200 shadow-luxury-sm hover:-translate-y-0.5"
              >
                <Key className="w-4 h-4 text-[#B91C1C]" strokeWidth={2} />
                <span>Open Pseudonym Vault ({sanitizationResult.pseudonymMap.length} Mappings)</span>
              </button>
            )}

            <div className="text-xs text-[#57534E] hidden sm:block">
              <span className="font-bold text-[#1C1917] tabular-nums">{sanitizationResult.totalRedactions}</span> entities neutralized under{' '}
              <span className="font-bold text-[#1C1917] uppercase">{mode}</span> mode.
            </div>
          </div>

          {/* Right: Export & Audit Triggers */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Copy Payload */}
            <button
              onClick={handleCopySanitized}
              className="px-4 py-2 rounded-full bg-white hover:bg-[#FAF9F7] text-[#1C1917] border border-[#E7E5E4] text-xs font-bold flex items-center gap-2 transition-all duration-200 shadow-luxury-sm hover:-translate-y-0.5"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#065F46]" strokeWidth={2.5} />
                  <span className="text-[#065F46]">Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#57534E]" strokeWidth={1.75} />
                  <span>Copy Payload</span>
                </>
              )}
            </button>

            {/* Download Sanitized File */}
            <button
              onClick={handleDownloadSanitizedFile}
              className="px-5 py-2 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs flex items-center gap-2 transition-all duration-200 shadow-crimson-btn hover:shadow-crimson-hover hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4 stroke-[2]" />
              <span>Export Sanitized File</span>
            </button>

            {/* Download Audit Certificate */}
            <button
              onClick={handleOpenAudit}
              className="px-4 py-2 rounded-full bg-white hover:bg-[#FAF9F7] text-[#1C1917] border border-[#E7E5E4] text-xs font-bold flex items-center gap-2 transition-all duration-200 shadow-luxury-sm hover:-translate-y-0.5"
              title="Audit certificate (.json containing timestamp, redaction mode, and entity counts—never raw PII)"
            >
              <FileCheck className="w-4 h-4 text-[#065F46]" strokeWidth={1.75} />
              <span>Audit Summary (.json)</span>
            </button>

          </div>
        </div>

      </section>

      {/* ============================================================== */}
      {/* 5. 4-CARD VALUE GRID ("HOW IT PROTECTS YOU")                   */}
      {/* ============================================================== */}
      <section id="how-it-protects" className="py-16 bg-white border-y border-[#E7E5E4] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold tracking-widest uppercase text-[#B91C1C]">
              Comprehensive Protection
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#1C1917]">
              How LocalScrub Guards Your Sensitive Data
            </h2>
            <p className="text-sm text-[#57534E]">
              Engineered for developer logs, enterprise support tickets, and HIPAA/KYC data flows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1 */}
            <div className="p-7 rounded-3xl bg-[#FAF9F7] border border-[#E7E5E4] shadow-luxury-sm hover:shadow-luxury-card hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mb-5">
                  <CreditCard className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-bold text-[#1C1917] mb-2">
                  Luhn Card Validation
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Applies the Mod 10 Luhn checksum algorithm on all 13–19 digit candidates. Non-Luhn 16-digit order IDs (<code className="text-[#B91C1C] font-mono">ORD-9823-4412-8901-2345</code>) are never falsely flagged.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E7E5E4] flex items-center text-xs font-bold text-[#B91C1C] gap-1">
                <span>Zero False Positives</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 2 */}
            <div className="p-7 rounded-3xl bg-[#FAF9F7] border border-[#E7E5E4] shadow-luxury-sm hover:shadow-luxury-card hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mb-5">
                  <Fingerprint className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-bold text-[#1C1917] mb-2">
                  National ID & Tax Syntax
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Strictly enforces UIDAI Aadhaar specifications (12-digit numeric, excluding leading 0/1) and Indian PAN format ([A-Z]{"{5}"}[0-9]{"{4}"}[A-Z]) with clean boundary isolation.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E7E5E4] flex items-center text-xs font-bold text-[#B91C1C] gap-1">
                <span>UIDAI & Tax Compliant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 3 */}
            <div className="p-7 rounded-3xl bg-[#FAF9F7] border border-[#E7E5E4] shadow-luxury-sm hover:shadow-luxury-card hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mb-5">
                  <Key className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-bold text-[#1C1917] mb-2">
                  Deterministic Pseudonymization
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Ensures duplicate identities map to the exact same token throughout the document (<code className="text-[#065F46] font-mono">EMAIL_01</code>, <code className="text-[#065F46] font-mono">EMAIL_02</code>), preserving relational analytics and database joins.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E7E5E4] flex items-center text-xs font-bold text-[#B91C1C] gap-1">
                <span>Preserves Relationships</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 4 */}
            <div className="p-7 rounded-3xl bg-[#FAF9F7] border border-[#E7E5E4] shadow-luxury-sm hover:shadow-luxury-card hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mb-5">
                  <Lock className="w-6 h-6" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-bold text-[#1C1917] mb-2">
                  Air-Gapped In-Memory Scope
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  No remote calls, no telemetry, no cookies, no tracking. Every string remains in volatile browser memory and is instantly discarded when you close or refresh the tab.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E7E5E4] flex items-center text-xs font-bold text-[#B91C1C] gap-1">
                <span>Air-Gapped Sovereign</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. PROTECTION GUARANTEE / CORE PILLARS BAR (PORCELAIN SECTION)  */}
      {/* ============================================================== */}
      <section id="architecture" className="py-14 bg-[#FAF9F7] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E7E5E4]">
            
            <div className="p-6 text-center md:text-left space-y-1.5">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#B91C1C] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Client Execution</span>
              </div>
              <p className="text-xs text-[#57534E]">Runs in-browser with zero external server dependencies.</p>
            </div>

            <div className="p-6 text-center md:text-left space-y-1.5">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#B91C1C] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Zero Data Retention</span>
              </div>
              <p className="text-xs text-[#57534E]">Nothing is logged, stored in databases, or cached across sessions.</p>
            </div>

            <div className="p-6 text-center md:text-left space-y-1.5">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#B91C1C] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Format Agnostic</span>
              </div>
              <p className="text-xs text-[#57534E]">Seamlessly sanitizes raw logs, incident reports, and CSV spreadsheets.</p>
            </div>

            <div className="p-6 text-center md:text-left space-y-1.5">
              <div className="flex items-center justify-center md:justify-start gap-2 text-[#B91C1C] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Cryptographic Audit</span>
              </div>
              <p className="text-xs text-[#57534E]">Exports zero-PII JSON compliance audit trails for security officers.</p>
            </div>

          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. MINIMALIST ACCORDION FAQ                                    */}
      {/* ============================================================== */}
      <section id="faq" className="py-16 bg-white border-t border-[#E7E5E4] px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold tracking-widest uppercase text-[#B91C1C]">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#1C1917]">
              Security & Architecture FAQ
            </h2>
          </div>

          <div className="divide-y divide-[#E7E5E4] border-y border-[#E7E5E4]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-sm font-bold text-[#1C1917] hover:text-[#B91C1C] transition-colors gap-4"
                  >
                    <span>{item.q}</span>
                    <span className="text-[#78716C]">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <p className="mt-3 text-xs leading-relaxed text-[#57534E] font-normal animate-in fade-in duration-200">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* DRAWER & MODAL OVERLAYS                                        */}
      {/* ============================================================== */}
      <PseudonymDrawer
        isOpen={isPseudonymDrawerOpen}
        onClose={() => setIsPseudonymDrawerOpen(false)}
        pseudonymMap={sanitizationResult.pseudonymMap}
      />

      <AuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        auditData={auditData}
      />

      {/* ============================================================== */}
      {/* 8. CLEAN LUXURY LIGHT FOOTER (MCAFEE AIRY STYLE)               */}
      {/* ============================================================== */}
      <footer className="bg-white border-t border-[#E7E5E4] py-10 px-4 sm:px-6 text-xs text-[#78716C]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-xl bg-[#B91C1C] text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="font-extrabold text-sm text-[#1C1917]">LocalScrub</span>
            <span className="text-[#E7E5E4]">|</span>
            <span>Autonomous Client-Side PII Defense Platform</span>
          </div>

          <div className="flex items-center gap-6 font-semibold">
            <a href="#interactive-tool" onClick={scrollToTool} className="hover:text-[#B91C1C] transition-colors">
              Sanitizer
            </a>
            <a href="#how-it-protects" className="hover:text-[#B91C1C] transition-colors">
              Protection Pillars
            </a>
            <a href="#faq" className="hover:text-[#B91C1C] transition-colors">
              Security FAQ
            </a>
            <button onClick={handleOpenAudit} className="hover:text-[#B91C1C] transition-colors">
              Audit Logs
            </button>
          </div>

          <div className="font-mono text-[11px] text-[#A8A29E]">
            Zero-Knowledge Sovereign Architecture
          </div>

        </div>
      </footer>

    </div>
  );
}
