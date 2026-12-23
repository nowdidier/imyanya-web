import test from "node:test";
import assert from "node:assert/strict";
import {
  COMMUNITY_PRE_JOIN_DISCLOSURES,
  MOMO_PAY_ID,
  OFFICIAL_COMMUNITY_PLATFORMS,
  resolveCommunityPlatformFromUrl,
  validateCommunityJoinRequest,
} from "./communityJoinUtils.js";

test("community pre-join disclosures contain MoMo Pay 156833, pay-first rule, user-choice policy, and zero personal phone numbers", () => {
  const combined = JSON.stringify(COMMUNITY_PRE_JOIN_DISCLOSURES);
  assert.ok(combined.includes(MOMO_PAY_ID));
  assert.ok(/pay before reaching out to admin|payment first/i.test(combined));
  assert.ok(/your choice/i.test(combined));
  assert.ok(!combined.includes("0789"));
  assert.ok(!combined.includes("789690247"));
});

test("resolveCommunityPlatformFromUrl identifies all official Imyanya group, channel, and social URLs", () => {
  for (const platform of OFFICIAL_COMMUNITY_PLATFORMS) {
    assert.equal(resolveCommunityPlatformFromUrl(platform.url), platform.id);
    assert.ok(/^https:\/\//i.test(platform.url));
  }
  assert.equal(resolveCommunityPlatformFromUrl("https://example.com"), null);
});

test("validateCommunityJoinRequest blocks unacknowledged or unsafe links", () => {
  assert.equal(
    validateCommunityJoinRequest({
      platform: "whatsapp",
      url: "https://chat.whatsapp.com/L801wcjSyA7IJvIe38o8Pa",
      acknowledged: false,
    }).valid,
    false
  );
  assert.equal(
    validateCommunityJoinRequest({
      platform: "youtube",
      url: "https://www.youtube.com/@imyanyarw",
      acknowledged: true,
    }).valid,
    true
  );
  assert.equal(
    validateCommunityJoinRequest({
      platform: "telegram",
      url: "javascript:alert(1)",
      acknowledged: true,
    }).valid,
    false
  );
});
