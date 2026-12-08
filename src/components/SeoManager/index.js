import React from "react";
import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import {
  getContentNoindex,
  setContentNoindex,
  subscribeContentNoindex,
} from "./contentFlag";
import { getJobSeo, subscribeJobSeo } from "./jobSeoFlag";
import { getCompanySeo, subscribeCompanySeo } from "./companySeoFlag";
import { buildJobDetailSeo } from "./jobSeoUtils";
import {
  EMPLOYER_ORIGIN,
  MAIN_DEFAULT_SEO,
  MAIN_ORIGIN,
  SHARE_IMAGE,
  buildRouteJsonLdSchemas,
  getSeoForPath,
  normalizePath,
} from "./routeSeoUtils";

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

  if (!data) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("script");
    element.id = id;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(data);
};

const isEmployerHost = () =>
  window.location.hostname.toLowerCase().startsWith("employers.");

const getOrigin = () => (isEmployerHost() ? EMPLOYER_ORIGIN : MAIN_ORIGIN);

const SeoManager = () => {
  const location = useLocation();
  const contentNoindex = useSyncExternalStore(
    subscribeContentNoindex,
    getContentNoindex
  );
  const jobSeoData = useSyncExternalStore(subscribeJobSeo, getJobSeo);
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
    const seo = getSeoForPath(location.pathname, {
      hostname: window.location.hostname,
      jobSeoData,
      companySeoData,
    });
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
      content: isJobDetail
        ? "job posting"
        : seo.article
          ? "article"
          : "website",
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

    const routeSchemas = buildRouteJsonLdSchemas(location.pathname, seo);
    upsertJsonLd("imyanya-home-faq-schema", routeSchemas.homeFaq || null);
    upsertJsonLd(
      "imyanya-companies-directory-schema",
      routeSchemas.companiesDirectory || null
    );
    upsertJsonLd(
      "imyanya-ibibanza-schema",
      routeSchemas.ibibanzaCollection || null
    );
    upsertJsonLd(
      "imyanya-paid-services-schema",
      routeSchemas.paidServicesCatalog || null
    );
    upsertJsonLd(
      "imyanya-career-tool-schema",
      routeSchemas.careerToolApp || null
    );
    upsertJsonLd(
      "imyanya-career-article-schema",
      routeSchemas.careerArticle || null
    );
  }, [location.pathname, contentNoindex, jobSeoData, companySeoData]);

  return null;
};

export default SeoManager;
