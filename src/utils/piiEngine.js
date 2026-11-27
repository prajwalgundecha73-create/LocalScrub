/**
 * LocalScrub Core PII Engine
 * 100% Client-Side Detection, Validation, and Redaction
 */

// Category Metadata with McAfee Light Luxury Palette
export const PII_CATEGORIES = {
  EMAIL: {
    id: 'EMAIL',
    label: 'Email Address',
    severity: 'MEDIUM',
    severityColor: 'text-[#92400E]',
    color: {
      bg: 'bg-[#FFFBEB]',
      hoverBg: 'hover:bg-[#FEF3C7]',
      text: 'text-[#92400E]',
      border: 'border-[#FDE68A]',
      badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      dot: 'bg-[#D97706]',
    },
    prefix: 'EMAIL',
    fullMaskToken: '[REDACTED_EMAIL]',
  },
  PHONE: {
    id: 'PHONE',
    label: 'Phone Number',
    severity: 'MEDIUM',
    severityColor: 'text-[#065F46]',
    color: {
      bg: 'bg-[#ECFDF5]',
      hoverBg: 'hover:bg-[#D1FAE5]',
      text: 'text-[#065F46]',
      border: 'border-[#A7F3D0]',
      badge: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      dot: 'bg-[#059669]',
    },
    prefix: 'PHONE',
    fullMaskToken: '[REDACTED_PHONE]',
  },
  IPV4: {
    id: 'IPV4',
    label: 'IPv4 Address',
    severity: 'LOW',
    severityColor: 'text-[#0369A1]',
    color: {
      bg: 'bg-[#F0F9FF]',
      hoverBg: 'hover:bg-[#E0F2FE]',
      text: 'text-[#0369A1]',
      border: 'border-[#BAE6FD]',
      badge: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
      dot: 'bg-[#0284C7]',
    },
    prefix: 'IP',
    fullMaskToken: '[REDACTED_IP]',
  },
  PAN: {
    id: 'PAN',
    label: 'Indian PAN',
    severity: 'HIGH',
    severityColor: 'text-[#6D28D9]',
    color: {
      bg: 'bg-[#F5F3FF]',
      hoverBg: 'hover:bg-[#EDE9FE]',
      text: 'text-[#6D28D9]',
      border: 'border-[#DDD6FE]',
      badge: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]',
      dot: 'bg-[#7C3AED]',
    },
    prefix: 'PAN',
    fullMaskToken: '[REDACTED_PAN]',
  },
  AADHAAR: {
    id: 'AADHAAR',
    label: 'Indian Aadhaar',
    severity: 'HIGH',
    severityColor: 'text-[#4338CA]',
    color: {
      bg: 'bg-[#EEF2FF]',
      hoverBg: 'hover:bg-[#E0E7FF]',
      text: 'text-[#4338CA]',
      border: 'border-[#C7D2FE]',
      badge: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
      dot: 'bg-[#4F46E5]',
    },
    prefix: 'AADHAAR',
    fullMaskToken: '[REDACTED_AADHAAR]',
  },
  CREDIT_CARD: {
    id: 'CREDIT_CARD',
    label: 'Credit Card',
    severity: 'CRITICAL',
    severityColor: 'text-[#991B1B]',
    color: {
      bg: 'bg-[#FEF2F2]',
      hoverBg: 'hover:bg-[#FEE2E2]',
      text: 'text-[#991B1B]',
      border: 'border-[#FECACA]',
      badge: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      dot: 'bg-[#B91C1C]',
    },
    prefix: 'CARD',
    fullMaskToken: '[REDACTED_CARD]',
  },
};

/**
 * Validates candidate string with Luhn Algorithm (Mod 10)
 * Rejects numbers outside 13-19 digits and invalid checksums.
 * @param {string} cardNumber 
 * @returns {boolean}
 */
export function isValidLuhn(cardNumber) {
  if (!cardNumber) return false;
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (isNaN(digit)) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/**
 * Partial Masking Rules
 */
export function generatePartialMask(category, raw) {
  switch (category) {
    case 'EMAIL': {
      const parts = raw.split('@');
      if (parts.length !== 2) return '[REDACTED_EMAIL]';
      const [user, domain] = parts;
      const visibleChar = user.length > 0 ? user[0] : '';
      return `${visibleChar}***@${domain}`;
    }

    case 'CREDIT_CARD': {
      // Retain minimal safe context: e.g. XXXX-XXXX-XXXX-1234 or preserving format with last 4 visible
      const digitsOnly = raw.replace(/\D/g, '');
      const last4 = digitsOnly.slice(-4);
      if (raw.includes('-')) {
        const parts = raw.split('-');
        if (parts.length === 4) return `XXXX-XXXX-XXXX-${last4}`;
      } else if (raw.includes(' ')) {
        const parts = raw.split(' ');
        if (parts.length === 4) return `XXXX XXXX XXXX ${last4}`;
      }
      return `XXXX-XXXX-XXXX-${last4}`;
    }

    case 'PAN': {
      // Prompt spec: XXXXX1234X (retain safe 4 middle digits for verification, mask 5-letter prefix and 1-letter suffix)
      if (raw.length === 10) {
        const middleDigits = raw.slice(5, 9);
        return `XXXXX${middleDigits}X`;
      }
      return 'XXXXX1234X';
    }

    case 'AADHAAR': {
      // Prompt spec: e.g. XXXXXX7890 or XXXX-XXXX-7890
      const digitsOnly = raw.replace(/\D/g, '');
      const last4 = digitsOnly.slice(-4);
      if (raw.includes(' ')) return `XXXX XXXX ${last4}`;
      if (raw.includes('-')) return `XXXX-XXXX-${last4}`;
      return `XXXXXXXX${last4}`;
    }

    case 'PHONE': {
      // Retain last 4 digits, preserve country prefix if present
      const digitsOnly = raw.replace(/\D/g, '');
      const last4 = digitsOnly.slice(-4);
      if (raw.startsWith('+91')) {
        return `+91-XXXXX-${last4}`;
      }
      if (raw.startsWith('+')) {
        return `+XX-XXXX-${last4}`;
      }
      return `XXXXXX${last4}`;
    }

    case 'IPV4': {
      // Retain subnet (first 2 octets) for network triage, mask host
      const octets = raw.split('.');
      if (octets.length === 4) {
        return `${octets[0]}.${octets[1]}.*.*`;
      }
      return '192.168.*.*';
    }

    default:
      return '[REDACTED]';
  }
}

/**
 * Raw entity detection across all 6 PII categories
 * Returns { candidates, nonPiiBlockedSpans }
 */
function findRawCandidates(text) {
  const candidates = [];
  const nonPiiBlockedSpans = [];

  // 1. CREDIT CARDS & LONG NUMERIC STRINGS (13 to 19 digits)
  // Look for 13-19 digit sequences separated by spaces or hyphens
  const longNumRegex = /(?<!\w)(?:\d[ -]?){13,19}(?!\w)/g;
  let match;
  while ((match = longNumRegex.exec(text)) !== null) {
    const raw = match[0];
    const cleanDigits = raw.replace(/\D/g, '');
    if (cleanDigits.length >= 13 && cleanDigits.length <= 19) {
      if (isValidLuhn(raw)) {
        candidates.push({
          category: 'CREDIT_CARD',
          raw,
          start: match.index,
          end: match.index + raw.length,
          priority: 1, // Highest priority
        });
      } else {
        // Must NOT be treated as credit card, and MUST NOT be partially re-matched
        // as a 10-digit phone number or 12-digit Aadhaar!
        nonPiiBlockedSpans.push({
          start: match.index,
          end: match.index + raw.length,
        });
      }
    }
  }

  // Helper to check if a range falls inside a blocked non-PII span (like non-Luhn order IDs)
  const isInsideBlocked = (start, end) => {
    return nonPiiBlockedSpans.some(span => !(end <= span.start || start >= span.end));
  };

  // 2. INDIAN AADHAAR (12 digits, starts with 2-9, optional space or hyphen)
  // Must NOT be preceded or followed by digits
  const aadhaarRegex = /(?<!\w)[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}(?!\w)/g;
  while ((match = aadhaarRegex.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = match.index + raw.length;
    if (isInsideBlocked(start, end)) continue;

    const cleanDigits = raw.replace(/\D/g, '');
    if (cleanDigits.length === 12 && cleanDigits[0] >= '2' && cleanDigits[0] <= '9') {
      candidates.push({
        category: 'AADHAAR',
        raw,
        start,
        end,
        priority: 2,
      });
    }
  }

  // 3. EMAIL ADDRESSES
  const emailRegex = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
  while ((match = emailRegex.exec(text)) !== null) {
    let raw = match[0];
    let start = match.index;
    // Strip trailing punctuation like period or comma
    while (raw.endsWith('.') || raw.endsWith(',')) {
      raw = raw.slice(0, -1);
    }
    const end = start + raw.length;
    if (isInsideBlocked(start, end)) continue;

    candidates.push({
      category: 'EMAIL',
      raw,
      start,
      end,
      priority: 3,
    });
  }

  // 4. INDIAN PAN ([A-Z]{5}[0-9]{4}[A-Z])
  const panRegex = /\b[A-Za-z]{5}[0-9]{4}[A-Za-z]\b/g;
  while ((match = panRegex.exec(text)) !== null) {
    const start = match.index;
    const end = match.index + match[0].length;
    if (isInsideBlocked(start, end)) continue;

    candidates.push({
      category: 'PAN',
      raw: match[0].toUpperCase(),
      start,
      end,
      priority: 4,
    });
  }

  // 5. IPV4 ADDRESSES (Strict valid octets 0-255)
  const ipv4Regex = /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g;
  while ((match = ipv4Regex.exec(text)) !== null) {
    const start = match.index;
    const end = match.index + match[0].length;
    if (isInsideBlocked(start, end)) continue;

    candidates.push({
      category: 'IPV4',
      raw: match[0],
      start,
      end,
      priority: 5,
    });
  }

  // 6. PHONE NUMBERS (Indian +91 / 10-digit formats + standard international formats)
  // Ensure we don't pick up part of longer digit blocks or Aadhaar/Credit Cards
  // a) Indian mobile: with optional +91, 91, or 0, starting with 6-9, followed by 9 digits
  const indianPhoneRegex = /(?<!\w)(?:(?:\+91|91|0)[-.\s]?)?[6-9]\d{4}[-.\s]?\d{5}(?!\w)/g;
  while ((match = indianPhoneRegex.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = match.index + raw.length;
    if (isInsideBlocked(start, end)) continue;

    const cleanDigits = raw.replace(/\D/g, '');
    if (cleanDigits.length >= 10 && cleanDigits.length <= 12) {
      candidates.push({
        category: 'PHONE',
        raw,
        start,
        end,
        priority: 6,
      });
    }
  }

  // b) Standard International / US phone formats e.g. +1 (555) 123-4567, (555) 123-4567, +44 20 7946 0958
  const intlPhoneRegex = /(?<!\w)(?:\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}(?!\w)/g;
  while ((match = intlPhoneRegex.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = match.index + raw.length;
    if (isInsideBlocked(start, end)) continue;

    const cleanDigits = raw.replace(/\D/g, '');
    if (cleanDigits.length >= 10 && cleanDigits.length <= 14) {
      candidates.push({
        category: 'PHONE',
        raw,
        start,
        end,
        priority: 6,
      });
    }
  }

  return candidates;
}

/**
 * Overlap Resolution
 * Resolves overlapping spans with priority ordering:
 * 1. Credit Card (valid Luhn)
 * 2. Aadhaar (12-digit)
 * 3. Email
 * 4. PAN
 * 5. IPv4
 * 6. Phone
 * Longer matches take precedence over shorter substrings.
 */
export function resolveOverlaps(candidates) {
  if (!candidates || candidates.length === 0) return [];

  // Sort by:
  // 1. Start position ASC
  // 2. Span length DESC (longer spans win)
  // 3. Priority ASC (lower priority number = higher precedence)
  const sorted = [...candidates].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const lenA = a.end - a.start;
    const lenB = b.end - b.start;
    if (lenA !== lenB) return lenB - lenA;
    return a.priority - b.priority;
  });

  const resolved = [];
  let currentEnd = -1;

  for (const match of sorted) {
    // If this match starts before the end of the previous accepted match, it's an overlap!
    if (match.start < currentEnd) {
      continue; // Skip overlapping candidate
    }
    resolved.push(match);
    currentEnd = match.end;
  }

  return resolved;
}

/**
 * Main Sanitizer Function
 * @param {string} text 
 * @param {object} options
 * @param {'full'|'partial'|'pseudonym'} options.mode
 * @param {object} options.enabledCategories Map of category IDs to boolean
 * @returns {object}
 */
export function sanitizeText(text, options = {}) {
  const mode = options.mode || 'full';
  const enabledCategories = options.enabledCategories || {
    EMAIL: true,
    PHONE: true,
    IPV4: true,
    PAN: true,
    AADHAAR: true,
    CREDIT_CARD: true,
  };

  if (!text || typeof text !== 'string') {
    return {
      originalText: text || '',
      sanitizedText: '',
      matches: [],
      categoryCounts: { EMAIL: 0, PHONE: 0, IPV4: 0, PAN: 0, AADHAAR: 0, CREDIT_CARD: 0 },
      totalRedactions: 0,
      pseudonymMap: [],
      segments: [],
    };
  }

  // 1. Detect all raw candidates
  const allCandidates = findRawCandidates(text);

  // 2. Filter by enabled categories
  const filteredCandidates = allCandidates.filter(c => enabledCategories[c.category] !== false);

  // 3. Resolve overlaps
  const resolvedMatches = resolveOverlaps(filteredCandidates);

  // 4. Track statistics
  const categoryCounts = {
    EMAIL: 0,
    PHONE: 0,
    IPV4: 0,
    PAN: 0,
    AADHAAR: 0,
    CREDIT_CARD: 0,
  };

  for (const m of resolvedMatches) {
    categoryCounts[m.category] = (categoryCounts[m.category] || 0) + 1;
  }

  // 5. Build Pseudonym mapping
  // Key: normalized raw value -> { token, count, category, raw }
  const pseudonymTracker = new Map();
  const categoryCounters = {
    EMAIL: 0,
    PHONE: 0,
    IPV4: 0,
    PAN: 0,
    AADHAAR: 0,
    CREDIT_CARD: 0,
  };

  // Pre-calculate pseudonym tokens in document appearance order
  for (const match of resolvedMatches) {
    const normKey = `${match.category}:${match.raw.trim().toLowerCase()}`;
    if (!pseudonymTracker.has(normKey)) {
      categoryCounters[match.category] = (categoryCounters[match.category] || 0) + 1;
      const indexStr = String(categoryCounters[match.category]).padStart(2, '0');
      const prefix = PII_CATEGORIES[match.category]?.prefix || match.category;
      const token = `${prefix}_${indexStr}`;
      pseudonymTracker.set(normKey, {
        token,
        category: match.category,
        raw: match.raw,
        count: 1,
      });
    } else {
      const existing = pseudonymTracker.get(normKey);
      existing.count += 1;
    }
  }

  // 6. Compute replacement tokens for each match
  const annotatedMatches = resolvedMatches.map((m, idx) => {
    let replacement = '';
    const catDef = PII_CATEGORIES[m.category];

    if (mode === 'full') {
      replacement = catDef?.fullMaskToken || `[REDACTED_${m.category}]`;
    } else if (mode === 'partial') {
      replacement = generatePartialMask(m.category, m.raw);
    } else if (mode === 'pseudonym') {
      const normKey = `${m.category}:${m.raw.trim().toLowerCase()}`;
      replacement = pseudonymTracker.get(normKey)?.token || `[${m.category}_01]`;
    }

    return {
      ...m,
      id: `match-${idx}`,
      label: catDef?.label || m.category,
      replacement,
    };
  });

  // 7. Build sanitized text & diff segments
  let lastIndex = 0;
  let sanitizedText = '';
  const segments = []; // For diff view rendering: { type: 'text'|'pii', text, match? }

  for (const match of annotatedMatches) {
    // Unmatched text leading up to this entity
    if (match.start > lastIndex) {
      const plainText = text.slice(lastIndex, match.start);
      sanitizedText += plainText;
      segments.push({
        type: 'text',
        original: plainText,
        sanitized: plainText,
      });
    }

    // Replace entity
    sanitizedText += match.replacement;
    segments.push({
      type: 'pii',
      original: match.raw,
      sanitized: match.replacement,
      category: match.category,
      label: match.label,
      match,
    });

    lastIndex = match.end;
  }

  // Trailing text after the last match
  if (lastIndex < text.length) {
    const remainingText = text.slice(lastIndex);
    sanitizedText += remainingText;
    segments.push({
      type: 'text',
      original: remainingText,
      sanitized: remainingText,
    });
  }

  // Convert pseudonym map to array for UI display
  const pseudonymMap = Array.from(pseudonymTracker.values()).map(item => ({
    token: item.token,
    category: item.category,
    label: PII_CATEGORIES[item.category]?.label || item.category,
    raw: item.raw,
    count: item.count,
    maskedPreview: generatePartialMask(item.category, item.raw),
  }));

  return {
    originalText: text,
    sanitizedText,
    matches: annotatedMatches,
    categoryCounts,
    totalRedactions: annotatedMatches.length,
    pseudonymMap,
    segments,
    mode,
  };
}
