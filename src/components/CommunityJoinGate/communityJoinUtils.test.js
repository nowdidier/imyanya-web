import test from "node:test";
import assert from "node:assert/strict";
import {
  COMMUNITY_PRE_JOIN_DISCLOSURES,
  MOMO_PAY_ID,
  formatCommunityUssdCode,
  getCommunityPlatformMeta,
  resolveCommunityPlatformFromUrl,
  validateCommunityJoinRequest,
} from "./communityJoinUtils.js";

test("community pre-join disclosures contain MoMo Pay 156833, pay-first rule, and zero personal phone numbers", () => {
  const combined = COMMUNITY_PRE_JOIN_DISCLOSURES.map(
    (item) => `${item.title} ${item.body}`
  ).join(" ");
  assert.ok(combined.includes(MOMO_PAY_ID));
  assert.ok(/pay first|payment first|before contacting admin/i.test(combined));
  assert.ok(/no personal phone/i.test(combined));
  assert.ok(!combined.includes("0789"));
  assert.ok(!combined.includes("789690247"));
  assert.ok(!combined.includes("789 690"));
});

test("resolveCommunityPlatformFromUrl identifies WhatsApp group and Telegram channel URLs", () => {
  assert.equal(
    resolveCommunityPlatformFromUrl("https://chat.whatsapp.com/L801wcjSyA7IJvIe38o8Pa"),
    "whatsapp"
  );
  assert.equal(
    resolveCommunityPlatformFromUrl("https://t.me/imyanya_rw"),
    "telegram"
  );
  assert.equal(
    resolveCommunityPlatformFromUrl("https://example.com/jobs"),
    null
  );
  assert.equal(getCommunityPlatformMeta("telegram").label, "Telegram Channel");
  assert.equal(formatCommunityUssdCode(2000), "*182*8*1*156833*2000#");
});

test("validateCommunityJoinRequest blocks unacknowledged or unsafe links", () => {
  const blocked = validateCommunityJoinRequest({
    platform: "whatsapp",
    url: "https://chat.whatsapp.com/L801wcjSyA7IJvIe38o8Pa",
    acknowledged: false,
  });
  assert.equal(blocked.valid, false);
  assert.ok(blocked.error.includes("156833"));

  const badUrl = validateCommunityJoinRequest({
    platform: "whatsapp",
    url: "javascript:alert(1)",
    acknowledged: true,
  });
  assert.equal(badUrl.valid, false);

  const allowed = validateCommunityJoinRequest({
    platform: "telegram",
    url: "https://t.me/imyanya_rw",
    acknowledged: true,
  });
  assert.equal(allowed.valid, true);
  assert.equal(allowed.platform, "telegram");
});
