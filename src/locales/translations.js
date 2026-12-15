export const SUPPORTED_LANGUAGES = [
  { code: "en", shortLabel: "EN", label: "English", flag: "🇬🇧" },
  { code: "rw", shortLabel: "RW", label: "Kinyarwanda", flag: "🇷🇼" },
  { code: "fr", shortLabel: "FR", label: "Français", flag: "🇫🇷" },
];

export const DEFAULT_LANGUAGE = "en";
export const LANGUAGE_STORAGE_KEY = "imyanya-lang-v1";

export const TRANSLATIONS = {
  en: {
    nav: {
      home: "Home",
      jobs: "Jobs",
      company: "Company",
      talent: "Give Directly",
      careerGuides: "Career Guides",
      resources: "Resources",
      makeCvCl: "Make CV & CL",
      paidServices: "Paid Packages & MoMo",
      aboutUs: "About Us",
      postJob: "Post a Job",
      login: "Login",
      register: "Register",
      logout: "Logout",
      lightMode: "Light mode",
      darkMode: "Dark mode",
      switchToDark: "Switch to dark mode",
      switchToLight: "Switch to light mode",
      language: "Language",
    },
    hero: {
      badge: "LIVE • RWANDA JOBS & OPPORTUNITIES",
      titlePrefix: "Find Jobs in Rwanda",
      titleHighlight: "— Imyanya y'akazi",
      subtitle:
        "Daily Kigali vacancies, NGO jobs, scholarships, internships & remote roles. Build a free CV, get alerts before deadlines — and apply in 1 click.",
      trending: "Trending:",
      trustFree: "100% Free",
      trustVerified: "Verified employers",
      trustDaily: "New jobs daily",
      joinFree: "Join free in 60s →",
    },
    home: {
      eyebrowEmployers: "Registered Businesses",
      titleEmployers: "Registered & Operating Businesses in Rwanda",
      urgentTitle: "Urgent Jobs in Rwanda",
      urgentSubtitle: "Employers hiring right now — apply before deadlines pass",
      eyebrowAllOpp: "All opportunities",
      titleAllOpp: "All Opportunities for Rwandans",
      viewAllOpp: "View all opportunities",
      eyebrowCareers: "Careers",
      titleCareers: "Popular Job Categories in Rwanda",
      eyebrowHow: "How it works",
      titleHow: "How Imyanya Works",
      browseJobs: "Browse Jobs in Rwanda",
      buildCv: "Build a Free CV",
      eyebrowAllJobs: "All jobs",
      titleLatestJobs: "Latest jobs in Rwanda",
      viewAllJobs: "View all jobs",
      recommendedTitle: "Recommended jobs for you",
      ctaBannerTitle: "Looking for a job or a registered business in Rwanda?",
      ctaBannerSubtitle:
        "Search active vacancies, scholarships, tenders, and verified employers operating across Rwanda with RRA TIN lookup.",
      exploreCompanies: "Find Registered Businesses",
      eyebrowCommunity: "Community",
      ratingsTitle: "User Ratings",
      ratingsSubtitle:
        "Real feedback from job seekers and employers using Imyanya across Rwanda.",
    },
    jobsPage: {
      breadcrumbHome: "Home",
      breadcrumbJobs: "Jobs in Rwanda",
      title: "Jobs & Opportunities in Rwanda",
      subtitle:
        "Browse direct Rwanda job vacancies alongside live auto-refreshed opportunities — scholarships, fellowships, grants, tenders, internships, and remote global roles open to Rwandans.",
      tabVacancies: "Jobs & Vacancies",
      vacanciesModeDesc:
        "Direct Rwanda employer vacancies with RWF salary, experience & contract filters",
      tabOpportunities: "All Opportunities",
      tabOpportunitiesSub: "Open-Source Live Feed",
      opportunitiesModeDesc:
        "Auto-discovered every 60s from open feeds — scholarships, grants, tenders & remote",
      readyTitle: "Ready to apply?",
      readySubAuth:
        "Browse jobs and apply through Imyanya or the official website when available.",
      readySubGuest:
        "Sign in to apply on Imyanya. You can also apply through the official website when available.",
      signInApply: "Sign in to apply",
      mapTitle: "Jobs & opportunities on the map",
      mapSubtitle:
        "Explore local roles across Rwanda and international opportunities pinned by capital. Click a pin to inspect.",
      mapVacanciesTitle: "Vacancies Pinned Across Rwanda",
      mapVacanciesSubtitle:
        "Click any green job pin to inspect direct employer openings across Kigali and every district.",
      mapOpportunitiesTitle: "Rwanda & Global Opportunities Map",
      mapOpportunitiesSubtitle:
        "Explore live open-source opportunities offering roles to Rwanda alongside international fellowships and scholarships pinned by capital.",
      suggestedJobs: "Suggested jobs",
    },
    opp: {
      all: "All opportunities",
      job: "Jobs in Rwanda",
      scholarship: "Scholarships",
      fellowship: "Fellowships & Exchanges",
      grant: "Grants & Funding",
      tender: "Tenders & RFPs",
      internship: "Internships",
      remote: "Remote Worldwide",
      scopeAll: "All locations",
      scopeRwanda: "In Rwanda",
      scopeRemote: "Remote / Online",
      scopeGlobal: "Abroad / International",
      searchPlaceholderCompact:
        "Search jobs, scholarships, grants, tenders, or remote roles...",
      searchPlaceholderFull:
        "Search roles, scholarships, grants, tenders...",
      livePipelineTitle: "Open-Source Rwanda Discovery Pipeline",
      livePipelineDesc:
        "Continuously discovers, verifies, updates, and publishes opportunities open to Rwandans from Greenhouse boards, RSS feeds, remote boards, and Rwanda official portals.",
      refreshAllSources: "Refresh all open sources",
      refreshFeeds: "Refresh feeds",
      refreshing: "Refreshing…",
      refresh: "Refresh",
      updating: "Updating…",
      loading:
        "Loading local Rwanda jobs, scholarships, fellowships, grants, tenders, internships, and remote roles…",
      subtitleCount:
        "{{count}} live opportunities from {{sources}} free public feeds and official Rwanda portals.",
      searchResults: "Open-source opportunity feed",
      opportunitiesCount: "{{count}} opportunities",
      sourcesConnected: "{{sources}} open sources active",
      noMatch: "No opportunities matched your filters",
      resetFilters: "Reset filters",
      categoriesTitle: "Opportunity categories",
      portalsTitle: "Official Rwanda portals",
      visitPortal: "Visit official portal",
      openOfficial: "Open official link",
      autoRefreshOn: "Auto-refresh ON (60s)",
      autoRefreshOff: "Auto-refresh paused",
      updatedAt: "Updated {{time}}",
      orgProfile: "Organisation profile",
      viewsLabel: "views",
    },
    nudge: {
      stickyHeadline: "Free account = 3× more interviews 🇷🇼",
      stickySubline: "Join free in 60 seconds — CV builder + alerts included.",
      signUpFree: "Sign up free",
      freeForever: "FREE FOREVER",
      headline: "Stop scrolling jobs. Start getting hired.",
      subline:
        "Create your free account in 60 seconds and apply faster than everyone else.",
      createAccount: "Create free account",
      haveAccount: "I already have an account",
      footerNote: "No fees • No spam • Unsubscribe anytime",
    },
    strip: {
      title: "Find jobs in Rwanda",
      placeholder: "Try “accountant Kigali”…",
      search: "Search",
      freshVacancies: "Fresh vacancies",
    },
    footer: {
      aboutImyanya: "About Imyanya",
      careerAdvice: "Career Advice Articles",
      contact: "Contact",
      faq: "FAQ",
      editorial: "Editorial Policy",
      correction: "Correction Policy",
      verification: "Verification Policy",
      terms: "Terms of Use",
      privacy: "Privacy Policy",
      forEmployers: "For Employers",
      postJob: "Post a Job",
      searchResumes: "Search Resumes",
      employerMgmt: "Employer Management",
      messages: "Messages",
      notifications: "Notifications",
      recruitmentHelp: "Recruitment help — Dukeneye gufashwa gushaka umukozi",
      forJobSeekers: "For Job Seekers",
      jobs: "Jobs",
      company: "Company",
      candidateMgmt: "Candidate Management",
      popularSearches: "Popular Searches",
      mobileApp: "Mobile App",
      connectWith: "Connect with Imyanya",
      followUs:
        "Follow us for daily jobs, CV tips, and interview advice — and tell a friend: good jobs deserve good sharing.",
    },
    pages: {
      companiesTitle: "Registered & Operating Businesses in Rwanda",
      careerToolsTitle: "Free Career Tools & CV Builders",
      careerAdviceTitle: "Rwanda Career Guides, PAYE & Employment Advice",
      careerAdviceSubtitle:
        "135+ original Rwanda career, MIFOTRA public-sector, RRA tax, scholarship, and salary benchmarks reviewed in Kigali.",
      aboutTitle: "About Imyanya",
      faqTitle: "Frequently Asked Questions",
      faqSubtitle:
        "Clear answers about applying for jobs in Rwanda, free CV & payroll tools, verification standards, and optional assistance.",
      contactTitle: "Contact Imyanya",
      contactSubtitle:
        "Reach our Kigali desk for job seeker support, employer onboarding, editorial corrections, or verification requests.",
    },
    community: {
      badge: "DIRECT JOBS COMMUNITY",
      title: "Get Direct Job Offers First on WhatsApp & Telegram",
      subtitle:
        "Don't miss urgent hires! Join our official WhatsApp group and Telegram channel for instant direct jobs, walk-in interviews, employer contacts, and verified opportunities across Rwanda.",
      whatsappBtn: "Join WhatsApp Group",
      telegramBtn: "Join Telegram Channel",
      copyInvite: "Copy invite link",
      copied: "Invite link copied!",
      benefit1: "Direct employer openings daily",
      benefit2: "Fast urgent & walk-in alerts",
      benefit3: "Free career & scholarship drops",
    },
    talent: {
      title: "Signed-Up Public Profiles & Talent Map",
      subtitle:
        "No degree needed — supports manpower, casual labor, drivers, cleaners, builders & trades alongside graduates. Browse and contact every public worker profile directly without signing in.",
      signUpBtn: "Sign up free to appear publicly",
      addManpowerBtn: "Add Manpower / No-Degree Profile",
      noDegreeOnlyLabel: "No Degree / Manpower Only",
      manageProfileBtn: "Update my profile",
      joinDirectBtn: "Direct Jobs WhatsApp & Telegram",
      resultsFound: "{{count}} public profiles",
      searchPlaceholder: "Search name, trade, manpower, skill, or district...",
      allCategories: "All categories",
      allDistricts: "All districts",
      allAvailability: "All availability",
      contactBtn: "Contact candidate",
      viewProfileBtn: "View full profile",
      locateOnMapBtn: "Show on map",
      whatsappDirect: "WhatsApp Direct",
      telegramDirect: "Telegram Direct",
      emailDirect: "Email Candidate",
      callDirect: "Call Candidate",
      callNow: "Call",
      mapTitle: "Public Workers & Manpower on the Rwanda Map",
      mapSubtitle:
        "Click any worker or candidate pin on the map to inspect their skills, trade, location, and contact details.",
      noMatch: "No public profiles matched your filters.",
      emptySignedUpTitle: "No degree or CV required — list your skills publicly",
      emptySignedUpSubtitle:
        "Post a 60-second Manpower / No-Degree profile with your phone or WhatsApp, or create a free job seeker account so employers across Rwanda can call you directly.",
    },
  },
  rw: {
    nav: {
      home: "Ahabanza",
      jobs: "Imyanya",
      company: "Ibigo",
      talent: "Give Directly",
      careerGuides: "Inama ku Mwuga",
      resources: "Ibindi bikoresho",
      makeCvCl: "Kora CV na CL",
      paidServices: "Serivisi Zishyurwa & MoMo",
      aboutUs: "Abo turi bo",
      postJob: "Tanga akazi",
      login: "Injira",
      register: "Iyandikishe",
      logout: "Sohoka",
      lightMode: "Urumuri",
      darkMode: "Umwijima",
      switchToDark: "Hindura ujye mu mwijima",
      switchToLight: "Hindura ujye mu rumuri",
      language: "Ururimi",
    },
    hero: {
      badge: "AKO KANYA • IMYANYA Y'AKAZI MU RWANDA",
      titlePrefix: "Shaka Akazi mu Rwanda",
      titleHighlight: "— Imyanya y'akazi",
      subtitle:
        "Imyanya y'akazi ya buri munsi i Kigali, mu miryango mpuzamahanga, buruse, imenyerezamwuga n'akazi ko kuri murandasi. Kora CV ku buntu kandi usabe mu kanya gato.",
      trending: "Bishakishwa cyane:",
      trustFree: "Ku buntu 100%",
      trustVerified: "Ibigo byagenzuwe",
      trustDaily: "Imyanya mishya buri munsi",
      joinFree: "Iyandikishe mu masegonda 60 →",
    },
    home: {
      eyebrowEmployers: "Ibigo Byemewe",
      titleEmployers: "Ibigo Byanditswe kandi Bikora mu Rwanda",
      urgentTitle: "Imyanya Yihutirwa mu Rwanda",
      urgentSubtitle: "Ibigo birashaka abakozi ubu — saba mbere y'uko itariki irangira",
      eyebrowAllOpp: "Amahirwe yose",
      titleAllOpp: "Amahirwe Yose ku Banyarwanda",
      viewAllOpp: "Reba amahirwe yose",
      eyebrowCareers: "Imirimo",
      titleCareers: "Ibyiciro by'Akazi Bikunzwe mu Rwanda",
      eyebrowHow: "Uko bikora",
      titleHow: "Uko Imyanya Ikora",
      browseJobs: "Shakisha Akazi mu Rwanda",
      buildCv: "Kora CV ku Buntu",
      eyebrowAllJobs: "Akazi kose",
      titleLatestJobs: "Imyanya Mishya y'Akazi mu Rwanda",
      viewAllJobs: "Reba imyanya yose",
      recommendedTitle: "Imyanya ikugenewe",
      ctaBannerTitle: "Urashaka akazi cyangwa ikigo cyanditswe gikora mu Rwanda?",
      ctaBannerSubtitle:
        "Shakisha imyanya y'akazi, buruse, amasoko ya Leta, n'ibigo bikora byagenzuwe mu Rwanda hamwe na TIN.",
      exploreCompanies: "Shaka Ibigo Bikora",
      eyebrowCommunity: "Abakoresha bacu",
      ratingsTitle: "Ibitekerezo by'Abakoresha",
      ratingsSubtitle:
        "Ubuhamya bw'abashaka akazi n'abakoresha bakoresha Imyanya hirya no hino mu Rwanda.",
    },
    jobsPage: {
      breadcrumbHome: "Ahabanza",
      breadcrumbJobs: "Imyanya y'akazi mu Rwanda",
      title: "Akazi n'Amahirwe Yose mu Rwanda",
      subtitle:
        "Reba imyanya y'akazi yagenzuwe mu Rwanda hamwe n'amahirwe avugururwa buri kanya — buruse, inkunga, amasoko ya Umucyo, imenyerezamwuga n'akazi ko kuri murandasi.",
      tabVacancies: "Imyanya y'Akazi",
      vacanciesModeDesc:
        "Akazi mu Rwanda hamwe n'ibyiciro by'umushahara muri RWF n'uburambe",
      tabOpportunities: "Amahirwe Yose",
      tabOpportunitiesSub: "Isoko ry'ubuntu buri 60s",
      opportunitiesModeDesc:
        "Bishakishwa buri masegonda 60 — buruse, inkunga, amasoko n'akazi ko kuri murandasi",
      readyTitle: "Witeguye gusaba akazi?",
      readySubAuth:
        "Hitamo umwanya ushaka maze usabe ukoresheje Imyanya cyangwa urubuga nyir'izina.",
      readySubGuest:
        "Injira muri konti yawe kugira ngo usabe kuri Imyanya cyangwa usabe ku rubuga nyir'izina.",
      signInApply: "Injira usabe akazi",
      mapTitle: "Akazi n'amahirwe ku ikarita",
      mapSubtitle:
        "Shakisha imyanya mu turere tw'u Rwanda ndetse n'amahirwe ari mu mijyi mikuru y'amahanga.",
      mapVacanciesTitle: "Imyanya y'Akazi ku Ikarita y'u Rwanda",
      mapVacanciesSubtitle:
        "Kanda ku ikimenyetso cy'akazi urebe imyanya iboneka i Kigali no mu tundi turere.",
      mapOpportunitiesTitle: "Ikarita y'Amahirwe mu Rwanda n'Isi",
      mapOpportunitiesSubtitle:
        "Reba amahirwe avuye ku masoko y'ubuntu atangwa mu Rwanda n'ayo mu mahanga.",
      suggestedJobs: "Imyanya yagufasha",
    },
    opp: {
      all: "Amahirwe yose",
      job: "Akazi mu Rwanda",
      scholarship: "Buruse zo kwiga",
      fellowship: "Amahugurwa & Fellowship",
      grant: "Inkunga z'imishinga",
      tender: "Amasoko & Tenders",
      internship: "Imenyerezamwuga",
      remote: "Akazi ko kuri murandasi",
      scopeAll: "Ahantu hose",
      scopeRwanda: "Mu Rwanda",
      scopeRemote: "Kuri murandasi / Remote",
      scopeGlobal: "Hanze / Mpuzamahanga",
      searchPlaceholderCompact:
        "Shaka akazi, buruse, inkunga, amasoko cyangwa akazi ka kure...",
      searchPlaceholderFull:
        "Shaka akazi, buruse, inkunga, amasoko...",
      livePipelineTitle: "Ishakisha ry'Amahirwe ku Masoko y'Ubuntu",
      livePipelineDesc:
        "Bishakisha, bikagenzura kandi bikavugurura amahirwe agenerwa abari mu Rwanda avuye kuri Greenhouse, RSS, Remote n'imbuga za Leta.",
      refreshAllSources: "Vugurura amasoko yose",
      refreshFeeds: "Vugurura amakuru",
      refreshing: "Birimo kuvugururwa…",
      refresh: "Vugurura",
      updating: "Birimo…",
      loading:
        "Turimo gushakisha akazi mu Rwanda, buruse, amahugurwa, inkunga, amasoko n'akazi ko kuri murandasi…",
      subtitleCount:
        "Amahirwe {{count}} aboneka ako kanya avuye ku masoko {{sources}} y'ubuntu n'imbuga zemewe mu Rwanda.",
      searchResults: "Amahirwe avuye ku masoko y'ubuntu",
      opportunitiesCount: "amahirwe {{count}}",
      sourcesConnected: "Amasoko {{sources}} y'ubuntu arahujwe",
      noMatch: "Nta mahirwe ahuye n'ibyo washatse yabonetse",
      resetFilters: "Subira ku mimerere ya mbere",
      categoriesTitle: "Ibyiciro by'amahirwe",
      portalsTitle: "Imbuga zemewe mu Rwanda",
      visitPortal: "Sura urubuga rwemewe",
      openOfficial: "Fungura urubuga nyir'izina",
      autoRefreshOn: "Kuvugurura buri 60s",
      autoRefreshOff: "Kuvugurura byahagaze",
      updatedAt: "Byavuguruwe {{time}}",
      orgProfile: "Umwirondoro w'ikigo",
      viewsLabel: "inshuro yasuwe",
    },
    nudge: {
      stickyHeadline: "Konti y'ubuntu = amahirwe 3× yo guhamagarwa 🇷🇼",
      stickySubline: "Iyandikishe mu masegonda 60 — harimo gukora CV n'integuza.",
      signUpFree: "Iyandikishe ku buntu",
      freeForever: "KU BUNTU ITEKA",
      headline: "Reka gukomeza gushakisha gusa. Tangira kubona akazi.",
      subline:
        "Fungura konti ku buntu mu masegonda 60 usabe akazi vuba kurusha abandi.",
      createAccount: "Fungura konti ku buntu",
      haveAccount: "Nsanganywe konti",
      footerNote: "Nta kiguzi • Nta ubutumwa budakenewe • Wava mo igihe icyo ari cyo cyose",
    },
    strip: {
      title: "Shaka akazi mu Rwanda",
      placeholder: "Gerageza “accountant Kigali”…",
      search: "Shaka",
      freshVacancies: "Imyanya mishya",
    },
    footer: {
      aboutImyanya: "Abo turi bo (Imyanya)",
      careerAdvice: "Inyandiko z'inama ku mwuga",
      contact: "Twandikire",
      faq: "Ibibazo bibazwa kenshi",
      editorial: "Amahame y'imyandikire",
      correction: "Politiki yo gukosora",
      verification: "Politiki y'igenzura",
      terms: "Amabwiriza yo gukoresha",
      privacy: "Politiki y'ibanga",
      forEmployers: "Ku Bakoresha",
      postJob: "Tanga akazi",
      searchResumes: "Shaka ama-CV",
      employerMgmt: "Gucunga abakoresha",
      messages: "Ubutumwa",
      notifications: "Imenyesha",
      recruitmentHelp: "Dukeneye gufashwa gushaka umukozi",
      forJobSeekers: "Ku Bashaka Akazi",
      jobs: "Imyanya",
      company: "Ibigo",
      candidateMgmt: "Konti y'ushaka akazi",
      popularSearches: "Ibishakishwa cyane",
      mobileApp: "Porogaramu ya Telefone",
      connectWith: "Huza natwe kuri Imyanya",
      followUs:
        "Dukurikire kugira ngo ubone akazi ka buri munsi, inama za CV n'ibizamini by'akazi.",
    },
    pages: {
      companiesTitle: "Ibigo Byanditswe kandi Bikora mu Rwanda",
      careerToolsTitle: "Ibikoresho byo Gukora CV ku Buntu",
      careerAdviceTitle: "Inyandiko n'Inama ku Mwuga n'Imishahara mu Rwanda",
      careerAdviceSubtitle:
        "Inyandiko 135+ ziteguwe mu Rwanda ku mikorere ya MIFOTRA, imisoro ya RRA, RSSB, amakuru y'imishahara n'inama ku mwuga.",
      aboutTitle: "Ibyerekeye Imyanya",
      faqTitle: "Ibibazo Bikunze Kubazwa",
      faqSubtitle:
        "Ibisubizo birambuye ku buryo bwo gusaba akazi mu Rwanda, ibikoresho bya CV ku buntu, n'ubundi bufasha.",
      contactTitle: "Twandikire kuri Imyanya",
      contactSubtitle:
        "Twandikire ku bufasha bw'abashaka akazi, abakoresha, ubugenzuzi bw'imyandikire, cyangwa igenzura.",
    },
    community: {
      badge: "AMAKURU Y'AKAZI AKO KANYA",
      title: "Injira muri WhatsApp na Telegram Ubone Akazi Ako Kanya",
      subtitle:
        "Ntucikwe n'akazi kihutirwa! Injira mu itsinda ryacu rya WhatsApp na shene ya Telegram kugira ngo ubone akazi ako kanya, ibizamini, na nimero z'abakoresha mu Rwanda hose.",
      whatsappBtn: "Injira muri WhatsApp",
      telegramBtn: "Injira kuri Telegram",
      copyInvite: "Koporora link",
      copied: "Link yakoporowe!",
      benefit1: "Akazi gashya buri munsi",
      benefit2: "Amakuru y'imyanya yihutirwa",
      benefit3: "Buruse n'inama z'akazi ku buntu",
    },
    talent: {
      title: "Umwirondoro w'Abakozi n'Ikarita ya Give Directly",
      subtitle:
        "Ntibisaba dipolome — bifasha abakozi b'amaboko (manpower), abashoferi, abasukura, abubatsi, abazamu n'abandi badafite dipolome hamwe n'abize. Vugisha buri mukozi ako kanya.",
      signUpBtn: "Iyandikishe ku buntu ugaragare hano",
      addManpowerBtn: "Shyiraho Umwuga / Nta Dipolome",
      noDegreeOnlyLabel: "Nta Dipolome / Manpower Gusa",
      manageProfileBtn: "Vugurura umwirondoro wanjye",
      joinDirectBtn: "Akazi Ako Kanya (WhatsApp & Telegram)",
      resultsFound: "Abakozi {{count}}",
      searchPlaceholder: "Shaka izina, umwuga, manpower cyangwa akarere...",
      allCategories: "Ibyiciro byose",
      allDistricts: "Uturere twose",
      allAvailability: "Igihe cyose",
      contactBtn: "Vugisha uwaka akazi",
      viewProfileBtn: "Reba umwirondoro wose",
      locateOnMapBtn: "Erekana ku ikarita",
      whatsappDirect: "WhatsApp Ako Kanya",
      telegramDirect: "Telegram Ako Kanya",
      emailDirect: "Ohereza Email",
      callDirect: "Hamagara",
      callNow: "Hamagara",
      mapTitle: "Abakozi ku Ikarita y'u Rwanda",
      mapSubtitle:
        "Kanda ku ikimenyetso cy'umukozi ku ikarita urebe ubumenyi bwe n'akarere arimo.",
      noMatch: "Nta mwirondoro uhuye n'ibyo washatse wabonetse.",
      emptySignedUpTitle: "Ntibisaba dipolome cyangwa CV — garagaza icyo ushoboye",
      emptySignedUpSubtitle:
        "Shyiraho umwirondoro wa Manpower / Nta Dipolome mu masegonda 60 ukoresheje telefone yawe, cyangwa ufungure konti kugira ngo abakoresha baguhamagare ako kanya.",
    },
  },
  fr: {
    nav: {
      home: "Accueil",
      jobs: "Emplois",
      company: "Entreprises",
      talent: "Give Directly",
      careerGuides: "Guides Carrière",
      resources: "Ressources",
      makeCvCl: "Créer CV & LM",
      paidServices: "Forfaits Payants & MoMo",
      aboutUs: "À propos",
      postJob: "Publier un emploi",
      login: "Connexion",
      register: "Inscription",
      logout: "Déconnexion",
      lightMode: "Mode clair",
      darkMode: "Mode sombre",
      switchToDark: "Passer en mode sombre",
      switchToLight: "Passer en mode clair",
      language: "Langue",
    },
    hero: {
      badge: "EN DIRECT • OFFRES D'EMPLOI AU RWANDA",
      titlePrefix: "Trouvez un emploi au Rwanda",
      titleHighlight: "— Imyanya y'akazi",
      subtitle:
        "Offres quotidiennes à Kigali, emplois ONG, bourses, stages et télétravail. Créez votre CV gratuitement, recevez des alertes et postulez en 1 clic.",
      trending: "Tendances :",
      trustFree: "100% Gratuit",
      trustVerified: "Employeurs vérifiés",
      trustDaily: "Nouvelles offres chaque jour",
      joinFree: "Rejoindre en 60s →",
    },
    home: {
      eyebrowEmployers: "Employeurs",
      titleEmployers: "Découvrir toutes les entreprises",
      urgentTitle: "Emplois urgents au Rwanda",
      urgentSubtitle:
        "Entreprises qui recrutent maintenant — postulez avant la date limite",
      eyebrowAllOpp: "Toutes les opportunités",
      titleAllOpp: "Toutes les opportunités pour les Rwandais",
      viewAllOpp: "Voir toutes les opportunités",
      eyebrowCareers: "Métiers",
      titleCareers: "Catégories populaires au Rwanda",
      eyebrowHow: "Comment ça marche",
      titleHow: "Comment fonctionne Imyanya",
      browseJobs: "Parcourir les emplois au Rwanda",
      buildCv: "Créer un CV gratuit",
      eyebrowAllJobs: "Tous les emplois",
      titleLatestJobs: "Dernières offres au Rwanda",
      viewAllJobs: "Voir toutes les offres",
      recommendedTitle: "Emplois recommandés pour vous",
      ctaBannerTitle: "Vous cherchez un emploi ou une entreprise enregistrée au Rwanda ?",
      ctaBannerSubtitle:
        "Explorez emplois, bourses, marchés publics et entreprises enregistrées actives au Rwanda avec recherche TIN.",
      exploreCompanies: "Trouver des Entreprises",
      eyebrowCommunity: "Communauté",
      ratingsTitle: "Avis des utilisateurs",
      ratingsSubtitle:
        "Retours réels des candidats et recruteurs utilisant Imyanya au Rwanda.",
    },
    jobsPage: {
      breadcrumbHome: "Accueil",
      breadcrumbJobs: "Emplois au Rwanda",
      title: "Emplois & Opportunités au Rwanda",
      subtitle:
        "Parcourez les offres vérifiées au Rwanda ainsi que les opportunités actualisées en continu — bourses, subventions, marchés publics, stages et postes en télétravail.",
      tabVacancies: "Emplois & Offres",
      vacanciesModeDesc:
        "Offres locales vérifiées avec filtres salaire RWF, expérience et contrat",
      tabOpportunities: "Toutes les opportunités",
      tabOpportunitiesSub: "Flux open-source 60s",
      opportunitiesModeDesc:
        "Découverte automatique — bourses, subventions, appels d'offres et télétravail",
      readyTitle: "Prêt à postuler ?",
      readySubAuth:
        "Consultez les offres et postulez sur Imyanya ou via le site officiel.",
      readySubGuest:
        "Connectez-vous pour postuler sur Imyanya ou accédez directement au portail officiel.",
      signInApply: "Se connecter pour postuler",
      mapTitle: "Emplois et opportunités sur la carte",
      mapSubtitle:
        "Explorez les postes au Rwanda et les opportunités internationales épinglées par capitale.",
      mapVacanciesTitle: "Postes ouverts au Rwanda sur la carte",
      mapVacanciesSubtitle:
        "Cliquez sur une épingle verte pour consulter les offres locales à Kigali et dans chaque district.",
      mapOpportunitiesTitle: "Carte des opportunités Rwanda & Monde",
      mapOpportunitiesSubtitle:
        "Explorez les flux open-source offrant des opportunités au Rwanda et à l'international.",
      suggestedJobs: "Emplois suggérés",
    },
    opp: {
      all: "Toutes les opportunités",
      job: "Emplois au Rwanda",
      scholarship: "Bourses d'études",
      fellowship: "Bourses & Échanges",
      grant: "Subventions & Fonds",
      tender: "Appels d'offres",
      internship: "Stages",
      remote: "Télétravail mondial",
      scopeAll: "Tous les lieux",
      scopeRwanda: "Au Rwanda",
      scopeRemote: "Télétravail / En ligne",
      scopeGlobal: "À l'étranger / International",
      searchPlaceholderCompact:
        "Rechercher emplois, bourses, subventions, marchés ou télétravail...",
      searchPlaceholderFull:
        "Rechercher offres, bourses, subventions...",
      livePipelineTitle: "Découverte Open-Source pour le Rwanda",
      livePipelineDesc:
        "Découvre, vérifie, met à jour et publie automatiquement les opportunités ouvertes au Rwanda depuis Greenhouse, flux RSS, télétravail et portails officiels.",
      refreshAllSources: "Actualiser toutes les sources",
      refreshFeeds: "Actualiser les flux",
      refreshing: "Actualisation…",
      refresh: "Actualiser",
      updating: "Mise à jour…",
      loading:
        "Chargement des emplois au Rwanda, bourses, subventions, appels d'offres, stages et télétravail…",
      subtitleCount:
        "{{count}} opportunités actives issues de {{sources}} sources publiques gratuites et portails rwandais officiels.",
      searchResults: "Flux d'opportunités open-source",
      opportunitiesCount: "{{count}} opportunités",
      sourcesConnected: "{{sources}} sources ouvertes actives",
      noMatch: "Aucune opportunité ne correspond à vos filtres",
      resetFilters: "Réinitialiser les filtres",
      categoriesTitle: "Catégories d'opportunités",
      portalsTitle: "Portails officiels du Rwanda",
      visitPortal: "Visiter le portail officiel",
      openOfficial: "Ouvrir le lien officiel",
      autoRefreshOn: "Actualisation auto (60s)",
      autoRefreshOff: "Actualisation en pause",
      updatedAt: "Mis à jour {{time}}",
      orgProfile: "Profil de l'organisation",
      viewsLabel: "vues",
    },
    nudge: {
      stickyHeadline: "Compte gratuit = 3× plus d'entretiens 🇷🇼",
      stickySubline: "Inscription en 60s — créateur de CV + alertes inclus.",
      signUpFree: "S'inscrire gratuitement",
      freeForever: "GRATUIT À VIE",
      headline: "Ne cherchez plus au hasard. Décrochez un poste.",
      subline:
        "Créez votre compte gratuit en 60 secondes et postulez avant tout le monde.",
      createAccount: "Créer un compte gratuit",
      haveAccount: "J'ai déjà un compte",
      footerNote: "Sans frais • Sans spam • Désinscription à tout moment",
    },
    strip: {
      title: "Trouver un emploi au Rwanda",
      placeholder: "Ex. “comptable Kigali”…",
      search: "Rechercher",
      freshVacancies: "Offres récentes",
    },
    footer: {
      aboutImyanya: "À propos d'Imyanya",
      careerAdvice: "Articles & Conseils carrière",
      contact: "Contact",
      faq: "FAQ",
      editorial: "Politique éditoriale",
      correction: "Politique de correction",
      verification: "Politique de vérification",
      terms: "Conditions d'utilisation",
      privacy: "Politique de confidentialité",
      forEmployers: "Pour les employeurs",
      postJob: "Publier une offre",
      searchResumes: "Rechercher des CV",
      employerMgmt: "Espace recruteur",
      messages: "Messages",
      notifications: "Notifications",
      recruitmentHelp: "Aide au recrutement — Dukeneye gufashwa gushaka umukozi",
      forJobSeekers: "Pour les candidats",
      jobs: "Emplois",
      company: "Entreprises",
      candidateMgmt: "Espace candidat",
      popularSearches: "Recherches populaires",
      mobileApp: "Application mobile",
      connectWith: "Suivre Imyanya",
      followUs:
        "Suivez-nous pour les offres quotidiennes, conseils CV et préparation d'entretiens.",
    },
    pages: {
      companiesTitle: "Entreprises Enregistrées et Actives au Rwanda",
      careerToolsTitle: "Outils de carrière & Créateur de CV gratuit",
      careerAdviceTitle: "Guides Carrière, Salaires & Fiscalité au Rwanda",
      careerAdviceSubtitle:
        "Plus de 135 guides originaux sur les recrutements MIFOTRA, la fiscalité RRA, la RSSB, les CV et le marché du travail au Rwanda.",
      aboutTitle: "À propos d'Imyanya",
      faqTitle: "Foire aux questions",
      faqSubtitle:
        "Réponses claires sur la recherche d'emploi au Rwanda, nos outils gratuits de CV et calcul de salaire net, et la vérification des annonces.",
      contactTitle: "Contacter Imyanya",
      contactSubtitle:
        "Contactez notre équipe à Kigali pour l'assistance candidats, l'espace employeurs, les corrections éditoriales ou la vérification.",
    },
    community: {
      badge: "OFFRES DIRECTES EN TEMPS RÉEL",
      title: "Recevez nos offres directes sur WhatsApp & Telegram",
      subtitle:
        "Ne ratez aucun recrutement urgent ! Rejoignez notre groupe WhatsApp et notre canal Telegram pour recevoir des offres directes, entretiens sans rendez-vous et opportunités vérifiées au Rwanda.",
      whatsappBtn: "Rejoindre WhatsApp",
      telegramBtn: "Rejoindre Telegram",
      copyInvite: "Copier le lien",
      copied: "Lien copié !",
      benefit1: "Offres directes chaque jour",
      benefit2: "Alertes urgentes rapides",
      benefit3: "Bourses et conseils gratuits",
    },
    talent: {
      title: "Profils Publics & Carte Give Directly",
      subtitle:
        "Aucun diplôme requis — ouvert aux manœuvres, travailleurs journaliers, chauffeurs, agents d'entretien, maçons et métiers manuels ainsi qu'aux diplômés. Contact direct sans connexion.",
      signUpBtn: "S'inscrire gratuitement pour apparaître ici",
      addManpowerBtn: "Ajouter Profil Manœuvre / Sans Diplôme",
      noDegreeOnlyLabel: "Sans Diplôme / Manœuvre Seulement",
      manageProfileBtn: "Mettre à jour mon profil",
      joinDirectBtn: "Emplois directs WhatsApp & Telegram",
      resultsFound: "{{count}} profils publics",
      searchPlaceholder: "Rechercher nom, métier, manœuvre, compétence ou district...",
      allCategories: "Toutes catégories",
      allDistricts: "Tous les districts",
      allAvailability: "Toute disponibilité",
      contactBtn: "Contacter le candidat",
      viewProfileBtn: "Voir le profil complet",
      locateOnMapBtn: "Voir sur la carte",
      whatsappDirect: "WhatsApp Direct",
      telegramDirect: "Telegram Direct",
      emailDirect: "Envoyer un e-mail",
      callDirect: "Appeler",
      callNow: "Appeler",
      mapTitle: "Travailleurs & Manœuvres sur la Carte du Rwanda",
      mapSubtitle:
        "Cliquez sur une épingle sur la carte pour consulter ses compétences, son métier et le contacter directement.",
      noMatch: "Aucun profil public ne correspond à vos filtres.",
      emptySignedUpTitle: "Aucun diplôme ni CV requis — publiez votre savoir-faire",
      emptySignedUpSubtitle:
        "Publiez un profil Manœuvre / Sans Diplôme en 60 secondes avec votre numéro de téléphone, ou créez un compte gratuit pour recevoir des appels d'employeurs au Rwanda.",
    },
  },
};

const getByPath = (obj, path) => {
  if (!obj || !path) return undefined;
  return String(path)
    .split(".")
    .reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
};

export const normalizeLanguage = (lang) => {
  const code = String(lang || "").trim().toLowerCase();
  if (SUPPORTED_LANGUAGES.some((item) => item.code === code)) {
    return code;
  }
  return DEFAULT_LANGUAGE;
};

export const translate = (lang, key, vars = {}) => {
  const normalized = normalizeLanguage(lang);
  const template =
    getByPath(TRANSLATIONS[normalized], key) ??
    getByPath(TRANSLATIONS[DEFAULT_LANGUAGE], key);

  if (typeof template !== "string") {
    return key;
  }

  return template.replace(/\{\{(\w+)\}\}/g, (_, token) =>
    vars[token] !== undefined && vars[token] !== null ? String(vars[token]) : ""
  );
};
