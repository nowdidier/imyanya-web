import test from "node:test";
import assert from "node:assert/strict";
import {
  JOB_ALERT_DISTRICTS,
  JOB_ALERT_SECTORS,
  buildJobAlertPayload,
  hashAlertEmail,
  isValidAlertEmail,
  maskAlertEmail,
  normalizeAlertEmail,
  validateJobAlertSubscription,
} from "./jobAlertNewsletterUtils.js";

test("normalizeAlertEmail trims and lowercases email addresses", () => {
  assert.equal(normalizeAlertEmail("  Kigali.Seeker@Example.COM  "), "kigali.seeker@example.com");
});

test("validateJobAlertSubscription rejects empty and malformed emails", () => {
  const emptyRes = validateJobAlertSubscription({ email: "   " });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.email);

  const badRes = validateJobAlertSubscription({ email: "not-an-email" });
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors.email);

  const longEmail = `${"a".repeat(155)}@rw.rw`;
  assert.equal(isValidAlertEmail(longEmail), false);
});

test("validateJobAlertSubscription applies safe defaults and accepts valid inputs", () => {
  const res = validateJobAlertSubscription({
    email: "Amahoro@Imyanya.rw",
    sector: "",
    district: "",
    source: "unknown_place",
  });
  assert.equal(res.valid, true);
  assert.equal(res.normalized.email, "amahoro@imyanya.rw");
  assert.equal(res.normalized.sector, JOB_ALERT_SECTORS[0]);
  assert.equal(res.normalized.district, JOB_ALERT_DISTRICTS[0]);
  assert.equal(res.normalized.source, "home_page");
});

test("buildJobAlertPayload generates blueprint-compliant Firestore document structure", () => {
  const payload = buildJobAlertPayload(
    {
      email: "User@KigaliTech.rw",
      sector: "Information Technology & Software",
      district: "Kigali (Nyarugenge / Gasabo / Kicukiro)",
      source: "jobs_page",
    },
    1765700000000
  );

  assert.match(payload.id, /^[a-zA-Z0-9_-]+$/);
  assert.ok(payload.id.length > 0 && payload.id.length <= 128);
  assert.equal(payload.email, "user@kigalitech.rw");
  assert.equal(payload.emailHash, hashAlertEmail("user@kigalitech.rw"));
  assert.match(payload.emailHash, /^[a-zA-Z0-9_-]{4,64}$/);
  assert.equal(payload.sector, "Information Technology & Software");
  assert.equal(payload.district, "Kigali (Nyarugenge / Gasabo / Kicukiro)");
  assert.equal(payload.frequency, "daily");
  assert.equal(payload.status, "active");
  assert.equal(payload.source, "jobs_page");
});

test("maskAlertEmail hides middle characters for safe client summary storage", () => {
  assert.equal(maskAlertEmail("didier@imyanya.rw"), "d***r@imyanya.rw");
  assert.equal(maskAlertEmail("ab@imyanya.rw"), "a***@imyanya.rw");
});
