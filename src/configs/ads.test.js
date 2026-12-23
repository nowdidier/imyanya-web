import test from "node:test";
import assert from "node:assert/strict";
import {
  isMonetagExcludedPath,
  isSafeHttpsScriptUrl,
  shouldLoadMonetagAds,
} from "./ads.js";

test("isMonetagExcludedPath blocks auth, dashboard, application, employer, chat, and checkout routes", () => {
  const blocked = [
    "/dang-nhap",
    "/dang-ky",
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
  ];
  for (const path of blocked) {
    assert.equal(isMonetagExcludedPath(path), true, `Expected blocked: ${path}`);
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
    "/companies",
    "/career-tools",
  ];
  for (const path of allowed) {
    assert.equal(isMonetagExcludedPath(path), false, `Expected allowed: ${path}`);
  }
});

test("shouldLoadMonetagAds enforces enabled flag, non-employer domain, safe HTTPS URL, and allowed route", () => {
  const validUrl = "https://example.monetag-tag.test/tag.min.js";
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
    }),
    true
  );
  assert.equal(isSafeHttpsScriptUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpsScriptUrl(validUrl), true);
});
