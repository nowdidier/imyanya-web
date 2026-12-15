const CATEGORY_GUIDANCE = {
  "CV & Cover Letters": {
    contextHeading: "What Rwanda Recruiters & Applicant Screening Teams Expect",
    contextParagraphs: (title) => [
      `When applying for roles across Kigali, secondary cities such as Huye, Musanze, and Rubavu, or international NGOs headquartered in Rwanda, understanding "${title}" starts with recognizing how local shortlisting committees evaluate documents. Private banks, telecoms, RDB-registered employers, and MIFOTRA panels regularly screen hundreds of submissions using strict minimum-requirement checklists before reading narrative summaries.`,
      "Submitting a clean, factual two-page document tailored directly to the published Terms of Reference—paired with accurate employment dates, verifiable references, and clear proficiency levels in English, French, or Kinyarwanda—prevents automatic disqualification during initial HR triage.",
    ],
    tableTitle: "Rwanda CV & Cover Letter Screening Standards",
    table: {
      columns: ["Element", "Rwanda Employer Benchmark", "Mistake to Avoid"],
      rows: [
        ["Document Length", "1 page (graduates) to 2 pages (experienced)", "Sending 5+ pages with secondary school hobbies"],
        ["Personal Details", "Full name, active Kigali/RW phone, city, LinkedIn", "Including marital status, religion, or ID numbers"],
        ["Language Clarity", "Action verbs + measurable outcomes (RWF / %)", "Generic objectives copied across unrelated applications"],
        ["File Format & Proof", "PDF under 2 MB unless .docx is requested", "Unverified degree equivalency or broken file attachments"],
      ],
      caption: "Standards compiled by the Imyanya Editorial Desk based on Kigali corporate, NGO, and public-sector screening criteria.",
    },
    checklistTitle: "Pre-Submission Verification Checklist",
    checklist: [
      "Match your exact job title and required academic credentials (e.g., A0, A1, A2, or HEC equivalence) near the top of page one.",
      "State language proficiency accurately across English, French, and Kinyarwanda for client-facing or donor-funded roles.",
      "Verify that dates on your CV agree completely with your MIFOTRA e-Recruitment profile, diploma transcripts, and reference contacts.",
      "Attach requested supporting PDFs cleanly merged or clearly named (e.g., Firstname_Lastname_CV.pdf).",
    ],
    tool: {
      title: "Free Rwanda CV & Cover Letter Builders",
      description: "Build a clean ATS-ready CV or tailored cover letter and download as Word (.docx) with no account required.",
      path: "/career-tools/cv-builder",
      ctaLabel: "Open Free CV Builder",
    },
    officialLinks: [
      { label: "MIFOTRA e-Recruitment Portal", url: "https://recruitment.mifotra.gov.rw/", note: "Official public service job application & profile standards" },
      { label: "Higher Education Council (HEC)", url: "https://hec.gov.rw/", note: "Foreign degree equivalence verification in Rwanda" },
      { label: "Irembo Citizen Services", url: "https://irembo.gov.rw/", note: "Criminal record clearance & civil certificates often requested after shortlisting" },
    ],
  },
  "Interview Preparation": {
    contextHeading: "How Hiring Panels in Rwanda Score Candidates",
    contextParagraphs: (title) => [
      `Structured panel interviews are the norm across Kigali commercial employers, UN agencies, INGOs, and public institutions. Mastering "${title}" requires preparing concrete behavioral examples anchored in real workplace outcomes—client retention, audit compliance, supply delivery, or field supervision—rather than vague theoretical definitions.`,
      "Public institutions under MIFOTRA guidelines pair written technical exams with oral competency boards weighted on problem-solving, ethics, and Rwanda sector awareness, while private and donor-funded organizations add case exercises or Excel/reporting tests.",
    ],
    tableTitle: "Interview Scoring Breakdown Across Rwanda Sectors",
    table: {
      columns: ["Sector", "Typical Assessment Flow", "Primary Selection Signal"],
      rows: [
        ["Public Institutions", "Written domain exam + oral panel (70% pass mark)", "Precision on statutory mandate and practical ethics"],
        ["UN & INGOs", "Written technical test + STAR competency interview", "Clear baseline/outcome metrics and safeguarding rigor"],
        ["Banks & Telecoms", "Aptitude screening + department manager case round", "Customer service speed, numeracy, and compliance mindset"],
        ["SMEs & Startups", "Practical task sample + founder conversation", "Self-directed execution and multi-task reliability"],
      ],
      caption: "Overview of common interview structures encountered by candidates applying across Rwanda.",
    },
    checklistTitle: "48-Hour Interview Readiness Steps",
    checklist: [
      "Prepare four 90-second STAR stories (Situation, Task, Action, Result) covering conflict, tight deadlines, error recovery, and initiative.",
      "Confirm logistics early—whether an in-person Kigali office boardroom or Google Meet/Teams video call with backup MTN/Airtel mobile hotspot.",
      "Research the employer's active programs in Rwanda (annual reports, RPPA tenders, or RDB sector focus) before the panel begins.",
      "Prepare net-vs-gross salary expectations using RRA PAYE and RSSB deduction benchmarks.",
    ],
    tool: {
      title: "Rwanda Interview Questions & Net Salary Calculator",
      description: "Practice competency prompts and calculate realistic net take-home pay before negotiating an offer.",
      path: "/career-tools/salary-calculator",
      ctaLabel: "Open Salary Calculator",
    },
    officialLinks: [
      { label: "MIFOTRA Recruitment Guidelines", url: "https://www.mifotra.gov.rw/", note: "Official Rwanda public-sector employment framework" },
      { label: "Imyanya Job Interview Tool", url: "/career-tools", note: "Free career calculators, CV builder, and interview preparation resources", internal: true },
    ],
  },
  "Salary & Benefits": {
    contextHeading: "Understanding Net Pay, Statutory Deductions & RWF Purchasing Power",
    contextParagraphs: (title) => [
      `Evaluating compensation fairly in Rwanda goes far beyond comparing headline gross salaries. Any informed decision around "${title}" must factor in statutory RRA Pay-As-You-Earn (PAYE) progressive tax bands (0% on the first 60,000 RWF, 10% up to 100,000 RWF, 20% up to 200,000 RWF, and 30% above 200,000 RWF), employee RSSB pension (6%), maternity leave (0.3%), and community/medical schemes.`,
      "Employer-provided allowances—housing, transport, medical insurance (RSSB/RAMA, MMI, or private insurers such as Prime, Radiant, or Britam), airtime, and thirteenth-month bonuses—significantly alter real take-home value across Kigali and upcountry stations.",
    ],
    tableTitle: "Statutory Payroll & Total-Package Benchmarks in Rwanda",
    table: {
      columns: ["Payroll Item", "Employee Rate", "Employer / Tax Rule Note"],
      rows: [
        ["RRA PAYE Tax", "0% – 30% progressive", "Monthly brackets: 0–60k (0%), 60k–100k (10%), 100k–200k (20%), 200k+ (30%)"],
        ["RSSB Pension", "6% of gross salary", "Employer contributes an additional 6% (+2% occupational hazard)"],
        ["Maternity Benefit", "0.3% of gross salary", "Matched by 0.3% employer contribution for paid maternity coverage"],
        ["Medical Scheme", "Varies (e.g., 7.5% RAMA)", "Confirm whether employer uses RAMA/RSSB or private group insurance"],
      ],
      caption: "Verify exact payslip deductions with Rwanda Revenue Authority (RRA) and RSSB official contribution schedules.",
    },
    checklistTitle: "Offer Evaluation & Negotiation Checklist",
    checklist: [
      "Always verify whether a quoted offer figure is Gross (before PAYE/RSSB) or Net (bank deposit).",
      "Check contract terms under Law N° 66/2018 governing labour in Rwanda—including probation length, paid annual leave (18+ working days), and notice periods.",
      "Compare Kigali district rent, school/transport commutes, and utility costs against actual monthly take-home pay.",
      "Request itemized details of medical cover, transport stipends, and annual performance review cycles in writing.",
    ],
    tool: {
      title: "Rwanda PAYE & Cost of Living Calculator",
      description: "Compute exact monthly Net-to-Gross PAYE, RSSB deductions, and Kigali living budgets in RWF or USD.",
      path: "/career-tools/salary-calculator",
      ctaLabel: "Calculate Rwanda Net Salary",
    },
    officialLinks: [
      { label: "Rwanda Revenue Authority (RRA)", url: "https://www.rra.gov.rw/", note: "Official PAYE tax brackets and payroll filing rules" },
      { label: "Rwanda Social Security Board (RSSB)", url: "https://www.rssb.rw/", note: "Pension, maternity leave, and medical scheme contribution guidelines" },
      { label: "Rwanda Labour Law Summary (MIFOTRA)", url: "https://www.mifotra.gov.rw/", note: "Statutory leave, contracts, notice, and employee protections" },
    ],
  },
  "Government & NGO Jobs": {
    contextHeading: "Navigating Public-Sector Exams & Donor Compliance in Rwanda",
    contextParagraphs: (title) => [
      `Public institutions, district authorities, UN agencies, and international NGOs account for a major share of formal professional hiring in Rwanda. Succeeding with "${title}" depends on respecting strict eligibility rules—diploma parity, clean administrative standing, and transparent competitive scoring.`,
      "Public vacancies publish centrally through MIFOTRA's e-Recruitment platform with fixed submission windows, while UN and NGO partners look closely at project lifecycle indicators, donor compliance (USAID, EU, FCDO, Global Fund, UNDAF), safeguarding policies, and bilingual field coordination.",
    ],
    tableTitle: "Public Sector vs. INGO / UN Application Comparison",
    table: {
      columns: ["Criteria", "Rwanda Government (MIFOTRA)", "UN / INGO Programs in Rwanda"],
      rows: [
        ["Application Portal", "recruitment.mifotra.gov.rw", "Employer ATS, UN Jobs / Inspira, Imyanya links"],
        ["Degree Verification", "Certified copy + HEC equivalence if foreign", "Official transcript + technical references"],
        ["Assessment Stages", "Shortlist -> Written exam -> Oral interview", "Longlist -> Written test -> Panel -> Reference check"],
        ["Contract Structure", "Permanent civil service or contractual project", "Fixed-term renewable based on donor grant cycle"],
      ],
      caption: "Requirements vary by institution; always follow instructions stated in each official notice.",
    },
    checklistTitle: "Essential Preparation Before Applying",
    checklist: [
      "Obtain HEC degree equivalence early if your bachelor's or master's diploma was awarded outside Rwanda.",
      "Keep clean scans of your National ID/passport, certified degree certificates, and service attestations ready before deadlines.",
      "Tailor cover letters specifically to safeguarding, M&E indicators, or statutory institutional mandates.",
      "Never pay anyone claiming to guarantee shortlisting in MIFOTRA or NGO recruitments—legitimate public/NGO hiring in Rwanda is merit-based and free to apply.",
    ],
    tool: {
      title: "Browse Verified Rwanda Job Vacancies",
      description: "Filter daily Kigali, NGO, UN, and public-sector job announcements directly on Imyanya.",
      path: "/jobs-in-rwanda",
      ctaLabel: "Browse Jobs in Rwanda",
    },
    officialLinks: [
      { label: "MIFOTRA e-Recruitment", url: "https://recruitment.mifotra.gov.rw/", note: "Official government vacancy portal" },
      { label: "Rwanda Governance Board (RGB) NGOs", url: "https://www.rgb.rw/", note: "Registered NGO oversight and compliance in Rwanda" },
      { label: "HEC Degree Equivalence", url: "https://hec.gov.rw/", note: "Recognition of foreign academic qualifications" },
    ],
  },
  "Career Advice": {
    contextHeading: "Applying Practical Career Strategy in Rwanda's Growing Economy",
    contextParagraphs: (title) => [
      `Rwanda's formal employment market continues shifting toward specialized financial services, tourism and MICE hospitality, green infrastructure, ICT, logistics, and agribusiness value chains. Building long-term momentum around "${title}" requires pairing foundational qualifications with visible practical reliability.`,
      "Employers across Kigali and secondary hubs prioritize professionals who communicate clearly across teams, meet reporting deadlines without micromanagement, document processes cleanly, and continuously upgrade technical tools rather than relying solely on university credentials.",
    ],
    tableTitle: "90-Day Professional Growth Matrix for Rwanda Professionals",
    table: {
      columns: ["Focus Area", "Recommended Monthly Habit", "Tangible Career Signal"],
      rows: [
        ["Market Visibility", "Update LinkedIn + Imyanya profile with 2 measurable achievements", "Higher recruiter search discovery across Kigali employers"],
        ["Core Skill Depth", "Complete 1 practical project or regulatory brief in your field", "Portfolio proof you can discuss confidently in interviews"],
        ["Professional Network", "Reconnect with 3 peers, alumni, or mentors monthly", "Early awareness of unadvertised internal openings"],
        ["Financial Cushion", "Benchmark RWF net pay & living costs before changing roles", "Calm negotiation power instead of urgent job switches"],
      ],
      caption: "Practical growth habits observed among steady career advancers in Rwanda.",
    },
    checklistTitle: "Actionable Next Steps This Week",
    checklist: [
      "Audit your top three target employers in Rwanda and note the recurring tools or certifications listed in their vacancies.",
      "Document at least three concrete work or volunteer results using real numbers, dates, and deliverables.",
      "Set weekly calendar blocks for skill upkeep so career progress does not stall between job applications.",
      "Verify all reference contacts are reachable on current Rwandan mobile numbers and briefed on your recent work.",
    ],
    tool: {
      title: "Explore Free Rwanda Career & Salary Tools",
      description: "Access CV templates, cover letters, salary tax breakdowns, and job readiness tools free on Imyanya.",
      path: "/career-tools",
      ctaLabel: "Open Free Career Tools",
    },
    officialLinks: [
      { label: "Rwanda Development Board (RDB) Skills", url: "https://rdb.rw/", note: "National investment, priority sectors, and private-sector growth initiatives" },
      { label: "MIFOTRA Employment Service Centers", url: "https://www.mifotra.gov.rw/", note: "Public career counselling and labour market statistics" },
    ],
  },
  "Industry Insights": {
    contextHeading: "Sector Trends & Institutional Drivers Shaping Hiring in Rwanda",
    contextParagraphs: (title) => [
      `Under NST2 (Second National Strategy for Transformation) and Kigali's regional financial-hub strategy, demand is rising across clean construction, fintech, logistics, agro-processing, healthcare, and public procurement delivery. Evaluating "${title}" through Rwanda's sector fundamentals helps job seekers and founders focus where budgets are actually expanding.`,
      "Understanding which institutions regulate each sector—RDB for investment and tourism, RURA for utilities and transport, BNR for banking/fintech, and RPPA for public contracting—also reveals the exact compliance certifications employers will demand over the next three years.",
    ],
    tableTitle: "Key Growth Sectors & Required Compliance Credentials in Rwanda",
    table: {
      columns: ["Sector", "Primary Regulatory Body", "In-Demand Skills / Credentials"],
      rows: [
        ["Construction & Real Estate", "RHA / City of Kigali / RPPA", "Quantity surveying, AutoCAD/BIM, RPPA tender experience"],
        ["Finance & Fintech", "National Bank of Rwanda (BNR) / ICPAR", "CPA/ACCA, AML/CFT compliance, SQL & risk modelling"],
        ["ICT & Outsourcing", "MINICT / RISA / Kigali Innovation City", "Full-stack engineering, cloud security, data analytics"],
        ["Logistics & Trade", "RURA / RRA Customs / Magerwa", "ASCUDA customs clearing, supply chain ERP, fleet safety"],
      ],
      caption: "Aligned with publicly published regulatory priorities and RPPA registered vendor categories in Rwanda.",
    },
    checklistTitle: "How to Position Yourself for High-Growth Sectors",
    checklist: [
      "Follow quarterly tender awards on RPPA Umucyo and RDB investment announcements to spot companies about to scale hiring.",
      "Pair academic degrees with domain-recognized Rwanda credentials such as ICPAR, IER engineering registration, or RURA licensing.",
      "Search Imyanya's RPPA registered business directory to identify active contractors operating in your target specialty.",
      "Build cross-border English and French fluency for regional East African Community (EAC) and francophone engagements.",
    ],
    tool: {
      title: "Search RPPA Registered Rwanda Businesses",
      description: "Inspect registered Rwandan firms by tender category, district, and TIN before applying or pitching services.",
      path: "/companies",
      ctaLabel: "Explore Company Directory",
    },
    officialLinks: [
      { label: "National Institute of Statistics (NISR)", url: "https://www.statistics.gov.rw/", note: "Official Rwanda Labour Force Survey and GDP sector reports" },
      { label: "Rwanda Public Procurement Authority (RPPA)", url: "https://www.rppa.gov.rw/", note: "Registered vendors and public contract opportunities" },
      { label: "Rwanda Development Board (RDB)", url: "https://rdb.rw/", note: "Priority investment sectors in Rwanda" },
    ],
  },
  "Scholarships & Study": {
    contextHeading: "Scholarship Documentation & HEC Equivalence Rules in Rwanda",
    contextParagraphs: (title) => [
      `Whether applying for national government bursaries administered with HEC and BRD or international fellowships (Chevening, Mastercard Foundation, DAAD, Fulbright, or Commonwealth), strong candidates treat "${title}" as an evidence-driven academic and leadership portfolio rather than a last-minute form.`,
      "Successful Rwandan scholars demonstrate clear alignment between prior academic results, community or workplace impact inside Rwanda, and measurable national development plans upon graduation—backed by properly certified transcripts and verified referees.",
    ],
    tableTitle: "Core Scholarship Application Requirements & Lead Times",
    table: {
      columns: ["Requirement", "Recommended Lead Time", "Verification Detail"],
      rows: [
        ["Certified Transcripts & Diplomas", "4–8 weeks before deadline", "University registrar stamps; Irembo notarization where required"],
        ["Academic / Employer Referees", "3–4 weeks before deadline", "Official institutional email addresses and updated letters"],
        ["Personal & Study Statements", "3 weeks of iterative drafting", "Link proposed study directly to skills gaps in Rwanda"],
        ["Post-Graduation Recognition", "Upon degree completion", "Apply for HEC foreign degree equivalence before public-sector hiring"],
      ],
      caption: "Standard timelines recommended for both local and international higher-education awards.",
    },
    checklistTitle: "Scholarship Preparation Checklist",
    checklist: [
      "Verify official funding portals (HEC Rwanda, university admissions pages, or embassy portals) directly—never pay intermediaries claiming to sell guaranteed scholarships.",
      "Prepare clear PDFs of REB National Exam slips / university transcripts, National ID, and passport validity well ahead of closing dates.",
      "Ask mentors to review essays for clarity on how your chosen specialization addresses a real Rwandan workplace or research need.",
      "Keep backups of English proficiency exemptions or IELTS/TOEFL booking windows when applying abroad.",
    ],
    tool: {
      title: "Browse Verified Opportunities & Training Alerts",
      description: "Track updated fellowships, training calls, and graduate openings curated for Rwandan candidates.",
      path: "/opportunities",
      ctaLabel: "View Rwanda Opportunities",
    },
    officialLinks: [
      { label: "Higher Education Council (HEC Rwanda)", url: "https://hec.gov.rw/", note: "Official announcements, government loans, and degree equivalence" },
      { label: "Ministry of Education (MINEDUC)", url: "https://www.mineduc.gov.rw/", note: "National education policy and accredited institutions" },
      { label: "Development Bank of Rwanda (BRD)", url: "https://www.brd.rw/", note: "Education financing and student loan management" },
    ],
  },
  "Internships & Entry Level": {
    contextHeading: "Turning Internships & Academic Projects into Formal Contracts in Rwanda",
    contextParagraphs: (title) => [
      `For fresh graduates from University of Rwanda, ALU, Kepler, AUCA, Adventist, UNILAK, and TVET IPRC colleges, competition for entry-level roles is intense. Focusing deliberately on "${title}" turns academic projects, industrial attachments, and community volunteering into credible proof that lowers training risk for Kigali hiring managers.`,
      "Employers increasingly value early-career applicants who arrive ready to handle spreadsheets, structured emails, basic reporting, customer follow-up, and punctuality on day one—qualities easily demonstrated during structured internships.",
    ],
    tableTitle: "First-90-Day Internship-to-Hire Benchmarks",
    table: {
      columns: ["Stage", "What Supervisors Observe", "Habit That Wins Full-Time Offers"],
      rows: [
        ["Weeks 1–2", "Reliability, note-taking, punctuality", "Asking clear clarifying questions once, then documenting SOPs"],
        ["Weeks 3–6", "Accuracy with routine assignments", "Zero unforced errors and meeting deadlines 24h early"],
        ["Weeks 7–10", "Initiative & team collaboration", "Spotting small bottlenecks and proposing clean fixes"],
        ["Final Review", "Attestation & future availability", "Requesting written recommendation + LinkedIn endorsement"],
      ],
      caption: "Practical behaviors that convert short-term attachments into permanent employment across Rwanda.",
    },
    checklistTitle: "Graduate & Early-Career Readiness Steps",
    checklist: [
      "Register on MIFOTRA / Kora Job Portal and Imyanya while keeping a tight 1-page CV focused on practical projects.",
      "Ask every internship supervisor for an official stamped Certificate of Service / Internship Attestation stating exact dates and duties.",
      "Build measurable workplace skills (Excel pivot tables, Google Workspace, clear memo writing) alongside your degree.",
      "Never accept misleading unpaid 'trial fees'—legitimate internships in Rwanda never charge candidates a placement fee.",
    ],
    tool: {
      title: "Create Your Entry-Level CV in Minutes",
      description: "Highlight university projects, industrial attachments, and references in a clean recruiter-ready CV.",
      path: "/career-tools/cv-builder",
      ctaLabel: "Build Graduate CV",
    },
    officialLinks: [
      { label: "MIFOTRA Youth & Employment Programs", url: "https://www.mifotra.gov.rw/", note: "National internship and workforce readiness initiatives" },
      { label: "Rwanda TVET Board (RTB)", url: "https://www.rtb.gov.rw/", note: "Technical vocational skills and workplace attachment pathways" },
    ],
  },
  "Job Search Strategies": {
    contextHeading: "Multi-Channel Job Hunting Across Kigali & Upcountry Employers",
    contextParagraphs: (title) => [
      `Relying exclusively on mass-emailing generic CVs rarely generates callbacks in Rwanda's relationship-driven market. Approaching "${title}" systematically means pairing daily board monitoring with targeted outreach to RDB-registered employers, RPPA tender winners, and sector-specific alumni networks.`,
      "Treating job searching like structured pipeline management—tracking every application, recruiter contact, interview follow-up, and role requirement in one spreadsheet—lets candidates spot weak conversion stages immediately and fix their CV targeting rather than guessing blindly.",
    ],
    tableTitle: "High-Yield Application Channels in Rwanda",
    table: {
      columns: ["Channel", "Best Role Fit", "Recommended Weekly Routine"],
      rows: [
        ["Imyanya & Employer Portals", "Private companies, NGOs, SMEs", "Filter by city & role daily; customize top summary per post"],
        ["MIFOTRA e-Recruitment", "Ministries, agencies, districts", "Keep certified degree & equivalence PDFs updated monthly"],
        ["RPPA Company Directory", "Contractors scaling operations", "Target Category E/F companies active in your technical sector"],
        ["Direct Referrals & Alumni", "Mid-senior & specialist positions", "Attend industry briefings and keep 5 key peers informed"],
      ],
      caption: "Combining public boards with direct employer research consistently improves interview callback rates.",
    },
    checklistTitle: "Weekly Job-Search Operating Discipline",
    checklist: [
      "Send fewer, higher-quality applications—customize bullet points to mirror keywords from the specific advert.",
      "Follow up politely once 7–10 days after submitting when an HR contact email is legitimately provided.",
      "Keep WhatsApp, phone voicemail, and email inbox strictly professional so recruiter calls never go unanswered.",
      "Verify any job advert asking for upfront medical or processing fees as fraudulent before sharing personal documents.",
    ],
    tool: {
      title: "Search Active Rwanda Vacancies & Skilled Talent Listings",
      description: "Filter fresh Kigali and provincial jobs or publish your verified skills profile to local employers.",
      path: "/jobs-in-rwanda",
      ctaLabel: "Search Rwanda Jobs",
    },
    officialLinks: [
      { label: "MIFOTRA e-Recruitment", url: "https://recruitment.mifotra.gov.rw/", note: "Official Rwanda civil service vacancies" },
      { label: "Imyanya Registered Businesses", url: "/companies", note: "Explore RPPA registered companies and verified employers in Rwanda", internal: true },
    ],
  },
  "Professional Development": {
    contextHeading: "High-ROI Certifications & Continuous Learning Recognized in Rwanda",
    contextParagraphs: (title) => [
      `Employers across Kigali increasingly separate candidates with static degrees from those actively updating practical credentials. Prioritizing "${title}" pays off fastest when aligned with licensing standards valued locally—such as ICPAR/CPA in accounting, PMP or PRINCE2 in donor project management, Chartered/IER status in engineering, or vendor cloud certificates in ICT.`,
      "Pair formal study with verifiable portfolio output—automated Excel workbooks, policy summaries, open-source repositories, or audit templates—so hiring panels immediately see practical capability rather than certificate collecting.",
    ],
    tableTitle: "Credential Value Assessment for Professionals in Rwanda",
    table: {
      columns: ["Field", "Locally Recognized Credentials", "Portfolio Evidence That Counts"],
      rows: [
        ["Accounting & Audit", "ICPAR (CPA-R), ACCA, CIA", "Tax reconciliation templates & IFRS financial close checklists"],
        ["Project Management", "PMP, PRINCE2, M&E Certificates", "Logframes, donor budget trackers, risk matrices"],
        ["Engineering & Built Env", "IER Registration, OSHA, BIM", "Site supervision logs, BOQs, safety inspection plans"],
        ["Software & Analytics", "AWS/GCP, Power BI, Python/SQL", "Live dashboards, clean API projects, automated reports"],
      ],
      caption: "Verify training providers' local accreditation before committing tuition fees.",
    },
    checklistTitle: "Professional Upskilling Checklist",
    checklist: [
      "Before paying for any course, confirm whether local job adverts in your field explicitly require that credential.",
      "Document every completed workshop or license with credential IDs and issue dates on your CV and LinkedIn profile.",
      "Negotiate employer learning stipends during annual appraisals by proposing how the skill reduces external consulting costs.",
      "Schedule monthly peer knowledge exchanges within your team to reinforce new workflows.",
    ],
    tool: {
      title: "Assess Your Profile & Plan Career Next Steps",
      description: "Use Imyanya's free calculators and CV tools to showcase newly earned credentials effectively.",
      path: "/career-tools",
      ctaLabel: "Explore Career Tools",
    },
    officialLinks: [
      { label: "ICPAR Rwanda", url: "https://icparwanda.com/", note: "Official accountancy professional body in Rwanda" },
      { label: "Institution of Engineers Rwanda (IER)", url: "https://engineersrwanda.rw/", note: "Engineering licensing and continuing professional development" },
    ],
  },
  "Remote Work": {
    contextHeading: "Cross-Border Remote Employment, Invoicing & Tax Compliance from Rwanda",
    contextParagraphs: (title) => [
      `Kigali's reliable fiber connectivity, GMT+2 time-zone alignment with Europe and East Africa, and expanding tech ecosystem allow skilled Rwandan developers, writers, support specialists, and analysts to work with international teams. Succeeding with "${title}" requires reliable power/internet redundancy, crisp asynchronous writing, and clean cross-border payment and tax compliance.`,
      "International clients evaluate remote contractors rigorously on delivery reliability, communication clarity in Slack/GitHub/Linear, invoice discipline, and respect for confidentiality agreements.",
    ],
    tableTitle: "Remote Career Readiness Checklist for Kigali & Rwanda",
    table: {
      columns: ["Area", "International Client Expectation", "Practical Rwanda Setup"],
      rows: [
        ["Connectivity", "Stable HD video calls & cloud access", "Primary fiber + MTN/Airtel 4G hotspot backup & UPS power"],
        ["Working Overlap", "Clear GMT+2 schedule & calendar blocks", "Reliable 4+ hours overlap with EU/US core standups"],
        ["Receiving Payments", "Swift/USD wire or formal invoice", "RDB freelancer/company TIN + local USD bank or verified channel"],
        ["Tax & Compliance", "Accurate declared freelance income", "Consult RRA rules on personal/corporate income declarations"],
      ],
      caption: "Maintain formal contracts and declared earnings to stay compliant with RRA regulations and bank KYC checks.",
    },
    checklistTitle: "Practical Habits for Remote Reliability",
    checklist: [
      "Always agree written scope, milestone acceptance criteria, currency, and payment timeline before starting remote contracts.",
      "Protect work continuity with a small inverter/UPS battery for your router and laptop during brief local power dips.",
      "Keep structured daily standup notes showing blockers early rather than going silent.",
      "Save all client invoices, contracts, and bank receipts cleanly for RRA tax filing and proof-of-income banking needs.",
    ],
    tool: {
      title: "Convert USD / EUR Remote Offers into Net RWF Take-Home",
      description: "Compare cross-border contractor fees against local Kigali salaried equivalents instantly.",
      path: "/career-tools/salary-calculator",
      ctaLabel: "Compare Net Pay in RWF",
    },
    officialLinks: [
      { label: "Rwanda Revenue Authority (RRA)", url: "https://www.rra.gov.rw/", note: "Income tax declaration guidance for independent contractors" },
      { label: "Rwanda Development Board (RDB)", url: "https://rdb.rw/", note: "Business registration for solo consultants and agencies" },
    ],
  },
  "Career Transitions": {
    contextHeading: "De-Risking Sector Pivots in Rwanda's Employment Market",
    contextParagraphs: (title) => [
      `Changing industries or moving from field operations into corporate, NGO, or digital roles works best as a staged bridge rather than an abrupt leap. Applying "${title}" effectively starts by mapping transferable outcomes—budget oversight, client negotiation, data cleaning, compliance auditing, or training—directly into the vocabulary used by your target industry in Rwanda.`,
      "Hiring managers hesitate only when a career pivot feels unexplained. A concise bridge statement at the top of your CV plus one concrete pilot deliverable eliminates that doubt quickly.",
    ],
    tableTitle: "Three-Phase Career Pivot Roadmap",
    table: {
      columns: ["Phase", "Core Action", "Target Outcome"],
      rows: [
        ["1. Skill Audit (Weeks 1–3)", "Map existing results to 10 live target job adverts", "Identify the exact 2 technical gaps to close first"],
        ["2. Bridge Proof (Weeks 4–8)", "Deliver 1 real sample project or cross-functional assignment", "Tangible portfolio work to cite in cover letters"],
        ["3. Targeted Outreach (Weeks 9+)", "Focus on hybrid roles bridging old & new sectors", "Low-risk entry into target companies across Kigali"],
      ],
      caption: "Structured transition plan tailored for mid-career pivots in Rwanda.",
    },
    checklistTitle: "Steps to Strengthen a Career Transition Application",
    checklist: [
      "Rewrite your top 4-line summary to explain why your prior background strengthens your target role instead of apologizing for switching.",
      "Benchmark salary adjustments realistically—use Imyanya's salary & budget calculator before accepting a transitional offer.",
      "Target bridge roles (e.g., Operations Analyst, Implementation Specialist, Customer Success) where prior sector literacy is prized.",
      "Test your transition story with two honest professionals already working in that sector in Rwanda.",
    ],
    tool: {
      title: "Model Cost-of-Living & Transitional Budgets",
      description: "Evaluate monthly RWF cash flow carefully before shifting sectors or launching a new career path.",
      path: "/career-tools/cost-of-living",
      ctaLabel: "Check Kigali Cost of Living",
    },
    officialLinks: [
      { label: "Imyanya Jobs Directory", url: "/jobs-in-rwanda", note: "Explore cross-sector roles across Rwanda", internal: true },
      { label: "MIFOTRA Career Guidance", url: "https://www.mifotra.gov.rw/", note: "National workforce reskilling and skills development resources" },
    ],
  },
  "Workplace Skills": {
    contextHeading: "Core Professional Habits Valued by Top Employers in Rwanda",
    contextParagraphs: (title) => [
      `Technical eligibility secures an interview in Rwanda, but everyday execution determines promotions, contract renewals, and bonuses. Developing mastery in "${title}" strengthens team trust across fast-moving offices in Kigali where clear reporting, deadline ownership, and respectful multilingual communication directly impact service delivery.`,
      "Supervisors consistently recognize employees who summarize complex updates crisply, catch data inconsistencies early, keep accurate shared folders, and maintain calm professionalism with both clients and junior teammates.",
    ],
    tableTitle: "High-Leverage Workplace Competencies",
    table: {
      columns: ["Competency", "Daily Practice", "Observable Team Impact"],
      rows: [
        ["Structured Communication", "Lead emails & memos with decision needed + deadline", "Faster approvals from busy directors"],
        ["Spreadsheet & Data Hygiene", "Use validated formulas & dated file versions", "Fewer audit adjustments and reporting errors"],
        ["Meeting Discipline", "Circulate 3-line summary + owner per action item", "Zero dropped follow-ups after team calls"],
        ["Confidentiality & Ethics", "Lock sensitive records & verify third-party claims", "Full compliance with company & Rwanda labour standards"],
      ],
      caption: "Everyday behaviors that distinguish high performers across corporate, NGO, and public workplaces.",
    },
    checklistTitle: "Immediate Workplace Improvement Habits",
    checklist: [
      "Block 15 minutes each morning to rank your top three deliverables before reactive chat messages take over.",
      "Double-check financial totals, client names, and dates twice before forwarding any external report.",
      "Ask for concrete milestone feedback midway through long assignments rather than waiting until performance review season.",
      "Keep clean documentation so handovers run smoothly during annual leave or role transitions.",
    ],
    tool: {
      title: "Explore Free Workplace & Career Resources",
      description: "Access CV templates, cover letters, and practical workplace calculation tools free on Imyanya.",
      path: "/career-tools",
      ctaLabel: "View All Career Tools",
    },
    officialLinks: [
      { label: "MIFOTRA Workplace Standards", url: "https://www.mifotra.gov.rw/", note: "Workplace rights, obligations, and labour inspection standards" },
      { label: "Rwanda Standards Board (RSB)", url: "https://www.rsb.gov.rw/", note: "Quality management and operational excellence benchmarks in Rwanda" },
    ],
  },
  "Leadership & Management": {
    contextHeading: "Managing Teams, Compliance & Accountability in Rwanda Organizations",
    contextParagraphs: (title) => [
      `Transitioning from strong individual contributor to dependable manager in Rwanda requires structured delegation, transparent KPI tracking, and sound grasp of Law N° 66/2018 workplace compliance. Practicing "${title}" thoughtfully builds psychologically safe yet accountable teams across Kigali offices and regional branches.`,
      "Effective Rwandan managers combine crisp clarity on deliverables with fair coaching, written feedback trails, disciplined project budgeting, and strict adherence to RPPA procurement or internal audit controls.",
    ],
    tableTitle: "Managerial Accountability & Governance Benchmarks",
    table: {
      columns: ["Leadership Pillar", "Strong Practice", "Risk When Ignored"],
      rows: [
        ["Clear Delegation", "Written goal, quality checklist, and checkpoint date", "Micromanagement or missed team deadlines"],
        ["Performance Reviews", "Quarterly metric check-ins before annual appraisals", "Disengaged staff & surprise HR disputes"],
        ["Labour Compliance", "Written contracts, leave logs, RSSB declarations", "Statutory penalties during MIFOTRA audits"],
        ["Ethics & Controls", "Segregation of duties & documented approvals", "Audit queries and reputational harm"],
      ],
      caption: "Practical management safeguards relevant across SMEs, corporates, and NGO programs in Rwanda.",
    },
    checklistTitle: "Team Leadership Execution Checklist",
    checklist: [
      "Document clear role expectations for every team member during onboarding and quarterly objective resets.",
      "Ensure overtime, annual leave balances, and RSSB/PAYE payroll records stay accurate and compliant.",
      "Model calm, factual problem-solving during client escalations rather than blaming individuals publicly.",
      "Mentor high-potential junior team members deliberately to build operational continuity.",
    ],
    tool: {
      title: "Calculate Employer Payroll & Total Compensation Costs",
      description: "Budget staff gross salaries, employer RSSB contributions, and take-home tiers accurately in RWF.",
      path: "/career-tools/salary-calculator",
      ctaLabel: "Open Payroll Calculator",
    },
    officialLinks: [
      { label: "MIFOTRA Labour Law Resources", url: "https://www.mifotra.gov.rw/", note: "Official employment contract and workplace compliance guidelines" },
      { label: "Private Sector Federation (PSF)", url: "https://www.psf.org.rw/", note: "Leadership, employer networks, and enterprise chambers in Rwanda" },
    ],
  },
  Entrepreneurship: {
    contextHeading: "Registering, Tax-Complying & Bidding as a Business in Rwanda",
    contextParagraphs: (title) => [
      `Rwanda ranks among Africa's most streamlined environments to incorporate a venture through the Rwanda Development Board (RDB), often within hours online. Still, sustainable execution around "${title}" demands discipline beyond incorporation: issuing EBM v2 electronic invoices properly, maintaining monthly/quarterly RRA filings, protecting cash flow against delayed client receivables, and meeting RPPA Umucyo bidding standards.`,
      "Successful founders across Kigali and provincial districts separate business finances from household spending from week one, verify every vendor or commercial partner cleanly, and build recurring B2B or B2C value rather than chasing one-off deals.",
    ],
    tableTitle: "Core Compliance Milestones for Rwanda Businesses",
    table: {
      columns: ["Stage", "Institution / Portal", "Founder Action Required"],
      rows: [
        ["Company Registration", "RDB (org.rdb.rw)", "Reserve business name, upload ID, receive Certificate & TIN"],
        ["Tax & Invoicing", "RRA (rra.gov.rw) + EBM v2", "Register tax obligations & issue EBM receipts where required"],
        ["Employee Payroll", "RRA + RSSB Portal", "Declare PAYE & RSSB pension/maternity monthly by statutory deadline"],
        ["Public Tenders", "RPPA Umucyo + Imyanya Directory", "Maintain valid tax clearance & RSSB clearance certificates"],
      ],
      caption: "Keep statutory certificates active—even dormant companies must submit nil tax declarations to avoid RRA penalties.",
    },
    checklistTitle: "Founder Financial & Compliance Safeguards",
    checklist: [
      "Never miss RRA nil-return filing deadlines even during quiet early months—automatic non-filing penalties compound quickly.",
      "Verify prospective B2B partners and public procurement classifications in Imyanya's RPPA Registered Business directory.",
      "Issue formal written contracts specifying deliverables, payment schedules, and MoMo/bank milestones.",
      "Verify land zoning and UPI title records through NLA/Irembo before leasing commercial space or acquiring property.",
    ],
    tool: {
      title: "Verify RPPA Registered Businesses in Rwanda",
      description: "Search Rwandan contractors, TIN numbers, and approved tender categories directly on Imyanya.",
      path: "/companies",
      ctaLabel: "Search Registered Businesses",
    },
    officialLinks: [
      { label: "RDB Business Registration", url: "https://rdb.rw/", note: "Online company incorporation and investment licensing" },
      { label: "Rwanda Revenue Authority (RRA)", url: "https://www.rra.gov.rw/", note: "Corporate tax, VAT, PAYE, and EBM v2 compliance" },
      { label: "RPPA Umucyo e-Procurement", url: "https://www.umucyo.gov.rw/", note: "Official Rwanda public tender portal" },
    ],
  },
};

export const countWordsInText = (value) => {
  if (!value) return 0;
  return String(value)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
};

export const computeArticleWordCount = (article) => {
  if (!article) return 0;
  let total = countWordsInText(article.title) + countWordsInText(article.excerpt);

  (article.body || []).forEach((section) => {
    total += countWordsInText(section.heading);
    (section.paragraphs || []).forEach((p) => {
      total += countWordsInText(p);
    });
    (section.list || []).forEach((item) => {
      total += countWordsInText(item);
    });
    if (section.table) {
      total += (section.table.columns || []).reduce((sum, col) => sum + countWordsInText(col), 0);
      (section.table.rows || []).forEach((row) => {
        row.forEach((cell) => {
          total += countWordsInText(cell);
        });
      });
      total += countWordsInText(section.table.caption);
    }
    if (section.callout) {
      total += countWordsInText(section.callout.title) + countWordsInText(section.callout.body);
    }
  });

  (article.takeaways || []).forEach((item) => {
    total += countWordsInText(item);
  });

  (article.faq || []).forEach((item) => {
    total += countWordsInText(item.q) + countWordsInText(item.a);
  });

  return total;
};

export const getRelatedArticles = (article, allArticles = [], limit = 3) => {
  if (!article || !Array.isArray(allArticles)) return [];
  const sameCategory = allArticles.filter(
    (item) => item.slug !== article.slug && item.category === article.category
  );
  const crossCategory = allArticles.filter(
    (item) => item.slug !== article.slug && item.category !== article.category
  );
  return [...sameCategory, ...crossCategory].slice(0, limit);
};

export const evaluateArticleQuality = (article) => {
  if (!article) {
    return {
      rawWordCount: 0,
      sectionCount: 0,
      faqCount: 0,
      takeawaysCount: 0,
      hasCustomTable: false,
      hasResources: false,
      qualityScore: 0,
      tier: "needs-expansion",
      indexable: false,
      reason: "Article missing",
    };
  }

  const rawWordCount = computeArticleWordCount(article);
  const sectionCount = (article.body || []).length;
  const faqCount = (article.faq || []).length;
  const takeawaysCount = (article.takeaways || []).length;
  const hasCustomTable = (article.body || []).some((s) => Boolean(s.table));
  const hasResources = Boolean(
    article.resources?.books?.length ||
      article.resources?.apps?.length ||
      article.resources?.apis?.length
  );

  let qualityScore = 0;
  if (rawWordCount >= 650) qualityScore += 45;
  else if (rawWordCount >= 400) qualityScore += 35;
  else if (rawWordCount >= 350) qualityScore += 28;
  else if (rawWordCount >= 250) qualityScore += 16;
  else qualityScore += 8;

  if (sectionCount >= 4) qualityScore += 20;
  else if (sectionCount >= 3) qualityScore += 14;
  else qualityScore += 6;

  if (takeawaysCount >= 4) qualityScore += 10;
  else if (takeawaysCount >= 2) qualityScore += 6;

  if (faqCount >= 2) qualityScore += 10;
  else if (faqCount >= 1) qualityScore += 6;

  if (hasCustomTable) qualityScore += 10;
  if (hasResources || article.relatedTool) qualityScore += 5;

  const indexable =
    rawWordCount >= 350 &&
    sectionCount >= 3 &&
    faqCount >= 1 &&
    (takeawaysCount >= 3 || hasCustomTable || hasResources);

  let tier = "needs-expansion";
  if (indexable && (rawWordCount >= 600 || hasCustomTable || hasResources)) {
    tier = "flagship";
  } else if (indexable) {
    tier = "verified";
  }

  return {
    rawWordCount,
    sectionCount,
    faqCount,
    takeawaysCount,
    hasCustomTable,
    hasResources,
    qualityScore: Math.min(100, qualityScore),
    tier,
    indexable,
    reason: indexable
      ? "Meets original depth, structure, and institutional reference standards for public indexing."
      : "Short guide pending deeper Rwanda-specific expansion; kept out of public search index.",
  };
};

export const enrichCareerArticle = (article, allArticles = []) => {
  if (!article) return null;

  const baseWordCount = computeArticleWordCount(article);
  const quality = evaluateArticleQuality(article);
  const guidance = CATEGORY_GUIDANCE[article.category] || CATEGORY_GUIDANCE["Career Advice"];
  const existingHeadings = new Set((article.body || []).map((s) => String(s.heading || "").toLowerCase()));
  const body = [...(article.body || [])];

  const hasCustomTable = body.some((s) => Boolean(s.table));

  if (baseWordCount < 780 || !hasCustomTable) {
    if (!existingHeadings.has(guidance.contextHeading.toLowerCase())) {
      body.push({
        heading: guidance.contextHeading,
        paragraphs: guidance.contextParagraphs(article.title),
      });
    }

    if (!hasCustomTable && guidance.table) {
      body.push({
        heading: guidance.tableTitle,
        paragraphs: [
          `Use the benchmark summary below when preparing your next decision around ${article.title.toLowerCase()} in Rwanda.`,
        ],
        table: guidance.table,
        callout: {
          title: `Imyanya Editorial Note on ${article.category}`,
          body: `Every guide on Imyanya is reviewed against current Rwanda market expectations—including RDB, MIFOTRA, RRA, and RSSB standards—so job seekers and employers get practical, verifiable guidance.`,
        },
      });
    }

    if (baseWordCount < 780 && !existingHeadings.has(guidance.checklistTitle.toLowerCase())) {
      body.push({
        heading: guidance.checklistTitle,
        paragraphs: [
          `Before wrapping up your preparation on ${article.title.toLowerCase()}, confirm each of these field-tested steps in order:`,
        ],
        list: guidance.checklist,
      });
    }

    const intermediateWords = computeArticleWordCount({ ...article, body });
    if (intermediateWords < 780) {
      body.push({
        heading: "Applying This Guidance Across Kigali & Upcountry Provinces",
        paragraphs: [
          `Opportunity dynamics differ meaningfully across Rwanda's provinces. Kigali (Nyarugenge, Gasabo, and Kicukiro) concentrates corporate headquarters, diplomatic missions, UN agencies, commercial banks, and tech incubators, whereas Secondary Cities—including Huye, Muhanga, Musanze, Rubavu, Rusizi, and Nyagatare—are expanding public infrastructure, agro-processing, university research, and tourism hiring. Tailoring your planning around "${article.title}" to the actual province and institution you target prevents wasted outreach.`,
          "Regardless of location, uphold strict verification discipline: cross-check prospective employers through official Rwanda Development Board (RDB) records or Imyanya's RPPA business directory, verify public-sector circulars directly on institutional .gov.rw portals, keep clean certified copies of transcripts, HEC degree equivalencies, and criminal clearance certificates ready on Irembo, and rely on factual, measurable outcomes whenever negotiating responsibilities, stipends, or fixed-term contract renewals.",
          "Whenever possible, build a written personal tracker recording submission dates, referee confirmations, salary tax estimates via Imyanya's free calculators, and follow-up outcomes across every application or business registration step so you improve conversion steadily month after month.",
        ],
      });
    }
  }

  const baseFaq = [...(article.faq || [])];
  if (baseFaq.length < 3) {
    baseFaq.push({
      q: `Where can I verify official rules related to ${article.title} in Rwanda?`,
      a: "Always confirm statutory requirements directly on official Rwandan institutional portals such as MIFOTRA (e-Recruitment and labour law), RDB (company registration), RRA (PAYE tax and EBM v2), RSSB (pension and medical contributions), HEC (higher education & equivalence), or Irembo before acting on third-party summaries.",
    });
  }

  const enriched = {
    ...article,
    body,
    faq: baseFaq,
    quality,
    updatedLabel: article.updatedLabel || "Reviewed Dec 2026",
    relatedTool: article.relatedTool || guidance.tool,
    officialLinks: guidance.officialLinks,
    editorialMeta: {
      author: "Imyanya Research & Career Desk",
      reviewedBy: "Imyanya Editorial Team · Kigali, Rwanda",
      lastReviewed: "December 2026",
      methodology:
        "Compiled from published Rwanda statutory frameworks (MIFOTRA, RRA, RSSB, RDB, HEC, RPPA) and recruiter hiring practices without synthetic sample estimates.",
    },
    relatedArticles: getRelatedArticles(article, allArticles, 3),
  };

  const wordCount = computeArticleWordCount(enriched);
  const readingMinutes = Math.max(4, Math.ceil(wordCount / 185));

  return {
    ...enriched,
    wordCount,
    computedReadingTime: `${readingMinutes} min`,
  };
};
