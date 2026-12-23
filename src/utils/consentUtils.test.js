import test from "node:test";
import assert from "node:assert/strict";
import {
  CONSENT_MAX_AGE_MS,
  buildConsentPreferences,
  buildGoogleConsentModePayload,
  hasAdvertisingConsent,
  hasAnalyticsConsent,
  parseStoredConsent,
} from "./consentUtils.js";

test("buildConsentPreferences enforces necessary=true and boolean categories", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  const prefs = buildConsentPreferences({ analytics: 1, advertising: 0 }, now);
  assert.equal(prefs.necessary, true);
  assert.equal(prefs.analytics, true);
  assert.equal(prefs.advertising, false);
  assert.equal(prefs.updatedAt, "2026-12-23T12:00:00.000Z");
});

test("parseStoredConsent rejects corrupted, outdated-version, and expired entries", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  assert.equal(parseStoredConsent("not-json", now), null);
  assert.equal(
    parseStoredConsent(JSON.stringify({ version: 99, analytics: true, advertising: true, updatedAt: now.toISOString() }), now),
    null
  );
  const expiredDate = new Date(now.getTime() - CONSENT_MAX_AGE_MS - 1000).toISOString();
  assert.equal(
    parseStoredConsent(JSON.stringify({ version: 1, analytics: true, advertising: true, updatedAt: expiredDate }), now),
    null
  );
  const valid = parseStoredConsent(
    JSON.stringify({ version: 1, analytics: false, advertising: true, updatedAt: now.toISOString() }),
    now
  );
  assert.equal(hasAdvertisingConsent(valid), true);
  assert.equal(hasAnalyticsConsent(valid), false);
});

test("buildGoogleConsentModePayload maps preferences to Consent Mode v2 flags", () => {
  const denied = buildGoogleConsentModePayload(null);
  assert.equal(denied.ad_storage, "denied");
  assert.equal(denied.ad_user_data, "denied");
  assert.equal(denied.ad_personalization, "denied");
  assert.equal(denied.analytics_storage, "denied");
  assert.equal(denied.security_storage, "granted");

  const granted = buildGoogleConsentModePayload({ analytics: true, advertising: true });
  assert.equal(granted.ad_storage, "granted");
  assert.equal(granted.ad_user_data, "granted");
  assert.equal(granted.ad_personalization, "granted");
  assert.equal(granted.analytics_storage, "granted");
});
