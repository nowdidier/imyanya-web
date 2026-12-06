import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  RPPA_PDF_URL,
  buildRppaCompanySlug,
  filterRppaCompanies,
  findRppaCompanyBySlug,
  findRppaContractorMatch,
  hydrateRppaDataset,
} from "./rppaDirectoryUtils";

test("hydrates the official RPPA Category F dataset with all 4,839 sequential entries and zero blanks", () => {
  const jsonPath = path.resolve(
    process.cwd(),
    "public/data/rppa-category-f-companies.json"
  );
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const dataset = hydrateRppaDataset(raw);

  assert.equal(dataset.totalCount, 4839);
  assert.equal(dataset.records.length, 4839);
  assert.equal(dataset.pdfUrl, RPPA_PDF_URL);
  assert.equal(dataset.refNumber, "N°010/2025/2026-0380/RPPA");

  const seenSlugs = new Set();
  for (let i = 0; i < dataset.records.length; i++) {
    const rec = dataset.records[i];
    assert.equal(rec.no, i + 1, `Expected sequence ${i + 1} at index ${i}`);
    assert.ok(rec.companyName.length > 0, `Empty name at row ${rec.no}`);
    assert.ok(rec.tin.length > 0, `Empty TIN at row ${rec.no}`);
    assert.ok(rec.slug.length > 0, `Empty slug at row ${rec.no}`);
    assert.equal(seenSlugs.has(rec.slug), false, `Duplicate slug ${rec.slug}`);
    seenSlugs.add(rec.slug);
    assert.ok(
      rec.categoryCodes.length > 0,
      `Missing categories at row ${rec.no}`
    );
  }

  assert.equal(seenSlugs.size, 4839);

  const diskSitemapPath = path.resolve(
    process.cwd(),
    `public${RPPA_PDF_URL}`
  );
  assert.equal(fs.existsSync(diskSitemapPath), true);
});

test("filterRppaCompanies filters accurately by company name, TIN, row number, and specialty category", () => {
  const dataset = hydrateRppaDataset({
    records: [
      [1, '"E.C.C"', "101400346", "BMRD"],
      [277, "ANMK Ltd", "109473833", "BWMRD"],
      [1046, "DR. EUSEBIUS JUMA MUKHWANA", "AK0000362", "W"],
      [4839, "KRAFTIG SOLUTIONS Ltd", "135613002", "BWMRD"],
    ],
  });

  const byTin = filterRppaCompanies(dataset.records, { query: "135613002" });
  assert.equal(byTin.length, 1);
  assert.equal(byTin[0].companyName, "KRAFTIG SOLUTIONS Ltd");

  const byAlphaTin = filterRppaCompanies(dataset.records, { query: "AK0000362" });
  assert.equal(byAlphaTin.length, 1);
  assert.equal(byAlphaTin[0].no, 1046);

  const byPunctuation = filterRppaCompanies(dataset.records, { query: "ECC" });
  assert.equal(byPunctuation.length, 1);
  assert.equal(byPunctuation[0].no, 1);

  const byRowNumber = filterRppaCompanies(dataset.records, { query: "#277" });
  assert.equal(byRowNumber.length, 1);
  assert.equal(byRowNumber[0].companyName, "ANMK Ltd");

  const damsOnly = filterRppaCompanies(dataset.records, { categoryCode: "D" });
  assert.equal(damsOnly.length, 3);

  const waterAndSearch = filterRppaCompanies(dataset.records, {
    query: "anmk",
    categoryCode: "W",
  });
  assert.equal(waterAndSearch.length, 1);
  assert.equal(waterAndSearch[0].tin, "109473833");
});

test("findRppaContractorMatch matches registered companies by taxCode TIN or normalized name", () => {
  const dataset = hydrateRppaDataset({
    refNumber: "N°010/2025/2026-0380/RPPA",
    publishedDate: "2025-12-11",
    records: [
      [277, "ANMK Ltd", "109473833", "BWMRD"],
      [4839, "KRAFTIG SOLUTIONS Ltd", "135613002", "BR"],
    ],
  });

  const byTax = findRppaContractorMatch(dataset, {
    companyName: "Different Trading Name",
    taxCode: "109473833",
  });
  assert.ok(byTax);
  assert.equal(byTax.matchedBy, "tin");
  assert.equal(byTax.no, 277);

  const byName = findRppaContractorMatch(dataset, {
    companyName: "Kraftig Solutions Limited",
    taxCode: "",
  });
  assert.ok(byName);
  assert.equal(byName.matchedBy, "name");
  assert.equal(byName.tin, "135613002");

  const none = findRppaContractorMatch(dataset, {
    companyName: "Nonexistent Bakery Shop",
    taxCode: "999999999",
  });
  assert.equal(none, null);
});

test("buildRppaCompanySlug and findRppaCompanyBySlug resolve registered businesses reliably", () => {
  const dataset = hydrateRppaDataset({
    records: [
      [1, '"E.C.C"', "101400346", "BMRD"],
      [277, "ANMK Ltd", "109473833", "BWMRD"],
      [1046, "DR. EUSEBIUS JUMA MUKHWANA", "AK0000362", "W"],
    ],
  });

  const eccSlug = buildRppaCompanySlug(dataset.records[0]);
  assert.equal(eccSlug, "e-c-c-tin-101400346");
  assert.equal(findRppaCompanyBySlug(dataset, eccSlug)?.tin, "101400346");
  assert.equal(findRppaCompanyBySlug(dataset, "rppa-109473833")?.no, 277);
  assert.equal(findRppaCompanyBySlug(dataset, "AK0000362")?.no, 1046);
  assert.equal(findRppaCompanyBySlug(dataset, "missing-company-xyz"), null);
});
