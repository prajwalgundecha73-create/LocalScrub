import { sanitizeText, isValidLuhn } from './src/utils/piiEngine.js';
import { SAMPLES, DEFAULT_SAMPLE } from './src/data/sampleData.js';

console.log('========================================================');
console.log('   LOCAL SCRUB - COMPREHENSIVE VERIFICATION SUITE       ');
console.log('========================================================\n');

// 1. Verify Luhn Algorithm
console.log('[TEST 1] Verifying Luhn Check...');
const testCards = [
  { num: '4242-4242-4242-4242', expected: true, label: 'Standard Visa Test' },
  { num: '4012 8888 8888 1881', expected: true, label: 'Secondary Visa Test' },
  { num: '9823-4412-8901-2345', expected: false, label: 'Fake 16-digit Order ID' },
  { num: '9876543210987654', expected: false, label: 'Fake 16-digit Tracking Ref' },
  { num: '1234567890123456', expected: false, label: 'Sequential 16-digit string' },
];

for (const t of testCards) {
  const result = isValidLuhn(t.num);
  if (result !== t.expected) {
    throw new Error(`FAIL: Luhn mismatch on ${t.num} (${t.label}). Expected ${t.expected}, got ${result}`);
  }
  console.log(`  ✓ ${t.label}: ${t.num} -> isValidLuhn: ${result}`);
}

// 2. Verify Default FinTech Incident Log Sample
console.log('\n[TEST 2] Verifying FinTech Incident Log Processing...');
const fullResult = sanitizeText(DEFAULT_SAMPLE, { mode: 'full' });

console.log('  Detection Breakdown:');
for (const [cat, count] of Object.entries(fullResult.categoryCounts)) {
  console.log(`    - ${cat.padEnd(12)}: ${count}`);
}

// Check that all 6 categories were found
const requiredCats = ['EMAIL', 'PHONE', 'IPV4', 'PAN', 'AADHAAR', 'CREDIT_CARD'];
for (const cat of requiredCats) {
  if (!fullResult.categoryCounts[cat] || fullResult.categoryCounts[cat] < 1) {
    throw new Error(`FAIL: Missing category in default sample: ${cat}`);
  }
}
console.log('  ✓ All 6 PII categories successfully detected in sample log!');

// Check that the fake non-Luhn order IDs are NOT in matches
const matchesRaw = fullResult.matches.map(m => m.raw);
if (matchesRaw.some(r => r.includes('9823-4412-8901-2345'))) {
  throw new Error('FAIL: Fake non-Luhn order ID 9823-4412-8901-2345 was falsely redacted!');
}
if (matchesRaw.some(r => r.includes('9876543210987654'))) {
  throw new Error('FAIL: Fake non-Luhn tracking number 9876543210987654 was falsely redacted!');
}
if (!fullResult.sanitizedText.includes('ORD-9823-4412-8901-2345')) {
  throw new Error('FAIL: Sanitized text missing original ORD-9823-4412-8901-2345!');
}
if (!fullResult.sanitizedText.includes('9876543210987654')) {
  throw new Error('FAIL: Sanitized text missing original 9876543210987654!');
}
console.log('  ✓ Non-Luhn 16-digit order ID & tracking number 100% immune from false positive redaction!');

// 3. Verify Mode 2: Partial Masking
console.log('\n[TEST 3] Verifying Partial Masking Context...');
const partialResult = sanitizeText(DEFAULT_SAMPLE, { mode: 'partial' });
if (!partialResult.sanitizedText.includes('a***@fintechglobal.in')) {
  throw new Error('FAIL: Partial email mask format unexpected');
}
if (!partialResult.sanitizedText.includes('XXXX-XXXX-XXXX-4242') && !partialResult.sanitizedText.includes('XXXX XXXX XXXX 1881')) {
  throw new Error('FAIL: Partial card mask format unexpected');
}
if (!partialResult.sanitizedText.includes('XXXXX4829X')) {
  throw new Error('FAIL: Partial PAN mask format unexpected');
}
console.log('  ✓ Partial masking preserves minimal safe context (a***@domain, XXXX-XXXX-XXXX-4242, XXXXX4829X)!');

// 4. Verify Mode 3: Consistent Pseudonymization
console.log('\n[TEST 4] Verifying Consistent Deterministic Pseudonymization...');
const pseudoResult = sanitizeText(DEFAULT_SAMPLE, { mode: 'pseudonym' });

// In DEFAULT_SAMPLE, arjun.mehta@fintechglobal.in appears 3 times!
const email1Occurrences = (pseudoResult.sanitizedText.match(/EMAIL_01/g) || []).length;
if (email1Occurrences !== 3) {
  throw new Error(`FAIL: EMAIL_01 should appear exactly 3 times for arjun.mehta@fintechglobal.in, got ${email1Occurrences}`);
}
console.log(`  ✓ EMAIL_01 mapped consistently to all 3 appearances of arjun.mehta@fintechglobal.in!`);

// In DEFAULT_SAMPLE, +91 98765 43210 appears twice!
const phone1Occurrences = (pseudoResult.sanitizedText.match(/PHONE_01/g) || []).length;
if (phone1Occurrences !== 2) {
  throw new Error(`FAIL: PHONE_01 should appear exactly 2 times for +91 98765 43210, got ${phone1Occurrences}`);
}
console.log(`  ✓ PHONE_01 mapped consistently to all 2 appearances of +91 98765 43210!`);

// In DEFAULT_SAMPLE, BNZPK4829L appears twice!
const pan1Occurrences = (pseudoResult.sanitizedText.match(/PAN_01/g) || []).length;
if (pan1Occurrences !== 2) {
  throw new Error(`FAIL: PAN_01 should appear exactly 2 times for BNZPK4829L, got ${pan1Occurrences}`);
}
console.log(`  ✓ PAN_01 mapped consistently to all 2 appearances of BNZPK4829L!`);

// 5. Verify CSV Sample Processing
console.log('\n[TEST 5] Verifying Tabular CSV Sample...');
const csvSample = SAMPLES.find(s => s.id === 'csv_dataset');
const csvResult = sanitizeText(csvSample.content, { mode: 'full' });
const originalCsvLines = csvSample.content.trim().split('\n').length;
const sanitizedCsvLines = csvResult.sanitizedText.trim().split('\n').length;
if (originalCsvLines !== sanitizedCsvLines) {
  throw new Error(`FAIL: Line count changed in CSV! Original: ${originalCsvLines}, Sanitized: ${sanitizedCsvLines}`);
}
console.log(`  ✓ CSV structure & row count (${sanitizedCsvLines} rows) preserved flawlessly!`);

console.log('\n========================================================');
console.log('   >>> ALL VERIFICATION SUITE CHECKS PASSED 100%! <<<    ');
console.log('========================================================\n');
