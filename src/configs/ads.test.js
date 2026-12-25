import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_MONETAG_DIRECT_LINK_URL,
  DEFAULT_MONETAG_IPP_URL,
  DEFAULT_MONETAG_IPP_ZONE_ID,
  DEFAULT_MONETAG_MULTITAG_URL,
  DEFAULT_MONETAG_MULTITAG_ZONE_ID,
  DEFAULT_MONETAG_PUSH_ZONE_ID,
  DEFAULT_MONETAG_VIGNETTE_URL,
  DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
  getAdsConfig,
  getMonetagDirectLinkUrl,
  getMonetagZonesForPath,
  isMonetagExcludedPath,
  isMonetagHighTrafficPath,
  isMonetagPushPath,
  isMonetagVignettePath,
  isSafeHttpsScriptUrl,
  shouldLoadMonetagAds,
} from "./ads.js";

test("isMonetagExcludedPath blocks auth, dashboard, application, employer, chat, and checkout routes", () => {
  const blocked = [
    "/dang-nhap",
    "/dang-ky",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password/abc",
    "/employer",
    "/employer/login",
    "/employer/register",
    "/bang-dieu-khien",
    "/ho-so",
    "/viec-lam-cua-toi",
    "/tai-khoan",
    "/ket-noi-voi-nha-tuyen-dung",
    "/tin-tuyen-dung",
    "/paid-services",
    "/privacy-policy",
    "/admin/settings",
    "/apply/123",
    "/applications",
  ];
  for (const path of blocked) {
    assert.equal(isMonetagExcludedPath(path), true, `Expected blocked: ${path}`);
    assert.equal(isMonetagHighTrafficPath(path), false, `Expected not high-traffic: ${path}`);
  }
});

test("isMonetagExcludedPath allows public discovery and editorial routes", () => {
  const allowed = [
    "/",
    "/viec-lam",
    "/jobs-in-rwanda",
    "/opportunities",
    "/viec-lam/software-engineer-kigali",
    "/rwanda-career-advice/cost-of-living-rwanda-salary",
    "/news/rwanda-jobs-update",
    "/companies",
    "/career-tools",
  ];
  for (const path of allowed) {
    assert.equal(isMonetagExcludedPath(path), false, `Expected allowed: ${path}`);
    assert.equal(isMonetagHighTrafficPath(path), true, `Expected high-traffic: ${path}`);
  }
});

test("shouldLoadMonetagAds enforces enabled flag, non-employer domain, safe HTTPS URL, and allowed route", () => {
  const validUrl = "https://quge5.com/88/tag.min.js";
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/",
      enabled: false,
      scriptUrl: validUrl,
      isEmployerDomain: false,
    }),
    false
  );
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/",
      enabled: true,
      scriptUrl: "http://insecure.example/tag.js",
      isEmployerDomain: false,
    }),
    false
  );
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/",
      enabled: true,
      scriptUrl: validUrl,
      isEmployerDomain: true,
    }),
    false
  );
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/dang-nhap",
      enabled: true,
      scriptUrl: validUrl,
      isEmployerDomain: false,
    }),
    false
  );
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/jobs-in-rwanda",
      enabled: true,
      scriptUrl: validUrl,
      isEmployerDomain: false,
      highTrafficOnly: true,
    }),
    true
  );
  assert.equal(
    shouldLoadMonetagAds({
      pathname: "/about-us",
      enabled: true,
      scriptUrl: validUrl,
      isEmployerDomain: false,
      highTrafficOnly: true,
    }),
    false
  );
  assert.equal(isSafeHttpsScriptUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpsScriptUrl(validUrl), true);
});

test("getAdsConfig defaults to separate Monetag zones (IPP + Vignette + Direct Link enabled, Push/Multitag/OnClick off)", () => {
  const keys = [
    "REACT_APP_MONETAG_ENABLED",
    "REACT_APP_MONETAG_ZONE_ID",
    "REACT_APP_MONETAG_SCRIPT_URL",
    "REACT_APP_MONETAG_IPP_ENABLED",
    "REACT_APP_MONETAG_IPP_ZONE_ID",
    "REACT_APP_MONETAG_IPP_URL",
    "REACT_APP_MONETAG_VIGNETTE_ENABLED",
    "REACT_APP_MONETAG_PUSH_ENABLED",
    "REACT_APP_MONETAG_PUSH_ZONE_ID",
    "REACT_APP_MONETAG_PUSH_SCRIPT_URL",
    "REACT_APP_MONETAG_MULTITAG_ENABLED",
    "REACT_APP_MONETAG_POPUNDER_ENABLED",
    "REACT_APP_MONETAG_DIRECT_LINK_ENABLED",
    "REACT_APP_MONETAG_DIRECT_LINK_URL",
  ];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  try {
    for (const k of keys) delete process.env[k];

    const defaults = getAdsConfig();
    assert.equal(defaults.enabled, true);
    assert.equal(defaults.format, "separate-zones");
    assert.equal(defaults.zoneId, DEFAULT_MONETAG_IPP_ZONE_ID);
    assert.equal(defaults.scriptUrl, DEFAULT_MONETAG_IPP_URL);
    assert.equal(defaults.zones.inPagePush.zoneId, DEFAULT_MONETAG_IPP_ZONE_ID);
    assert.equal(defaults.zones.inPagePush.scriptUrl, DEFAULT_MONETAG_IPP_URL);
    assert.equal(defaults.zones.inPagePush.enabled, true);
    assert.equal(defaults.zones.vignette.zoneId, DEFAULT_MONETAG_VIGNETTE_ZONE_ID);
    assert.equal(defaults.zones.vignette.scriptUrl, DEFAULT_MONETAG_VIGNETTE_URL);
    assert.equal(defaults.zones.vignette.enabled, true);
    assert.equal(defaults.zones.pushNotifications.zoneId, DEFAULT_MONETAG_PUSH_ZONE_ID);
    assert.equal(defaults.zones.pushNotifications.scriptUrl, "");
    assert.equal(defaults.zones.pushNotifications.enabled, false);
    assert.equal(defaults.zones.multitag.zoneId, DEFAULT_MONETAG_MULTITAG_ZONE_ID);
    assert.equal(defaults.zones.multitag.scriptUrl, DEFAULT_MONETAG_MULTITAG_URL);
    assert.equal(defaults.zones.multitag.enabled, false);
    assert.equal(defaults.zones.directLink.url, DEFAULT_MONETAG_DIRECT_LINK_URL);
    assert.equal(defaults.zones.directLink.enabled, true);
    assert.equal(defaults.formats.inPagePush, true);
    assert.equal(defaults.formats.vignette, true);
    assert.equal(defaults.formats.pushNotifications, false);
    assert.equal(defaults.formats.multitag, false);
    assert.equal(defaults.formats.popunder, false);
    assert.equal(defaults.formats.directLink, true);
    assert.equal(getMonetagDirectLinkUrl(), "https://uplcm.com/4/12553973");

    // Push stays disabled unless a safe HTTPS script URL is explicitly provided
    process.env.REACT_APP_MONETAG_PUSH_ENABLED = "true";
    assert.equal(getAdsConfig().zones.pushNotifications.enabled, false);
    process.env.REACT_APP_MONETAG_PUSH_SCRIPT_URL = "https://example-push.monetag.test/tag.js";
    assert.equal(getAdsConfig().zones.pushNotifications.enabled, true);

    process.env.REACT_APP_MONETAG_MULTITAG_ENABLED = "true";
    process.env.REACT_APP_MONETAG_DIRECT_LINK_ENABLED = "false";
    const overridden = getAdsConfig();
    assert.equal(overridden.zones.multitag.enabled, true);
    assert.equal(overridden.zones.directLink.enabled, false);
    assert.equal(getMonetagDirectLinkUrl(), "");

    process.env.REACT_APP_MONETAG_ENABLED = "false";
    const disabled = getAdsConfig();
    assert.equal(disabled.enabled, false);
    assert.equal(disabled.zones.inPagePush.enabled, false);
    assert.equal(disabled.zones.vignette.enabled, false);
    assert.equal(disabled.zones.pushNotifications.enabled, false);
    assert.equal(disabled.zones.multitag.enabled, false);
    assert.equal(getMonetagDirectLinkUrl(), "");
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
});

test("getMonetagZonesForPath enforces per-section strategy across Imyanya routes", () => {
  const savedPushEnabled = process.env.REACT_APP_MONETAG_PUSH_ENABLED;
  const savedPushUrl = process.env.REACT_APP_MONETAG_PUSH_SCRIPT_URL;
  try {
    process.env.REACT_APP_MONETAG_PUSH_ENABLED = "true";
    process.env.REACT_APP_MONETAG_PUSH_SCRIPT_URL = "https://example-push.monetag.test/tag.js";
    const configWithPush = getAdsConfig();

    const zoneIds = (pathname, cfg = configWithPush, opts = {}) =>
      getMonetagZonesForPath({ pathname, config: cfg, ...opts }).map((z) => z.zoneId);

    // Homepage & job listings: IPP only
    assert.deepEqual(zoneIds("/"), [DEFAULT_MONETAG_IPP_ZONE_ID]);
    assert.deepEqual(zoneIds("/viec-lam"), [DEFAULT_MONETAG_IPP_ZONE_ID]);
    assert.deepEqual(zoneIds("/jobs-in-rwanda"), [DEFAULT_MONETAG_IPP_ZONE_ID]);
    assert.deepEqual(zoneIds("/opportunities"), [DEFAULT_MONETAG_IPP_ZONE_ID]);
    assert.equal(isMonetagVignettePath("/"), false);
    assert.equal(isMonetagVignettePath("/jobs-in-rwanda"), false);
    assert.equal(isMonetagPushPath("/viec-lam/software-engineer-kigali"), false);

    // Job details: IPP + Vignette (no Push)
    assert.deepEqual(zoneIds("/viec-lam/software-engineer-kigali"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
    ]);
    assert.deepEqual(zoneIds("/jobs-in-rwanda/finance-officer"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
    ]);
    assert.deepEqual(zoneIds("/opportunities/un-analyst"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
    ]);

    // News & articles: IPP + Vignette (+ Push when configured)
    assert.deepEqual(zoneIds("/rwanda-career-advice"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
      DEFAULT_MONETAG_PUSH_ZONE_ID,
    ]);
    assert.deepEqual(zoneIds("/rwanda-career-advice/cost-of-living-rwanda-salary"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
      DEFAULT_MONETAG_PUSH_ZONE_ID,
    ]);
    assert.deepEqual(zoneIds("/news/rwanda-jobs-update"), [
      DEFAULT_MONETAG_IPP_ZONE_ID,
      DEFAULT_MONETAG_VIGNETTE_ZONE_ID,
      DEFAULT_MONETAG_PUSH_ZONE_ID,
    ]);

    // Excluded routes & employer domain: zero zones
    assert.deepEqual(zoneIds("/login"), []);
    assert.deepEqual(zoneIds("/register"), []);
    assert.deepEqual(zoneIds("/apply/123"), []);
    assert.deepEqual(zoneIds("/employer"), []);
    assert.deepEqual(zoneIds("/admin"), []);
    assert.deepEqual(zoneIds("/paid-services"), []);
    assert.deepEqual(zoneIds("/rwanda-career-advice/test", configWithPush, { isEmployerDomain: true }), []);
  } finally {
    if (savedPushEnabled === undefined) delete process.env.REACT_APP_MONETAG_PUSH_ENABLED;
    else process.env.REACT_APP_MONETAG_PUSH_ENABLED = savedPushEnabled;
    if (savedPushUrl === undefined) delete process.env.REACT_APP_MONETAG_PUSH_SCRIPT_URL;
    else process.env.REACT_APP_MONETAG_PUSH_SCRIPT_URL = savedPushUrl;
  }
});
