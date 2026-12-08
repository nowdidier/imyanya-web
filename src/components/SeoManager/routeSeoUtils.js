import careerArticles from "../../data/rwandaCareerArticles";
import { getToolBySlug } from "../../data/content/tools";
import { buildJobDetailSeo } from "./jobSeoUtils";
import { buildCompanyDetailSeo } from "./companySeoUtils";
import { SEED_LAND_PLOTS } from "../../utils/ibibanzaUtils";
import { SEED_TICKET_EVENTS } from "../../utils/ticketsUtils";
import { ALL_PAID_PACKAGES } from "../../utils/paidPackagesUtils";

export const MAIN_ORIGIN = "https://imyanya.rw";
export const EMPLOYER_ORIGIN = "https://employers.imyanya.rw";
export const SHARE_IMAGE = `${MAIN_ORIGIN}/logo512.png`;

export const MAIN_DEFAULT_SEO = {
  title: "Imyanya | Jobs in Rwanda & Registered Businesses",
  description:
    "Jobs in Rwanda, Kigali vacancies, NGO roles, no-degree manpower & 4,839 RPPA registered Rwanda businesses. Free CV builder & instant apply on Imyanya.",
  keywords:
    "jobs in Rwanda, registered businesses in Rwanda, ibibanza Rwanda, plots for sale Rwanda, RPPA companies Rwanda, RRA TIN lookup Rwanda, Rwanda opportunities, Kigali jobs, no degree jobs Rwanda, manpower Rwanda, imyanya, free CV builder",
};

export const EMPLOYER_DEFAULT_SEO = {
  title: "Post Jobs in Rwanda | Hire by Category, City & Role | Imyanya",
  description:
    "Employers in Rwanda can post jobs, manage applications, search candidate profiles, and recruit qualified talent across Kigali and the rest of Rwanda with Imyanya.",
  keywords:
    "post jobs in Rwanda, recruitment Rwanda, hire in Rwanda, employers Rwanda, candidate search Rwanda, Kigali recruitment, talent hiring Rwanda",
};

export const AUTH_PATH_PREFIXES = [
  "/dang-nhap",
  "/dang-ky",
  "/quen-mat-khau",
  "/cap-nhat-mat-khau",
  "/email-verification-required",
];

export const PRIVATE_PATH_PREFIXES = [
  "/bang-dieu-khien",
  "/ho-so",
  "/ho-so-tung-buoc",
  "/ho-so-dinh-kem",
  "/viec-lam-cua-toi",
  "/cong-ty-cua-toi",
  "/thong-bao",
  "/tai-khoan",
  "/ket-noi-voi-nha-tuyen-dung",
];

export const SEO_BY_PATH = {
  "/": MAIN_DEFAULT_SEO,
  "/viec-lam": {
    title: "Jobs in Rwanda | Kigali Jobs and Vacancies | Imyanya",
    description:
      "Search verified jobs & opportunities in Rwanda by category — Kigali jobs, NGO vacancies, internships, remote jobs & full-time roles. Free apply.",
    canonicalPath: "/jobs-in-rwanda",
  },
  "/jobs": {
    title: "Jobs in Rwanda | Kigali Jobs and Vacancies | Imyanya",
    description:
      "Search verified jobs & opportunities in Rwanda by category — Kigali jobs, NGO vacancies, internships, remote jobs & full-time roles. Free apply.",
    canonicalPath: "/jobs-in-rwanda",
  },
  "/jobs-in-rwanda": {
    title: "Jobs in Rwanda | Kigali Jobs, NGO Vacancies & Internships | Imyanya",
    description:
      "Search current jobs & opportunities in Rwanda: Kigali jobs, NGO vacancies, internships, remote & full-time roles. New vacancies daily. Apply free.",
  },
  "/job-vacancies-rwanda": {
    title: "Job Vacancies in Rwanda | Imyanya",
    description:
      "Browse verified job vacancies in Rwanda from trusted employers. Kigali & nationwide roles — apply free to opportunities matching your skills.",
    canonicalPath: "/jobs-in-rwanda",
  },
  "/kigali-jobs": {
    title: "Kigali Jobs & Rwanda Vacancies | Imyanya",
    description:
      "Find Kigali jobs and vacancies across Rwanda from companies, NGOs & government hiring now. Daily updates, free CV builder, 1-click apply.",
    canonicalPath: "/jobs-in-rwanda",
  },
  "/opportunities": {
    title: "Rwanda Jobs, Fellowships, Grants & Tenders | Imyanya",
    description:
      "Browse open-source Rwanda jobs, MIFOTRA public service portals, fellowships, scholarships, grants, and remote opportunities synced live on Imyanya.",
  },
  "/opportunities-rwanda": {
    title: "Rwanda Jobs, Fellowships, Grants & Tenders | Imyanya",
    description:
      "Browse open-source Rwanda jobs, MIFOTRA public service portals, fellowships, scholarships, grants, and remote opportunities synced live on Imyanya.",
    canonicalPath: "/opportunities",
  },
  "/cong-ty": {
    title: "Registered Businesses & Companies Hiring in Rwanda | Imyanya",
    description:
      "Find verified, operating & RPPA-registered businesses in Rwanda (4,839 TINs), explore employer maps, active vacancies, and RDB verification links on Imyanya.",
    canonicalPath: "/companies",
  },
  "/companies": {
    title: "Registered Businesses & Companies Hiring in Rwanda | Imyanya",
    description:
      "Find verified, operating & RPPA-registered businesses in Rwanda (4,839 TINs), explore employer maps, active vacancies, and RDB verification links on Imyanya.",
    keywords:
      "registered businesses in Rwanda, companies in Rwanda, RPPA Category F contractors, RRA TIN lookup Rwanda, RDB company search, employers hiring Rwanda",
  },
  "/employers": {
    title: "Registered Businesses & Employers in Rwanda | Imyanya",
    description:
      "Find registered businesses and employers operating in Rwanda, search 4,839 RPPA TINs, view company profiles, and explore active job openings on Imyanya.",
    canonicalPath: "/companies",
  },
  "/ibibanza": {
    title: "Imyanya y'Ibibanza — Plots, Satellite Map & Zoning in Rwanda | Imyanya",
    description:
      "Imyanya y'ibibanza: spot UPI land plots on street & satellite maps, filter Kigali zoning, compare RWF/m², estimate mortgages, or bid commission-protected.",
    keywords:
      "imyanya y'ibibanza, ibibanza Rwanda, plots for sale Kigali, land for sale Rwanda, Kigali master plan zoning, UPI check Rwanda, Bugesera plots, Rwanda mortgage calculator, real estate commission Rwanda",
  },
  "/plots-for-sale": {
    title: "Imyanya y'Ibibanza — Plots, Satellite Map & Zoning in Rwanda | Imyanya",
    description:
      "Imyanya y'ibibanza: spot UPI land plots on street & satellite maps, filter Kigali zoning, compare RWF/m², estimate mortgages, or bid commission-protected.",
    keywords:
      "imyanya y'ibibanza, ibibanza Rwanda, plots for sale Kigali, land for sale Rwanda, UPI check Rwanda, commercial plots Rwanda",
    canonicalPath: "/ibibanza",
  },
  "/land-for-sale-rwanda": {
    title: "Imyanya y'Ibibanza — Plots, Satellite Map & Zoning in Rwanda | Imyanya",
    description:
      "Imyanya y'ibibanza: spot UPI land plots on street & satellite maps, filter Kigali zoning, compare RWF/m², estimate mortgages, or bid commission-protected.",
    keywords:
      "imyanya y'ibibanza, land for sale Rwanda, plots Kigali, ibibanza Rwanda, Bugesera land, UPI land verification Rwanda",
    canonicalPath: "/ibibanza",
  },
  "/tickets": {
    title: "Imyanya Tickets — Events, Concerts, Sports & Digital QR Passes in Rwanda | Imyanya",
    description:
      "Book Rwanda events, BK Arena concerts, summits & expos with tiered VIP passes, MoMo Pay 156833 checkout, QR gate check-in, or host events with 0 RWF upfront.",
    keywords:
      "tickets.imyanya.rw, Imyanya Tickets, events in Rwanda, Kigali concerts tickets, BK Arena tickets, KCC conference passes, Rwanda QR tickets, host event Rwanda",
  },
  "/events": {
    title: "Imyanya Tickets — Events, Concerts, Sports & Digital QR Passes in Rwanda | Imyanya",
    description:
      "Book Rwanda events, BK Arena concerts, summits & expos with tiered VIP passes, MoMo Pay 156833 checkout, QR gate check-in, or host events with 0 RWF upfront.",
    canonicalPath: "/tickets",
  },
  "/imyanya-tickets": {
    title: "Imyanya Tickets — Events, Concerts, Sports & Digital QR Passes in Rwanda | Imyanya",
    description:
      "Book Rwanda events, BK Arena concerts, summits & expos with tiered VIP passes, MoMo Pay 156833 checkout, QR gate check-in, or host events with 0 RWF upfront.",
    canonicalPath: "/tickets",
  },
  "/tickets-rwanda": {
    title: "Imyanya Tickets — Events, Concerts, Sports & Digital QR Passes in Rwanda | Imyanya",
    description:
      "Book Rwanda events, BK Arena concerts, summits & expos with tiered VIP passes, MoMo Pay 156833 checkout, QR gate check-in, or host events with 0 RWF upfront.",
    canonicalPath: "/tickets",
  },
  "/paid-services": {
    title: "Paid Services & Commission Packages | Imyanya",
    description:
      "Transparent MoMo Pay 156833 pricing for Help to Apply (1,000–3,000 RWF), Employer Hiring Shortlists, Ibibanza Commission Mandates & Manpower Boosts.",
    keywords:
      "Imyanya paid services, MoMo Pay 156833 Rwanda, help to apply Rwanda, recruitment packages Kigali, ibibanza commission Rwanda, manpower spotlight",
  },
  "/packages": {
    title: "Paid Services & Commission Packages | Imyanya",
    description:
      "Transparent MoMo Pay 156833 pricing for Help to Apply (1,000–3,000 RWF), Employer Hiring Shortlists, Ibibanza Commission Mandates & Manpower Boosts.",
    canonicalPath: "/paid-services",
  },
  "/services-packages": {
    title: "Paid Services & Commission Packages | Imyanya",
    description:
      "Transparent MoMo Pay 156833 pricing for Help to Apply (1,000–3,000 RWF), Employer Hiring Shortlists, Ibibanza Commission Mandates & Manpower Boosts.",
    canonicalPath: "/paid-services",
  },
  "/talent": {
    title: "Rwanda Talent, Manpower & No-Degree Job Seekers | Imyanya",
    description:
      "Browse Rwanda candidate profiles, manpower, hospitality, drivers & no-degree workers on the live district map and contact talent directly on Imyanya.",
  },
  "/public-profiles": {
    title: "Public Candidate Profiles & Talent Map in Rwanda | Imyanya",
    description:
      "Browse public job-seeker profiles across Rwanda, click candidate pins on the map, and contact available talent directly via WhatsApp, Telegram, or email.",
    canonicalPath: "/talent",
  },
  "/candidates": {
    title: "Public Candidate Profiles & Talent Map in Rwanda | Imyanya",
    description:
      "Browse public job-seeker profiles across Rwanda, click candidate pins on the map, and contact available talent directly via WhatsApp, Telegram, or email.",
    canonicalPath: "/talent",
  },
  "/viec-lam-theo-nganh-nghe": {
    title: "Jobs by Career in Rwanda | Imyanya",
    description:
      "Browse Rwanda jobs by career field including technology, finance, operations, sales, education, and more.",
    canonicalPath: "/jobs-by-career",
  },
  "/jobs-by-career": {
    title: "Jobs by Career in Rwanda | Imyanya",
    description:
      "Browse Rwanda jobs by career field including technology, finance, operations, sales, education, and more.",
  },
  "/viec-lam-theo-tinh-thanh": {
    title: "Jobs by Location in Rwanda | Imyanya",
    description:
      "Search jobs by location in Rwanda, including Kigali and opportunities across every province.",
    canonicalPath: "/jobs-by-location",
  },
  "/jobs-by-location": {
    title: "Jobs by Location in Rwanda | Imyanya",
    description:
      "Search jobs by location in Rwanda, including Kigali and opportunities across every province.",
  },
  "/viec-lam-theo-hinh-thuc-lam-viec": {
    title: "Full-time, Part-time and Remote Jobs in Rwanda | Imyanya",
    description:
      "Browse Rwanda jobs by work type, including full-time jobs, part-time roles, internships, and remote work.",
    canonicalPath: "/jobs-by-type",
  },
  "/jobs-by-type": {
    title: "Full-time, Part-time and Remote Jobs in Rwanda | Imyanya",
    description:
      "Browse Rwanda jobs by work type, including full-time jobs, part-time roles, internships, and remote work.",
  },
  "/rwanda-career-advice": {
    title: "Career Advice Rwanda | CVs, Interviews & Salary Guides | Imyanya",
    description:
      "Original career advice articles for Rwandan job seekers, covering CV writing, interview preparation, salary negotiation, cost of living, and remote work.",
  },
  "/career-advice": {
    title: "Career Advice Rwanda | CVs, Interviews & Salary Guides | Imyanya",
    description:
      "Original career advice articles for Rwandan job seekers, covering CV writing, interview preparation, salary negotiation, cost of living, and remote work.",
    canonicalPath: "/rwanda-career-advice",
  },
  "/career-tools": {
    title: "CV yo mu Rwanda — Free CV & Cover Letter Builders | Imyanya",
    description:
      "Build a professional CV or cover letter online and download as Word (.docx) or PDF. Free career & salary tools for Rwandan job seekers.",
  },
  "/career-tools/cv-builder": {
    title: "CV yo mu Rwanda — Free CV Builder (Word & PDF) | Imyanya",
    description:
      "Load your Imyanya profile and download a clean, recruiter-ready CV as Word or PDF. Free, no account needed to build.",
  },
  "/career-tools/cover-letter-builder": {
    title: "Free Cover Letter Builder — Word (.docx) | Imyanya",
    description:
      "Write a tailored cover letter and download it as a Word file. Free, no account needed.",
  },
  "/ve-chung-toi": {
    title: "About Imyanya | Rwanda Jobs and Recruitment",
    description:
      "Learn how Imyanya helps job seekers find opportunities and helps employers recruit qualified talent across Rwanda.",
    canonicalPath: "/about-us",
  },
  "/about": {
    title: "About Imyanya | Rwanda Jobs and Recruitment",
    description:
      "Learn how Imyanya helps job seekers find opportunities and helps employers recruit qualified talent across Rwanda.",
    canonicalPath: "/about-us",
  },
  "/about-us": {
    title: "About Imyanya | Rwanda Jobs and Recruitment",
    description:
      "Learn how Imyanya helps job seekers find opportunities and helps employers recruit qualified talent across Rwanda.",
  },
  "/contact": {
    title: "Contact Imyanya | Rwanda Job Platform Support",
    description:
      "Contact Imyanya for job seeker support, employer recruitment support, account help, privacy requests, and suspicious job post reports.",
  },
  "/editorial-policy": {
    title: "Editorial Policy | Imyanya",
    description:
      "Learn how Imyanya creates, reviews, and maintains original career content for Rwandan job seekers.",
  },
  "/correction-policy": {
    title: "Correction Policy | Imyanya",
    description:
      "Learn how Imyanya handles errors, corrections, and updates in its editorial content and job listings.",
  },
  "/verification-policy": {
    title: "Content Verification Policy | Imyanya",
    description:
      "Learn how Imyanya approaches the accuracy and reliability of job listings and platform content.",
  },
  "/faq": {
    title: "FAQ | Imyanya Rwanda Jobs Help",
    description:
      "Find answers about Rwanda job search, candidate profiles, employer job posts, suspicious listings, applications, and job-search guidance on Imyanya.",
  },
  "/quy-dinh-bao-mat": {
    title: "Privacy Policy | Imyanya",
    description:
      "Read the Imyanya privacy policy for information about account data, job seeker profiles, employer recruitment data, and authentication.",
    canonicalPath: "/privacy-policy",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Imyanya",
    description:
      "Read the Imyanya privacy policy for information about account data, recruitment data, advertising cookies, third-party ad serving, and authentication.",
  },
  "/thoa-thuan-su-dung": {
    title: "Terms of Use | Imyanya",
    description:
      "Read the Imyanya terms of use for job seekers and employers using the recruitment platform.",
    canonicalPath: "/terms-of-use",
  },
  "/terms-of-use": {
    title: "Terms of Use | Imyanya",
    description:
      "Read the Imyanya terms of use for job seekers, employers, recruitment content, third-party links, and advertising on public pages.",
  },
  "/places-for-sale": {
    title: "Places and Plots for Sale in Rwanda | Imyanya",
    description:
      "Watch Imyanya property videos for plots, houses, land, and places for sale in Rwanda. Contact Imyanya for buyer introductions and commission details.",
  },
  "/youtube-videos": {
    title: "Places and Plots for Sale Videos | Imyanya",
    description:
      "Watch Imyanya YouTube property videos for places and plots for sale in Rwanda, with social sharing and direct contact options.",
    canonicalPath: "/places-for-sale",
  },
};

export const normalizePath = (pathname) => {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
};

export const getSeoForPath = (pathname, runtime = {}) => {
  const {
    hostname = typeof window !== "undefined" ? window.location.hostname : "imyanya.rw",
    jobSeoData = null,
    companySeoData = null,
  } = runtime;

  const employerHost = String(hostname || "").toLowerCase().startsWith("employers.");
  const path = normalizePath(pathname);
  const isAuthRoute = AUTH_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
  const isPrivateRoute = PRIVATE_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));

  if (employerHost) {
    return {
      ...EMPLOYER_DEFAULT_SEO,
      noindex: true,
    };
  }

  if (SEO_BY_PATH[path]) {
    const seo = SEO_BY_PATH[path];
    return isAuthRoute || isPrivateRoute ? { ...seo, noindex: true } : seo;
  }

  if (path.startsWith("/viec-lam/") || path.startsWith("/jobs/")) {
    const builtJobSeo = buildJobDetailSeo(jobSeoData, { pathname: path });
    if (jobSeoData) {
      return {
        title: builtJobSeo.title,
        description: builtJobSeo.description,
        ogDescription: builtJobSeo.ogDescription,
        keywords: builtJobSeo.keywords,
        canonicalPath: builtJobSeo.canonicalPath,
        noindex: false,
        jobSeo: jobSeoData,
      };
    }

    return {
      title: builtJobSeo.title,
      description: builtJobSeo.description,
      keywords: builtJobSeo.keywords,
      canonicalPath: builtJobSeo.canonicalPath,
    };
  }

  if (path.startsWith("/rwanda-career-advice/") || path.startsWith("/career-advice/")) {
    const slug = path.split("/").pop();
    const article = careerArticles.find((a) => a.slug === slug);
    const canonicalPath = `/rwanda-career-advice/${slug}`;
    if (article) {
      return {
        title: `${article.metaTitle || article.title} | Imyanya`,
        description: article.excerpt,
        canonicalPath,
        article,
      };
    }
    return {
      title: "Career Advice Rwanda | Imyanya",
      description: "Original career advice articles for Rwandan job seekers.",
      canonicalPath,
    };
  }

  if (path.startsWith("/career-tools/")) {
    const slug = path.split("/").pop();
    const tool = getToolBySlug(slug);
    const canonicalPath = `/career-tools/${slug}`;
    if (tool) {
      return {
        title: tool.metaTitle || `${tool.name} | Imyanya`,
        description: tool.metaDescription || tool.description,
        canonicalPath,
        tool,
      };
    }
    return {
      title: "Career Tools Rwanda | Imyanya",
      description:
        "Free career tools for Rwandan job seekers: calculators, checklists, planners and CV builders.",
      canonicalPath,
    };
  }

  if (path.startsWith("/cong-ty/") || path.startsWith("/companies/")) {
    const segments = path.split("/").filter(Boolean);
    if (segments.length < 2 || !segments[1]) {
      return MAIN_DEFAULT_SEO;
    }

    const builtCompanySeo = buildCompanyDetailSeo(companySeoData, { pathname: path });

    if (companySeoData) {
      return {
        title: builtCompanySeo.title,
        description: builtCompanySeo.description,
        keywords: builtCompanySeo.keywords,
        canonicalPath: builtCompanySeo.canonicalPath,
        noindex: false,
        companySeo: companySeoData,
      };
    }

    return {
      title: builtCompanySeo.title,
      description: builtCompanySeo.description,
      keywords: builtCompanySeo.keywords,
      canonicalPath: path.startsWith("/cong-ty/")
        ? path.replace(/^\/cong-ty\//, "/companies/")
        : path,
    };
  }

  if (path.startsWith("/talent/")) {
    return {
      title: "Public Candidate Profile in Rwanda | Imyanya",
      description:
        "View this candidate's public skills, Rwanda district location on the map, and direct contact options on Imyanya.",
      canonicalPath: path,
      noindex: false,
    };
  }

  if (isAuthRoute) {
    return {
      title: "Login | Imyanya",
      description:
        "Sign in to Imyanya to manage your job applications, post vacancies, and update your account.",
      noindex: true,
    };
  }

  if (isPrivateRoute) {
    return {
      title: "Dashboard | Imyanya",
      description:
        "Access your Imyanya dashboard to manage jobs, applications, profiles, notifications, and account settings.",
      noindex: true,
    };
  }

  return MAIN_DEFAULT_SEO;
};

export const buildRouteJsonLdSchemas = (pathname, seo = {}) => {
  const path = normalizePath(pathname);
  const canonicalPath = seo.canonicalPath || path;
  const schemas = {};

  if (path === "/") {
    schemas.homeFaq = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Where can I find verified jobs in Rwanda?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Imyanya (Imyanya y'akazi) publishes Kigali vacancies, NGO jobs, internships, scholarships, remote and government roles with a free CV builder.",
          },
        },
        {
          "@type": "Question",
          name: "Is Imyanya free for job seekers?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes — creating an account, building a CV, getting job alerts and applying on Imyanya is 100% free.",
          },
        },
        {
          "@type": "Question",
          name: "How do I find registered businesses or Ibibanza land plots in Rwanda?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Browse 4,839 official RPPA registered Rwanda businesses at /companies and explore mapped land plots and commercial Ibibanza at /ibibanza.",
          },
        },
      ],
    };
  }

  if (path === "/companies" || path === "/cong-ty" || path === "/employers") {
    schemas.companiesDirectory = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Registered Businesses & Operating Companies in Rwanda",
      url: `${MAIN_ORIGIN}/companies`,
      description:
        "Directory of verified employers hiring in Rwanda and 4,839 official RPPA Category F & E registered businesses with RRA TIN lookup and RDB verification.",
      isPartOf: {
        "@type": "WebSite",
        name: "Imyanya",
        url: MAIN_ORIGIN,
      },
      about: {
        "@type": "Dataset",
        name: "Rwanda RPPA Category F & E Registered Businesses & TIN Directory (4,839)",
        description:
          "Official Rwanda Public Procurement Authority (RPPA Ref N°010/2025/2026-0380/RPPA) list of 4,839 categorized businesses with Taxpayer Identification Numbers (TIN) and work classifications.",
        creator: {
          "@type": "Organization",
          name: "Rwanda Public Procurement Authority (RPPA)",
        },
        spatialCoverage: "Rwanda",
        url: `${MAIN_ORIGIN}/companies?view=rppa`,
      },
    };
  }

  if (
    canonicalPath === "/ibibanza" ||
    path === "/ibibanza" ||
    path === "/plots-for-sale" ||
    path === "/land-for-sale-rwanda"
  ) {
    schemas.ibibanzaCollection = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Imyanya y'Ibibanza — Verified Land Plots & Commercial Spots in Rwanda",
      url: `${MAIN_ORIGIN}/ibibanza`,
      description:
        "Interactive Rwanda land & commercial spots map with street/satellite layers, Kigali zoning filters, mortgage estimator, and commission-protected bidding.",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: SEED_LAND_PLOTS.length,
        itemListElement: SEED_LAND_PLOTS.slice(0, 12).map((plot, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "RealEstateListing",
            name: plot.title,
            description: plot.summary,
            url: `${MAIN_ORIGIN}/ibibanza?plot=${encodeURIComponent(plot.id)}`,
            datePosted: "2026-12-08",
            offers: {
              "@type": "Offer",
              price: String(plot.priceRwf),
              priceCurrency: "RWF",
              availability: "https://schema.org/InStock",
            },
            contentLocation: {
              "@type": "Place",
              name: `${plot.sectorAddress}, ${plot.district}`,
              address: {
                "@type": "PostalAddress",
                addressLocality: plot.district,
                addressCountry: "RW",
              },
            },
          },
        })),
      },
    };
  }

  if (
    canonicalPath === "/tickets" ||
    path === "/tickets" ||
    path === "/events" ||
    path === "/imyanya-tickets" ||
    path === "/tickets-rwanda"
  ) {
    schemas.ticketsCollection = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Imyanya Tickets — Live Events, Concerts, Summits & Digital QR Passes in Rwanda",
      url: `${MAIN_ORIGIN}/tickets`,
      description:
        "Browse concerts, tech summits, sports matches, and property expos across Kigali, Rubavu, and Musanze with MoMo Pay 156833 checkout and instant QR passes.",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: SEED_TICKET_EVENTS.length,
        itemListElement: SEED_TICKET_EVENTS.slice(0, 10).map((evt, index) => {
          const lowestPrice = Math.min(
            ...(Array.isArray(evt.tiers) && evt.tiers.length
              ? evt.tiers.map((t) => Number(t.priceRwf) || 0)
              : [0])
          );
          return {
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Event",
              name: evt.title,
              description: evt.summary,
              startDate: evt.eventDateIso,
              eventStatus: "https://schema.org/EventScheduled",
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
              url: `${MAIN_ORIGIN}/tickets?event=${encodeURIComponent(evt.id)}`,
              location: {
                "@type": "Place",
                name: evt.venueName,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: evt.address,
                  addressLocality: evt.city,
                  addressCountry: "RW",
                },
              },
              organizer: {
                "@type": "Organization",
                name: evt.organizerName,
              },
              offers: {
                "@type": "Offer",
                price: String(lowestPrice),
                priceCurrency: "RWF",
                availability: "https://schema.org/InStock",
                url: `${MAIN_ORIGIN}/tickets?event=${encodeURIComponent(evt.id)}`,
              },
            },
          };
        }),
      },
    };
  }

  if (
    canonicalPath === "/paid-services" ||
    path === "/paid-services" ||
    path === "/packages" ||
    path === "/services-packages"
  ) {
    schemas.paidServicesCatalog = {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Imyanya Paid Services & Commission Packages (MoMo Pay 156833)",
      provider: {
        "@type": "Organization",
        name: "Imyanya",
        url: MAIN_ORIGIN,
      },
      areaServed: { "@type": "Country", name: "Rwanda" },
      url: `${MAIN_ORIGIN}/paid-services`,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Imyanya Paid Packages & Land Commissions",
        itemListElement: ALL_PAID_PACKAGES.map((pkg) => ({
          "@type": "Offer",
          name: pkg.name,
          description: pkg.tagline,
          price: String(pkg.priceRwf || 0),
          priceCurrency: "RWF",
        })),
      },
    };
  }

  if (path.startsWith("/career-tools/") && seo.tool) {
    schemas.careerToolApp = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: seo.tool.name,
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      description: seo.description,
      url: `${MAIN_ORIGIN}/career-tools/${seo.tool.slug}`,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "RWF",
      },
      areaServed: { "@type": "Country", name: "Rwanda" },
    };
  }

  if (
    (path.startsWith("/rwanda-career-advice/") || path.startsWith("/career-advice/")) &&
    seo.article
  ) {
    schemas.careerArticle = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: seo.article.title,
      description: seo.article.excerpt,
      dateModified: "2026-12-08",
      inLanguage: "en-RW",
      mainEntityOfPage: `${MAIN_ORIGIN}/rwanda-career-advice/${seo.article.slug}`,
      publisher: {
        "@type": "Organization",
        name: "Imyanya",
        logo: {
          "@type": "ImageObject",
          url: SHARE_IMAGE,
        },
      },
    };
  }

  return schemas;
};
