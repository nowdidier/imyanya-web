import test from "node:test";
import assert from "node:assert/strict";
import {
  IBIBANZA_SLOGAN,
  SEED_LAND_PLOTS,
  buildComparisonCsv,
  buildPlotSubmissionRecord,
  calculateMortgageComparison,
  calculatePlotCommissionEconomics,
  evaluatePlotValueScore,
  filterPlots,
  maskUpiNumber,
  validateDistrictPlotAlert,
  validatePlotInquiry,
  validatePlotSubmission,
} from "./ibibanzaUtils";

test("SEED_LAND_PLOTS has valid coordinates across Rwanda districts", () => {
  assert.ok(SEED_LAND_PLOTS.length >= 10);
  assert.equal(IBIBANZA_SLOGAN, "Imyanya y'ibibanza");
  for (const plot of SEED_LAND_PLOTS) {
    assert.ok(plot.id && plot.slug && plot.title);
    assert.ok(plot.lat > -3 && plot.lat < -1, `invalid lat on ${plot.id}`);
    assert.ok(plot.lng > 28.5 && plot.lng < 31, `invalid lng on ${plot.id}`);
    assert.ok(plot.priceRwf > 1_000_000);
    assert.ok(plot.plotSizeSqm >= 200);
    assert.ok(plot.commissionPct >= 2 && plot.commissionPct <= 10);
  }
});

test("filterPlots filters by district, zoning, price ceiling, and query", () => {
  const gasabo = filterPlots(SEED_LAND_PLOTS, { district: "Gasabo" });
  assert.ok(gasabo.length >= 2);
  assert.ok(gasabo.every((p) => p.district === "Gasabo"));

  const affordable = filterPlots(SEED_LAND_PLOTS, { maxPriceRwf: 20_000_000 });
  assert.ok(affordable.length >= 2);
  assert.ok(affordable.every((p) => p.priceRwf <= 20_000_000));

  const commercial = filterPlots(SEED_LAND_PLOTS, {
    zoningType: "Commercial Spot",
  });
  assert.ok(commercial.length >= 2);
  assert.ok(commercial.every((p) => p.zoningType === "Commercial Spot"));

  const keyword = filterPlots(SEED_LAND_PLOTS, { query: "bugesera" });
  assert.equal(keyword.length, 1);
  assert.equal(keyword[0].district, "Bugesera");
});

test("calculatePlotCommissionEconomics computes exact commission and net seller proceeds", () => {
  const result = calculatePlotCommissionEconomics({
    askingPriceRwf: 50_000_000,
    commissionPct: 4,
    upfrontFeeRwf: 10_000,
    plotSizeSqm: 500,
  });

  assert.equal(result.commissionEarnedRwf, 2_000_000);
  assert.equal(result.netToSellerRwf, 48_000_000);
  assert.equal(result.pricePerSqmRwf, 100_000);
  assert.equal(result.totalImyanyaRevenueRwf, 2_010_000);
  assert.equal(result.estimatedRdbTitleTransferFeeRwf, 30_000);
});

test("maskUpiNumber keeps district/sector prefix while masking exact parcel suffix", () => {
  assert.equal(maskUpiNumber("1/02/09/03/4512"), "1/02/09/***");
  assert.equal(maskUpiNumber(""), "UPI Verified at Viewing");
});

test("validatePlotSubmission enforces required fields and commission mandate checkbox", () => {
  const invalid = validatePlotSubmission({
    title: "Plot",
    district: "",
    agreedCommission: false,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.district);
  assert.ok(invalid.errors.agreedCommission);

  const validDraft = {
    title: "500 m² Residential Plot in Rusororo",
    district: "Gasabo",
    sectorAddress: "Rusororo Sector, Kabuga Cell",
    zoningType: "Residential Plot",
    plotSizeSqm: 500,
    priceRwf: 28_000_000,
    lat: -1.94,
    lng: 30.2,
    summary: "Flat residential plot 300m from tarmac with electricity and water.",
    sellerName: "Jean Bosco Mugisha",
    sellerPhone: "0788123456",
    sellerEmail: "bosco@example.rw",
    commissionPct: 4,
    agreedCommission: true,
    listingPackage: "commission-only",
  };
  const checked = validatePlotSubmission(validDraft);
  assert.equal(checked.valid, true);

  const built = buildPlotSubmissionRecord(validDraft);
  assert.ok(built.publicPlot.id.startsWith("gasabo-500-m2-residential-plot"));
  assert.equal(built.publicPlot.pricePerSqmRwf, 56_000);
  assert.equal(built.sellerRegistration.agreedCommissionPct, 4);
});

test("validatePlotInquiry enforces commission protection and counter-offer amounts", () => {
  const fail = validatePlotInquiry({ buyerName: "A", buyerPhone: "123", agreedCommissionIntro: false });
  assert.equal(fail.valid, false);
  assert.ok(fail.errors.buyerName);
  assert.ok(fail.errors.buyerPhone);
  assert.ok(fail.errors.agreedCommissionIntro);

  const badOffer = validatePlotInquiry({
    buyerName: "Alice Uwase",
    buyerPhone: "0789112233",
    inquiryType: "buyer_offer",
    offerPriceRwf: 1000,
    agreedCommissionIntro: true,
  });
  assert.equal(badOffer.valid, false);
  assert.ok(badOffer.errors.offerPriceRwf);

  const ok = validatePlotInquiry({
    buyerName: "Alice Uwase",
    buyerPhone: "0789112233",
    inquiryType: "buyer_offer",
    offerPriceRwf: 34_000_000,
    agreedCommissionIntro: true,
  });
  assert.equal(ok.valid, true);
});

test("evaluatePlotValueScore, calculateMortgageComparison, validateDistrictPlotAlert, and buildComparisonCsv work accurately", () => {
  const score = evaluatePlotValueScore(SEED_LAND_PLOTS[0]);
  assert.ok(score.districtMedianSqmRwf > 0);
  assert.ok(score.badgeLabel);

  const mortgage = calculateMortgageComparison({
    priceRwf: 40_000_000,
    downPaymentPct: 25,
    annualRatePct: 16,
    years: 10,
  });
  assert.equal(mortgage.downPaymentRwf, 10_000_000);
  assert.equal(mortgage.loanPrincipalRwf, 30_000_000);
  assert.ok(mortgage.monthlyPaymentRwf > 450_000 && mortgage.monthlyPaymentRwf < 560_000);
  assert.equal(mortgage.upfrontCashNeededRwf, 10_030_000);

  const badAlert = validateDistrictPlotAlert({ district: "", buyerName: "A", buyerPhone: "12", maxBudgetRwf: 100 });
  assert.equal(badAlert.valid, false);
  const okAlert = validateDistrictPlotAlert({ district: "Bugesera", buyerName: "Jean Paul", buyerPhone: "0788001122", maxBudgetRwf: 18_000_000 });
  assert.equal(okAlert.valid, true);

  const csv = buildComparisonCsv(SEED_LAND_PLOTS.slice(0, 2));
  assert.match(csv, /^Title,District,Sector Address/);
  assert.ok(csv.split("\n").length === 3);
});

