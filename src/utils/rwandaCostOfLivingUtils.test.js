import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRwandaPayrollFromGross,
  solveRequiredGrossForNet,
  estimateRegElectricityCost,
  computeRwandaLivingCost,
  computeInflationProjection,
  formatCurrency,
  buildBudgetCsv,
  RWANDA_LOCATIONS,
} from "./rwandaCostOfLivingUtils.js";

test("RRA PAYE + 2026 RSSB payroll calculations follow exact brackets", () => {
  // Zero gross -> zero deductions
  const zero = calculateRwandaPayrollFromGross(0, "cbhi");
  assert.equal(zero.paye, 0);
  assert.equal(zero.netTakeHome, 0);

  // 60,000 RWF gross -> 0 PAYE (tax-free band), 6% pension (3,600), 0.3% maternity (180), CBHI 0.5% of remaining
  const low = calculateRwandaPayrollFromGross(60000, "cbhi");
  assert.equal(low.paye, 0);
  assert.equal(low.rssbPensionEmployee, 3600);
  assert.equal(low.maternityEmployee, 180);
  assert.ok(low.netTakeHome > 55000 && low.netTakeHome < 57000);

  // 1,000,000 RWF gross:
  // PAYE = 0 + 4,000 (60-100k) + 20,000 (100-200k) + 240,000 (200k-1M @ 30%) = 264,000 RWF
  // Pension 6% = 60,000; Maternity 0.3% = 3,000; pre-CBHI net = 673,000; CBHI 0.5% = 3,365 -> net = 669,635
  const million = calculateRwandaPayrollFromGross(1000000, "cbhi");
  assert.equal(million.paye, 264000);
  assert.equal(million.rssbPensionEmployee, 60000);
  assert.equal(million.maternityEmployee, 3000);
  assert.equal(million.medicalEmployee, 3365);
  assert.equal(million.netTakeHome, 669635);
});

test("solveRequiredGrossForNet solves minimum gross that yields >= target net", () => {
  const targets = [250000, 750000, 1200000, 2500000];
  for (const targetNet of targets) {
    const solved = solveRequiredGrossForNet(targetNet, "cbhi");
    assert.ok(solved.netTakeHome >= targetNet, `Expected net ${solved.netTakeHome} >= ${targetNet}`);
    assert.ok(solved.netTakeHome - targetNet < 1500, "Solver should converge within 1,500 RWF net");
  }
});

test("REG CashPower progressive residential tariff computes tiers properly", () => {
  const power = estimateRegElectricityCost(75);
  // 20*89 (1780) + 30*310 (9300) + 25*369 (9225) = 20,305 RWF
  assert.equal(power.totalRwf, 20305);
  assert.equal(power.breakdown.length, 3);
});

test("computeRwandaLivingCost produces realistic ordering across Kigali and secondary cities", () => {
  const kigaliPrime = computeRwandaLivingCost({
    location: "kigali-prime",
    householdSize: 1,
    accommodationType: "studio",
    transportMode: "mixed",
    diningHabits: "occasional",
    savingsRatePct: 20,
  });
  const huye = computeRwandaLivingCost({
    location: "huye",
    householdSize: 1,
    accommodationType: "studio",
    transportMode: "mixed",
    diningHabits: "occasional",
    savingsRatePct: 20,
  });

  assert.ok(kigaliPrime.totalLivingExpenses > huye.totalLivingExpenses * 1.7);
  assert.ok(kigaliPrime.comfortablePayroll.grossMonthly > kigaliPrime.minimumPayroll.grossMonthly);
  assert.equal(kigaliPrime.cityComparisons.length, RWANDA_LOCATIONS.length);
});

test("currency conversion, CPI projection, and CSV generation format cleanly", () => {
  const usd = formatCurrency(1480000, "USD", { USD: 1 / 1480 });
  assert.equal(usd, "$1,000");

  const proj = computeInflationProjection(1000000, 5, 2);
  assert.equal(proj.length, 3);
  assert.equal(proj[2].monthlyRwf, 1103000); // 1M * 1.05^2 rounded to 1000

  const result = computeRwandaLivingCost({ location: "kigali-mid" });
  const csv = buildBudgetCsv(result, "USD", { USD: 1 / 1480 });
  assert.ok(csv.includes("Housing & Rent"));
  assert.ok(csv.includes("Target Gross Salary"));
});
