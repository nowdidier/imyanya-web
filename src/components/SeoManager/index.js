import React from "react";
import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import {
  getContentNoindex,
  setContentNoindex,
  subscribeContentNoindex,
} from "./contentFlag";
import {
  getJobSeo,
  subscribeJobSeo,
} from "./jobSeoFlag";
import {
  getCompanySeo,
  subscribeCompanySeo,
} from "./companySeoFlag";
import careerArticles from "../../data/rwandaCareerArticles";
import { getToolBySlug } from "../../data/content/tools";
import { buildJobDetailSeo } from "./jobSeoUtils";
import { buildCompanyDetailSeo } from "./companySeoUtils";

const MAIN_ORIGIN = "https://imyanya.rw";
const EMPLOYER_ORIGIN = "https://employers.imyanya.rw";
const SHARE_IMAGE = `${MAIN_ORIGIN}/logo512.png`;

const MAIN_DEFAULT_SEO = {
  title: "Imyanya | Jobs in Rwanda & Registered Businesses",
  description:
    "Jobs in Rwanda, Kigali vacancies, NGO roles, no-degree manpower & 4,839 RPPA registered Rwanda businesses. Free CV builder & instant apply on Imyanya.",
  keywords:
    "jobs in Rwanda, registered businesses in Rwanda, RPPA companies Rwanda, RRA TIN lookup Rwanda, Rwanda opportunities, Kigali jobs, no degree jobs Rwanda, manpower Rwanda, imyanya, imyanya y'akazi, free CV builder",
};

const EMPLOYER_DEFAULT_SEO = {
  title: "Post Jobs in Rwanda | Hire by Category, City & Role | Imyanya",
  description:
    "Employers in Rwanda can post jobs, manage applications, search candidate profiles, and recruit qualified talent across Kigali and the rest of Rwanda with Imyanya.",
  keywords:
    "post jobs in Rwanda, recruitment Rwanda, hire in Rwanda, employers Rwanda, candidate search Rwanda, Kigali recruitment, talent hiring Rwanda",
};

const AUTH_PATH_PREFIXES = [
  "/dang-nhap",
  "/dang-ky",
  "/quen-mat-khau",
  "/cap-nhat-mat-khau",
  "/email-verification-required",
];

const PRIVATE_PATH_PREFIXES = [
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

const SEO_BY_PATH = {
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
    title: "Career Advice Rwanda | Articles on CVs, Interviews, Salary & More | Imyanya",
    description:
      "Original career advice articles for Rwandan job seekers, covering CV writing, interview preparation, salary negotiation, remote work, certifications, and more.",
  },
  "/career-advice": {
    title: "Career Advice Rwanda | Articles on CVs, Interviews, Salary & More | Imyanya",
    description:
      "Original career advice articles for Rwandan job seekers, covering CV writing, interview preparation, salary negotiation, remote work, certifications, and more.",
    canonicalPath: "/rwanda-career-advice",
  },
  "/career-tools": {
    title: "CV yo mu Rwanda — Free CV & Cover Letter Builders (Word & PDF) | Imyanya",
    description:
      "Build a professional CV or cover letter online and download it as Word (.docx) or PDF. Free career tools for Rwandan job seekers.",
  },
  "/career-tools/cv-builder": {
    title: "CV yo mu Rwanda — Free CV Builder (Word & PDF Download) | Imyanya",
    description:
      "Load your Imyanya profile and download a clean, recruiter-ready CV as Word or PDF. Free, no account needed to build.",
  },
  "/career-tools/cover-letter-builder": {
    title: "Free Cover Letter Builder — Download as Word (.docx) | Imyanya",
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

const normalizePath = (pathname) => {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
};

const isEmployerHost = () =>
  window.location.hostname.toLowerCase().startsWith("employers.");

const getOrigin = () => (isEmployerHost() ? EMPLOYER_ORIGIN : MAIN_ORIGIN);

const getSeoForPath = (pathname) => {
  const path = normalizePath(pathname);
  const isAuthRoute = AUTH_PATH_PREFIXES.some((prefix) =>
    path.startsWith(prefix)
  );
  const isPrivateRoute = PRIVATE_PATH_PREFIXES.some((prefix) =>
    path.startsWith(prefix)
  );

  if (isEmployerHost()) {
    return {
      ...EMPLOYER_DEFAULT_SEO,
      noindex: true,
    };
  }

  if (SEO_BY_PATH[path]) {
    const seo = SEO_BY_PATH[path];

    return isAuthRoute || isPrivateRoute
      ? {
          ...seo,
          noindex: true,
        }
      : seo;
  }

  if (path.startsWith("/viec-lam/") || path.startsWith("/jobs/")) {
    const jobSeoData = getJobSeo();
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
    if (article) {
      return {
        title: `${article.title} | Imyanya`,
        description: article.excerpt,
      };
    }
    return {
      title: "Career Advice Rwanda | Imyanya",
      description:
        "Original career advice articles for Rwandan job seekers.",
    };
  }

  if (path.startsWith("/career-tools/")) {
    const slug = path.split("/").pop();
    const tool = getToolBySlug(slug);
    if (tool) {
      return {
        title: tool.metaTitle || `${tool.name} | Imyanya`,
        description: tool.metaDescription || tool.description,
      };
    }
    return {
      title: "Career Tools Rwanda | Imyanya",
      description:
        "Free career tools for Rwandan job seekers: calculators, checklists, planners and CV builders.",
    };
  }

  if (path.startsWith("/cong-ty/") || path.startsWith("/companies/")) {
    // List pages keep the generic SEO defined in SEO_BY_PATH above.
    const segments = path.split("/").filter(Boolean);
    if (segments.length < 2 || !segments[1]) {
      return MAIN_DEFAULT_SEO;
    }

    const companySeoData = getCompanySeo();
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

const upsertMeta = (selector, attributes) => {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
};

const upsertLink = (selector, attributes) => {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("link");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
};

const upsertJsonLd = (id, data) => {
  let element = document.getElementById(id);

  if (!element) {
    element = document.createElement("script");
    element.id = id;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(data);
};

const SeoManager = () => {
  const location = useLocation();
  const contentNoindex = useSyncExternalStore(
    subscribeContentNoindex,
    getContentNoindex
  );
  const jobSeoData = useSyncExternalStore(
    subscribeJobSeo,
    getJobSeo
  );
  const companySeoData = useSyncExternalStore(
    subscribeCompanySeo,
    getCompanySeo
  );

  // Reset the content flag on navigation so a new page starts as indexable.
  // Data-fetching components re-assert noindex if their results are empty.
  React.useEffect(() => {
    setContentNoindex(null);
  }, [location.pathname]);

  React.useEffect(() => {
    const seo = getSeoForPath(location.pathname);
    const origin = getOrigin();
    const canonicalPath = seo.canonicalPath || normalizePath(location.pathname);
    const canonicalUrl = `${origin}${canonicalPath === "/" ? "/" : canonicalPath}`;
    const robots =
      seo.noindex || contentNoindex
        ? "noindex, follow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    const isJobDetail =
      location.pathname.startsWith("/viec-lam/") ||
      location.pathname.startsWith("/jobs/");

    const isCompanyDetail =
      (location.pathname.startsWith("/cong-ty/") ||
        location.pathname.startsWith("/companies/")) &&
      location.pathname.split("/").filter(Boolean).length >= 2;

    const ogImage =
      isJobDetail && jobSeoData?.imageUrl
        ? jobSeoData.imageUrl
        : isCompanyDetail && companySeoData?.imageUrl
          ? companySeoData.imageUrl
          : SHARE_IMAGE;

    const builtJobSeo =
      isJobDetail && jobSeoData
        ? buildJobDetailSeo(jobSeoData, { pathname: location.pathname })
        : null;

    const ogTitle = builtJobSeo ? builtJobSeo.title : seo.title;

    const metaDescription = builtJobSeo
      ? builtJobSeo.description
      : seo.description;

    const ogDescription = builtJobSeo
      ? builtJobSeo.ogDescription
      : seo.description;

    document.documentElement.lang = "en-RW";
    document.title = ogTitle;

    upsertMeta('meta[name="description"]', {
      name: "description",
      content: metaDescription,
    });
    upsertMeta('meta[name="keywords"]', {
      name: "keywords",
      content: builtJobSeo
        ? builtJobSeo.keywords
        : seo.keywords || MAIN_DEFAULT_SEO.keywords,
    });
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[name="googlebot"]', {
      name: "googlebot",
      content: robots,
    });
    upsertMeta('meta[name="geo.region"]', { name: "geo.region", content: "RW" });
    upsertMeta('meta[name="geo.placename"]', {
      name: "geo.placename",
      content: "Rwanda",
    });

    upsertLink('link[rel="canonical"]', {
      rel: "canonical",
      href: canonicalUrl,
    });
    upsertLink('link[rel="alternate"][hreflang="en-RW"]', {
      rel: "alternate",
      hreflang: "en-RW",
      href: canonicalUrl,
    });
    upsertLink('link[rel="alternate"][hreflang="rw-RW"]', {
      rel: "alternate",
      hreflang: "rw-RW",
      href: canonicalUrl,
    });
    upsertLink('link[rel="alternate"][hreflang="x-default"]', {
      rel: "alternate",
      hreflang: "x-default",
      href: canonicalUrl,
    });

    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: isJobDetail ? "job posting" : "website",
    });
    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: "Imyanya",
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: ogTitle,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: ogDescription,
    });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl,
    });
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: ogImage,
    });
    upsertMeta('meta[property="og:locale"]', {
      property: "og:locale",
      content: "en_RW",
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: ogTitle,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: ogDescription,
    });
    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: ogImage,
    });

    upsertJsonLd("imyanya-organization-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Imyanya",
      alternateName: "Imyanya y'akazi",
      url: MAIN_ORIGIN,
      logo: SHARE_IMAGE,
      description: MAIN_DEFAULT_SEO.description,
      areaServed: { "@type": "Country", name: "Rwanda" },
      sameAs: [
        "https://www.facebook.com/profile.php?id=61560204704738",
        "https://www.linkedin.com/company/imyanya/",
        "https://x.com/imyanya_rw",
        "https://www.instagram.com/imyanya.rw/",
        "https://www.youtube.com/@imyanyarw",
      ],
    });

    upsertJsonLd("imyanya-website-schema", {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Imyanya — Jobs & Opportunities in Rwanda",
      alternateName: "Imyanya y'akazi",
      url: MAIN_ORIGIN,
      description: MAIN_DEFAULT_SEO.description,
      inLanguage: ["en-RW", "rw-RW"],
      areaServed: {
        "@type": "Country",
        name: "Rwanda",
      },
      potentialAction: {
        "@type": "SearchAction",
        target: `${MAIN_ORIGIN}/jobs-in-rwanda?kw={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    });

    // Homepage FAQ rich-result.
    // Canonical intentionally ignores ?ref= / utm_* so referral shares never
    // create duplicate-content URLs for Google.
    if (normalizePath(location.pathname) === "/") {
      upsertJsonLd("imyanya-home-faq-schema", {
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
            name: "How do I unlock features by sharing?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Share your Imyanya referral link: 1 share unlocks job alerts, 3 unlock salary insights, 5 unlock CV Spotlight. No money needed.",
            },
          },
        ],
      });
    } else {
      document.getElementById("imyanya-home-faq-schema")?.remove();
    }

    if (
      normalizePath(location.pathname) === "/companies" ||
      normalizePath(location.pathname) === "/cong-ty" ||
      normalizePath(location.pathname) === "/employers"
    ) {
      upsertJsonLd("imyanya-companies-directory-schema", {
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
      });
    } else {
      document.getElementById("imyanya-companies-directory-schema")?.remove();
    }
  }, [location.pathname, contentNoindex, jobSeoData, companySeoData]);

  return null;
};

export default SeoManager;
