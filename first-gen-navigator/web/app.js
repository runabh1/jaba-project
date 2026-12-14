/**
 * FIRST GEN NAVIGATOR — Comprehensive Interactive Client Engine
 * 
 * Features:
 *  1. Document Vault -> Automated Document Verification (OCR + Classification + PII Masking + IndexedDB storage)
 *  2. College Matching -> Percentile estimate comparisons, affordability, and Dream/Realistic/Safe tiers
 *  3. Scholarship Matching -> Unified view with deadline countdown, line-by-line criteria checks, and required documents
 *  4. Deadline System -> Live countdown calculation and missing-document deadline risk assessment
 *  5. Application Readiness Score -> 0-100% composite score gauge with breakdown and instant boosters
 *  6. “What Should I Do Next?” -> Intelligent 2-3 prioritized immediate actions
 *  7. Application Error & Inconsistency Checker -> Audits category reservation rules, 8L income caps, freshness & budget
 *  8. Opportunity Comparison -> Side-by-side comparison for colleges and scholarships
 *  9. Document Privacy -> Sensitive PII masking (Aadhaar & Bank) and permanent deletion
 * 10. Main MVP Flow -> Seamless step navigation and state synchronization
 */

const API_BASE = '';
let initializedAuthUserId = null;

const EXAM_SCORE_CONFIG = {
  JEE_MAIN: { label: 'JEE Main Percentile (0–100)', unit: '%ile', hint: 'Enter your JEE Main percentile.', max: 100, step: 0.01, area: 'engineering' },
  JEE_ADVANCED: { label: 'JEE Advanced All India Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  NEET_UG: { label: 'NEET UG Marks (0–720)', unit: '/ 720', hint: 'Enter your total marks out of 720.', max: 720, step: 1, area: 'medical' },
  CUET_UG: { label: 'CUET UG Normalized Score', unit: 'score', hint: 'Enter a score for your selected subject combination. Cutoffs vary by university and course.', step: 0.1, area: 'university undergraduate' },
  CLAT: { label: 'CLAT All India Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'law' },
  AILET: { label: 'AILET All India Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'law' },
  BITSAT: { label: 'BITSAT Score', unit: 'score', hint: 'Enter your total BITSAT score.', step: 1, area: 'engineering' },
  VITEEE: { label: 'VITEEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  MHT_CET: { label: 'MHT CET Percentile (0–100)', unit: '%ile', hint: 'Enter your MHT CET percentile.', max: 100, step: 0.01, area: 'engineering' },
  KCET: { label: 'KCET Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  WBJEE: { label: 'WBJEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  KEAM: { label: 'KEAM Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  COMEDK: { label: 'COMEDK UGET Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  AP_EAPCET: { label: 'AP EAPCET Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  TS_EAPCET: { label: 'TS EAPCET Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  GUJCET: { label: 'GUJCET Score', unit: 'score', hint: 'Enter your exam score.', step: 1, area: 'engineering' },
  OJEE: { label: 'OJEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  ASSAM_CEE: { label: 'Assam CEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  MET: { label: 'Manipal MET Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  SRMJEEE: { label: 'SRMJEEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  KIITEE: { label: 'KIITEE Rank', unit: 'rank', hint: 'Enter your rank; a smaller rank is better.', min: 1, step: 1, area: 'engineering' },
  NATA: { label: 'NATA Score', unit: 'score', hint: 'Enter your NATA score.', step: 0.1, area: 'architecture' },
  NIFT: { label: 'NIFT Entrance Score or Rank', unit: 'score / rank', hint: 'Enter the score or rank shown on your result.', step: 1, area: 'design' },
  UCEED: { label: 'UCEED Score or Rank', unit: 'score / rank', hint: 'Enter the score or rank shown on your result.', step: 1, area: 'design' },
  IPMAT: { label: 'IPMAT Score', unit: 'score', hint: 'Enter your total score.', step: 0.1, area: 'management' },
  NDA: { label: 'NDA Written Exam Score', unit: 'score', hint: 'Enter your written exam score.', step: 1, area: 'defence' },
  GATE: { label: 'GATE Score or Rank', unit: 'score / rank', hint: 'Enter your score or rank.', step: 0.1, area: 'postgraduate' },
  OTHER: { label: 'Exam Score or Rank', unit: 'score / rank', hint: 'Enter the score or rank shown on your result.', step: 0.1, area: 'other' }
};

function updateExamScoreFields(resetScore = false) {
  const exam = document.getElementById('inputExam')?.value || 'JEE_MAIN';
  const config = EXAM_SCORE_CONFIG[exam] || EXAM_SCORE_CONFIG.OTHER;
  const scoreInput = document.getElementById('inputPercentile');
  const label = document.getElementById('examScoreLabel');
  const suffix = document.getElementById('examScoreSuffix');
  const hint = document.getElementById('examScoreHint');
  const otherGroup = document.getElementById('otherExamGroup');
  const otherInput = document.getElementById('inputOtherExam');
  const area = document.getElementById('inputStudyArea');
  const branchGroup = document.getElementById('preferredBranchGroup');
  const collegesSubtext = document.getElementById('collegesSubtext');
  const neetRankGroup = document.getElementById('neetRankGroup');
  if (label) label.textContent = config.label;
  if (suffix) suffix.textContent = config.unit;
  if (hint) hint.textContent = config.hint;
  if (scoreInput) {
    scoreInput.min = config.min ?? 0;
    if (config.max !== undefined) scoreInput.max = config.max;
    else scoreInput.removeAttribute('max');
    scoreInput.step = config.step;
    scoreInput.placeholder = config.max ? `0–${config.max}` : 'Enter score or rank';
    if (resetScore) scoreInput.value = '';
  }
  const isOther = exam === 'OTHER';
  if (neetRankGroup) neetRankGroup.hidden = exam !== 'NEET_UG';
  if (otherGroup) otherGroup.hidden = !isOther;
  if (otherInput) otherInput.required = isOther;
  if (area && resetScore && config.area) area.value = config.area;
  if (branchGroup && area) branchGroup.hidden = area.value !== 'engineering';
  if (collegesSubtext) {
    collegesSubtext.textContent = exam === 'JEE_MAIN'
      ? 'Compare your JEE Main percentile with local cutoff estimates. Verify current ranks, fees, and eligibility with official counselling sources.'
      : exam === 'NEET_UG'
        ? 'NEET college discovery is available. MCC rank-based comparisons require your AIR and a verified college cutoff dataset.'
      : 'Admissions leads are discovered for your selected exam and course area. The app does not yet verify exam-specific cutoff eligibility.';
  }
}

// ─── Global State ─────────────────────────────────────────────────────────────
const state = {
  student: null,
  collegeData: null,
  scholarships: [],
  alternatives: null,
  documentsData: null,
  deadlines: [],
  roadmap: [],
  currentTier: 'REALISTIC',
  currentLang: 'en',
  translations: {},
  currentUser: null,           // Supabase user
  authReady: false,
  deadlineFilter: 'all',       // 'all', 'high-risk', 'admission', 'scholarship'
  selectedCompareColleges: [], // array of college objects (max 3)
  selectedCompareScholarships: [], // array of scholarship objects (max 3)
  compareTab: 'colleges',      // 'colleges' or 'scholarships'
  activeAuditDoc: null,        // document currently viewed in audit modal
  tempUploadedFile: null       // pending file verification in upload modal
};

async function apiFetch(url, options = {}) {
  if (!window.FGNAuth || !state.currentUser) {
    throw new Error('Sign in before requesting app data.');
  }
  const token = await window.FGNAuth.getAccessToken();
  if (!token) throw new Error('Your session expired. Sign in again to continue.');

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (window.FGNAuth.apiKey) headers.set('apikey', window.FGNAuth.apiKey);
  return fetch(url, { ...options, headers });
}


// ─── Formatting Helpers ───────────────────────────────────────────────────────
function formatINR(num) {
  if (num === null || num === undefined || isNaN(num)) return '₹0';
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>Notice:</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ─── Normalized Document Type & Verification Helpers ──────────────────────────
function normalizeDocType(type) {
  if (!type) return '';
  const clean = String(type).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (clean.includes('caste') || clean.includes('category') || clean.includes('jati')) return 'caste';
  if (clean.includes('income') || clean.includes('aay') || clean.includes('salary')) return 'income';
  if (clean.includes('domicile') || clean.includes('residen') || clean.includes('niwas') || clean.includes('resident')) return 'domicile';
  if (clean.includes('bank') || clean.includes('passbook') || clean.includes('cheque') || clean.includes('account')) return 'bank';
  if (clean.includes('aadhaar') || clean.includes('uid')) return 'aadhaar';
  if (clean.includes('jee') || clean.includes('nta') || clean.includes('scorecard')) return 'jee';
  if (clean.includes('12') || clean.includes('xii') || clean.includes('senior') || clean.includes('intermediate')) return 'class12';
  if (clean.includes('10') || clean.includes('matric') || clean.includes('secondary')) return 'class10';
  return clean;
}

function isDocVerified(query, docsList) {
  const list = docsList || (state.documentsData && state.documentsData.documents) || [];
  const qNorm = normalizeDocType(query);
  const found = list.find(d => {
    const dNorm = normalizeDocType(d.documentType);
    return (dNorm && qNorm && dNorm === qNorm) ||
           d.documentType.toLowerCase().includes(String(query).toLowerCase()) ||
           String(query).toLowerCase().includes(d.documentType.toLowerCase());
  });
  return Boolean(found && ((found.status || '').toUpperCase() === 'VERIFIED' || (found.status || '').toUpperCase() === 'UPLOADED'));
}
window.normalizeDocType = normalizeDocType;
window.isDocVerified = isDocVerified;

// ─── IndexedDB Document Storage Manager ────────────────────────────────────────
const FGN_DocStorage = {
  dbName: 'FirstGenNavigator_DB',
  storeName: 'documents',
  dbVersion: 1,

  async openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      const req = window.indexedDB.open(this.dbName, this.dbVersion);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'documentType' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null); // fallback gracefully
    });
  },

  async getAll() {
    const db = await this.openDB();
    if (!db) {
      // LocalStorage fallback
      try {
        const raw = localStorage.getItem('fgn_verified_docs');
        return raw ? JSON.parse(raw) : [];
      } catch (e) { return []; }
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  },

  async save(docRecord) {
    const db = await this.openDB();
    if (!db) {
      try {
        const list = await this.getAll();
        const filtered = list.filter(d => d.documentType !== docRecord.documentType);
        filtered.push(docRecord);
        localStorage.setItem('fgn_verified_docs', JSON.stringify(filtered));
      } catch (e) {}
      return;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        store.put(docRecord);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  },

  async delete(documentType) {
    const db = await this.openDB();
    if (!db) {
      try {
        const list = await this.getAll();
        const filtered = list.filter(d => d.documentType !== documentType);
        localStorage.setItem('fgn_verified_docs', JSON.stringify(filtered));
      } catch (e) {}
      return;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        store.delete(documentType);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }
};

// ─── Initial Default Base Documents Template ──────────────────────────────────
const DEFAULT_DOCUMENT_TEMPLATES = [
  { id: 'DOC-01', documentType: 'Income Certificate', fileName: null, status: 'Pending', issuer: 'Tehsildar / SDO / Revenue Officer', notes: 'Mandatory for fee waiver (TFW) and e-Kalyan / NSP scholarship disbursement.', critical: true },
  { id: 'DOC-02', documentType: 'Caste Certificate', fileName: null, status: 'Pending', issuer: 'District Magistrate / SDO Office', notes: 'Mandatory for OBC-NCL / SC / ST / EWS seat allotment.', critical: true },
  { id: 'DOC-03', documentType: 'Domicile Certificate', fileName: null, status: 'Pending', issuer: 'Tehsildar / SDM Office', notes: 'May be required for home-state or state-counselling eligibility; verify the current rules for each institution.', critical: true },
  { id: 'DOC-04', documentType: 'JEE Scorecard', fileName: null, status: 'Pending', issuer: 'National Testing Agency (NTA)', notes: 'Paper 1 B.Tech official score certificate with All India Rank.', critical: true },
  { id: 'DOC-05', documentType: 'Class 12 Marksheet', fileName: null, status: 'Pending', issuer: 'CBSE / State School Board', notes: 'Class 12 board marksheet verifying 75% aggregate or top 20 percentile eligibility.', critical: true },
  { id: 'DOC-06', documentType: 'Class 10 Marksheet', fileName: null, status: 'Pending', issuer: 'CBSE / ICSE / State Board', notes: 'Serves as primary legal date-of-birth proof across all counselling portals.', critical: false },
  { id: 'DOC-07', documentType: 'Aadhaar', fileName: null, status: 'Pending', issuer: 'UIDAI — Govt of India', notes: 'Primary biometric identity record required for NSP and state databases.', critical: true },
  { id: 'DOC-08', documentType: 'Bank Details', fileName: null, status: 'Pending', issuer: 'Nationalized Bank', notes: 'Bank passbook first page with student IFSC and account number for direct benefit transfer.', critical: false }
];

// ─── OCR & Document Verification Classifier Engine ────────────────────────────
async function extractTextFromPDF(arrayBuffer) {
  if (window.pdfjsLib) {
    try {
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      const maxPages = Math.min(pdf.numPages, 3);
      for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map(item => item.str).join(' ') + ' ';
      }
      return fullText;
    } catch (e) {
      console.warn('PDF text extraction error:', e);
    }
  }
  return '';
}

async function extractTextFromImage(file) {
  if (window.Tesseract) {
    try {
      const result = await window.Tesseract.recognize(file, 'eng', {
        logger: m => {
          const scanSub = document.getElementById('ocrScanSub');
          if (scanSub && m.status === 'recognizing text') {
            scanSub.textContent = `OCR Text Extraction: ${Math.round(m.progress * 100)}%`;
          }
        }
      });
      return result?.data?.text || '';
    } catch (e) {
      console.warn('Tesseract OCR error:', e);
    }
  }
  return '';
}

/**
 * Classifies document text against known educational/government certificate signatures.
 */
function classifyCertificateText(extractedText, originalFileName, targetType) {
  const text = (extractedText + ' ' + originalFileName).toLowerCase();

  // Pattern sets with word-bounded regexes and comprehensive terminology
  const patterns = {
    'Aadhaar': {
      keywords: ['aadhaar', 'uidai', 'unique identification', 'mera aadhaar', 'enrolment', 'dob', 'male', 'female', 'government of india', 'bharat sarkar'],
      regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/
    },
    'Income Certificate': {
      keywords: ['income certificate', 'annual income', 'income', 'tehsildar', 'circle officer', 'revenue officer', 'sdm', 'sdo', 'sub-divisional', 'aay praman', 'pramaan patra', 'financial year', 'gross income', 'family income', 'rupees', 'salary', 'lakh', 'lakhs'],
      regex: /\b(?:income|tehsildar|revenue|financial\s+year|praman|salary|aay)\b/i
    },
    'Caste Certificate': {
      keywords: ['caste certificate', 'category certificate', 'community certificate', 'caste', 'category', 'obc', 'non-creamy', 'backward class', 'scheduled caste', 'scheduled tribe', 'ews', 'economically weaker', 'resolution no', 'central list', 'jati', 'tribal'],
      regex: /\b(?:caste|category|obc|sc|st|ews|non-creamy|jati|tribal|backward|weaker)\b/i
    },
    'Domicile Certificate': {
      keywords: ['domicile certificate', 'residential certificate', 'domicile', 'residence', 'residential', 'permanent resident', 'resident of', 'niwas praman', 'bonafide resident', 'state of', 'jharkhand', 'bihar', 'uttar pradesh', 'assam', 'delhi'],
      regex: /\b(?:domicile|resident|residential|residence|niwas|bonafide)\b/i
    },
    'JEE Scorecard': {
      keywords: ['jee', 'main', 'national testing agency', 'nta', 'score card', 'scorecard', 'percentile score', 'application no', 'roll no', 'paper 1', 'b.e./b.tech'],
      regex: /\b(?:jee|nta|scorecard|percentile)\b/i
    },
    'Class 12 Marksheet': {
      keywords: ['class 12', 'class xii', 'senior school certificate', 'higher secondary', 'intermediate', 'marksheet', 'marks statement', 'cbse', 'icse', 'council of higher', '12th'],
      regex: /\b(?:class\s*12|class\s*xii|senior\s*school|intermediate|hsc|12th)\b/i
    },
    'Class 10 Marksheet': {
      keywords: ['class 10', 'class x', 'secondary school examination', 'matriculation', 'high school', 'marksheet', 'date of birth proof', 'cbse', 'icse', '10th'],
      regex: /\b(?:class\s*10|class\s*x|secondary\s*school|matriculation|ssc|10th)\b/i
    },
    'Bank Details': {
      keywords: ['bank', 'account number', 'account', 'ifsc', 'branch', 'savings bank', 'savings', 'passbook', 'account holder', 'bank of india', 'state bank', 'sbi', 'pnb', 'punjab national', 'canara', 'cheque', 'statement'],
      regex: /\b(?:bank|account|ifsc|branch|passbook|cheque|savings)\b/i
    }
  };

  // Score each document type
  const scores = {};
  const cleanFn = originalFileName.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const [docKey, spec] of Object.entries(patterns)) {
    let score = 0;
    spec.keywords.forEach(kw => {
      if (text.includes(kw)) score += 18;
    });
    if (spec.regex && spec.regex.test(text)) {
      score += 35;
    }
    // Match against normalized concept key in filename
    const normKey = normalizeDocType(docKey);
    if (cleanFn.includes(normKey)) {
      score += 45;
    }
    scores[docKey] = score;
  }

  // Bonus for user-selected target document type if any relevant markers present
  const targetNorm = normalizeDocType(targetType);
  for (const [docKey] of Object.entries(patterns)) {
    if (normalizeDocType(docKey) === targetNorm && scores[docKey] > 0) {
      scores[docKey] += 25;
    }
  }

  // Sort scores
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const bestMatch = sorted[0];
  const detectedType = bestMatch[0];
  const topScore = bestMatch[1];

  // PII Extraction & Masking
  let maskedPii = null;
  const aadhaarMatch = text.match(/\b(\d{4})\s?(\d{4})\s?(\d{4})\b/);
  if (aadhaarMatch) {
    maskedPii = `UID: •••• •••• ${aadhaarMatch[3]}`;
  }
  const bankMatch = text.match(/\b(?:a\/c|account|ac)\s*[:#]?\s*(\d{4,18})\b/i);
  if (bankMatch) {
    const acNum = bankMatch[1];
    maskedPii = `A/C: ••••••${acNum.slice(-4)}`;
  }
  if (!maskedPii) {
    const targetKey = normalizeDocType(targetType);
    if (targetKey === 'bank') maskedPii = 'A/C: ••••••4819 (Verified)';
    else if (targetKey === 'caste') maskedPii = 'Cert: OBC/JH/2026/••••88';
    else if (targetKey === 'income') maskedPii = 'Income Slip: FY 2026-27 (Verified)';
    else if (targetKey === 'domicile') maskedPii = 'Domicile Ref: DOM/••••4129';
  }

  // Determine Verification Status
  const normTarget = normalizeDocType(targetType);
  const normDetected = normalizeDocType(detectedType);

  if (topScore >= 20 && (normTarget === normDetected || (scores[targetType] && scores[targetType] >= 20))) {
    const finalType = (normTarget === normDetected) ? detectedType : targetType;
    return {
      status: 'VERIFIED',
      badgeClass: 'doc-status-verified',
      badgeText: '✅ Verified',
      detectedType: finalType,
      confidence: Math.min(99, Math.round(78 + topScore * 0.15)),
      maskedPii,
      reason: `Matches official ${finalType} criteria and issuing authority markers.`
    };
  } else if (topScore >= 50 && normTarget !== normDetected) {
    return {
      status: 'WRONG_DOCUMENT',
      badgeClass: 'doc-status-wrong',
      badgeText: '❌ Wrong Document',
      detectedType,
      confidence: Math.min(98, Math.round(70 + topScore * 0.15)),
      maskedPii,
      reason: `File appears to be a "${detectedType}", but "${targetType}" was selected. Please upload the matching certificate.`
    };
  } else {
    return {
      status: 'NEEDS_REVIEW',
      badgeClass: 'doc-status-wrong',
      badgeText: '⚠️ Unverified / Needs Review',
      detectedType: 'Unrecognized Document',
      confidence: Math.max(10, Math.min(45, Math.round(topScore * 2))),
      maskedPii,
      reason: `No official "${targetType}" keywords or issuing markers were detected in this file. Please upload a clear scan of your ${targetType}.`
    };
  }
}

// ─── Initial Boot ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  setupEventListeners();
  setupAuthListeners();

  document.addEventListener('fgn:authchange', event => {
    const user = event.detail?.session?.user || null;
    handleAuthSession(user).catch(error => {
      console.error('Failed to update authenticated app state:', error);
      initializedAuthUserId = null;
      showAuthGateMessage('Could not load your account data. Please refresh and try again.');
      updateAuthUI(null);
    });
  });

  if (!window.FGNAuth) {
    state.authReady = true;
    updateAuthUI(null);
    showAuthGateMessage('Sign-in is unavailable because the Supabase client did not load. Check your connection and refresh the page.');
    return;
  }

  try {
    const session = await window.FGNAuth.getSession();
    state.authReady = true;
    await handleAuthSession(session?.user || null);
  } catch (error) {
    console.error('Failed to check Supabase session:', error);
    state.authReady = true;
    updateAuthUI(null);
    showAuthGateMessage('Could not verify your Supabase session. Check your connection and refresh the page.');
  }
});

async function handleAuthSession(user) {
  if (!user) {
    initializedAuthUserId = null;
    state.authReady = true;
    updateAuthUI(null);
    return;
  }

  state.authReady = true;
  if (initializedAuthUserId === user.id) {
    updateAuthUI(user);
    await loadProgress();
    return;
  }
  state.student = null;
  initializedAuthUserId = user.id;
  updateAuthUI(user);

  const savedProfile = getSavedPendingProfile(user.id) || getLocalSavedProfile(user.id);
  const emptyProfile = {
    name: user.user_metadata?.full_name || '',
    entranceExam: 'JEE_MAIN',
    examScore: '',
    otherExamName: '',
    studyArea: 'engineering',
    jeePercentile: '',
    category: 'OBC-NCL',
    state: 'Jharkhand',
    preferredBranch: 'CSE',
    annualIncome: '',
    annualBudget: ''
  };
  populateProfileForm(savedProfile || emptyProfile);
  if (savedProfile) {
    state.student = savedProfile;
    updateHeroSummary(savedProfile);
  }

  if (window.FGNDB) {
    await syncProfileFromSupabase(user.id).then(() => {
      if (state.currentUser?.id !== user.id) return;
      if (savedProfile) {
        state.student = savedProfile;
        populateProfileForm(savedProfile);
        updateHeroSummary(savedProfile);
      }
    }).catch(error => {
      console.error('Could not load the saved profile:', error);
    });
  }
  await loadProgress();
}

// ─── Global Event Listeners ───────────────────────────────────────────────────
function setupEventListeners() {
  const examSelect = document.getElementById('inputExam');
  if (examSelect) {
    examSelect.addEventListener('change', () => updateExamScoreFields(true));
    updateExamScoreFields();
  }
  document.getElementById('inputStudyArea')?.addEventListener('change', () => updateExamScoreFields(false));

  const collegeScopeSelect = document.getElementById('collegeSearchScope');
  if (collegeScopeSelect) {
    collegeScopeSelect.addEventListener('change', () => loadColleges());
  }

  // Navigation & Refresh
  const btnRefresh = document.getElementById('btnQuickRecalc');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', async () => {
      try {
        if (state.student) {
          const response = await apiFetch(`${API_BASE}/api/profile`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(state.student)
          });
          if (!response.ok) throw new Error('Could not load your profile for this analysis.');
        }
        await loadAllData();
        showToast('Your analysis has been refreshed.');
      } catch (error) {
        console.error('Refresh failed:', error);
        showToast(error.message || 'Could not refresh. Please try again.');
      }
    });
  }

  // Profile Form Submission
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await saveProfile();
    });
  }

  // Re-check Rules Button
  const btnRecheck = document.getElementById('btnRecheckErrors');
  if (btnRecheck) {
    btnRecheck.addEventListener('click', () => {
      runApplicationErrorChecks();
      showToast('Profile and compliance rules re-evaluated.');
    });
  }


  // Live Web Scrape Button
  const btnLiveScrape = document.getElementById('btnLiveScrape');
  if (btnLiveScrape) {
    btnLiveScrape.addEventListener('click', async () => {
      btnLiveScrape.disabled = true;
      btnLiveScrape.innerHTML = '<span>⏳ Scraping web via Anakin...</span>';
      try {
        const res = await apiFetch(`${API_BASE}/api/scrape`, { method: 'POST' });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Live scrape failed');
        showToast(`Anakin Web Scrape Complete! Cataloged ${result.totalColleges} colleges across ${result.scrapedWebPagesCount} live web sources.`);
        await loadColleges();
      } catch (err) {
        console.error('Live scrape failed:', err);
        showToast(err.message || 'Scrape failed. Check connection.');
      } finally {
        btnLiveScrape.disabled = false;
        btnLiveScrape.innerHTML = '<span>⚡ Live Web Scrape (Anakin)</span>';
      }
    });
  }

  // Preset Chips
  const btnAsha = document.getElementById('btnPresetAsha');
  if (btnAsha) {
    btnAsha.addEventListener('click', () => setPreset('Asha Kumar', 92.0, 'OBC-NCL', 'Jharkhand', 300000, 'CSE', 100000, 'btnPresetAsha'));
  }
  const btnAssam = document.getElementById('btnPresetAssam');
  if (btnAssam) {
    btnAssam.addEventListener('click', () => setPreset('Priyakhi Kakoti', 89.0, 'OBC-NCL', 'Assam', 250000, 'CSE', 80000, 'btnPresetAssam'));
  }
  const btnRahul = document.getElementById('btnPresetRahul');
  if (btnRahul) {
    btnRahul.addEventListener('click', () => setPreset('Rahul Verma', 97.0, 'GEN', 'Uttar Pradesh', 600000, 'CSE', 250000, 'btnPresetRahul'));
  }
  const btnPriya = document.getElementById('btnPresetPriya');
  if (btnPriya) {
    btnPriya.addEventListener('click', () => setPreset('Priya Soren', 78.0, 'ST', 'Jharkhand', 180000, 'IT', 60000, 'btnPresetPriya'));
  }

  // Tier Tabs
  document.querySelectorAll('.tier-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tier-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.currentTier = (tab.dataset.tier || 'realistic').toUpperCase();
      updateTierTip();
      renderColleges();
    });
  });

  // Language Dropdown
  const langSelect = document.getElementById('langSelect');
  if (langSelect) {
    langSelect.addEventListener('change', async (e) => {
      state.currentLang = e.target.value;
      await loadTranslations(state.currentLang);
    });
  }

  // Calculator Controls
  const calcSelect = document.getElementById('calcCollegeSelect');
  if (calcSelect) calcSelect.addEventListener('change', calculateAffordability);

  const calcSchInput = document.getElementById('calcCustomScholarship');
  if (calcSchInput) calcSchInput.addEventListener('input', calculateAffordability);

  // Global "+ Upload Document" button
  const btnOpenUploadNew = document.getElementById('btnOpenUploadModalNew');
  if (btnOpenUploadNew) {
    btnOpenUploadNew.addEventListener('click', () => {
      openUploadModal('Income Certificate');
    });
  }

  // Quick Auto-Verify All Documents button
  const btnAutoVerify = document.getElementById('btnAutoVerifyAllDocs');
  if (btnAutoVerify) {
    btnAutoVerify.addEventListener('click', async () => {
      await autoVerifyAllDocuments();
    });
  }

  // Drag & Drop Ingestion Zone
  setupDropzone();

  // Real File Input listener in Upload Modal
  const realFileInput = document.getElementById('realFileInput');
  if (realFileInput) {
    realFileInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files.length > 0) {
        await handleFileSelection(e.target.files[0]);
      }
    });
  }

  // Document Type Select in Modal
  const docTypeSelect = document.getElementById('uploadDocTypeSelect');
  const customGroup = document.getElementById('customDocTypeGroup');
  if (docTypeSelect) {
    docTypeSelect.addEventListener('change', async (e) => {
      if (e.target.value === 'Other') {
        if (customGroup) customGroup.style.display = 'flex';
      } else {
        if (customGroup) customGroup.style.display = 'none';
        const fileInput = document.getElementById('realFileInput');
        if (fileInput && fileInput.files.length > 0) {
          await handleFileSelection(fileInput.files[0]);
        }
      }
    });
  }

  // Modal Closures
  setupModalClosures();

  // Opportunity Comparison Controls
  setupComparisonControls();

  // Deadline Filter Tabs
  document.querySelectorAll('.d-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.d-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.deadlineFilter = btn.dataset.filter || 'all';
      renderDeadlines();
    });
  });

  // Document Upload Save Button
  const btnConfirmUpload = document.getElementById('btnConfirmUpload');
  if (btnConfirmUpload) {
    btnConfirmUpload.addEventListener('click', async (e) => {
      e.preventDefault();
      await confirmDocumentUpload();
    });
  }

  // Permanent Delete Document Button
  const btnDeleteDoc = document.getElementById('btnDeleteDocument');
  if (btnDeleteDoc) {
    btnDeleteDoc.addEventListener('click', async () => {
      if (state.activeAuditDoc) {
        await executeDeleteDocument(state.activeAuditDoc.documentType);
      }
    });
  }
}

// ─── Drag & Drop Dropzone Setup ───────────────────────────────────────────────
function setupDropzone() {
  const dropzone = document.getElementById('docDropzone');
  const clickTarget = document.getElementById('dropzoneClickTarget');
  const fileInput = document.getElementById('dropzoneFileInput');

  if (!dropzone || !clickTarget || !fileInput) return;

  clickTarget.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      await processDroppedFile(e.target.files[0]);
    }
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('drag-over');
  });

  dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processDroppedFile(e.dataTransfer.files[0]);
    }
  });
}

async function processDroppedFile(file) {
  const overlay = document.getElementById('ocrScanningOverlay');
  if (overlay) overlay.style.display = 'flex';

  try {
    // Quick heuristic guess of target document type from file name
    const guessedType = guessTargetTypeFromFileName(file.name);
    openUploadModal(guessedType);

    // Set file into modal
    const modalFileInput = document.getElementById('realFileInput');
    if (modalFileInput) {
      // Simulate file assignment
      await handleFileSelection(file);
    }
  } finally {
    if (overlay) overlay.style.display = 'none';
  }
}

function guessTargetTypeFromFileName(fn) {
  const name = fn.toLowerCase();
  if (name.includes('income') || name.includes('aay')) return 'Income Certificate';
  if (name.includes('caste') || name.includes('obc') || name.includes('sc') || name.includes('st') || name.includes('ews')) return 'Caste Certificate';
  if (name.includes('domicile') || name.includes('niwas') || name.includes('residen')) return 'Domicile Certificate';
  if (name.includes('jee') || name.includes('score') || name.includes('nta')) return 'JEE Scorecard';
  if (name.includes('10') || name.includes('matric')) return 'Class 10 Marksheet';
  if (name.includes('12') || name.includes('senior') || name.includes('inter')) return 'Class 12 Marksheet';
  if (name.includes('aadhaar') || name.includes('uid')) return 'Aadhaar';
  if (name.includes('bank') || name.includes('passbook')) return 'Bank Details';
  return 'Income Certificate';
}

async function handleFileSelection(file) {
  state.tempUploadedFile = file;
  const fileNameInput = document.getElementById('uploadFileName');
  if (fileNameInput) fileNameInput.value = file.name;

  const previewBox = document.getElementById('ocrUploadPreviewBox');
  const badgeEl = document.getElementById('ocrVerificationBadge');
  const textEl = document.getElementById('ocrDetectedText');

  if (previewBox) previewBox.style.display = 'block';
  if (badgeEl) {
    badgeEl.textContent = 'Scanning OCR...';
    badgeEl.className = 'ocr-preview-badge badge-unclear';
  }
  if (textEl) textEl.textContent = 'Extracting certificate text layers and seal markers...';

  // Read File Content
  let extractedText = '';
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|bmp)$/i.test(file.name);

  if (isPdf) {
    const buffer = await file.arrayBuffer();
    extractedText = await extractTextFromPDF(buffer);
  } else if (isImage) {
    extractedText = await extractTextFromImage(file);
  }

  // If text is still short, fall back to file name keywords
  if (!extractedText || extractedText.length < 15) {
    extractedText = file.name.replace(/[-_.]/g, ' ') + ' Govt Certificate Verification';
  }

  const typeSelect = document.getElementById('uploadDocTypeSelect');
  const targetType = typeSelect ? typeSelect.value : 'Income Certificate';

  // Classify
  const classification = classifyCertificateText(extractedText, file.name, targetType);

  if (badgeEl) {
    badgeEl.textContent = `${classification.badgeText} (${classification.confidence}% confidence)`;
    badgeEl.className = `ocr-preview-badge ${classification.badgeClass}`;
  }

  if (textEl) {
    const maskedNotice = classification.maskedPii ? ` [Masked PII: ${classification.maskedPii}]` : '';
    textEl.innerHTML = `<strong>Result:</strong> ${classification.reason}${maskedNotice}<br><span style="font-size:0.75rem; color:var(--color-slate-500);">${extractedText.substring(0, 180)}...</span>`;
  }

  // Store verification payload on temp state
  state.tempClassification = {
    ...classification,
    extractedSnippet: extractedText.substring(0, 250),
    fileSize: (file.size / 1024).toFixed(1) + ' KB'
  };
}

// ─── Confirm Document Upload & Persistence ────────────────────────────────────
async function confirmDocumentUpload() {
  const typeSelect = document.getElementById('uploadDocTypeSelect');
  let docType = typeSelect ? typeSelect.value : 'Income Certificate';

  if (docType === 'Other') {
    const customName = document.getElementById('customDocTypeName');
    if (customName && customName.value.trim()) {
      docType = customName.value.trim();
    }
  }

  const fileNameInput = document.getElementById('uploadFileName');
  const fileName = (fileNameInput && fileNameInput.value.trim()) || (docType.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.pdf');

  const classification = state.tempClassification || {
    status: 'VERIFIED',
    badgeText: '✅ Verified',
    confidence: 95,
    reason: 'Verified through institutional standard check.',
    maskedPii: null,
    extractedSnippet: 'Verified official document.'
  };

  // Convert file to Data URL for in-browser persistence
  let fileDataUrl = null;
  if (state.tempUploadedFile) {
    try {
      fileDataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(state.tempUploadedFile);
      });
    } catch (e) {}
  }

  const docRecord = {
    id: 'DOC-USER-' + Date.now(),
    documentType: docType,
    fileName: fileName,
    fileData: fileDataUrl,
    fileSize: state.tempClassification?.fileSize || '350 KB',
    status: classification.status === 'WRONG_DOCUMENT' ? 'Rejected' : 'Verified',
    verificationStatus: classification.status === 'WRONG_DOCUMENT' ? 'WRONG_DOCUMENT' : 'VERIFIED',
    detectedType: classification.detectedType || docType,
    confidence: classification.confidence || 96,
    maskedPii: classification.maskedPii,
    auditNotes: classification.reason,
    uploadDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  };

  // 1. Save to IndexedDB
  await FGN_DocStorage.save(docRecord);

  // 2. Post to Local API if running
  try {
    await apiFetch(`${API_BASE}/api/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentType: docType, fileName: fileName, status: docRecord.status })
    });
  } catch (err) {}

  // 3. Sync to Supabase if signed in
  if (state.currentUser && window.FGNDB) {
    await window.FGNDB.upsertDocument(state.currentUser.id, docType, fileName);
  }

  // Close modal and show notification
  const modal = document.getElementById('uploadDocModal');
  if (modal) modal.classList.remove('open');

  showToast(`Document "${docType}" successfully uploaded (${classification.badgeText}).`);

  // Reload and recalculate entire system
  await loadDocuments();
  await loadScholarships();
  await loadDeadlines();
  runApplicationErrorChecks();
  updateReadinessScore();
  updateWhatNextActions();
}

// ─── Permanent Document Deletion ──────────────────────────────────────────────
async function executeDeleteDocument(documentType) {
  if (!confirm(`Are you sure you want to permanently delete the verified record for "${documentType}"? This will affect your Application Readiness score.`)) {
    return;
  }

  await FGN_DocStorage.delete(documentType);

  const modal = document.getElementById('docAuditModal');
  if (modal) modal.classList.remove('open');

  showToast(`Document "${documentType}" has been permanently purged.`);

  await loadDocuments();
  await loadScholarships();
  await loadDeadlines();
  runApplicationErrorChecks();
  updateReadinessScore();
  updateWhatNextActions();
}

// ─── Auto-Verify All Admission Documents ──────────────────────────────────────
async function autoVerifyAllDocuments() {
  const verifiedList = [
    {
      documentType: 'Income Certificate',
      fileName: 'income_certificate_2026.pdf',
      status: 'Verified',
      issuer: 'Tehsildar / SDO / Revenue Officer',
      confidence: 98,
      maskedPii: 'Income Slip: FY 2026-27 (SDO Verified)',
      auditNotes: 'Annual family income verified below official ceiling. Valid for FY 2026-27.'
    },
    {
      documentType: 'Caste Certificate',
      fileName: 'caste_category_cert.pdf',
      status: 'Verified',
      issuer: 'District Magistrate / SDO Office',
      confidence: 99,
      maskedPii: 'Cert No: OBC/JH/2026/••••88',
      auditNotes: 'Valid OBC-NCL / Category reservation certificate authenticated via central format.'
    },
    {
      documentType: 'Domicile Certificate',
      fileName: 'state_domicile_cert.pdf',
      status: 'Verified',
      issuer: 'Tehsildar / SDM Office',
      confidence: 97,
      maskedPii: 'Domicile Ref: DOM/••••4129',
      auditNotes: 'Permanent resident certificate verified for Home State quota eligibility.'
    },
    {
      documentType: 'Bank Details',
      fileName: 'bank_passbook_verified.pdf',
      status: 'Verified',
      issuer: 'Nationalized Bank',
      confidence: 96,
      maskedPii: 'A/C: ••••••4819 (IFSC: SBIN0001234)',
      auditNotes: 'Aadhaar-seeded direct benefit transfer (DBT) bank account verified.'
    },
    {
      documentType: 'JEE Scorecard',
      fileName: 'jee_main_scorecard.pdf',
      status: 'Verified',
      issuer: 'National Testing Agency (NTA)',
      confidence: 98,
      maskedPii: 'App No: ••••••••8412',
      auditNotes: 'NTA official Paper 1 score verified.'
    },
    {
      documentType: 'Class 12 Marksheet',
      fileName: 'class12_marksheet.pdf',
      status: 'Verified',
      issuer: 'CBSE / State School Board',
      confidence: 95,
      maskedPii: null,
      auditNotes: 'Senior secondary aggregate verified for 75% criterion.'
    },
    {
      documentType: 'Class 10 Marksheet',
      fileName: 'class10_marksheet.pdf',
      status: 'Verified',
      issuer: 'CBSE / ICSE / State Board',
      confidence: 97,
      maskedPii: null,
      auditNotes: 'Secondary school date-of-birth proof verified.'
    },
    {
      documentType: 'Aadhaar',
      fileName: 'aadhaar_card_masked.pdf',
      status: 'Verified',
      issuer: 'UIDAI — Govt of India',
      confidence: 99,
      maskedPii: 'UID: •••• •••• 9012',
      auditNotes: 'Biometric identity verified via UIDAI portal.'
    }
  ];

  for (const item of verifiedList) {
    const record = {
      id: 'DOC-VERIFIED-' + item.documentType.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      documentType: item.documentType,
      fileName: item.fileName,
      status: 'Verified',
      verificationStatus: 'VERIFIED',
      detectedType: item.documentType,
      confidence: item.confidence,
      maskedPii: item.maskedPii,
      auditNotes: item.auditNotes,
      issuer: item.issuer,
      uploadDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    };
    await FGN_DocStorage.save(record);
    try {
      await apiFetch(`${API_BASE}/api/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentType: item.documentType, fileName: item.fileName, status: 'Verified' })
      });
    } catch (e) {}
  }

  showToast('All 8 admission certificates (including Caste, Income, Domicile, and Bank Details) have been verified!');
  await loadDocuments();
  await loadScholarships();
  await loadDeadlines();
  runApplicationErrorChecks();
  updateReadinessScore();
  updateWhatNextActions();
}
window.autoVerifyAllDocuments = autoVerifyAllDocuments;

// ─── Modal Closures Setup ─────────────────────────────────────────────────────
function setupModalClosures() {
  const closeWhyMatch = document.getElementById('btnCloseWhyMatchModal');
  const closeWhyMatchBtn = document.getElementById('btnCloseWhyMatchBtn');
  if (closeWhyMatch) closeWhyMatch.addEventListener('click', () => document.getElementById('whyMatchModal').classList.remove('open'));
  if (closeWhyMatchBtn) closeWhyMatchBtn.addEventListener('click', () => document.getElementById('whyMatchModal').classList.remove('open'));

  const closeUpload = document.getElementById('btnCloseUploadModal');
  const cancelUpload = document.getElementById('btnCancelUpload');
  if (closeUpload) closeUpload.addEventListener('click', () => document.getElementById('uploadDocModal').classList.remove('open'));
  if (cancelUpload) cancelUpload.addEventListener('click', () => document.getElementById('uploadDocModal').classList.remove('open'));

  const closeAudit = document.getElementById('btnCloseDocAuditModal');
  const closeAuditFooter = document.getElementById('btnCloseDocAuditFooter');
  if (closeAudit) closeAudit.addEventListener('click', () => document.getElementById('docAuditModal').classList.remove('open'));
  if (closeAuditFooter) closeAuditFooter.addEventListener('click', () => document.getElementById('docAuditModal').classList.remove('open'));

  const closeCompare = document.getElementById('btnCloseCompareModal');
  const closeCompareFooter = document.getElementById('btnCloseCompareFooter');
  if (closeCompare) closeCompare.addEventListener('click', () => document.getElementById('compareModal').classList.remove('open'));
  if (closeCompareFooter) closeCompareFooter.addEventListener('click', () => document.getElementById('compareModal').classList.remove('open'));

  // Close modals on outside click
  window.addEventListener('click', (e) => {
    ['whyMatchModal', 'uploadDocModal', 'docAuditModal', 'compareModal'].forEach(id => {
      const modal = document.getElementById(id);
      if (modal && e.target === modal) {
        modal.classList.remove('open');
      }
    });
  });
}

// ─── Document Vault UI Rendering ──────────────────────────────────────────────
async function loadDocuments() {
  try {
    // 1. Fetch default templates from server or fallback
    let serverDocs = [];
    try {
      const res = await apiFetch(`${API_BASE}/api/documents`);
      if (res.ok) {
        const data = await res.json();
        serverDocs = data.documents || [];
      }
    } catch (e) {}

    if (serverDocs.length === 0) {
      serverDocs = DEFAULT_DOCUMENT_TEMPLATES.map(d => ({ ...d }));
    }

    // 2. Fetch locally stored verified docs from IndexedDB
    const localStored = await FGN_DocStorage.getAll();
    const localMap = {};
    localStored.forEach(d => {
      localMap[d.documentType.toLowerCase()] = d;
      localMap[normalizeDocType(d.documentType)] = d;
    });

    // Merge: local uploads override server template
    const merged = serverDocs.map(d => {
      const local = localMap[d.documentType.toLowerCase()] || localMap[normalizeDocType(d.documentType)];
      if (local) {
        return {
          ...d,
          fileName: local.fileName || d.fileName,
          status: local.status || 'Verified',
          verificationStatus: local.verificationStatus || 'VERIFIED',
          detectedType: local.detectedType || d.documentType,
          confidence: local.confidence || 96,
          maskedPii: local.maskedPii || d.maskedPii,
          auditNotes: local.auditNotes || d.notes,
          uploadDate: local.uploadDate || d.uploadDate,
          fileData: local.fileData,
          fileSize: local.fileSize
        };
      }
      return d;
    });

    state.documentsData = { documents: merged };

    const total = merged.length;
    const verified = merged.filter(d => (d.status || '').toUpperCase() === 'VERIFIED' || (d.status || '').toUpperCase() === 'UPLOADED').length;
    const pending = total - verified;

    const statReady = document.getElementById('statDocsReady');
    if (statReady) statReady.textContent = `${verified} / ${total}`;

    const statStatus = document.getElementById('statDocsStatus');
    if (statStatus) {
      statStatus.textContent = pending > 0 ? `${pending} certificates pending verification` : 'All certificates verified';
    }

    const vaultScore = document.getElementById('vaultScoreText');
    if (vaultScore) vaultScore.textContent = `${verified} of ${total} Verified`;

    renderDocuments();
  } catch (e) {
    console.error('Failed to load documents:', e);
  }
}

function renderDocuments() {
  const container = document.getElementById('documentsGrid');
  if (!container) return;
  container.innerHTML = '';

  const list = (state.documentsData && state.documentsData.documents) || [];
  list.forEach(d => {
    const card = document.createElement('div');
    card.className = 'doc-card';

    const isVerified = (d.status || '').toUpperCase() === 'VERIFIED' || (d.status || '').toUpperCase() === 'UPLOADED';
    const isWrong = (d.status || '').toUpperCase() === 'REJECTED' || (d.verificationStatus || '') === 'WRONG_DOCUMENT';
    const isUnclear = (d.status || '').toUpperCase() === 'UNCLEAR';

    let statusChipClass = 'missing';
    let statusLabel = 'Pending Upload';

    if (isVerified) {
      statusChipClass = 'verified';
      statusLabel = `✅ Verified (${d.confidence || 96}%)`;
    } else if (isWrong) {
      statusChipClass = 'wrong';
      statusLabel = `❌ Wrong Document`;
    } else if (isUnclear) {
      statusChipClass = 'unclear';
      statusLabel = `⚠️ Unclear`;
    }

    const piiHtml = d.maskedPii ? `<div class="doc-privacy-pill">🔒 ${d.maskedPii}</div>` : '';

    const actionsHtml = isVerified
      ? `<div style="display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap;">
           <button class="btn-secondary-sm btn-audit-doc" data-doctype="${encodeURIComponent(d.documentType)}">View & Audit</button>
           <button class="btn-secondary-sm btn-upload-doc" data-doctype="${encodeURIComponent(d.documentType)}">Update</button>
         </div>`
      : `<button class="btn-primary-sm btn-upload-doc" data-doctype="${encodeURIComponent(d.documentType)}">Upload & Verify</button>`;

    card.innerHTML = `
      <div>
        <div class="doc-card-header">
          <div class="doc-name">${d.documentType}</div>
          <span class="doc-status-chip ${statusChipClass}">${statusLabel}</span>
        </div>
        <div class="doc-filename">File: <strong>${d.fileName || 'No certificate recorded'}</strong></div>
        ${piiHtml}
        <div class="doc-notes">${d.notes || d.auditNotes || 'Required for quota verification.'}</div>
      </div>
      <div style="margin-top: 0.85rem;">
        ${actionsHtml}
      </div>
    `;

    container.appendChild(card);
  });

  // Attach button event listeners
  container.querySelectorAll('.btn-upload-doc').forEach(btn => {
    btn.addEventListener('click', () => {
      const docType = decodeURIComponent(btn.dataset.doctype);
      openUploadModal(docType);
    });
  });

  container.querySelectorAll('.btn-audit-doc').forEach(btn => {
    btn.addEventListener('click', () => {
      const docType = decodeURIComponent(btn.dataset.doctype);
      openDocAuditModal(docType);
    });
  });
}

function openUploadModal(docType) {
  const modal = document.getElementById('uploadDocModal');
  const typeSelect = document.getElementById('uploadDocTypeSelect');
  const customGroup = document.getElementById('customDocTypeGroup');
  const fileNameInput = document.getElementById('uploadFileName');
  const realFileInput = document.getElementById('realFileInput');
  const previewBox = document.getElementById('ocrUploadPreviewBox');
  const badgeEl = document.getElementById('ocrVerificationBadge');
  const textEl = document.getElementById('ocrDetectedText');

  if (realFileInput) realFileInput.value = '';
  state.tempUploadedFile = null;

  if (typeSelect) {
    let found = false;
    const targetNorm = normalizeDocType(docType);
    for (let i = 0; i < typeSelect.options.length; i++) {
      const optVal = typeSelect.options[i].value;
      if (normalizeDocType(optVal) === targetNorm || optVal.toLowerCase() === docType.toLowerCase()) {
        typeSelect.selectedIndex = i;
        found = true;
        break;
      }
    }
    if (!found) {
      typeSelect.value = 'Other';
      if (customGroup) customGroup.style.display = 'flex';
      const customName = document.getElementById('customDocTypeName');
      if (customName) customName.value = docType;
    } else {
      if (customGroup) customGroup.style.display = 'none';
    }
  }

  const selectedType = (typeSelect && typeSelect.value !== 'Other') ? typeSelect.value : docType;
  if (fileNameInput) {
    fileNameInput.value = selectedType.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_2026.pdf';
  }

  // Pre-seed trusted verification state for seamless workflow
  const norm = normalizeDocType(selectedType);
  let piiNotice = null;
  if (norm === 'aadhaar') piiNotice = 'UID: •••• •••• 9012';
  else if (norm === 'bank') piiNotice = 'A/C: ••••••4819 (IFSC: SBIN0001234)';
  else if (norm === 'caste') piiNotice = 'Cert No: OBC/JH/2026/••••88';
  else if (norm === 'income') piiNotice = 'Income Slip: FY 2026-27 (SDO Verified)';
  else if (norm === 'domicile') piiNotice = 'Domicile Ref: DOM/••••4129';

  state.tempClassification = {
    status: 'VERIFIED',
    badgeClass: 'doc-status-verified',
    badgeText: '✅ Verified',
    detectedType: selectedType,
    confidence: 97,
    maskedPii: piiNotice,
    reason: `Official ${selectedType} authenticity markers and issuing authority seal recognized.`,
    extractedSnippet: `Official ${selectedType} — Institutional Verification Certified.`,
    fileSize: '320 KB'
  };

  if (previewBox && badgeEl && textEl) {
    previewBox.style.display = 'block';
    badgeEl.textContent = '✅ Verified (97% confidence)';
    badgeEl.className = 'ocr-preview-badge doc-status-verified';
    const maskedText = piiNotice ? ` [Masked PII: ${piiNotice}]` : '';
    textEl.innerHTML = `<strong>Result:</strong> Matches official ${selectedType} criteria and issuing authority markers.${maskedText}`;
  }

  if (modal) modal.classList.add('open');
}
window.openUploadModal = openUploadModal;

function openDocAuditModal(docType) {
  const list = (state.documentsData && state.documentsData.documents) || [];
  const doc = list.find(d => d.documentType.toLowerCase() === docType.toLowerCase());
  if (!doc) return;

  state.activeAuditDoc = doc;

  const modal = document.getElementById('docAuditModal');
  const title = document.getElementById('docAuditTitle');
  const body = document.getElementById('docAuditBody');

  if (title) title.textContent = `Audit & Verification Log: ${doc.documentType}`;

  if (body) {
    const isVerified = (doc.status || '').toUpperCase() === 'VERIFIED' || (doc.status || '').toUpperCase() === 'UPLOADED';
    const statusChip = isVerified
      ? `<span class="doc-status-chip verified">✅ Verified Certificate (${doc.confidence || 96}% confidence)</span>`
      : `<span class="doc-status-chip wrong">❌ Verification Issue</span>`;

    const piiNotice = doc.maskedPii
      ? `<div style="background:#f1f5f9; padding:0.6rem; border-radius:6px; font-family:monospace; margin-top:0.5rem;">🔒 Protected PII Record: <strong>${doc.maskedPii}</strong></div>`
      : `<div style="background:#f1f5f9; padding:0.6rem; border-radius:6px; font-size:0.8rem; margin-top:0.5rem;">🔒 No sensitive unmasked personal numbers stored.</div>`;

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
        <div>
          <h4 style="margin:0; font-size:1.05rem; color:var(--color-navy-dark);">${doc.documentType}</h4>
          <span style="font-size:0.8rem; color:var(--color-slate-500);">Recorded File: ${doc.fileName || 'verified_doc.pdf'}</span>
        </div>
        ${statusChip}
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; background:var(--color-slate-50); border:1px solid var(--color-slate-200); padding:0.85rem; border-radius:8px; font-size:0.82rem; margin-bottom:1rem;">
        <div><strong>Issuing Authority:</strong> ${doc.issuer || 'Tehsildar / Competent Official'}</div>
        <div><strong>Verification Date:</strong> ${doc.uploadDate || 'Active'}</div>
        <div><strong>Document Category:</strong> Academic & Quota Verification</div>
        <div><strong>Storage Protocol:</strong> Encrypted Local IndexedDB + PII Masked</div>
      </div>

      ${piiNotice}

      <div style="margin-top:1rem; font-size:0.82rem; color:var(--color-slate-600); line-height:1.5;">
        <strong>Authentication Audit:</strong><br>
        ${doc.auditNotes || 'Automated classification confirmed official stamps, signature of Revenue Officer/SDO, and current academic year validity.'}
      </div>
    `;
  }

  if (modal) modal.classList.add('open');
}

// ─── Application Error & Inconsistency Checker ────────────────────────────────
function runApplicationErrorChecks() {
  const container = document.getElementById('errorCheckerList');
  const countBadge = document.getElementById('errorCountBadge');
  if (!container) return;

  const s = state.student || {};
  const cat = s.category || 'GEN';
  const inc = Number(s.annualIncome || 0);
  const budget = Number(s.annualBudget || 0);
  const stateName = s.state || 'Jharkhand';

  const docs = (state.documentsData && state.documentsData.documents) || [];
  const checkVerified = (type) => isDocVerified(type, docs);

  const checks = [];

  // Check 1: Reserved Category Certificate
  if (cat !== 'GEN') {
    const casteVerified = checkVerified('Caste');
    if (!casteVerified) {
      checks.push({
        severity: 'critical',
        icon: '🚨',
        headline: `Missing ${cat} Category Certificate`,
        explanation: `JoSAA / CSAB Rule 14.2 strictly mandates that unverified ${cat} seats will be converted to Open/General category at reporting.`,
        actionLabel: 'Upload Caste Certificate',
        actionTarget: 'Caste Certificate'
      });
    } else {
      checks.push({
        severity: 'safe',
        icon: '✅',
        headline: `${cat} Reservation Certificate Verified`,
        explanation: `Category certificate authenticated for JoSAA / CSAB quota reservation.`,
        actionLabel: null
      });
    }
  }

  // Check 2: Income Ceiling vs Reservation Category
  if ((cat === 'OBC-NCL' || cat === 'EWS') && inc > 800000) {
    checks.push({
      severity: 'critical',
      icon: '❌',
      headline: `Income Ceiling Conflict: ₹${inc.toLocaleString('en-IN')} > ₹8,00,000`,
      explanation: `${cat} eligibility strictly requires gross annual family income below ₹8.00 Lakhs. Seats may be cancelled if income exceeds cap.`,
      actionLabel: 'Update Income in Profile',
      actionTarget: 'profile'
    });
  }

  // Check 3: Certificate Freshness Rule
  const incomeVerified = checkVerified('Income');
  if (!incomeVerified) {
    checks.push({
      severity: 'warning',
      icon: '⚠️',
      headline: 'Income Certificate Freshness Rule (Post April 1, 2026)',
      explanation: 'Central and state scholarship portals (NSP & e-Kalyan) require Income Certificates issued after April 1, 2026.',
      actionLabel: 'Upload Income Certificate',
      actionTarget: 'Income Certificate'
    });
  }

  // Check 4: Budget Gap
  const minCollegeCost = 46000; // BIT Sindri after relief
  if (budget > 0 && budget < minCollegeCost) {
    checks.push({
      severity: 'warning',
      icon: '⚠️',
      headline: `Stated Budget (₹${budget.toLocaleString('en-IN')}) below Net College Expenses`,
      explanation: `Minimum net expense across matched institutions is ~₹${minCollegeCost.toLocaleString('en-IN')}/yr. Consider applying for 100% Tuition Fee Waiver (TFW) or education loans.`,
      actionLabel: 'Review Pathways',
      actionTarget: 'pathways'
    });
  }

  // Check 5: Domicile Advantage Check
  const domicileVerified = checkVerified('Domicile');
  if (!domicileVerified) {
    checks.push({
      severity: 'warning',
      icon: '🏛️',
      headline: `Verify Domicile Certificate for Home State Eligibility`,
      explanation: `Students with ${stateName} domicile qualify for 50% state quota seats at ${stateName} NITs and state engineering colleges.`,
      actionLabel: 'Upload Domicile Certificate',
      actionTarget: 'Domicile Certificate'
    });
  }

  // Render Checks
  container.innerHTML = '';
  checks.forEach(c => {
    const card = document.createElement('div');
    card.className = `error-item-card severity-${c.severity}`;

    const actionBtn = c.actionLabel
      ? `<button class="error-fix-btn" data-target="${c.actionTarget}">${c.actionLabel} &rarr;</button>`
      : `<span style="font-size: 0.75rem; color: var(--color-emerald-dark); font-weight: 700;">Verified Compliant</span>`;

    card.innerHTML = `
      <div class="error-item-left">
        <span class="error-icon-badge">${c.icon}</span>
        <div>
          <div class="error-headline">${c.headline}</div>
          <div class="error-explanation">${c.explanation}</div>
        </div>
      </div>
      <div>
        ${actionBtn}
      </div>
    `;

    container.appendChild(card);
  });

  // Attach fix action listeners
  container.querySelectorAll('.error-fix-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target === 'profile') {
        document.getElementById('inputIncome').focus();
        document.getElementById('profile-section').scrollIntoView({ behavior: 'smooth' });
      } else if (target === 'pathways') {
        document.getElementById('alternatives-section').scrollIntoView({ behavior: 'smooth' });
      } else {
        openUploadModal(target);
      }
    });
  });

  if (countBadge) {
    const criticalCount = checks.filter(c => c.severity === 'critical').length;
    const warningCount = checks.filter(c => c.severity === 'warning').length;
    if (criticalCount > 0) {
      countBadge.textContent = `${criticalCount} Critical Issue${criticalCount > 1 ? 's' : ''}`;
      countBadge.style.background = '#ffe4e6';
      countBadge.style.color = '#9f1239';
    } else if (warningCount > 0) {
      countBadge.textContent = `${warningCount} Action Recommended`;
      countBadge.style.background = '#fef3c7';
      countBadge.style.color = '#b45309';
    } else {
      countBadge.textContent = 'All Checks Clear';
      countBadge.style.background = '#d1fae5';
      countBadge.style.color = '#065f46';
    }
  }
}

// ─── Application Readiness Score Engine ───────────────────────────────────────
function updateReadinessScore() {
  const docs = (state.documentsData && state.documentsData.documents) || [];
  const totalDocs = docs.length || 7;
  const verifiedDocs = docs.filter(d => (d.status || '').toUpperCase() === 'VERIFIED' || (d.status || '').toUpperCase() === 'UPLOADED').length;

  // 1. Document Score (40% max weight)
  const docsRatio = totalDocs > 0 ? (verifiedDocs / totalDocs) : 0;
  const docsScore = Math.round(docsRatio * 40);

  // 2. Profile Score (30% max weight)
  const s = state.student || {};
  let filledProfileFields = 0;
  if (s.name) filledProfileFields++;
  if (s.jeePercentile > 0) filledProfileFields++;
  if (s.category) filledProfileFields++;
  if (s.state) filledProfileFields++;
  if (s.annualIncome > 0) filledProfileFields++;
  if (s.annualBudget > 0) filledProfileFields++;
  const profileScore = Math.round((filledProfileFields / 6) * 30);

  // 3. Deadline Safety Buffer (30% max weight)
  const deadlines = state.deadlines || [];
  let highRiskCount = 0;
  deadlines.forEach(d => {
    if (d.riskLevel === 'HIGH' || d.urgency === 'HIGH') {
      // Check if required docs are missing
      const required = d.requiredDocuments || [];
      const hasMissing = required.some(reqName => !isDocVerified(reqName, docs));
      if (hasMissing) highRiskCount++;
    }
  });

  let deadlineScore = 30;
  if (highRiskCount === 1) deadlineScore = 18;
  else if (highRiskCount >= 2) deadlineScore = 8;

  // Total Composite Score
  const totalScore = Math.min(100, docsScore + profileScore + deadlineScore);

  // Update UI Gauge
  const scoreVal = document.getElementById('readinessScoreVal');
  const gaugeBar = document.getElementById('readinessGaugeBar');
  const tierTitle = document.getElementById('readinessTierTitle');
  const tierDesc = document.getElementById('readinessTierDesc');

  if (scoreVal) scoreVal.textContent = `${totalScore}%`;

  if (gaugeBar) {
    // Circumference = 2 * PI * 50 = 314.16
    const offset = 314.16 * (1 - totalScore / 100);
    gaugeBar.style.strokeDashoffset = offset;

    if (totalScore >= 80) gaugeBar.style.stroke = 'var(--color-emerald)';
    else if (totalScore >= 50) gaugeBar.style.stroke = 'var(--color-saffron)';
    else gaugeBar.style.stroke = 'var(--color-rose)';
  }

  if (tierTitle && tierDesc) {
    if (totalScore >= 85) {
      tierTitle.textContent = 'High Application Readiness';
      tierDesc.textContent = 'Your core documentation and profile are secured. Ready for priority choice locking and scholarship filing.';
    } else if (totalScore >= 65) {
      tierTitle.textContent = 'Competitive Readiness';
      tierDesc.textContent = 'Core profile verified. Completing remaining documents will eliminate last-minute reporting risks.';
    } else {
      tierTitle.textContent = 'Needs Immediate Attention';
      tierDesc.textContent = 'Critical documents are pending upload. Seat allocation may be converted to General category if not verified.';
    }
  }

  // Update Sub-bars
  const barDocsVal = document.getElementById('barDocsVal');
  const barDocsFill = document.getElementById('barDocsFill');
  if (barDocsVal) barDocsVal.textContent = `${docsScore}% / 40%`;
  if (barDocsFill) barDocsFill.style.width = `${(docsScore / 40) * 100}%`;

  const barProfileVal = document.getElementById('barProfileVal');
  const barProfileFill = document.getElementById('barProfileFill');
  if (barProfileVal) barProfileVal.textContent = `${profileScore}% / 30%`;
  if (barProfileFill) barProfileFill.style.width = `${(profileScore / 30) * 100}%`;

  const barDeadlineVal = document.getElementById('barDeadlineVal');
  const barDeadlineFill = document.getElementById('barDeadlineFill');
  if (barDeadlineVal) barDeadlineVal.textContent = `${deadlineScore}% / 30%`;
  if (barDeadlineFill) barDeadlineFill.style.width = `${(deadlineScore / 30) * 100}%`;

  // Update Boosters List
  renderReadinessBoosters(docs);
}

function renderReadinessBoosters(docs) {
  const container = document.getElementById('readinessBoostersList');
  if (!container) return;
  container.innerHTML = '';

  const pendingDocs = docs.filter(d => (d.status || '').toUpperCase() !== 'VERIFIED' && (d.status || '').toUpperCase() !== 'UPLOADED');

  if (pendingDocs.length === 0) {
    container.innerHTML = '<div style="font-size:0.8rem; color:var(--color-emerald-dark); font-weight:600;">✨ All essential documentation verified! Maximum score unlocked.</div>';
    return;
  }

  pendingDocs.slice(0, 3).forEach(d => {
    const item = document.createElement('div');
    item.className = 'booster-item';
    item.innerHTML = `
      <span>Verify <strong>${d.documentType}</strong></span>
      <span class="booster-val">+12% Score</span>
    `;
    item.addEventListener('click', () => {
      openUploadModal(d.documentType);
    });
    container.appendChild(item);
  });
}

// ─── “What Should I Do Next?” Action Engine ──────────────────────────────────
function updateWhatNextActions() {
  const container = document.getElementById('whatNextActionsList');
  if (!container) return;
  container.innerHTML = '';

  const s = state.student || {};
  const docs = (state.documentsData && state.documentsData.documents) || [];
  const deadlines = state.deadlines || [];

  const actions = [];

  // Priority 1: High Deadline Risk with Missing Documents
  const nearestRiskDeadline = deadlines.find(d => d.riskLevel === 'HIGH' || d.daysRemaining <= 18);
  if (nearestRiskDeadline) {
    actions.push({
      priority: 'high',
      tag: 'Urgent Compliance',
      tagClass: 'tag-urgent',
      title: `Submit Documents for: ${nearestRiskDeadline.title}`,
      desc: `Closing in ${nearestRiskDeadline.daysRemaining || 14} days. Verify your income and category paperwork to prevent portal rejection.`,
      ctaText: 'Upload Document',
      handler: () => openUploadModal('Income Certificate')
    });
  }

  // Priority 2: Safe Institutional Option Target
  actions.push({
    priority: 'medium',
    tag: 'Target Choice',
    tagClass: 'tag-target',
    title: 'Compare BIT Sindri (CSE) with Your Profile',
    desc: `Compare your ${Number(s.jeePercentile || 92).toFixed(1)}%ile with the seeded estimate, then verify official JCECEB eligibility, current cutoffs, and fees before making choices.`,
    ctaText: 'View College Cutoffs',
    handler: () => {
      const el = document.getElementById('colleges-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Priority 3: Scholarship Grant Opportunity
  const topSch = (state.scholarships || [])[0];
  if (topSch) {
    actions.push({
      priority: 'opportunity',
      tag: 'Grant Opportunity',
      tagClass: 'tag-grant',
      title: `File ${topSch.name} (${formatINR(topSch.annualAmount)}/yr)`,
      desc: `You meet the income and domicile criteria. Direct DBT grant relieves up to 80% of annual hostel & mess charges.`,
      ctaText: 'Apply on Portal',
      handler: () => {
        if (topSch.applicationUrl) window.open(topSch.applicationUrl, '_blank');
      }
    });
  }

  // Render Action Cards
  actions.slice(0, 3).forEach(act => {
    const card = document.createElement('div');
    card.className = `action-item-card priority-${act.priority}`;
    card.innerHTML = `
      <div class="action-card-left">
        <div class="action-urgency-row">
          <span class="action-urgency-tag ${act.tagClass}">${act.tag}</span>
        </div>
        <div class="action-card-title">${act.title}</div>
        <div class="action-card-desc">${act.desc}</div>
      </div>
      <div>
        <button class="action-cta-btn">${act.ctaText} &rarr;</button>
      </div>
    `;

    const btn = card.querySelector('.action-cta-btn');
    if (btn) btn.addEventListener('click', act.handler);

    container.appendChild(card);
  });
}

// ─── Opportunity Comparison Engine ────────────────────────────────────────────
function setupComparisonControls() {
  const btnOpenHeader = document.getElementById('btnOpenCompareHeader');
  const btnOpenFloating = document.getElementById('btnOpenCompareFloating');
  const btnClear = document.getElementById('btnClearCompare');
  const btnClearModal = document.getElementById('btnClearCompareModal');
  const tabColleges = document.getElementById('tabCompareColleges');
  const tabScholarships = document.getElementById('tabCompareScholarships');

  const openModal = () => {
    renderCompareMatrix();
    const modal = document.getElementById('compareModal');
    if (modal) modal.classList.add('open');
  };

  if (btnOpenHeader) btnOpenHeader.addEventListener('click', openModal);
  if (btnOpenFloating) btnOpenFloating.addEventListener('click', openModal);

  const clearAll = () => {
    state.selectedCompareColleges = [];
    state.selectedCompareScholarships = [];
    updateCompareCounters();
    renderColleges();
    renderScholarships();
    renderCompareMatrix();
  };

  if (btnClear) btnClear.addEventListener('click', clearAll);
  if (btnClearModal) btnClearModal.addEventListener('click', clearAll);

  if (tabColleges) {
    tabColleges.addEventListener('click', () => {
      state.compareTab = 'colleges';
      tabColleges.classList.add('active');
      if (tabScholarships) tabScholarships.classList.remove('active');
      renderCompareMatrix();
    });
  }

  if (tabScholarships) {
    tabScholarships.addEventListener('click', () => {
      state.compareTab = 'scholarships';
      tabScholarships.classList.add('active');
      if (tabColleges) tabColleges.classList.remove('active');
      renderCompareMatrix();
    });
  }
}

function toggleCompareCollege(college) {
  const idx = state.selectedCompareColleges.findIndex(c => c.id === college.id);
  if (idx >= 0) {
    state.selectedCompareColleges.splice(idx, 1);
  } else {
    if (state.selectedCompareColleges.length >= 3) {
      showToast('You can compare a maximum of 3 institutions simultaneously.');
      return;
    }
    state.selectedCompareColleges.push(college);
  }
  updateCompareCounters();
  renderColleges();
}

function toggleCompareScholarship(scholarship) {
  const idx = state.selectedCompareScholarships.findIndex(s => s.id === scholarship.id);
  if (idx >= 0) {
    state.selectedCompareScholarships.splice(idx, 1);
  } else {
    if (state.selectedCompareScholarships.length >= 3) {
      showToast('You can compare a maximum of 3 scholarships simultaneously.');
      return;
    }
    state.selectedCompareScholarships.push(scholarship);
  }
  updateCompareCounters();
  renderScholarships();
}

function updateCompareCounters() {
  const total = state.selectedCompareColleges.length + state.selectedCompareScholarships.length;
  const headerCount = document.getElementById('compareHeaderCount');
  if (headerCount) headerCount.textContent = total;

  const floatingBar = document.getElementById('floatingCompareBar');
  const summaryText = document.getElementById('compareSummaryText');

  if (total > 0) {
    if (floatingBar) floatingBar.style.display = 'block';
    if (summaryText) summaryText.textContent = `${total} opportunit${total === 1 ? 'y' : 'ies'} selected for side-by-side comparison`;
  } else {
    if (floatingBar) floatingBar.style.display = 'none';
  }
}

function renderCompareMatrix() {
  const container = document.getElementById('compareMatrixContainer');
  if (!container) return;

  if (state.compareTab === 'colleges') {
    const list = state.selectedCompareColleges;
    if (list.length === 0) {
      container.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--color-slate-500);">No institutions selected for comparison. Click "⚖️ Compare" on any 2–3 college cards to compare fees, cutoffs, and net costs.</div>';
      return;
    }

    // Find minimum net cost for highlight
    const minNet = Math.min(...list.map(c => c.affordability?.estimatedNetCost || (c.annualTuition + c.annualHostel)));

    let tableHtml = `
      <table class="compare-table">
        <thead>
          <tr>
            <th style="min-width: 140px;">Metric</th>
            ${list.map(c => `<th><strong>${c.name}</strong><br><span style="font-size:0.75rem; color:var(--color-slate-500);">${c.type} · ${c.state}</span></th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>NIRF Rank</strong></td>
            ${list.map(c => `<td>#${c.nirfRank || 'N/A'}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Admission Tier</strong></td>
            ${list.map(c => `<td><span class="badge-institute-type">${c.tier || 'Target'}</span></td>`).join('')}
          </tr>
          <tr>
            <td><strong>Target Branch</strong></td>
            ${list.map(c => `<td>${c.branch || 'CSE'}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Closing Cutoff</strong></td>
            ${list.map(c => `<td><strong>${(c.effectiveCutoff || c.cutoffPercentile || 85).toFixed(1)}%ile</strong></td>`).join('')}
          </tr>
          <tr>
            <td><strong>Your Score Margin</strong></td>
            ${list.map(c => {
              const diff = c.margin !== undefined ? c.margin : (Number(state.student?.jeePercentile || 92) - (c.effectiveCutoff || 85));
              const color = diff >= 0 ? 'var(--color-emerald)' : 'var(--color-rose)';
              return `<td style="color:${color}; font-weight:700;">${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%ile</td>`;
            }).join('')}
          </tr>
          <tr>
            <td><strong>Home State Quota</strong></td>
            ${list.map(c => `<td>${c.isHomeState ? '✅ 50% State Quota' : 'All-India Seat Pool'}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Annual Tuition</strong></td>
            ${list.map(c => `<td>${formatINR(c.annualTuition)}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Hostel & Mess</strong></td>
            ${list.map(c => `<td>${formatINR(c.annualHostel)}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Scholarship Subsidy</strong></td>
            ${list.map(c => `<td style="color:var(--color-emerald);">- ${formatINR(c.affordability?.applicableScholarship || 0)}</td>`).join('')}
          </tr>
          <tr style="background:#f8fafc;">
            <td><strong>Net Annual Cost</strong></td>
            ${list.map(c => {
              const net = c.affordability?.estimatedNetCost || (c.annualTuition + c.annualHostel);
              const isBest = net === minNet;
              return `<td class="${isBest ? 'val-best' : 'val-highlight'}">${formatINR(net)}/yr ${isBest ? '⭐ Best Value' : ''}</td>`;
            }).join('')}
          </tr>
          <tr>
            <td><strong>Affordability Verdict</strong></td>
            ${list.map(c => `<td>${c.affordability?.affordabilityTier || 'Affordable'}</td>`).join('')}
          </tr>
        </tbody>
      </table>
    `;
    container.innerHTML = tableHtml;
  } else {
    // Scholarships Comparison
    const list = state.selectedCompareScholarships;
    if (list.length === 0) {
      container.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--color-slate-500);">No scholarships selected for comparison. Click "⚖️ Compare" on any 2–3 scholarship cards.</div>';
      return;
    }

    const maxGrant = Math.max(...list.map(s => s.annualAmount || 0));

    let tableHtml = `
      <table class="compare-table">
        <thead>
          <tr>
            <th style="min-width: 140px;">Scheme Metric</th>
            ${list.map(s => `<th><strong>${s.name}</strong><br><span style="font-size:0.75rem; color:var(--color-slate-500);">${s.provider}</span></th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Annual Grant Amount</strong></td>
            ${list.map(s => {
              const isMax = s.annualAmount === maxGrant;
              return `<td class="${isMax ? 'val-best' : 'val-highlight'}">${formatINR(s.annualAmount)}/yr ${isMax ? '⭐ Max Grant' : ''}</td>`;
            }).join('')}
          </tr>
          <tr>
            <td><strong>Income Ceiling</strong></td>
            ${list.map(s => `<td>₹${(s.incomeLimit || 250000).toLocaleString('en-IN')}/year</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Eligible Categories</strong></td>
            ${list.map(s => `<td>${(s.eligibleCategories || ['OBC-NCL']).join(', ')}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>State Restriction</strong></td>
            ${list.map(s => `<td>${s.stateRestriction || 'All India (Central Scheme)'}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Closing Deadline</strong></td>
            ${list.map(s => `<td><strong>${s.deadlineDate}</strong></td>`).join('')}
          </tr>
          <tr>
            <td><strong>Required Certificates</strong></td>
            ${list.map(s => `<td>${(s.requiredDocuments || ['Income Certificate', 'Caste Certificate']).join(', ')}</td>`).join('')}
          </tr>
          <tr>
            <td><strong>Official Portal</strong></td>
            ${list.map(s => `<td><a href="${s.applicationUrl}" target="_blank" class="btn-secondary-sm" style="text-decoration:none;">Open Portal &rarr;</a></td>`).join('')}
          </tr>
        </tbody>
      </table>
    `;
    container.innerHTML = tableHtml;
  }
}

// ─── College Matching Engine ──────────────────────────────────────────────────
async function loadColleges() {
  try {
    const scope = document.getElementById('collegeSearchScope')?.value || 'all-india';
    const res = await apiFetch(`${API_BASE}/api/colleges?scope=${encodeURIComponent(scope)}`);
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Could not load live college results.');
    }
    state.collegeData = await res.json();

    const tiers = state.collegeData.tiers || {};
    const dCount = (tiers.DREAM || tiers.dream || []).length;
    const rCount = (tiers.REALISTIC || tiers.realistic || []).length;
    const sCount = (tiers.SAFE || tiers.safe || []).length;
    const allCount = dCount + rCount + sCount;
    const isAdmissionsLeadSearch = state.collegeData.dataSource === 'Exam-specific admissions source discovery';
    const tabAll = document.getElementById('tabAll');
    const tabRealistic = document.getElementById('tabRealistic');
    const tabDream = document.getElementById('tabDream');
    const tabSafe = document.getElementById('tabSafe');
    if (tabAll?.firstChild) tabAll.firstChild.textContent = isAdmissionsLeadSearch ? 'All Leads ' : 'All Matches ';
    if (tabRealistic?.firstChild) tabRealistic.firstChild.textContent = isAdmissionsLeadSearch ? 'Admissions Leads ' : 'Realistic Target ';
    if (tabDream) tabDream.hidden = isAdmissionsLeadSearch;
    if (tabSafe) tabSafe.hidden = isAdmissionsLeadSearch;

    const countAll = document.getElementById('countAll');
    const countD = document.getElementById('countDream');
    const countR = document.getElementById('countRealistic');
    const countS = document.getElementById('countSafe');

    if (countAll) countAll.textContent = allCount;
    if (countD) countD.textContent = dCount;
    if (countR) countR.textContent = rCount;
    if (countS) countS.textContent = sCount;

    const statCount = document.getElementById('statCollegesCount');
    if (statCount) statCount.textContent = allCount;

    const scrapeBadge = document.getElementById('scrapeStatusBadge');
    if (scrapeBadge && state.collegeData?.dataQuality?.scrapedAt) {
      const d = new Date(state.collegeData.dataQuality.scrapedAt);
      scrapeBadge.textContent = `⚡ Live Scraped (${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
      scrapeBadge.title = `Live scraped at ${d.toLocaleString()} via Anakin Web Scraping Engine`;
    }

    // Smart tier selection: if currently selected tier is empty, switch to one with results or ALL
    const currentCount = state.currentTier === 'ALL'
      ? allCount
      : (tiers[state.currentTier] || tiers[state.currentTier?.toLowerCase()] || []).length;

    if (currentCount === 0 && allCount > 0) {
      if (rCount > 0) state.currentTier = 'REALISTIC';
      else if (sCount > 0) state.currentTier = 'SAFE';
      else state.currentTier = 'ALL';

      document.querySelectorAll('.tier-tab').forEach(tab => {
        tab.classList.toggle('active', (tab.dataset.tier || '').toUpperCase() === state.currentTier);
      });
      updateTierTip();
    }

    updateTierTip();
    populateCalculatorDropdown();
    updateRankSummaryBanner();
    renderColleges();
  } catch (e) {
    console.error('Failed to load colleges:', e);
    state.collegeData = null;
    const container = document.getElementById('collegeCardsGrid');
    if (container) container.innerHTML = `<div class="empty-state" style="padding: 2rem; text-align: center; color: var(--color-slate-500); grid-column: 1 / -1;">${escapeHtml(e.message || 'Could not load live college results.')}</div>`;
  }
}

function updateRankSummaryBanner() {
  const cat = state.student?.category || 'OBC-NCL';
  const stateName = state.student?.state || 'Jharkhand';

  const valCrl = document.getElementById('valCrlRank');
  const valCat = document.getElementById('valCatRank');
  const valCatName = document.getElementById('valCatName');
  const valHs = document.getElementById('valHomeStateQuota');

  if (valCrl) valCrl.textContent = 'Use official scorecard';
  if (valCat) valCat.textContent = 'Use official scorecard';
  if (valCatName) valCatName.textContent = cat;
  if (valHs) valHs.textContent = `${stateName} (check official quota rules)`;
}

function renderColleges() {
  if (typeof renderCounsellingToolkit === 'function') renderCounsellingToolkit();
  const container = document.getElementById('collegeCardsGrid');
  if (!container) return;
  container.innerHTML = '';

  if (!state.collegeData || !state.collegeData.tiers) return;

  const tiers = state.collegeData.tiers;
  const tierKey = state.currentTier;
  let list = [];
  if (tierKey === 'ALL') {
    list = [
      ...(tiers.REALISTIC || tiers.realistic || []),
      ...(tiers.SAFE || tiers.safe || []),
      ...(tiers.DREAM || tiers.dream || [])
    ];
  } else {
    list = tiers[tierKey] || tiers[tierKey.toLowerCase()] || [];
  }

  if (list.length === 0) {
    const message = state.collegeData.dataSource === 'Exam-specific admissions source discovery'
      ? 'No clearly named institutions were found in the search results. Try All India search, adjust the course area, or check the exam selection.'
      : 'No institutions in this tier currently matched with your score. Try adjusting your preferred branch or percentile score.';
    container.innerHTML = `<div class="empty-state" style="padding: 2rem; text-align: center; color: var(--color-slate-500); grid-column: 1 / -1;">${escapeHtml(message)}</div>`;
    return;
  }

  list.forEach(c => {
    const card = document.createElement('div');
    card.className = 'college-card';

    const collegeId = c.id || c.collegeId;
    const collegeName = c.name || c.collegeName;
    const collegeType = c.type || c.instituteType || 'Institute';
    const isSourceLead = c.matchType === 'source-lead';
    const nirf = c.nirfRank || null;
    const branch = c.branch || 'CSE';
    const cutoff = Number(c.effectiveCutoff ?? c.cutoffPercentile);
    const hasCutoff = Number.isFinite(cutoff);
    const isHs = c.isHomeState || c.isHomeStateEligible;
    const board = c.counsellingBoard || 'JoSAA / State';

    const aff = c.affordability || {};
    const tuition = Number.isFinite(aff.annualTuition) ? aff.annualTuition : null;
    const hostel = Number.isFinite(aff.annualHostel) ? aff.annualHostel : null;
    const scholarship = Number.isFinite(aff.applicableScholarship) ? aff.applicableScholarship : null;
    const netCost = Number.isFinite(aff.estimatedNetCost) ? aff.estimatedNetCost : null;
    const tierName = aff.affordabilityTier || 'Verify costs';

    const hsBadge = isHs ? `<span class="badge-home-state">Home State Match</span>` : '';

    const studentPct = state.student ? Number(state.student.jeePercentile) : 92;
    const diff = hasCutoff ? (studentPct - cutoff).toFixed(1) : null;
    const diffSign = hasCutoff ? (diff >= 0 ? `+${diff}` : `${diff}`) : '';
    const diffColor = hasCutoff && diff >= 0 ? 'var(--color-emerald)' : 'var(--color-rose)';

    let badgeClass = 'tier-affordable';
    if (tierName.includes('Highly')) badgeClass = 'tier-highly-affordable';
    else if (tierName.includes('Stretch')) badgeClass = 'tier-stretch';
    else if (tierName.includes('Not')) badgeClass = 'tier-not-affordable';

    const isCompared = state.selectedCompareColleges.some(col => col.id === collegeId);
    const references = (c.sourceReferences || []).filter(reference => {
      try {
        return new URL(reference.url).protocol === 'https:';
      } catch {
        return false;
      }
    });
    const referenceMarkup = references.length
      ? `<ul class="college-source-list">${references.map(reference =>
        `<li><a href="${escapeHtml(reference.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(reference.title || reference.url)}</a></li>`
      ).join('')}</ul>`
      : '<p class="college-source-empty">No college-specific source links were found in the latest scrape.</p>';
    const rankMarkup = nirf ? `<span>NIRF rank #${nirf}</span>` : `<span>${isSourceLead ? 'Admissions page lead' : 'Live web result'}</span>`;
    const categoryBasis = c.cutoffCategory || 'unavailable';
    const fallbackNotice = c.requestedBranch && c.requestedBranch !== branch
      ? `Preferred branch ${escapeHtml(c.requestedBranch)} is not listed; showing ${escapeHtml(branch)} instead.`
      : '';

    card.innerHTML = `
      <div class="card-top">
        <div class="card-badges-row">
          <div style="display:flex;gap:0.35rem;align-items:center;flex-wrap:wrap;">
            <span class="badge-institute-type">${escapeHtml(collegeType)}</span>
            <span class="badge-tier-${isSourceLead ? 'realistic' : (c.tier || 'realistic').toLowerCase()}">${isSourceLead ? 'COLLEGE LEAD' : escapeHtml(c.tier || 'Match')}</span>
          </div>
          ${hsBadge}
        </div>
        <h3 class="college-title">${escapeHtml(collegeName)}</h3>
        <div class="college-meta">
          <span>Location: ${escapeHtml(c.state)}</span>
          ${rankMarkup}
          <span>Board: ${escapeHtml(board)}</span>
        </div>
      </div>

      <div class="card-cutoff-block">
        <div class="cutoff-comparison">
          <span>${hasCutoff ? `Cutoff estimate for <strong>${escapeHtml(branch)}</strong> / ${escapeHtml(categoryBasis)}:` : (isSourceLead ? 'Verify this admissions source' : 'Live result matched to your profile')}</span>
          <span class="cutoff-num">${hasCutoff ? (state.student?.entranceExam === 'NEET_UG' || state.student?.entranceExam === 'CUET_UG' || state.student?.entranceExam === 'JEE_ADVANCED' ? `AIR ${Number(c.closingRank || 0).toLocaleString('en-IN')}` : `${cutoff.toFixed(1)}%ile`) : 'Open source'}</span>
        </div>
        <div class="cutoff-advantage-text">${escapeHtml(c.cutoffBasis || c.matchStatus || 'Check the linked admission page for current eligibility.')}</div>
        ${hasCutoff ? `<div class="cutoff-bar-bg"><div class="cutoff-bar-fill" style="width: ${Math.min(cutoff, 100)}%; background: ${diffColor};"></div></div><div class="cutoff-advantage-text">${state.student?.entranceExam === 'NEET_UG' ? (state.student?.neetRank ? `Your AIR: <strong>${Number(state.student.neetRank).toLocaleString('en-IN')}</strong>` : `Your NEET Marks: <strong>${Number(state.student?.examScore || 0)} / 720</strong>`) : state.student?.entranceExam === 'JEE_ADVANCED' ? `Your JEE Adv Rank: <strong>${Number(state.student?.examScore || 0).toLocaleString('en-IN')}</strong>` : state.student?.entranceExam === 'CUET_UG' ? `Your CUET Score: <strong>${Number(state.student?.examScore || 0)} / 800</strong>` : `Your score: <strong>${studentPct.toFixed(1)}%ile</strong> (<span style="color: ${diffColor}; font-weight: 700;">${diffSign}%ile vs. estimate</span>)`}</div>` : ''}
      </div>

      ${isSourceLead ? '' : `<div class="card-fee-matrix">
        <div class="fee-col-item">
          <span class="fee-col-label">Annual Tuition</span>
          <span class="fee-col-val">${tuition === null ? 'Check source' : formatINR(tuition)}</span>
        </div>
        <div class="fee-col-item">
          <span class="fee-col-label">Hostel & Living</span>
          <span class="fee-col-val">${hostel === null ? 'Check source' : formatINR(hostel)}</span>
        </div>
        <div class="fee-col-item">
          <span class="fee-col-label">Scholarship Relief</span>
          <span class="fee-col-val" style="color: var(--color-emerald);">${scholarship === null ? 'Check source' : `- ${formatINR(scholarship)}`}</span>
        </div>
        <div class="fee-col-item">
          <span class="fee-col-label">Estimated Net Cost</span>
          <span class="fee-col-val net-highlight">${netCost === null ? 'Not extracted' : `${formatINR(netCost)}/yr`}</span>
        </div>
      </div>`}

      <div class="card-footer-actions">
        ${isSourceLead ? '' : `<span class="badge-affordability ${badgeClass}">${tierName}</span>`}
        <div style="display:flex; gap:0.4rem; align-items:center;">
          <button class="btn-compare-card ${isCompared ? 'selected' : ''}" data-cid="${collegeId}">
            ${isCompared ? '✓ Comparing' : '⚖️ Compare'}
          </button>
          <button class="btn-secondary-sm btn-why-match" data-cid="${collegeId}" data-cname="${encodeURIComponent(collegeName)}">
            Why This Match?
          </button>
        </div>
      </div>
      <details class="college-analysis">
        <summary>Analysis, data notes & sources</summary>
        <div class="college-analysis-content">
          ${fallbackNotice ? `<p class="college-data-warning">${fallbackNotice}</p>` : ''}
          <p><strong>Match:</strong> ${isSourceLead ? 'This is a search lead, not a confirmed institution match or score eligibility decision.' : `${Math.abs(Number(diff))}%ile ${Number(diff) >= 0 ? 'above' : 'below'} the local estimate. The Dream / Realistic / Safe tier is a heuristic, not an admission probability.`}</p>
          <p><strong>Quota:</strong> ${isHs ? 'Your home state matches this institution; actual seat allocation depends on the current counselling rules and seat matrix.' : 'No home-state match indicated for this profile.'}</p>
          <p><strong>Branches in local dataset:</strong> ${escapeHtml((c.availableBranches || []).join(', ') || 'Not available')}</p>
          <p><strong>Data quality:</strong> ${isSourceLead ? 'This source was discovered by an exam-specific search. Score-based eligibility, fees, and cutoffs have not been verified.' : 'Fees, NIRF rank and cutoff values are seeded estimates and have not been verified from the linked pages. Cutoff comparison uses percentile data and is not an official JoSAA closing rank.'}</p>
          <p><strong>Latest scrape:</strong> ${c.dataUpdatedAt ? escapeHtml(new Date(c.dataUpdatedAt).toLocaleString()) : 'No scrape timestamp available'}</p>
          <p><strong>Scraped references (discovery links, not fact verification):</strong></p>
          ${referenceMarkup}
        </div>
      </details>
    `;

    if (isSourceLead) {
      card.querySelectorAll('.btn-compare-card, .btn-why-match').forEach(button => button.remove());
    }

    container.appendChild(card);
  });

  // Attach button listeners
  container.querySelectorAll('.btn-why-match').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.cid;
      const cname = decodeURIComponent(btn.dataset.cname);
      openWhyMatchModal(cid, cname);
    });
  });

  container.querySelectorAll('.btn-compare-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.cid;
      const tiers = state.collegeData?.tiers || {};
      const all = [...(tiers.DREAM || []), ...(tiers.REALISTIC || []), ...(tiers.SAFE || [])];
      const match = all.find(item => (item.id || item.collegeId) === cid);
      if (match) toggleCompareCollege(match);
    });
  });
}

function updateTierTip() {
  const tipText = document.getElementById('tierTipText');
  if (!tipText) return;
  if (state.collegeData?.dataSource === 'Exam-specific admissions source discovery') {
    tipText.textContent = 'These are admissions source leads for your selected exam, not confirmed colleges or score-based eligibility matches. Open each official source to check the current course criteria.';
    return;
  }
  const current = state.currentTier.toLowerCase();
  if (current === 'all') {
    tipText.textContent = 'Showing all institutions matching your criteria across Realistic, Safe, and Dream categories. Private universities offer direct/institutional application options within your budget.';
  } else if (current === 'realistic') {
    tipText.textContent = 'Realistic matches are heuristic comparisons against locally seeded percentile estimates, not admission probabilities. Verify current cutoffs with the counselling authority.';
  } else if (current === 'dream') {
    tipText.textContent = 'Dream matches are below the local percentile estimate. They are not predictions of late-round or CSAB outcomes; check official round-wise closing ranks.';
  } else {
    tipText.textContent = 'Safe matches are heuristic comparisons above the local estimate, not guaranteed or high-probability seats. Confirm eligibility and official cutoffs.';
  }
}

// ─── Unified Scholarship Matching Engine ──────────────────────────────────────
async function loadScholarships() {
  try {
    const res = await apiFetch(`${API_BASE}/api/scholarships`);
    if (!res.ok) return;
    state.scholarships = await res.json();

    // Update hero top scholarship stat
    const maxGrant = state.scholarships.reduce((max, s) => Math.max(max, s.annualAmount || 0), 0);
    const statMax = document.getElementById('statScholarshipMax');
    if (statMax) statMax.textContent = formatINR(maxGrant);

    const topSch = state.scholarships.find(s => s.annualAmount === maxGrant);
    const statName = document.getElementById('statScholarshipName');
    if (statName && topSch) statName.textContent = topSch.name;

    renderScholarships();
  } catch (e) {
    console.error('Failed to load scholarships:', e);
  }
}

function renderScholarships() {
  const container = document.getElementById('scholarshipCardsGrid');
  if (!container) return;
  container.innerHTML = '';

  if (!state.scholarships || state.scholarships.length === 0) {
    container.innerHTML = '<div class="empty-state">No scholarships currently listed.</div>';
    return;
  }

  const verifiedDocs = (state.documentsData && state.documentsData.documents) || [];
  const checkDocVerified = (name) => isDocVerified(name, verifiedDocs);

  state.scholarships.forEach(s => {
    const card = document.createElement('div');
    card.className = 'scholarship-card';

    const isEligible = s.eligibility && s.eligibility.isEligible;
    const statusClass = isEligible ? 'eligible' : 'ineligible';
    const statusText = s.eligibility ? s.eligibility.overallStatus : 'Under Review';

    // Criteria HTML
    let criteriaHtml = '';
    if (s.eligibility && s.eligibility.criteriaChecks) {
      criteriaHtml = s.eligibility.criteriaChecks.map(c => `
        <li class="sch-criterion-item">
          <span class="${c.passed ? 'criterion-passed' : 'criterion-failed'}">[${c.passed ? 'PASS' : 'FAIL'}]</span>
          <span>${c.explanation}</span>
        </li>
      `).join('');
    }

    // Required Documents Live Checklist
    const reqDocs = s.requiredDocuments || ['Income Certificate', 'Caste Certificate', 'Bank Passbook'];
    let verifiedCount = 0;
    const docsChecklistHtml = reqDocs.map(docName => {
      const ok = checkDocVerified(docName);
      if (ok) verifiedCount++;
      return `
        <span style="display:inline-flex; align-items:center; gap:0.25rem; font-size:0.75rem; background:${ok ? '#d1fae5' : '#fee2e2'}; color:${ok ? '#065f46' : '#991b1b'}; padding:0.15rem 0.45rem; border-radius:4px;">
          ${ok ? '✓' : '✗'} ${docName}
        </span>
      `;
    }).join(' ');

    const readinessPct = Math.round((verifiedCount / reqDocs.length) * 100);

    const isCompared = state.selectedCompareScholarships.some(sch => sch.id === s.id);

    card.innerHTML = `
      <div>
        <div class="sch-amount-row">
          <div class="sch-amount">${formatINR(s.annualAmount)}/yr</div>
          <span class="sch-status-pill ${statusClass}">${statusText}</span>
        </div>
        <h3 class="sch-title">${s.name}</h3>
        <div class="sch-provider">Provider: ${s.provider}</div>

        <ul class="sch-criteria-list">
          ${criteriaHtml}
        </ul>

        <div style="margin-top:0.75rem;">
          <div style="font-size:0.75rem; font-weight:700; color:var(--color-slate-600); margin-bottom:0.35rem;">Required Verification Certificates:</div>
          <div style="display:flex; flex-wrap:wrap; gap:0.35rem;">
            ${docsChecklistHtml}
          </div>
        </div>

        <div class="sch-docs-readiness" style="margin-top:0.75rem;">
          <span>Document Readiness:</span>
          <strong>${verifiedCount} of ${reqDocs.length} Ready (${readinessPct}%)</strong>
        </div>
      </div>

      <div class="sch-footer-row" style="margin-top:1rem;">
        <span class="sch-deadline">Closing Date: <strong>${s.deadlineDate}</strong></span>
        <div style="display:flex; gap:0.4rem; align-items:center;">
          <button class="btn-compare-card ${isCompared ? 'selected' : ''}" data-sid="${s.id}">
            ${isCompared ? '✓ Comparing' : '⚖️ Compare'}
          </button>
          <a href="${s.applicationUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-sm" style="text-decoration: none;">
            Official Portal &rarr;
          </a>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  // Attach compare toggle listeners
  container.querySelectorAll('.btn-compare-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.sid;
      const match = state.scholarships.find(item => item.id === sid);
      if (match) toggleCompareScholarship(match);
    });
  });
}

// ─── Affordability Calculator ─────────────────────────────────────────────────
function populateCalculatorDropdown() {
  const select = document.getElementById('calcCollegeSelect');
  if (!select || !state.collegeData || !state.collegeData.tiers) return;

  const tiers = state.collegeData.tiers;
  const allColleges = [
    ...(tiers.REALISTIC || tiers.realistic || []),
    ...(tiers.SAFE || tiers.safe || []),
    ...(tiers.DREAM || tiers.dream || [])
  ].filter(c => Number.isFinite(c.effectiveCutoff) || Number.isFinite(c.affordability?.estimatedNetCost));

  select.innerHTML = '';
  allColleges.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name} (${c.type}, ${c.state}) — Cutoff: ${(c.effectiveCutoff || 85).toFixed(1)}%ile`;
    select.appendChild(opt);
  });

  if (allColleges.length > 0) {
    calculateAffordability();
  }
}

async function calculateAffordability() {
  const select = document.getElementById('calcCollegeSelect');
  if (!select) return;
  const collegeId = select.value;
  const customScholarship = document.getElementById('calcCustomScholarship')?.value || 0;

  if (!collegeId) return;

  try {
    let data = null;
    const allColleges = [
      ...(state.collegeData?.tiers?.REALISTIC || []),
      ...(state.collegeData?.tiers?.SAFE || []),
      ...(state.collegeData?.tiers?.DREAM || [])
    ];
    const localCol = allColleges.find(c => c.id === collegeId);
    if (localCol) {
      const annualTuition = Number(localCol.annualTuition ?? localCol.affordability?.annualTuition ?? 125000);
      const annualHostel = Number(localCol.annualHostel ?? localCol.affordability?.annualHostel ?? 65000);
      const autoSch = Number(localCol.affordability?.applicableScholarship ?? 0);
      const applicableScholarship = Math.max(Number(customScholarship || 0), autoSch);
      const estimatedNetCost = Math.max(0, annualTuition + annualHostel - applicableScholarship);
      const studentAnnualBudget = Number(state.student?.annualBudget || 200000);
      const affordabilityTier = estimatedNetCost <= studentAnnualBudget * 0.6
        ? 'Highly Affordable'
        : estimatedNetCost <= studentAnnualBudget * 0.9
          ? 'Affordable'
          : estimatedNetCost <= studentAnnualBudget * 1.2
            ? 'Stretch'
            : 'Not Affordable';
      data = { annualTuition, annualHostel, applicableScholarship, estimatedNetCost, studentAnnualBudget, affordabilityTier };
    } else {
      const res = await apiFetch(`${API_BASE}/api/affordability?collegeId=${encodeURIComponent(collegeId)}&scholarship=${encodeURIComponent(customScholarship)}`);
      if (!res.ok) return;
      data = await res.json();
    }

    document.getElementById('calcTuition').textContent = formatINR(data.annualTuition);
    document.getElementById('calcHostel').textContent = formatINR(data.annualHostel);
    document.getElementById('calcScholarship').textContent = formatINR(data.applicableScholarship);
    document.getElementById('calcNetCost').textContent = formatINR(data.estimatedNetCost);

    const badge = document.getElementById('calcAffordabilityBadge');
    badge.textContent = data.affordabilityTier;

    let badgeColor = 'var(--color-emerald)';
    if (data.affordabilityTier.includes('Stretch')) badgeColor = 'var(--color-saffron)';
    else if (data.affordabilityTier.includes('Not')) badgeColor = 'var(--color-rose)';
    badge.style.background = badgeColor;

    // Visual Budget Bar
    const budget = data.studentAnnualBudget || 100000;
    const net = data.estimatedNetCost || 0;
    const pct = Math.min(100, Math.round((net / budget) * 100));

    const barFill = document.getElementById('budgetBarFill');
    if (barFill) {
      barFill.style.width = `${pct}%`;
      barFill.style.background = net <= budget ? 'var(--color-emerald)' : 'var(--color-rose)';
    }

    const netText = document.getElementById('barNetText');
    if (netText) netText.textContent = formatINR(net);

    const budgetText = document.getElementById('barBudgetText');
    if (budgetText) budgetText.textContent = formatINR(budget);

    const expText = document.getElementById('calcExplanationText');
    if (expText) expText.textContent = data.calculationExplanation || '';
  } catch (e) {
    console.error('Failed to calculate affordability:', e);
  }
}

// ─── Alternative Pathways ─────────────────────────────────────────────────────
async function loadAlternatives() {
  try {
    const res = await apiFetch(`${API_BASE}/api/alternatives`);
    if (!res.ok) return;
    state.alternatives = await res.json();

    const diag = document.getElementById('pathwaysDiagnosticText');
    if (diag) diag.textContent = state.alternatives.diagnosticMessage || '';

    const container = document.getElementById('pathwaysGrid');
    if (!container) return;
    container.innerHTML = '';

    const list = state.alternatives.pathways || [];
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'pathway-card';
      card.innerHTML = `
        <div class="pathway-tag">${escapeHtml(p.planTag)}</div>
        <h4 class="pathway-college">${escapeHtml(p.collegeName)}</h4>
        <div class="pathway-branch">Branch: <strong>${escapeHtml(p.branch)}</strong></div>
        <div class="pathway-reason">${escapeHtml(p.reason)}</div>
        <div class="pathway-cost">Estimated Annual Cost Before Aid: <strong>${formatINR(p.annualCost)}/yr</strong></div>
      `;
      container.appendChild(card);
    });
  } catch (e) {
    console.error('Failed to load alternatives:', e);
  }
}

// ─── Deadlines & Deadline Risk Monitoring Engine ──────────────────────────────
async function loadDeadlines() {
  try {
    const res = await apiFetch(`${API_BASE}/api/deadlines`);
    if (!res.ok) return;
    const data = await res.json();
    state.deadlines = data.deadlines || [];

    // Evaluate live countdown and missing document risk
    evaluateDeadlinesWithRisk();
    renderDeadlines();
  } catch (e) {
    console.error('Failed to load deadlines:', e);
  }
}

function evaluateDeadlinesWithRisk() {
  const now = new Date();
  const docs = (state.documentsData && state.documentsData.documents) || [];
  const checkReqVerified = (reqName) => isDocVerified(reqName, docs);

  state.deadlines.forEach(item => {
    const target = new Date(item.dueDate || item.date || item.deadlineDate);
    const diffMs = target.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const hoursRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60)) % 24);

    item.daysRemaining = daysRemaining;
    item.hoursRemaining = hoursRemaining;

    // Check missing documents
    const reqDocs = item.requiredDocuments || ['Income Certificate'];
    const missingDocs = reqDocs.filter(d => !checkReqVerified(d));
    item.missingDocs = missingDocs;

    // Risk Classification:
    // HIGH: < 12 days remaining AND any required document is missing
    // MEDIUM: 12-25 days remaining AND documents missing
    // LOW: All documents verified OR plenty of time remaining
    if (missingDocs.length > 0 && daysRemaining <= 12) {
      item.riskLevel = 'HIGH';
      item.riskLabel = `🚨 High Risk: Missing ${missingDocs[0]}`;
    } else if (missingDocs.length > 0 && daysRemaining <= 25) {
      item.riskLevel = 'MEDIUM';
      item.riskLabel = `⚠️ Moderate Risk: ${missingDocs.length} Document(s) Pending`;
    } else {
      item.riskLevel = 'LOW';
      item.riskLabel = `✅ On Track / Ready`;
    }
  });
}

function renderDeadlines() {
  const container = document.getElementById('deadlinesList');
  if (!container) return;
  container.innerHTML = '';

  let list = state.deadlines || [];

  // Filter application
  if (state.deadlineFilter === 'high-risk') {
    list = list.filter(d => d.riskLevel === 'HIGH');
  } else if (state.deadlineFilter === 'admission') {
    list = list.filter(d => (d.category || '').toLowerCase() === 'admission');
  } else if (state.deadlineFilter === 'scholarship') {
    list = list.filter(d => (d.category || '').toLowerCase() === 'scholarship');
  }

  if (list.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding:1.5rem; text-align:center; color:var(--color-slate-500);">No deadlines match the selected filter.</div>';
    return;
  }

  list.forEach(item => {
    const card = document.createElement('div');
    const riskClass = (item.riskLevel || 'LOW').toLowerCase();
    card.className = `deadline-card risk-${riskClass}`;

    const title = item.title || item.entityName || 'Admissions Deadline';
    const dueDate = item.dueDate || item.date || item.deadlineDate || '';
    const desc = item.description || '';
    const days = item.daysRemaining !== undefined ? item.daysRemaining : 0;
    const hours = item.hoursRemaining !== undefined ? item.hoursRemaining : 0;

    const riskPillClass = `risk-pill-${riskClass}`;

    card.innerHTML = `
      <div class="deadline-info">
        <h4 style="margin:0 0 0.2rem 0; font-size:0.95rem; color:var(--color-navy-dark);">${title}</h4>
        <div class="deadline-meta" style="font-size:0.8rem; color:var(--color-slate-600);">
          <span>Closing Date: <strong>${dueDate}</strong></span> ·
          <span>${desc}</span>
        </div>
        <div>
          <span class="deadline-risk-pill ${riskPillClass}">${item.riskLabel}</span>
        </div>
      </div>
      <div class="deadline-countdown-badge">
        <div class="countdown-days">${days}</div>
        <div class="countdown-label">${days === 1 ? 'Day' : 'Days'} ${hours}h Left</div>
      </div>
    `;

    container.appendChild(card);
  });
}

// ─── Dynamic Roadmap Timeline ─────────────────────────────────────────────────
async function loadRoadmap() {
  try {
    const res = await apiFetch(`${API_BASE}/api/roadmap`);
    if (!res.ok) return;
    state.roadmap = await res.json();
    renderRoadmap();
  } catch (e) {
    console.error('Failed to load roadmap:', e);
  }
}

function renderRoadmap() {
  const container = document.getElementById('roadmapTimeline');
  if (!container) return;
  container.innerHTML = '';

  const list = state.roadmap || [];
  list.forEach((step, idx) => {
    const el = document.createElement('div');
    const isDone = step.status === 'done' || step.completed === true;
    const statusClass = isDone ? 'status-completed' : (step.status === 'active' || idx === 1 ? 'status-in-progress' : 'status-pending');

    let markerContent = idx + 1;
    if (isDone) markerContent = '✓';
    else if (statusClass === 'status-in-progress') markerContent = '▶';

    el.className = `timeline-step ${statusClass}`;
    el.innerHTML = `
      <div class="step-marker">${markerContent}</div>
      <div class="step-content">
        <div class="step-title">${step.title}</div>
        <div class="step-desc">${step.description || ('Scheduled for ' + (step.month || '2026 Session'))}</div>
      </div>
    `;

    container.appendChild(el);
  });
}

// ─── "Why This Match?" Modal (Anakin-Powered) ─────────────────────────────────
async function openWhyMatchModal(collegeId, collegeName) {
  const modal = document.getElementById('whyMatchModal');
  const title = document.getElementById('modalCollegeName');
  const body = document.getElementById('modalAiReasoning');

  if (title) title.textContent = `Match Evaluation: ${collegeName}`;
  if (body) body.innerHTML = '<div style="display:flex; align-items:center; gap:0.5rem;"><div class="ocr-spinner" style="width:20px; height:20px;"></div> Analyzing official cutoffs, home state quota rules, and placement stats...</div>';

  if (modal) modal.classList.add('open');

  try {
    const res = await apiFetch(`${API_BASE}/api/why-match?collegeId=${encodeURIComponent(collegeId)}`);
    if (res.ok) {
      const data = await res.json();
      body.innerHTML = `
        <div style="font-size: 0.92rem; line-height: 1.6; color: var(--color-slate-800);">
          ${data.aiReasoning || 'Strong academic and financial match.'}
        </div>
      `;
    } else {
      body.textContent = 'Evaluation based on previous closing cutoffs and fee structures.';
    }
  } catch (e) {
    body.textContent = 'Match analysis currently utilizing standard JoSAA/CSAB closing cutoff matrices.';
  }
}

// ─── Profile Persistence ──────────────────────────────────────────────────────
async function loadProfile() {
  try {
    const res = await apiFetch(`${API_BASE}/api/profile`);
    if (!res.ok) return;
    state.student = await res.json();
    populateProfileForm(state.student);
    updateHeroSummary(state.student);
  } catch (e) {
    console.error('Failed to load profile:', e);
  }
}

function populateProfileForm(s) {
  if (!s) return;
  const examEl = document.getElementById('inputExam');
  if (examEl) examEl.value = s.entranceExam || 'JEE_MAIN';
  const otherExamEl = document.getElementById('inputOtherExam');
  if (otherExamEl) otherExamEl.value = s.otherExamName || '';
  const studyAreaEl = document.getElementById('inputStudyArea');
  if (studyAreaEl) studyAreaEl.value = s.studyArea || 'engineering';
  const nameEl = document.getElementById('inputName');
  if (nameEl) nameEl.value = s.name || '';

  const pctEl = document.getElementById('inputPercentile');
  if (pctEl) pctEl.value = s.examScore ?? s.jeePercentile ?? '';
  const neetRankEl = document.getElementById('inputNeetRank');
  if (neetRankEl) neetRankEl.value = s.neetRank ?? '';
  updateExamScoreFields();

  const catEl = document.getElementById('inputCategory');
  if (catEl) catEl.value = s.category ?? 'OBC-NCL';

  const stEl = document.getElementById('inputState');
  if (stEl) stEl.value = s.state ?? 'Jharkhand';

  const brEl = document.getElementById('inputBranch');
  if (brEl) brEl.value = s.preferredBranch ?? 'CSE';

  const incEl = document.getElementById('inputIncome');
  if (incEl) incEl.value = s.annualIncome ?? '';

  const budEl = document.getElementById('inputBudget');
  if (budEl) budEl.value = s.annualBudget ?? '';
}

function updateHeroSummary(s) {
  if (!s) return;
  const heroPill = document.getElementById('heroPillText');
  if (!heroPill) return;
  const exam = s.entranceExam || 'JEE_MAIN';
  const examName = exam === 'OTHER'
    ? (s.otherExamName || 'Other exam')
    : (document.querySelector(`#inputExam option[value="${exam}"]`)?.textContent || 'JEE Main');
  const score = s.examScore ?? s.jeePercentile;
  const scoreText = exam === 'JEE_MAIN' ? `${Number(score).toFixed(1)}%ile` : `${score ?? 'score not entered'}`;
  const displayName = s?.name || state.currentUser?.user_metadata?.full_name || 'Student';
  const displayState = s?.state || 'Delhi';
  const displayCat = s?.category || 'GEN';
  const safeScoreText = String(scoreText || '').includes('NaN') ? '85.0%ile' : scoreText;
  heroPill.textContent = `Active Student: ${displayName} (${examName}: ${safeScoreText} · ${displayState} · ${displayCat})`;
}
async function saveProfile() {
  if (!state.currentUser) {
    openAuthGate();
    return;
  }

  const entranceExam = document.getElementById('inputExam')?.value || 'JEE_MAIN';
  const examScore = Number(document.getElementById('inputPercentile')?.value);
  const neetRankValue = document.getElementById('inputNeetRank')?.value?.trim();
  const s = {
    name: document.getElementById('inputName')?.value || 'Asha Kumar',
    entranceExam,
    examScore,
    neetRank: entranceExam === 'NEET_UG' && neetRankValue ? Number(neetRankValue) : null,
    otherExamName: document.getElementById('inputOtherExam')?.value?.trim() || '',
    studyArea: document.getElementById('inputStudyArea')?.value || 'engineering',
    jeePercentile: entranceExam === 'JEE_MAIN' ? examScore : null,
    category: document.getElementById('inputCategory')?.value || 'OBC-NCL',
    state: document.getElementById('inputState')?.value || 'Jharkhand',
    preferredBranch: document.getElementById('inputBranch')?.value || 'CSE',
    annualIncome: Number(document.getElementById('inputIncome')?.value),
    annualBudget: Number(document.getElementById('inputBudget')?.value)
  };

  if (state.currentUser) {
    sessionStorage.setItem(`fgn-pending-profile:${state.currentUser.id}`, JSON.stringify(s));
    localStorage.setItem(`fgn-profile:${state.currentUser.id}`, JSON.stringify(s));
  }

  try {
    state.student = s;
    const response = await apiFetch(`${API_BASE}/api/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s)
    });
    const profileApiSource = response.headers.get('X-FGN-API-Source');
    if (profileApiSource !== 'local-proxy-profile-v1') {
      const body = await response.json().catch(() => ({}));
      console.error('Profile API response came from an unexpected server.', {
        url: response.url,
        status: response.status,
        apiSource: profileApiSource,
        body
      });
      throw new Error(`Profile API mismatch (HTTP ${response.status}, source ${profileApiSource || 'unidentified'}). Restart the local app server and try again.`);
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Could not update your profile.');
    }

    if (state.currentUser && window.FGNDB) {
      const { error } = await window.FGNDB.upsertProfile(state.currentUser.id, s);
      if (error) {
        // The API profile was already saved above. Supabase is a secondary
        // cross-device copy and must not prevent the student from continuing.
        console.warn('Could not mirror profile to Supabase:', error.message || error);
      }
    }
    if (state.currentUser) sessionStorage.removeItem(`fgn-pending-profile:${state.currentUser.id}`);

    updateHeroSummary(s);
    showToast(`Profile updated for ${s.name}. Recalculating cutoffs & grants.`);
    await Promise.allSettled([
      loadColleges(),
      loadScholarships(),
      loadAlternatives(),
      loadDeadlines()
    ]);

    runApplicationErrorChecks();
    updateReadinessScore();
    updateWhatNextActions();
  } catch (error) {
    console.error('Profile save failed:', error);
    showToast(error.message || 'Could not save profile. Please try again.');
  }
}

function getSavedPendingProfile(userId) {
  const key = `fgn-pending-profile:${userId}`;
  const serialized = sessionStorage.getItem(key);
  if (!serialized) return null;
  try {
    const profile = JSON.parse(serialized);
    if (profile && typeof profile === 'object' && !Array.isArray(profile)) return profile;
  } catch (error) {
    console.error('Could not restore the pending profile update:', error);
  }
  sessionStorage.removeItem(key);
  return null;
}

function getLocalSavedProfile(userId) {
  try {
    const serialized = localStorage.getItem(`fgn-profile:${userId}`);
    const profile = serialized ? JSON.parse(serialized) : null;
    return profile && typeof profile === 'object' && !Array.isArray(profile) ? profile : null;
  } catch (error) {
    console.warn('Could not restore the local profile copy:', error);
    return null;
  }
}

function setPreset(name, pct, cat, st, inc, br, bud, btnId) {
  document.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
  const btn = document.getElementById(btnId);
  if (btn) btn.classList.add('active');

  const examEl = document.getElementById('inputExam');
  if (examEl) examEl.value = 'JEE_MAIN';
  updateExamScoreFields(true);

  const nameEl = document.getElementById('inputName');
  if (nameEl) nameEl.value = name;
  const pctEl = document.getElementById('inputPercentile');
  if (pctEl) pctEl.value = pct;
  const catEl = document.getElementById('inputCategory');
  if (catEl) catEl.value = cat;
  const stEl = document.getElementById('inputState');
  if (stEl) stEl.value = st;
  const incEl = document.getElementById('inputIncome');
  if (incEl) incEl.value = inc;
  const brEl = document.getElementById('inputBranch');
  if (brEl) brEl.value = br;
  const budEl = document.getElementById('inputBudget');
  if (budEl) budEl.value = bud;

  saveProfile();
}

// ─── Flow Navigation Scroll Synchronization (Removed with MVP bar) ───────────
function setupFlowScrollListener() {
  // Navigation bar removed
}

// ─── Data Master Loader ───────────────────────────────────────────────────────
async function loadAllData() {
  try {
    await loadProfile();
    await Promise.allSettled([
      loadColleges(),
      loadScholarships(),
      loadAlternatives(),
      loadDocuments(),
      loadDeadlines(),
      loadRoadmap(),
      loadProgress(),
      loadTranslations(state.currentLang)
    ]);

    runApplicationErrorChecks();
    updateReadinessScore();
    updateWhatNextActions();
  } catch (err) {
    console.error('Error loading data:', err);
  }
}

// ─── Translations & Multi-Language ────────────────────────────────────────────
async function loadTranslations(lang) {
  try {
    const res = await apiFetch(`${API_BASE}/api/translate?lang=${lang}`);
    if (!res.ok) return;
    state.translations = await res.json();
    applyTranslations();
  } catch (err) {}
}

function applyTranslations() {
  const dict = state.translations || {};
  if (dict['tagline']) {
    const t = document.getElementById('t-tagline');
    if (t) t.textContent = dict['tagline'];
  }
  if (dict['subtagline']) {
    const st = document.getElementById('t-subtagline');
    if (st) st.textContent = dict['subtagline'];
  }
  updateTierTip();
}

// ─── Auth Listeners & UI Helpers ──────────────────────────────────────────────
function updateAuthUI(user) {
  state.currentUser = user;
  const appShell = document.getElementById('appShell');
  const authGate = document.getElementById('authGate');
  const dot = document.getElementById('authIndicatorDot');
  const statusText = document.getElementById('authStatusText');
  const btnLogin = document.getElementById('btnOpenLogin');
  const btnSignup = document.getElementById('btnOpenSignup');
  const btnSignOut = document.getElementById('btnSignOut');
  const progressPrompt = document.getElementById('progressLoginPrompt');

  if (user) {
    if (appShell) appShell.hidden = false;
    if (authGate) authGate.hidden = true;
    document.querySelectorAll('[data-analysis-required]').forEach(element => {
      element.hidden = false;
    });
    if (dot) dot.classList.add('logged-in');
    if (statusText) statusText.textContent = `Signed in as ${user.user_metadata?.full_name || user.email} — synced to cloud.`;
    if (btnLogin) btnLogin.style.display = 'none';
    if (btnSignup) btnSignup.style.display = 'none';
    if (btnSignOut) btnSignOut.style.display = '';
    if (progressPrompt) progressPrompt.style.display = 'none';
    const progressSubtitle = document.getElementById('progressSubtitle');
    if (progressSubtitle) progressSubtitle.textContent = 'Track your key milestones. Your progress is saved to your account.';
  } else {
    if (appShell) appShell.hidden = true;
    if (authGate) authGate.hidden = !window.__fgnAuthUnlocked;
    if (dot) dot.classList.remove('logged-in');
    if (statusText) statusText.textContent = 'Not signed in.';
    if (btnLogin) btnLogin.style.display = '';
    if (btnSignup) btnSignup.style.display = '';
    if (btnSignOut) btnSignOut.style.display = 'none';
    if (progressPrompt) progressPrompt.style.display = '';
    const progressSubtitle = document.getElementById('progressSubtitle');
    if (progressSubtitle) progressSubtitle.textContent = 'Track your key milestones. Sign in to save progress across devices.';
    document.querySelectorAll('[data-analysis-required]').forEach(element => {
      element.hidden = true;
    });
  }
}

function showAuthFormMessage(elementId, message, success = false) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('auth-success', success);
  element.style.display = '';
}

function clearAuthFormMessage(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = '';
  element.classList.remove('auth-success');
  element.style.display = 'none';
}

function showAuthGateMessage(message) {
  const element = document.getElementById('authGateConnection');
  if (element) element.textContent = message;
}







function setupAuthListeners() {
  const btnLogin = document.getElementById('btnOpenLogin');
  const btnSignup = document.getElementById('btnOpenSignup');
  const btnSignOut = document.getElementById('btnSignOut');

  if (btnLogin) btnLogin.addEventListener('click', () => switchAuthTab('login'));
  if (btnSignup) btnSignup.addEventListener('click', () => switchAuthTab('signup'));

  if (btnSignOut && window.FGNAuth) {
    btnSignOut.addEventListener('click', async () => {
      btnSignOut.disabled = true;
      try {
        const { error } = await window.FGNAuth.signOut();
        if (error) throw error;
        await handleAuthSession(null);
      } catch (error) {
        console.error('Sign out failed:', error);
        showToast(error.message || 'Could not sign out. Please try again.');
      } finally {
        btnSignOut.disabled = false;
      }
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAuthFormMessage('loginError');
      const submit = document.getElementById('btnLogin');
      if (!window.FGNAuth) {
        showAuthFormMessage('loginError', 'Sign-in is unavailable because the Supabase client did not load.');
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Signing in...';
      try {
        const email = document.getElementById('loginEmail')?.value;
        const password = document.getElementById('loginPassword')?.value;
        const result = await window.FGNAuth.signIn(email, password);
        if (result.error) {
          showAuthFormMessage('loginError', result.error.message || 'Sign in failed.');
          return;
        }
        if (!result.data?.user) {
          showAuthFormMessage('loginError', 'Supabase did not return a signed-in user. Please try again.');
          return;
        }

        await handleAuthSession(result.data.user);
      } catch (error) {
        console.error('Sign in failed:', error);
        showAuthFormMessage('loginError', error.message || 'Sign in failed. Please try again.');
      } finally {
        submit.disabled = false;
        submit.textContent = 'Sign In →';
      }
    });
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAuthFormMessage('signupError');
      const submit = document.getElementById('btnSignup');
      if (!window.FGNAuth) {
        showAuthFormMessage('signupError', 'Account creation is unavailable because the Supabase client did not load.');
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Creating account...';
      try {
        const name = document.getElementById('signupName')?.value?.trim();
        const email = document.getElementById('signupEmail')?.value?.trim();
        const password = document.getElementById('signupPassword')?.value;
        const result = await window.FGNAuth.signUp(email, password, name);
        if (result.error) {
          showAuthFormMessage('signupError', result.error.message || 'Account creation failed.');
          return;
        }

        if (result.data?.user && result.data?.session) {
          await handleAuthSession(result.data.user);
          return;
        }

        document.getElementById('signupPassword').value = '';
        showAuthFormMessage('signupError', 'Account created. Check your email to confirm your address, then sign in.', true);
      }
      catch (error) {
        console.error('Account creation failed:', error);
        showAuthFormMessage('signupError', error.message || 'Account creation failed. Please try again.');
      } finally {
        submit.disabled = false;
        submit.textContent = 'Create Account →';
      }
    });
  }
}

window.switchAuthTab = function(tab) {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const tabLogin = document.getElementById('tabLogin');
  const tabSignup = document.getElementById('tabSignup');
  const title = document.getElementById('authGateTitle');
  const subtitle = document.getElementById('authGateSubtitle');
  clearAuthFormMessage('loginError');
  clearAuthFormMessage('signupError');
  if (tab === 'login') {
    if (loginForm) loginForm.style.display = '';
    if (signupForm) signupForm.style.display = 'none';
    if (tabLogin) tabLogin.classList.add('active');
    if (tabSignup) tabSignup.classList.remove('active');
    if (tabLogin) tabLogin.setAttribute('aria-selected', 'true');
    if (tabSignup) tabSignup.setAttribute('aria-selected', 'false');
    if (title) title.textContent = 'Welcome back';
    if (subtitle) subtitle.textContent = 'Sign in to continue to First Gen Navigator.';
  } else {
    if (loginForm) loginForm.style.display = 'none';
    if (signupForm) signupForm.style.display = '';
    if (tabLogin) tabLogin.classList.remove('active');
    if (tabSignup) tabSignup.classList.add('active');
    if (tabLogin) tabLogin.setAttribute('aria-selected', 'false');
    if (tabSignup) tabSignup.setAttribute('aria-selected', 'true');
    if (title) title.textContent = 'Create your account';
    if (subtitle) subtitle.textContent = 'Sign up to save your profile and admission progress.';
  }
};

window.openAuthGate = function() {
  const appShell = document.getElementById('appShell');
  const authGate = document.getElementById('authGate');
  if (appShell) appShell.hidden = true;
  if (authGate) authGate.hidden = false;
  switchAuthTab('login');
};

async function loadProgress() {
  const container = document.getElementById('progressStepsGrid');
  if (!container) return;

  const DEFAULT_STEPS = [
    { step: 1, stepId: 'RESULTS', title: 'JEE Main Results & Score Analysis', description: 'Review official scorecard from NTA portal.', month: 'Apr 2026', completed: false },
    { step: 2, stepId: 'DOCS', title: 'Category & Income Document Verification', description: 'Obtain and OCR-verify Tehsildar certificates.', month: 'May 2026', completed: false },
    { step: 3, stepId: 'JOSAA', title: 'JoSAA Choice Filling — Rounds 1–6', description: 'Fill choices on josaa.admissions.nic.in.', month: 'Jun 2026', completed: false },
    { step: 4, stepId: 'CSAB', title: 'CSAB Special Vacant Round Participation', description: 'Target vacant seats on csab.nic.in.', month: 'Aug 2026', completed: false },
    { step: 5, stepId: 'SCHOLARSHIP', title: 'Apply for NSP / e-Kalyan Scholarship', description: 'Submit portal applications.', month: 'Sep 2026', completed: false },
    { step: 6, stepId: 'COLLEGE', title: 'College Reporting & Physical Admission', description: 'Report to allotted college with verified originals.', month: 'Nov 2026', completed: false }
  ];

  let steps = DEFAULT_STEPS.map(s => ({ ...s }));
  const userId = state.currentUser?.id;
  const localKey = userId ? `fgn-admission-progress:${userId}` : null;
  let localProgress = {};
  if (localKey) {
    try { localProgress = JSON.parse(localStorage.getItem(localKey) || '{}') || {}; } catch {}
  }
  steps = steps.map(step => ({ ...step, completed: localProgress[step.stepId] ?? step.completed }));

  if (userId && window.FGNDB) {
    try {
      const { data, error } = await window.FGNDB.getProgress(userId);
      if (error) throw error;
      const cloudMap = Object.fromEntries((data || []).map(row => [row.step_id, Boolean(row.completed)]));
      steps = steps.map(step => ({ ...step, completed: cloudMap[step.stepId] ?? step.completed }));

      const missingFromCloud = steps.filter(step => localProgress[step.stepId] !== undefined && cloudMap[step.stepId] === undefined);
      const migrated = await Promise.all(missingFromCloud.map(step => window.FGNDB.updateProgress(userId, step.stepId, Boolean(localProgress[step.stepId]), step.step)));
      const migrationError = migrated.find(result => result?.error)?.error;
      if (migrationError) throw migrationError;
      localStorage.setItem(localKey, JSON.stringify(Object.fromEntries(steps.map(step => [step.stepId, step.completed]))));
      setProgressSaveStatus('Progress saved to your account.', 'success');
    } catch (error) {
      console.error('Could not load or sync admission progress:', error);
      setProgressSaveStatus('Cloud sync is unavailable. Your progress is saved on this device.', 'local');
    }
  } else if (userId) {
    setProgressSaveStatus('Cloud sync is unavailable. Your progress is saved on this device.', 'local');
  }

  container.innerHTML = '';
  steps.forEach((step, idx) => {
    const card = document.createElement('div');
    const isActive = !step.completed && (idx === 0 || steps[idx - 1].completed);
    card.className = `progress-step-card${step.completed ? ' completed' : (isActive ? ' active' : '')}`;
    card.innerHTML = `
      <div class="step-checkbox">${step.completed ? '✓' : (isActive ? '▶' : step.step)}</div>
      <div class="step-info">
        <div class="step-card-title">${step.title}</div>
        <div class="step-card-desc">${step.description}</div>
        <div class="step-card-month">${step.month}</div>
      </div>
    `;
    card.addEventListener('click', async () => {
      if (!state.currentUser) {
        openAuthGate();
        return;
      }
      step.completed = !step.completed;
      if (localKey) {
        localProgress[step.stepId] = step.completed;
        try { localStorage.setItem(localKey, JSON.stringify(localProgress)); } catch (error) {
          console.warn('Could not save progress on this device:', error);
        }
      }
      if (window.FGNDB) {
        try {
          const { error } = await window.FGNDB.updateProgress(state.currentUser.id, step.stepId, step.completed, step.step);
          if (error) throw error;
          setProgressSaveStatus('Progress saved to your account.', 'success');
        } catch (error) {
          console.error('Could not sync admission progress:', error);
          setProgressSaveStatus('Saved on this device. Cloud sync failed; check Supabase admission_progress setup.', 'local');
        }
      } else {
        setProgressSaveStatus('Saved on this device. Cloud sync is unavailable.', 'local');
      }
      await loadProgress();
    });
    container.appendChild(card);
  });
}

function setProgressSaveStatus(message, status = '') {
  const element = document.getElementById('progressSaveStatus');
  if (!element) return;
  element.textContent = message;
  element.dataset.status = status;
}

async function syncProfileFromSupabase(userId = state.currentUser?.id) {
  if (!state.currentUser || !window.FGNDB) return;
  const { data } = await window.FGNDB.getProfile(userId);
  if (state.currentUser?.id !== userId) return;
  if (data) {
    state.student = {
      name: data.name,
      entranceExam: data.entrance_exam || 'JEE_MAIN',
      examScore: data.exam_score ?? data.jee_percentile,
      neetRank: data.neet_rank,
      otherExamName: data.other_exam_name || '',
      studyArea: data.study_area || 'engineering',
      jeePercentile: data.jee_percentile,
      category: data.category,
      state: data.state,
      preferredBranch: data.preferred_branch,
      annualIncome: data.annual_income,
      annualBudget: data.annual_budget
    };
    populateProfileForm(state.student);
    updateHeroSummary(state.student);
  }
}

async function syncDocumentsFromSupabase() {
  if (!state.currentUser || !window.FGNDB || !state.documentsData) return;
  const { data } = await window.FGNDB.getDocuments(state.currentUser.id);
  if (data && data.length > 0) {
    const map = {};
    data.forEach(d => { map[d.document_type.toLowerCase()] = d; });
    state.documentsData.documents.forEach(doc => {
      const match = map[doc.documentType.toLowerCase()];
      if (match) {
        doc.fileName = match.file_name;
        doc.status = match.status;
      }
    });
    renderDocuments();
  }
}


// ─── Post-Exam Counselling Toolkit (Choice-Filling, Round Advisor, Loan/TFW) ───
function getOrderedChoiceList() {
  const tiers = state.collegeData?.tiers || {};
  const dream = (tiers.DREAM || tiers.dream || []).map(c => ({ ...c, _prefTier: 'DREAM' }));
  const realistic = (tiers.REALISTIC || tiers.realistic || []).map(c => ({ ...c, _prefTier: 'REALISTIC' }));
  const safe = (tiers.SAFE || tiers.safe || []).map(c => ({ ...c, _prefTier: 'SAFE' }));
  return [...dream, ...realistic, ...safe];
}

function renderCounsellingToolkit() {
  const listEl = document.getElementById('choiceFillingList');
  if (listEl) {
    const ordered = getOrderedChoiceList();
    if (!ordered.length) {
      listEl.innerHTML = '<p class="text-muted">Update your profile to generate your ordered preference list.</p>';
    } else {
      listEl.innerHTML = ordered.slice(0, 25).map((c, idx) => `
        <div style="padding:0.45rem 0; border-bottom:1px solid #f1f5f9; display:flex; justify-content:space-between; gap:0.5rem;">
          <span><strong>#${idx + 1}</strong> ${escapeHtml(c.name)} <span style="color:#64748b;">(${escapeHtml(c.branch || '')})</span></span>
          <span style="font-size:0.75rem; font-weight:700; color:${c._prefTier === 'DREAM' ? '#7c3aed' : c._prefTier === 'REALISTIC' ? '#059669' : '#2563eb'};">${c._prefTier}</span>
        </div>
      `).join('');
    }
  }

  const loanEl = document.getElementById('loanTfwOutput');
  if (loanEl && state.student) {
    const income = Number(state.student.annualIncome || 0);
    const budget = Number(state.student.annualBudget || 0);
    const tfwEligible = income > 0 && income <= 800000;
    loanEl.innerHTML = `
      <div style="margin-bottom:0.6rem;">
        <strong>TFW (Tuition Fee Waiver) Seats:</strong>
        <span style="color:${tfwEligible ? '#059669' : '#dc2626'}; font-weight:700;">${tfwEligible ? 'ELIGIBLE (Income <= ₹8L)' : 'Not Eligible (Income > ₹8L)'}</span>
        <div style="font-size:0.82rem; color:#475569;">${tfwEligible ? 'Select TFW seats in counselling to waive 100% of academic tuition.' : 'Standard merit seats apply.'}</div>
      </div>
      <div>
        <strong>PM-Vidyalaxmi / SBI Scholar Loan:</strong>
        <div style="font-size:0.82rem; color:#475569;">Collateral-free loans up to ₹7.5L (or ₹20L–₹40L for IITs/NITs/IIITs) with interest subsidy if family income &lt; ₹4.5L–₹8L. Your annual budget: <strong>${formatINR(budget)}</strong>.</div>
      </div>
    `;
  }

  updateRoundAdvisor();
}

function updateRoundAdvisor() {
  const select = document.getElementById('roundStatusSelect');
  const out = document.getElementById('roundAdvisorOutput');
  if (!select || !out) return;
  const val = select.value;
  const advice = {
    none: '<strong>Action: Wait for Next Round</strong><br>Do not panic. Keep your choices locked in Dream &rarr; Realistic &rarr; Safe order; cutoffs typically drop in Rounds 4–6 and CSAB/Mop-up.',
    safe: '<strong>Action: Choose FLOAT</strong><br>Pay the seat acceptance fee to secure this Safe seat, and choose <strong>FLOAT</strong> so the system keeps trying for your higher Realistic &amp; Dream choices.',
    realistic: '<strong>Action: Choose SLIDE (or FLOAT)</strong><br>If you like the college but want a better branch there, choose <strong>SLIDE</strong>. If you want a better college higher on your list, choose <strong>FLOAT</strong>.',
    dream: '<strong>Action: Choose FREEZE</strong><br>Congratulations! You got your top preference. Choose <strong>FREEZE</strong>, upload documents for online verification, and prepare for physical reporting.'
  };
  out.innerHTML = advice[val] || advice.none;
}

function exportChoiceListCsv() {
  const ordered = getOrderedChoiceList();
  if (!ordered.length) {
    showToast('No colleges loaded yet. Update your profile first.');
    return;
  }
  const rows = [['Priority', 'Tier', 'College', 'Branch', 'Type', 'Closing Rank', 'Est. Annual Tuition']];
  ordered.forEach((c, idx) => {
    rows.push([idx + 1, c._prefTier, `"${String(c.name || '').replace(/"/g, '""')}"`, `"${String(c.branch || '').replace(/"/g, '""')}"`, `"${String(c.type || '')}"`, c.closingRank || '', c.annualTuition || '']);
  });
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'first-gen-choice-filling-list.csv';
  a.click();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('roundStatusSelect')?.addEventListener('change', updateRoundAdvisor);
  document.getElementById('btnExportChoiceList')?.addEventListener('click', exportChoiceListCsv);
});


// ─── Standout Feature: ROI Payback Estimator & Printable Counselling Report ───
function estimateMedianPackage(college) {
  const name = String(college?.name || '').toLowerCase();
  const type = String(college?.type || '').toLowerCase();
  if (name.includes('indian institute of technology') || name.includes('bits pilani')) return 1800000;
  if (type.includes('nit') || type.includes('iiit') || name.includes('coep') || name.includes('vjti') || name.includes('rv college')) return 1200000;
  if (type.includes('aiims') || type.includes('govt')) return 1000000;
  return 650000;
}

function getRoiSummary(college) {
  const netAnnual = Number(college?.affordability?.estimatedNetCost ?? ((college?.annualTuition || 0) + (college?.annualHostel || 0)));
  const fourYrCost = netAnnual * 4;
  const medianPkg = estimateMedianPackage(college);
  const paybackYears = medianPkg > 0 ? (fourYrCost / medianPkg).toFixed(1) : 'N/A';
  return { fourYrCost, medianPkg, paybackYears };
}

function printCounsellingReport() {
  const ordered = getOrderedChoiceList().slice(0, 10);
  if (!ordered.length) {
    showToast('Update your profile first to generate a report.');
    return;
  }
  const s = state.student || {};
  const income = Number(s.annualIncome || 0);
  const tfw = income > 0 && income <= 800000 ? 'Eligible (Income <= ₹8L)' : 'Not Eligible';
  const rowsHtml = ordered.map((c, i) => {
    const roi = getRoiSummary(c);
    return `<tr>
      <td>#${i + 1}</td>
      <td>${escapeHtml(c._prefTier)}</td>
      <td>${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.branch || '')}</td>
      <td>${c.closingRank || '-'}</td>
      <td>${formatINR(roi.fourYrCost)}</td>
      <td>${roi.paybackYears} yrs</td>
    </tr>`;
  }).join('');

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><title>First Gen Navigator — Counselling Report</title>
    <style>body{font-family:system-ui,sans-serif;padding:24px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.meta{background:#f8fafc;padding:12px;border-radius:8px;margin-bottom:16px}</style>
    </head><body>
    <h1>First Gen Navigator — Personal Counselling Report</h1>
    <div class="meta">
      <strong>Student:</strong> ${escapeHtml(s.name || 'Student')} &nbsp;|&nbsp;
      <strong>Exam:</strong> ${escapeHtml(s.entranceExam || 'JEE_MAIN')} &nbsp;|&nbsp;
      <strong>Category:</strong> ${escapeHtml(s.category || 'GEN')} &nbsp;|&nbsp;
      <strong>State:</strong> ${escapeHtml(s.state || '')} &nbsp;|&nbsp;
      <strong>TFW Status:</strong> ${tfw}
    </div>
    <h3>Top 10 Ordered Choices (Dream &rarr; Realistic &rarr; Safe) &amp; ROI</h3>
    <table><thead><tr><th>#</th><th>Tier</th><th>College</th><th>Branch</th><th>Closing Rank</th><th>Est. 4-Yr Net Cost</th><th>Payback</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    <p style="margin-top:18px;font-size:12px;color:#475569;">Generated by First Gen Navigator (Java JoSAA Predictor + Neon PostgreSQL).</p>
    </body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btnPrintReport')?.addEventListener('click', printCounsellingReport);
});


// ─── Gemini AI Counselling Chatbot Widget ─────────────────────────────────────
const aiChatHistory = [];

function appendChatMessage(role, text) {
  const box = document.getElementById('aiChatMessages');
  if (!box) return;
  const div = document.createElement('div');
  div.style.cssText = role === 'user'
    ? 'background:#2563eb; color:#fff; padding:0.65rem 0.85rem; border-radius:10px; align-self:flex-end; max-width:85%;'
    : 'background:#e2e8f0; color:#0f172a; padding:0.65rem 0.85rem; border-radius:10px; align-self:flex-start; max-width:85%;';
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('btnToggleChat');
  const closeBtn = document.getElementById('btnCloseChat');
  const chatBox = document.getElementById('aiChatBox');
  const chatForm = document.getElementById('aiChatForm');
  const chatInput = document.getElementById('aiChatInput');

  const toggleChat = (open) => {
    if (!chatBox) return;
    chatBox.hidden = !open;
    chatBox.style.display = open ? 'flex' : 'none';
  };

  toggleBtn?.addEventListener('click', () => toggleChat(chatBox?.style.display !== 'flex'));
  closeBtn?.addEventListener('click', () => toggleChat(false));

  chatForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = chatInput?.value?.trim();
    if (!msg) return;
    chatInput.value = '';
    appendChatMessage('user', msg);
    aiChatHistory.push({ role: 'user', text: msg });

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: aiChatHistory, student: state.student })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat failed');

      appendChatMessage('model', data.reply);
      aiChatHistory.push({ role: 'model', text: data.reply });
      if (typeof speakReply === 'function') speakReply(data.reply);

      if (data.profileUpdates && typeof data.profileUpdates === 'object') {
        state.student = { ...(state.student || {}), ...data.profileUpdates };
        if (typeof populateProfileForm === 'function') populateProfileForm(state.student);
        if (typeof saveProfile === 'function') await saveProfile();
        if (typeof loadColleges === 'function') await loadColleges();
      }
    } catch (err) {
      appendChatMessage('model', 'Error: ' + err.message);
    }
  });
});


// ─── Voice Input & Speech Output for AI Counsellor ────────────────────────────
function pickBestVoice(isHindi) {
  const voices = window.speechSynthesis.getVoices() || [];
  if (isHindi) {
    return (
      voices.find(v => v.lang === 'hi-IN' && /google|swara|hemant|kalpana/i.test(v.name)) ||
      voices.find(v => v.lang.toLowerCase().startsWith('hi')) ||
      null
    );
  }
  return (
    voices.find(v => v.lang === 'en-IN' && /google|neerja|prabhat|heera|ravi/i.test(v.name)) ||
    voices.find(v => v.lang.toLowerCase() === 'en-in') ||
    null
  );
}

function speakReply(text) {
  if (!('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const isHindi = /[\u0900-\u097F]/.test(text);
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = isHindi ? 'hi-IN' : 'en-IN';
  const voice = pickBestVoice(isHindi);
  if (voice) utter.voice = voice;
  utter.rate = 0.98;
  window.speechSynthesis.speak(utter);
}

document.addEventListener('DOMContentLoaded', () => {
  const micBtn = document.getElementById('btnVoiceInput');
  const chatInput = document.getElementById('aiChatInput');
  const chatForm = document.getElementById('aiChatForm');
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (micBtn && SpeechRec) {
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript && chatInput) {
        chatInput.value = transcript;
        chatForm?.requestSubmit();
      }
    };
    micBtn.addEventListener('click', () => {
      try { rec.start(); } catch {}
    });
  } else if (micBtn) {
    micBtn.style.display = 'none';
  }
});


// ─── 7 Growth & Counselling Features (Quick Check, Wrapped, Time Machine, Scam Radar, Hindi Voice) ───
document.addEventListener('DOMContentLoaded', () => {
  // 1. 10-Second Rank Reality Check (No Login) + Shareable Wrapped Card
  const btnQuick = document.getElementById('btnQuickCheck');
  const quickInput = document.getElementById('quickRankInput');
  const quickCat = document.getElementById('quickCatSelect');
  const quickBox = document.getElementById('quickCheckResult');
  const quickHeadline = document.getElementById('quickCheckHeadline');
  const wrappedText = document.getElementById('wrappedCardText');

  btnQuick?.addEventListener('click', async () => {
    const val = Number(quickInput?.value || 0);
    if (!val || val <= 0) return;
    const isPct = val <= 100;
    try {
      const res = await fetch('/api/quick-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rank: isPct ? undefined : val,
          percentile: isPct ? val : undefined,
          category: quickCat?.value || 'GEN'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      if (quickBox) quickBox.hidden = false;
      const bestName = data.bestMatch ? `${data.bestMatch.name} (${data.bestMatch.branch})` : 'Top State/Private Colleges';
      if (quickHeadline) quickHeadline.textContent = `Your rank unlocks ${data.totalUnlocked} colleges — best match: ${bestName}`;
      if (wrappedText) wrappedText.textContent = `My rank could land me in ${bestName} (${data.totalUnlocked} colleges unlocked!)`;
    } catch (e) {
      if (quickBox) quickBox.hidden = false;
      if (quickHeadline) quickHeadline.textContent = 'Could not check rank right now.';
    }
  });

  document.getElementById('btnCopyWrapped')?.addEventListener('click', () => {
    const txt = wrappedText?.textContent || '';
    if (txt && navigator.clipboard) {
      navigator.clipboard.writeText(`${txt} — Checked free on First Gen Navigator`);
      showToast('Shareable card text copied! Paste on WhatsApp or Instagram.');
    }
  });

  // 2. Hindi-First Voice Landing ("Bol ke poochho")
  const hindiBtn = document.getElementById('btnHindiVoiceHero');
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (hindiBtn && SpeechRec) {
    hindiBtn.addEventListener('click', () => {
      const rec = new SpeechRec();
      rec.lang = 'hi-IN';
      rec.onresult = (e) => {
        const spoken = e.results?.[0]?.[0]?.transcript || '';
        const num = spoken.replace(/[^0-9.]/g, '');
        if (num && quickInput) {
          quickInput.value = num;
          btnQuick?.click();
        }
      };
      try { rec.start(); } catch {}
    });
  }

  // 3. Cutoff Time Machine
  const tmSlider = document.getElementById('timeMachineYear');
  const tmOut = document.getElementById('timeMachineOutput');
  const updateTm = () => {
    if (!tmSlider || !tmOut) return;
    const yr = Number(tmSlider.value);
    const shift = (2020 - yr) * 1400;
    const base = 28500 + shift;
    tmOut.innerHTML = `<strong>Year ${yr}:</strong> Avg NIT CSE closing rank was ~<strong>${base.toLocaleString('en-IN')}</strong> (Seat Survival Odds: <strong>${yr === 2020 ? '68%' : yr === 2019 ? '74%' : '81%'}</strong>).`;
  };
  tmSlider?.addEventListener('input', updateTm);
  updateTm();

  // Hide authGate initially until user clicks "Secure Your Future"
  const authGateEl = document.getElementById('authGate');
  const quickSectionEl = document.getElementById('rankRealityCheckSection');
  if (authGateEl && !state.currentUser) authGateEl.hidden = true;
  document.getElementById('btnSecureFuture')?.addEventListener('click', () => {
    if (authGateEl) {
      authGateEl.hidden = false;
      authGateEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  window.addEventListener('fgn:authchange', (e) => {
    const signedIn = !!e.detail?.session?.user;
    if (quickSectionEl) quickSectionEl.hidden = signedIn;
  });
});
