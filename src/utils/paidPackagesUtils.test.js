import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_PAID_PACKAGES,
  buildServiceOrderPayload,
  calculateCommissionEstimate,
  filterPaidPackages,
  validateServiceOrder,
} from "./paidPackagesUtils";

test("ALL_PAID_PACKAGES covers job seekers, employers, ibibanza, and spotlight pillars", () => {
  const pillars = new Set(ALL_PAID_PACKAGES.map((p) => p.pillar));
  assert.ok(pillars.has("job-seekers"));
  assert.ok(pillars.has("employers"));
  assert.ok(pillars.has("ibibanza"));
  assert.ok(pillars.has("spotlight"));

  const jsOnly = filterPaidPackages("job-seekers");
  assert.equal(jsOnly.length, 3);
  const landOnly = filterPaidPackages("ibibanza");
  assert.equal(landOnly.length, 4);
});

test("calculateCommissionEstimate computes brokerage revenue across land tiers & recruitment", () => {
  const stdLand = calculateCommissionEstimate({
    category: "ibibanza",
    dealValueRwf: 40_000_000,
    tier: "standard",
  });
  assert.equal(stdLand.commissionPct, 4);
  assert.equal(stdLand.upfrontFeeRwf, 0);
  assert.equal(stdLand.closingBalanceRwf, 1_600_000);
  assert.equal(stdLand.totalImyanyaFeeRwf, 1_600_000);
  assert.equal(stdLand.clientNetRwf, 38_400_000);

  const spotlightLand = calculateCommissionEstimate({
    category: "ibibanza",
    dealValueRwf: 40_000_000,
    tier: "spotlight",
  });
  assert.equal(spotlightLand.commissionPct, 2.5);
  assert.equal(spotlightLand.upfrontFeeRwf, 10_000);
  assert.equal(spotlightLand.closingBalanceRwf, 1_000_000);
  assert.equal(spotlightLand.totalImyanyaFeeRwf, 1_010_000);

  const recruit = calculateCommissionEstimate({
    category: "recruitment",
    dealValueRwf: 800_000,
  });
  assert.equal(recruit.upfrontFeeRwf, 40_000);
  assert.equal(recruit.totalImyanyaFeeRwf, 80_000);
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

test("validateServiceOrder allows zero-upfront commission mandate without MoMo txId", () => {
  const valid = validateServiceOrder({
    packageId: "land-commission-only",
    customerName: "Divine Mukamana",
    customerPhone: "0783456789",
    paymentMethod: "mtn-momo",
    txId: "",
    confirmedPolicy: true,
  });
  assert.equal(valid.valid, true);
});
