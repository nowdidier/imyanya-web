export const CV_DRAFT_STORAGE_KEY = 'imyanya-cv-builder-draft-v1';
export const COVER_LETTER_DRAFT_STORAGE_KEY = 'imyanya-cover-letter-draft-v1';

export const CV_ACCENT_PALETTES = [
  { id: 'blue', label: 'Kigali Blue', hex: '#1a73e8' },
  { id: 'indigo', label: 'Imyanya Indigo', hex: '#441da0' },
  { id: 'emerald', label: 'Forest Emerald', hex: '#047857' },
  { id: 'slate', label: 'Executive Slate', hex: '#0f172a' },
];

export const getAccentPalette = (accentId) =>
  CV_ACCENT_PALETTES.find((item) => item.id === accentId) ||
  CV_ACCENT_PALETTES[0];

export const readBuilderDraft = (storageKey) => {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (error) {
    return null;
  }
};

export const writeBuilderDraft = (storageKey, data) => {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        ...data,
        savedAt: new Date().toISOString(),
      })
    );
    return true;
  } catch (error) {
    return false;
  }
};

export const clearBuilderDraft = (storageKey) => {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.removeItem(storageKey);
    return true;
  } catch (error) {
    return false;
  }
};

export const computeCvReadiness = ({
  form = {},
  experience = [],
  education = [],
  languages = [],
  certificates = [],
  referees = [],
} = {}) => {
  const checks = [
    {
      id: 'identity',
      label: 'Full name & contact info',
      weight: 20,
      done: Boolean(
        String(form.fullName || '').trim() &&
          (String(form.email || '').trim() || String(form.phone || '').trim())
      ),
    },
    {
      id: 'headline',
      label: 'Professional title & summary',
      weight: 15,
      done: Boolean(
        String(form.title || '').trim() &&
          String(form.summary || '').trim().length >= 25
      ),
    },
    {
      id: 'experience',
      label: 'Work or internship experience',
      weight: 20,
      done: (Array.isArray(experience) ? experience : []).some(
        (item) =>
          item &&
          (String(item.jobTitle || '').trim() ||
            String(item.employer || '').trim())
      ),
    },
    {
      id: 'education',
      label: 'Education background',
      weight: 15,
      done: (Array.isArray(education) ? education : []).some(
        (item) =>
          item &&
          (String(item.degree || '').trim() ||
            String(item.school || '').trim())
      ),
    },
    {
      id: 'skills',
      label: 'Key skills list',
      weight: 10,
      done:
        String(form.skills || '')
          .split(/[,;\n]/)
          .map((s) => s.trim())
          .filter(Boolean).length >= 2,
    },
    {
      id: 'languages',
      label: 'Languages spoken',
      weight: 10,
      done: (Array.isArray(languages) ? languages : []).some(
        (item) => item && String(item.name || '').trim()
      ),
    },
    {
      id: 'referees',
      label: 'Referees (or training certificates)',
      weight: 10,
      done:
        (Array.isArray(referees) ? referees : []).some(
          (item) =>
            item &&
            (String(item.name || '').trim() ||
              String(item.phone || '').trim() ||
              String(item.email || '').trim())
        ) ||
        (Array.isArray(certificates) ? certificates : []).some(
          (item) => item && String(item.name || '').trim()
        ),
    },
  ];

  const score = checks.reduce(
    (sum, item) => sum + (item.done ? item.weight : 0),
    0
  );
  const completedCount = checks.filter((c) => c.done).length;
  const missingChecklist = checks.filter((c) => !c.done).map((c) => c.label);

  let statusLabel = 'Getting started';
  if (score >= 90) {
    statusLabel = 'Recruiter ready';
  } else if (score >= 65) {
    statusLabel = 'Strong draft';
  } else if (score >= 35) {
    statusLabel = 'In progress';
  }

  return {
    score,
    completedCount,
    totalSections: checks.length,
    statusLabel,
    missingChecklist,
  };
};

export const CV_SAMPLE_TEMPLATES = {
  'fresh-graduate': {
    label: 'Fresh Graduate Starter',
    description: 'Clean entry-level layout for recent university & TVET graduates in Rwanda.',
    form: {
      fullName: 'Claudine Mukamana',
      title: 'Accounting & Finance Graduate',
      email: 'claudine.mukamana@example.com',
      phone: '+250 788 123 456',
      address: 'Gasabo, Kigali, Rwanda',
      nationality: 'Rwandan',
      dateOfBirth: '14/05/2000',
      portfolio: 'linkedin.com/in/claudine-mukamana',
      summary:
        'Detail-oriented Accounting & Finance graduate with hands-on internship experience in petty cash reconciliation, RRA VAT filings, and QuickBooks bookkeeping. Ready to support accurate daily financial operations and reporting.',
      skills:
        'QuickBooks, Microsoft Excel, RRA E-Tax & VAT Filing, Financial Reporting, Bank Reconciliation, Customer Care',
    },
    experience: [
      {
        jobTitle: 'Finance Intern',
        employer: 'Horizon Microfinance Ltd',
        start: '2024',
        end: '2024',
        current: false,
        details:
          'Assisted senior accountants with daily ledger entries and weekly cash-book reconciliation\nPrepared monthly EBM invoice archives and verified supplier payment vouchers\nSupported 40+ client inquiries per day at the Kigali main branch',
      },
    ],
    education: [
      {
        degree: 'Bachelor of Science in Accounting',
        school: 'University of Rwanda — CBE',
        year: '2024',
      },
    ],
    languages: [
      { name: 'Kinyarwanda', level: 'Fluent' },
      { name: 'English', level: 'Very good' },
      { name: 'French', level: 'Good' },
    ],
    certificates: [
      {
        name: 'QuickBooks & Excel for Accountants',
        issuer: 'Kigali Finance Academy',
        year: '2024',
      },
    ],
    referees: [
      {
        name: 'Jean Paul Habimana',
        position: 'Branch Finance Manager',
        organisation: 'Horizon Microfinance Ltd',
        phone: '+250 788 000 111',
        email: 'jp.habimana@example.com',
      },
    ],
  },
  'experienced-pro': {
    label: 'Experienced Professional',
    description: 'Result-driven CV format for NGO, civil engineering, operations & management roles.',
    form: {
      fullName: 'Eric Niyonzima',
      title: 'Project & Operations Coordinator',
      email: 'eric.niyonzima@example.com',
      phone: '+250 788 654 321',
      address: 'Kicukiro, Kigali, Rwanda',
      nationality: 'Rwandan',
      dateOfBirth: '22/08/1994',
      portfolio: 'linkedin.com/in/eric-niyonzima',
      summary:
        'Operations and Project Coordinator with 5+ years delivering multi-district infrastructure and community programs across Rwanda. Skilled in RPPA procurement compliance, donor reporting, and contractor supervision.',
      skills:
        'Project Planning, RPPA Procurement & Tendering, Budget Tracking, Stakeholder Coordination, M&E Reporting, MS Project & Excel',
    },
    experience: [
      {
        jobTitle: 'Operations Coordinator',
        employer: 'Rwanda Development Partners',
        start: '2021',
        end: '',
        current: true,
        details:
          'Managed field implementation and vendor logistics across 6 districts with 98% on-time milestone completion\nPrepared monthly procurement dossiers compliant with RPPA guidelines and donor audit standards\nSupervised a cross-functional team of 12 field officers and site supervisors',
      },
      {
        jobTitle: 'Administrative & Logistics Officer',
        employer: 'Kigali Build Services',
        start: '2019',
        end: '2021',
        current: false,
        details:
          'Coordinated tender submissions, inventory dispatch, and fleet maintenance schedules\nReduced vendor turnaround delays by 25% through standardized RFQ tracking sheets',
      },
    ],
    education: [
      {
        degree: 'Bachelor of Business Administration (Operations)',
        school: 'Adventist University of Central Africa',
        year: '2018',
      },
    ],
    languages: [
      { name: 'Kinyarwanda', level: 'Fluent' },
      { name: 'English', level: 'Fluent' },
      { name: 'French', level: 'Very good' },
    ],
    certificates: [
      {
        name: 'Certificate in Public Procurement Compliance',
        issuer: 'Rwanda Management Institute (RMI)',
        year: '2022',
      },
    ],
    referees: [
      {
        name: 'Alice Uwimana',
        position: 'Country Programs Director',
        organisation: 'Rwanda Development Partners',
        phone: '+250 788 222 333',
        email: 'a.uwimana@example.com',
      },
    ],
  },
};

export const COVER_LETTER_STARTERS = [
  {
    id: 'standard-job',
    label: 'Standard Job Application',
    position: 'Administrative & Finance Officer',
    salutation: 'Dear Hiring Manager,',
    closing: 'Yours sincerely,',
    enclosures: 'CV, Academic Degree Certificate, National ID copy',
    body: `I am writing to express my strong interest in the Administrative & Finance Officer position advertised on Imyanya. With hands-on experience in financial record-keeping, office coordination, and RRA compliance, I am excited about the opportunity to contribute dependable operational support to your organisation.

In my previous role, I managed daily expense tracking, supplier invoicing, and weekly reporting with 100% audit readiness while coordinating smooth communication across departments. I am fluent in Kinyarwanda and English, proficient in Microsoft Excel and accounting tools, and comfortable working under tight deadlines.

Thank you for considering my application. I have attached my CV and supporting documents and welcome the chance to discuss how I can add immediate value to your team.`,
  },
  {
    id: 'ngo-program',
    label: 'NGO / Development Role',
    position: 'Field Project Officer',
    salutation: 'Dear Selection Committee,',
    closing: 'Respectfully yours,',
    enclosures: 'Updated CV, Degree & Training Certificates, Recommendation Letters',
    body: `Please accept my application for the Field Project Officer position with your organisation. Having supported community-level implementation, beneficiary follow-up, and monitoring activities across Rwanda districts, I bring practical field experience aligned with your mission.

I have worked closely with local authorities, partner NGOs, and community groups to organize training workshops, track monthly activity targets, and compile clear field reports in English and Kinyarwanda. My collaborative approach ensures activities stay accountable, inclusive, and on schedule.

I would be honoured to discuss my qualifications further at an interview at your convenience. Thank you for your time and consideration.`,
  },
  {
    id: 'graduate-internship',
    label: 'Graduate / Internship',
    position: 'Junior Graduate Trainee',
    salutation: 'Dear Human Resources Team,',
    closing: 'Yours faithfully,',
    enclosures: 'CV, Academic Transcript, Recommendation Letter',
    body: `I am a recent university graduate eager to apply for the Junior Graduate Trainee opportunity at your organisation. Throughout my studies and industrial attachment, I built a strong foundation in research, digital office tools, and teamwork while maintaining high academic standards.

During my academic attachment, I assisted with data organization, customer support, and daily administrative tasks, earning positive feedback for reliability and fast learning. I am eager to grow professionally within a structured organisation where commitment and continuous improvement are valued.

Thank you for reviewing my application. I look forward to the opportunity to interview with your team.`,
  },
];

export const computeCoverLetterStats = (form = {}) => {
  const body = String(form.body || '').trim();
  const words = body ? body.split(/\s+/).filter(Boolean).length : 0;
  const paragraphs = body
    ? body
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;

  let readinessScore = 0;
  if (String(form.fullName || '').trim()) readinessScore += 20;
  if (String(form.email || '').trim() || String(form.phone || '').trim())
    readinessScore += 15;
  if (String(form.companyName || '').trim()) readinessScore += 15;
  if (String(form.position || '').trim()) readinessScore += 20;
  if (words >= 80) readinessScore += 30;
  else if (words >= 30) readinessScore += 15;

  let guidance = 'Aim for 3 short paragraphs (150–250 words).';
  if (words >= 120 && paragraphs >= 2 && readinessScore >= 85) {
    guidance = 'Well-balanced one-page length and clear structure.';
  } else if (words > 360) {
    guidance = 'Consider trimming slightly so your letter fits cleanly on 1 page.';
  } else if (words > 0 && paragraphs < 2) {
    guidance = 'Add a blank line between paragraphs for cleaner formatting.';
  }

  return {
    wordCount: words,
    paragraphCount: paragraphs,
    readinessScore,
    guidance,
  };
};

export const filterCareerTools = (tools = [], { category = 'All', query = '' } = {}) => {
  const normalizedQuery = String(query || '').trim().toLowerCase();
  return (Array.isArray(tools) ? tools : []).filter((tool) => {
    const matchesCategory =
      category === 'All' || tool?.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [tool?.name, tool?.description, tool?.category, tool?.slug]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
};
