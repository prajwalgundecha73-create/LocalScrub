# LocalScrub — Autonomous Client-Side PII Defense & Sanitizer

> **100% In-Browser Privacy Engineering • Zero Network Calls • Zero Data Retention**

LocalScrub is a client-side data sanitization web application designed to automatically detect, classify, and redact Personally Identifiable Information (PII) from raw text logs, customer support tickets, and CSV files directly within your browser.

---

## Key Features

- **100% Client-Side Execution:** Operates completely inside the browser's JavaScript V8 runtime. No data packets ever leave the user's device.
- **Mod 10 Luhn Validation:** Strict algorithmic checksum validation for payment card numbers (13–19 digits). Automatically rejects random 16-digit order references, tracking numbers, or sequential IDs (`ORD-9823-4412-8901-2345`).
- **Priority Overlap Resolution:** Prevents partial re-matching of larger numeric entities (such as 16-digit cards or 12-digit Aadhaar IDs) as phone numbers.
- **6 Supported PII Categories:**
  1. **Email Addresses** (RFC 5322 compliant with boundary checking)
  2. **Phone Numbers** (Indian `+91` / 10-digit formats + standard international E.164 formats)
  3. **IPv4 Addresses** (Strict `0–255` octet range enforcement)
  4. **Indian PAN** (`[A-Z]{5}[0-9]{4}[A-Z]`)
  5. **Indian Aadhaar** (12-digit numeric format excluding leading 0/1)
  6. **Credit Card Numbers** (13–19 digits, Luhn validated)
- **Three Live Redaction Engines:**
  1. **Full Mask:** Replaces sensitive values with category tokens (e.g. `[REDACTED_EMAIL]`, `[REDACTED_CARD]`).
  2. **Partial Context:** Retains minimal safe boundary characters for QA triage (e.g. `j***@example.com`, `XXXX-XXXX-XXXX-4242`, `XXXXX1234X`).
  3. **Deterministic Pseudonymization:** Maintains consistent token mappings across the entire document (e.g., repeating occurrences of the same email always map to `EMAIL_01`), preserving relational graphs for data analysis. Includes an interactive Pseudonym Vault drawer.
- **Forensic Comparison Studio:** Side-by-side synchronized diff terminal with line numbering, keyword search, and an interactive Forensic Inspector shelf.
- **Export & Compliance:**
  - 1-Click Copy Sanitized Text (with toast confirmation).
  - Download Sanitized File (preserves `.txt` or `.csv` extensions as `sanitized_<filename>`).
  - Download Cryptographic Audit Summary (`.json` record containing timestamp, mode, and counters—strictly zero raw PII).

---

## Tech Stack

- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS (Light Luxury theme inspired by McAfee consumer cybersecurity UI)
- **Icons:** `lucide-react`
- **Testing:** Custom zero-dependency automated verification suite (`verify-all.mjs`)

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/prajwalgundecha73-create/LocalScrub.git

# Navigate into project directory
cd LocalScrub

# Install dependencies
npm install

# Start local development server
npm run dev
```

Visit `http://localhost:3000` in your web browser.

### Running Verification Tests

```bash
npm test
```

Executes the automated verification suite covering:
- Luhn algorithm accuracy and non-Luhn order reference exclusion
- Multi-line incident log parsing with all 6 PII types
- Partial masking context retention
- Deterministic cross-document pseudonym mapping
- Tabular CSV schema & delimiter preservation

---

## License

MIT License. Built for hackathon demonstration and privacy engineering.
