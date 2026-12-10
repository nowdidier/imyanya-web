import test from "node:test";
import assert from "node:assert/strict";
import {
  buildUnifiedCurrentUser,
  extractApiErrorMessages,
  extractPrefillFromUser,
  hashPasswordWithSalt,
  normalizeAuthEmail,
  shouldFallbackAuthOnError,
  toFirestoreSafeAccountPayload,
  verifyPasswordHash,
} from "./authSessionUtils.js";

test("normalizeAuthEmail trims and lowercases email addresses", () => {
  assert.equal(normalizeAuthEmail("  NowDidier@Gmail.COM "), "nowdidier@gmail.com");
  assert.equal(normalizeAuthEmail(""), "");
});

test("hashPasswordWithSalt + verifyPasswordHash roundtrip succeeds and rejects wrong passwords", async () => {
  const stored = await hashPasswordWithSalt("Kigali#2026!");
  assert.ok(stored.startsWith("s256:") || stored.startsWith("f64:"));
  assert.equal(await verifyPasswordHash("Kigali#2026!", stored), true);
  assert.equal(await verifyPasswordHash("WrongPass123!", stored), false);
  assert.equal(await verifyPasswordHash("Kigali#2026!", "corrupt"), false);
});

test("shouldFallbackAuthOnError triggers fallback on missing clientId, network failure, or 500s, not 400 validation errors", () => {
  assert.equal(shouldFallbackAuthOnError(null, { clientIdConfigured: false }), true);
  assert.equal(shouldFallbackAuthOnError(new Error("Network"), { clientIdConfigured: true }), true);
  assert.equal(
    shouldFallbackAuthOnError({ response: { status: 500, data: "Server error" } }, { clientIdConfigured: true }),
    true
  );
  assert.equal(
    shouldFallbackAuthOnError({ response: { status: 400, data: { errors: { email: ["Already exists"] } } } }, { clientIdConfigured: true }),
    false
  );
  assert.equal(
    shouldFallbackAuthOnError({ response: { status: 401, data: { detail: "Invalid credentials" } } }, { clientIdConfigured: true }),
    false
  );
});

test("extractApiErrorMessages surfaces errors nested even in 200 responses", () => {
  const msgs = extractApiErrorMessages({
    data: { errors: { errorMessage: ["Email does not exist"] } },
  });
  assert.deepEqual(msgs, ["Email does not exist"]);
});

test("buildUnifiedCurrentUser & extractPrefillFromUser produce unified cross-feature details", () => {
  const user = buildUnifiedCurrentUser({
    uid: "uid_99",
    displayName: "Keza Aline",
    email: "KEZA@IMYANYA.RW",
    phone: "0789112233",
    roleName: "JOB_SEEKER",
  });
  assert.equal(user.unifiedAccess, true);
  assert.equal(user.email, "keza@imyanya.rw");

  const prefill = extractPrefillFromUser(user);
  assert.equal(prefill.fullName, "Keza Aline");
  assert.equal(prefill.email, "keza@imyanya.rw");
  assert.equal(prefill.phone, "0789112233");
  assert.equal(prefill.isSignedIn, true);
});

test("toFirestoreSafeAccountPayload never includes passwordHash and only contains allowed schema keys", () => {
  const payload = toFirestoreSafeAccountPayload({
    id: "u1",
    fullName: "Ntwari Jean",
    email: "ntwari@example.com",
    passwordHash: "SECRET_HASH",
    roleName: "EMPLOYER",
  });
  assert.equal("passwordHash" in payload, false);
  const allowedKeys = new Set(["userId", "name", "email", "avatarUrl", "company", "createdAt"]);
  Object.keys(payload).forEach((key) => assert.ok(allowedKeys.has(key)));
});
