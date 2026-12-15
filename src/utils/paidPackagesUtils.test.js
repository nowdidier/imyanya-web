import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_PAID_PACKAGES,
  CURRENCY_FORMAT_RWF,
  buildServiceOrderPayload,
  calculateCommissionEstimate,
  filterPaidPackages,
  validateServiceOrder,
} from "./paidPackagesUtils.js";

test("ALL_PAID_PACKAGES covers job seekers, employers, and spotlight pillars without ibibanza", () => {
  const pillars = new Set(ALL_PAID_PACKAGES.map((p) => p.pillar));
  assert.ok(pillars.has("job-seekers"));
  assert.ok(pillars.has("employers"));
  assert.ok(pillars.has("spotlight"));
  assert.equal(pillars.has("ibibanza"), false);

  const jsOnly = filterPaidPackages("job-seekers");
  assert.equal(jsOnly.length, 3);
  assert.equal(CURRENCY_FORMAT_RWF(3000), "3,000 RWF");
});

test("calculateCommissionEstimate computes recruitment mandate fees accurately", () => {
  const recruit = calculateCommissionEstimate({
    category: "recruitment",
    dealValueRwf: 800_000,
    tier: "standard",
  });
  assert.equal(recruit.commissionPct, 10);
  assert.equal(recruit.upfrontFeeRwf, 40_000);
  assert.equal(recruit.totalImyanyaFeeRwf, 80_000);

  const exec = calculateCommissionEstimate({
    category: "executive",
    dealValueRwf: 1_500_000,
  });
  assert.equal(exec.commissionPct, 12);
  assert.equal(exec.upfrontFeeRwf, 90_000);
  assert.equal(exec.totalImyanyaFeeRwf, 180_000);
});

test("validateServiceOrder blocks unpaid inbox requests on fixed-fee packages", () => {
  const rejected = validateServiceOrder({
    packageId: "js-cv-letter-submit",
    customerName: "Jean Luc",
    customerPhone: "0788123456",
    paymentMethod: "mtn-momo",
    txId: "",
    confirmedPolicy: true,
  });
  assert.equal(rejected.valid, false);
  assert.ok(rejected.errors.txId);

  const accepted = validateServiceOrder({
    packageId: "js-cv-letter-submit",
    customerName: "Jean Luc",
    customerPhone: "0788123456",
    paymentMethod: "mtn-momo",
    txId: "MP261208.1122.A987",
    confirmedPolicy: true,
    notes: "Finance officer position at BK",
  });
  assert.equal(accepted.valid, true);

  const payload = buildServiceOrderPayload({
    packageId: "js-cv-letter-submit",
    customerName: "Jean Luc",
    customerPhone: "0788123456",
    paymentMethod: "mtn-momo",
    txId: "MP261208.1122.A987",
  });
  assert.ok(payload.id.startsWith("ORD-"));
  assert.equal(payload.amountRwf, 3000);
  assert.equal(payload.status, "proof_submitted");
});

test("validateServiceOrder allows retainer quote request on full-recruitment mandate", () => {
  const valid = validateServiceOrder({
    packageId: "emp-full-recruitment",
    customerName: "BK Rwanda HR",
    customerPhone: "0783456789",
    paymentMethod: "mtn-momo",
    txId: "",
    confirmedPolicy: true,
  });
  assert.equal(valid.valid, true);
});
