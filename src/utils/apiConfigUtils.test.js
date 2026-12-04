import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_BACKEND_ORIGIN,
  isProxiedFrontendHost,
  normalizeBackendOrigin,
  resolveApiBaseUrl,
  resolveBackendProxyTarget,
} from "./apiConfigUtils.js";
import { getSocialAuthConfigIssue } from "./authErrorMessage.js";

test("normalizeBackendOrigin accepts https/http origins, strips /api suffix, and rejects unsafe schemes", () => {
  assert.equal(
    normalizeBackendOrigin("https://api.imyanya.rw/api/"),
    "https://api.imyanya.rw"
  );
  assert.equal(
    normalizeBackendOrigin("https://philosophical-ariel-novarwa-4fd2a870.koyeb.app/"),
    "https://philosophical-ariel-novarwa-4fd2a870.koyeb.app"
  );
  assert.equal(normalizeBackendOrigin("javascript:alert(1)"), "");
  assert.equal(normalizeBackendOrigin("not-a-url"), "");
});

test("resolveApiBaseUrl routes proxied hosts via /api/ and supports explicit direct overrides", () => {
  assert.equal(isProxiedFrontendHost("localhost"), true);
  assert.equal(isProxiedFrontendHost("imyanya.rw"), true);
  assert.equal(
    isProxiedFrontendHost("ais-dev-demo.europe-west2.run.app"),
    true
  );
  assert.equal(isProxiedFrontendHost("custom-static.example.com"), false);

  assert.equal(
    resolveApiBaseUrl({
      envBaseUrl: "https://api.imyanya.rw",
      hostname: "localhost",
    }),
    "/api/"
  );
  assert.equal(
    resolveApiBaseUrl({
      envBaseUrl: "https://api.imyanya.rw",
      hostname: "custom-static.example.com",
    }),
    "https://api.imyanya.rw/api/"
  );
  assert.equal(
    resolveApiBaseUrl({
      envBaseUrl: "https://api.imyanya.rw/api",
      hostname: "imyanya.rw",
      forceDirect: true,
    }),
    "https://api.imyanya.rw/api/"
  );
  assert.equal(
    resolveBackendProxyTarget(""),
    DEFAULT_BACKEND_ORIGIN
  );
});

test("public OAuth client IDs satisfy frontend config validation", () => {
  assert.equal(
    getSocialAuthConfigIssue("google", {
      googleClientId:
        "139891808970-92vejo6c8f9pdik09v2e33dctokrar08.apps.googleusercontent.com",
    }),
    null
  );
  assert.equal(
    getSocialAuthConfigIssue("facebook", {
      facebookAppId: "1594664218457318",
    }),
    null
  );
});
