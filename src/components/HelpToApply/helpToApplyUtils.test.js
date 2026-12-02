import test from "node:test";
import assert from "node:assert/strict";
import {
  buildApplicantMessage,
  buildEmployerMessage,
  buildInboxEmailMailtoUrl,
  buildMomoTelUri,
  buildMomoUssdCode,
  buildPaymentProofPayload,
  generateHelpOrderRef,
  helpPriceLabel,
  normalizeRwandaLocalPhone,
  submitPaymentProofToInbox,
  validatePaymentProofSubmission,
  validateProofFile,
} from "./helpToApplyUtils";

test("normalizeRwandaLocalPhone & USSD/tel builders generate dialable payment URIs", () => {
  assert.equal(normalizeRwandaLocalPhone("250 789 690 247"), "0789690247");
  assert.equal(normalizeRwandaLocalPhone("0789 690 247"), "0789690247");

  const ussd = buildMomoUssdCode("mtn-momo", "0789 690 247", 2000);
  assert.equal(ussd, "*182*1*1*0789690247*2000#");
  assert.equal(buildMomoTelUri(ussd), "tel:*182*1*1*0789690247*2000%23");

  assert.equal(buildMomoUssdCode("payment-link", "0789 690 247", 2000), "");
  assert.equal(buildMomoUssdCode("mtn-momo", "0789 690 247", 0), "");
});

test("generateHelpOrderRef & message formatters produce clean structured WhatsApp orders", () => {
  const ref = generateHelpOrderRef(new Date("2026-12-02T10:00:00Z"), "AB12");
  assert.equal(ref, "IMY-261202-AB12");
  assert.equal(helpPriceLabel(3000), "3,000 RWF");

  const applicantMsg = buildApplicantMessage({
    service: { id: "cv-letter-submit", label: "CV + letter + submit", price: 3000 },
    jobTitle: "Rwanda Procurement Specialist",
    jobUrl: "https://imyanya.rw/viec-lam/opp-demo",
    source: "job-detail",
    sourceLabels: { "job-detail": "Job page" },
    orderRef: ref,
    paymentMethod: "mtn-momo",
    fullName: "Aline Uwase",
    payerPhone: "0788123456",
    payerEmail: "aline@example.com",
    txId: "TX998811",
    proofFileName: "momo-receipt.png",
    notes: "Please submit before Friday",
  });
  assert.equal(applicantMsg.includes("Reference: IMY-261202-AB12"), true);
  assert.equal(applicantMsg.includes("Payment method: MTN MoMo"), true);
  assert.equal(applicantMsg.includes("Transaction ID: TX998811"), true);
  assert.equal(applicantMsg.includes("Proof of payment file: momo-receipt.png"), true);
  assert.equal(applicantMsg.includes("Source: Job page"), true);

  const employerMsg = buildEmployerMessage({
    service: { id: "full-recruitment", label: "Recruitment yuzuye", price: null },
    company: "Kigali Tech",
    orderRef: ref,
    paymentMethod: "payment-link",
  });
  assert.equal(employerMsg.includes("Ikigo: Kigali Tech"), true);
  assert.equal(employerMsg.includes("Igiciro: Tuvugane"), true);
});

test("validatePaymentProofSubmission & validateProofFile enforce payment proof before inbox submission", () => {
  const badFile = validateProofFile({ name: "script.exe", type: "application/x-msdownload", size: 1024 });
  assert.equal(badFile.valid, false);

  const tooBig = validateProofFile({ name: "receipt.png", type: "image/png", size: 6 * 1024 * 1024 });
  assert.equal(tooBig.valid, false);

  const goodFile = validateProofFile({ name: "momo.jpg", type: "image/jpeg", size: 120000 });
  assert.equal(goodFile.valid, true);

  const missingProof = validatePaymentProofSubmission({
    isQuoteOnly: false,
    paymentMethod: "mtn-momo",
    fullName: "Aline",
    payerPhone: "0788123456",
    txId: "",
    proofFile: null,
  });
  assert.equal(missingProof.valid, false);
  assert.ok(missingProof.errors.proof);

  const validWithTx = validatePaymentProofSubmission({
    isQuoteOnly: false,
    paymentMethod: "mtn-momo",
    fullName: "Aline",
    payerPhone: "0788123456",
    txId: "MP261202.1234",
    proofFile: null,
  });
  assert.equal(validWithTx.valid, true);

  const validWithScreenshot = validatePaymentProofSubmission({
    isQuoteOnly: false,
    paymentMethod: "airtel-money",
    fullName: "Aline",
    payerEmail: "aline@example.com",
    txId: "",
    proofFile: { name: "receipt.png", type: "image/png", size: 50000 },
  });
  assert.equal(validWithScreenshot.valid, true);

  const quoteBypass = validatePaymentProofSubmission({ isQuoteOnly: true });
  assert.equal(quoteBypass.valid, true);
});

test("buildPaymentProofPayload, buildInboxEmailMailtoUrl & submitPaymentProofToInbox target support inbox", async () => {
  const payload = buildPaymentProofPayload({
    orderRef: "IMY-261202-ABCD",
    service: { id: "submit-only", label: "Submit only", price: 1000 },
    fullName: "Jean Claude",
    payerPhone: "0788001122",
    payerEmail: "jc@example.com",
    txId: "TX554433",
  });
  assert.equal(payload._replyto, "jc@example.com");
  assert.equal(payload["Transaction ID"], "TX554433");

  const mailto = buildInboxEmailMailtoUrl({
    inboxEmail: "nowdidier@gmail.com",
    orderRef: "IMY-261202-ABCD",
    service: { id: "submit-only", label: "Submit only", price: 1000 },
    fullName: "Jean Claude",
    payerPhone: "0788001122",
    txId: "TX554433",
    proofFileName: "momo-screenshot.png",
  });
  assert.ok(mailto.startsWith("mailto:nowdidier%40gmail.com?subject="));
  assert.ok(mailto.includes("TX554433"));
  assert.ok(mailto.includes("momo-screenshot.png"));

  let calledUrl = "";
  const okRes = await submitPaymentProofToInbox({
    endpoint: "https://formsubmit.co/ajax/nowdidier@gmail.com",
    payload,
    fetchImpl: async (url) => {
      calledUrl = url;
      return { ok: true, json: async () => ({ success: true }) };
    },
  });
  assert.equal(calledUrl, "https://formsubmit.co/ajax/nowdidier@gmail.com");
  assert.equal(okRes.ok, true);
  assert.equal(okRes.channel, "inbox-api");

  const failRes = await submitPaymentProofToInbox({
    endpoint: "https://formsubmit.co/ajax/nowdidier@gmail.com",
    payload,
    fetchImpl: async () => {
      throw new Error("Offline");
    },
  });
  assert.equal(failRes.ok, false);
  assert.equal(failRes.channel, "fallback");
});
