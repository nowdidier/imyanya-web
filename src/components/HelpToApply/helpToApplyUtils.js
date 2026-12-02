export const HELP_ORDERS_STORAGE_KEY = "imyanya-help-orders-v1";
export const MAX_PROOF_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_PROOF_EXTENSIONS = /\.(png|jpe?g|webp|gif|pdf)$/i;

export const PAYMENT_METHODS = [
  {
    id: "mtn-momo",
    label: "MTN MoMo",
    ussdLabel: "Dial MTN MoMo USSD",
    ussdPrefix: "*182*1*1",
    helper:
      "Tap 'Pay on phone' to pre-fill the USSD amount, or copy the MoMo number and send directly.",
  },
  {
    id: "airtel-money",
    label: "Airtel Money",
    ussdLabel: "Dial Airtel Money",
    ussdPrefix: "*182*2*2*1",
    helper:
      "Send via Airtel Money transfer (*500# / Airtel Money app) to the number below.",
  },
  {
    id: "payment-link",
    label: "Card / Payment Link",
    ussdLabel: "",
    ussdPrefix: "",
    helper:
      "Need Visa, Mastercard, or an invoice link? Enter your name and contact below to request your link.",
  },
];

export const helpPriceLabel = (value) =>
  `${Number(value || 0).toLocaleString("en-US")} RWF`;

export const normalizeRwandaLocalPhone = (phone = "") => {
  const digits = String(phone || "").replace(/\D+/g, "");
  if (!digits) return "";
  if (digits.startsWith("250") && digits.length >= 12) {
    return `0${digits.slice(3)}`;
  }
  return digits;
};

export const buildMomoUssdCode = (methodId, phoneDisplay, amount) => {
  const method = PAYMENT_METHODS.find((item) => item.id === methodId);
  const cleanPhone = normalizeRwandaLocalPhone(phoneDisplay);
  const numericAmount = Math.round(Number(amount || 0));

  if (!method || !method.ussdPrefix || !cleanPhone || numericAmount <= 0) {
    return "";
  }

  return `${method.ussdPrefix}*${cleanPhone}*${numericAmount}#`;
};

export const buildMomoTelUri = (ussdCode = "") => {
  const trimmed = String(ussdCode || "").trim();
  if (!trimmed) return "";
  return `tel:${trimmed.replace(/#/g, "%23")}`;
};

export const generateHelpOrderRef = (now = new Date(), randomSuffix = "") => {
  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const suffix =
    String(randomSuffix || "")
      .trim()
      .toUpperCase() ||
    Math.random().toString(36).slice(2, 6).toUpperCase();
  return `IMY-${yy}${mm}${dd}-${suffix}`;
};

export const validateProofFile = (file) => {
  if (!file) return { valid: true };
  const name = String(file.name || "");
  const type = String(file.type || "").toLowerCase();
  const size = Number(file.size || 0);

  const isAllowedType =
    type.startsWith("image/") ||
    type === "application/pdf" ||
    ALLOWED_PROOF_EXTENSIONS.test(name);

  if (!isAllowedType) {
    return {
      valid: false,
      error: "Upload an image screenshot (PNG, JPG, WEBP) or PDF payment receipt.",
    };
  }
  if (size > MAX_PROOF_FILE_BYTES) {
    return {
      valid: false,
      error: "Payment proof file must be 5 MB or smaller.",
    };
  }
  return { valid: true };
};

export const validatePaymentProofSubmission = ({
  isQuoteOnly = false,
  paymentMethod = "mtn-momo",
  fullName = "",
  payerPhone = "",
  payerEmail = "",
  txId = "",
  proofFile = null,
} = {}) => {
  if (isQuoteOnly) {
    return { valid: true, errors: {} };
  }

  const errors = {};
  const cleanName = String(fullName || "").trim();
  const cleanPhone = String(payerPhone || "").trim();
  const cleanEmail = String(payerEmail || "").trim();
  const cleanTxId = String(txId || "").trim();

  if (!cleanName) {
    errors.fullName = "Please enter your full name so we can match your payment.";
  }

  if (!cleanPhone && !cleanEmail) {
    errors.contact =
      "Enter the phone number used to pay or your email so we can reply to you.";
  } else if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.payerEmail = "Please enter a valid email address.";
  }

  const fileCheck = validateProofFile(proofFile);
  if (!fileCheck.valid) {
    errors.proof = fileCheck.error;
  } else if (paymentMethod !== "payment-link") {
    const hasProof = Boolean(proofFile) || cleanTxId.length >= 4;
    if (!hasProof) {
      errors.proof =
        "Attach your payment screenshot OR enter your MoMo/Airtel Transaction ID. We only reply to paid requests.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

const appendSourceLine = (lines, sourceLabels = {}, source = "") => {
  const sourceLabel = sourceLabels[source] || String(source || "").trim();
  if (sourceLabel) {
    lines.push(`Source: ${sourceLabel}`);
  }
};

export const buildApplicantMessage = ({
  service,
  jobTitle,
  jobUrl,
  source,
  sourceLabels = {},
  orderRef = "",
  paymentMethod = "mtn-momo",
  fullName = "",
  payerPhone = "",
  payerEmail = "",
  txId = "",
  proofFileName = "",
  notes = "",
}) => {
  const methodObj =
    PAYMENT_METHODS.find((item) => item.id === paymentMethod) ||
    PAYMENT_METHODS[0];
  const lines = ["Nkeneye ubufasha bwo gusaba (Help to apply)"];

  if (orderRef) {
    lines.push(`Reference: ${orderRef}`);
  }
  if (jobTitle) {
    lines.push(`Job: ${jobTitle}`);
  }
  if (jobUrl) {
    lines.push(`Job link: ${jobUrl}`);
  }

  lines.push(`Service: ${service?.label || ""}`);
  lines.push(`Price: ${helpPriceLabel(service?.price)}`);
  lines.push(`Payment method: ${methodObj.label}`);

  if (String(fullName || "").trim()) {
    lines.push(`Applicant name: ${String(fullName).trim()}`);
  }
  if (String(payerPhone || "").trim()) {
    lines.push(`Payment phone: ${String(payerPhone).trim()}`);
  }
  if (String(payerEmail || "").trim()) {
    lines.push(`Email: ${String(payerEmail).trim()}`);
  }
  if (String(txId || "").trim()) {
    lines.push(`Transaction ID: ${String(txId).trim()}`);
  }
  if (String(proofFileName || "").trim()) {
    lines.push(`Proof of payment file: ${String(proofFileName).trim()}`);
  }

  if (paymentMethod === "payment-link") {
    lines.push(
      `Muraho, ndifuza payment link ya ${helpPriceLabel(
        service?.price
      )} kugira ngo nishyure serivisi.`
    );
  } else if (String(txId || "").trim()) {
    lines.push(
      `Nishyuye ${helpPriceLabel(
        service?.price
      )} (Ref: ${String(txId).trim()}), ndabatumikira hano.`
    );
  } else {
    lines.push(
      `Nishyuye ${helpPriceLabel(
        service?.price
      )}, screenshot yo kwishyura ndayiboherereje hano.`
    );
  }

  if (String(notes || "").trim()) {
    lines.push(`Notes: ${String(notes).trim()}`);
  }

  appendSourceLine(lines, sourceLabels, source);

  return lines.join("\n");
};

export const buildEmployerMessage = ({
  service,
  jobTitle,
  jobUrl,
  company,
  source,
  sourceLabels = {},
  orderRef = "",
  paymentMethod = "mtn-momo",
  fullName = "",
  payerPhone = "",
  payerEmail = "",
  txId = "",
  proofFileName = "",
  notes = "",
}) => {
  const methodObj =
    PAYMENT_METHODS.find((item) => item.id === paymentMethod) ||
    PAYMENT_METHODS[0];
  const lines = ["Muraho, turi umukoresha dukeneye ubufasha:", ""];

  if (orderRef) {
    lines.push(`Reference: ${orderRef}`);
  }
  lines.push(`Ikigo: ${String(company || "").trim() || "-"}`);

  if (jobTitle) {
    lines.push(`Akazi: ${jobTitle}`);
  }
  if (jobUrl) {
    lines.push(`Job link: ${jobUrl}`);
  }

  lines.push(`Serivisi: ${service?.label || ""}`);

  if (service?.price) {
    lines.push(`Igiciro: ${helpPriceLabel(service.price)}`);
    lines.push(`Uburyo bwo kwishyura: ${methodObj.label}`);
    if (String(fullName || "").trim()) {
      lines.push(`Contact name: ${String(fullName).trim()}`);
    }
    if (String(payerPhone || "").trim()) {
      lines.push(`Payment phone: ${String(payerPhone).trim()}`);
    }
    if (String(payerEmail || "").trim()) {
      lines.push(`Email: ${String(payerEmail).trim()}`);
    }
    if (String(txId || "").trim()) {
      lines.push(`Transaction ID: ${String(txId).trim()}`);
    }
    if (String(proofFileName || "").trim()) {
      lines.push(`Proof of payment file: ${String(proofFileName).trim()}`);
    }
    lines.push(
      paymentMethod === "payment-link"
        ? "Mutwoherereze invoice / payment link twishyure."
        : "Narishyuye, screenshot ndayiboherereje hano."
    );
  } else {
    lines.push("Igiciro: Tuvugane");
    lines.push("Mwambwira igiciro tuvugane.");
  }

  if (String(notes || "").trim()) {
    lines.push(`Ibindi: ${String(notes).trim()}`);
  }

  appendSourceLine(lines, sourceLabels, source);

  return lines.join("\n");
};

export const buildPaymentProofPayload = ({
  orderRef = "",
  service,
  isEmployer = false,
  company = "",
  jobTitle = "",
  jobUrl = "",
  source = "",
  sourceLabels = {},
  paymentMethod = "mtn-momo",
  fullName = "",
  payerPhone = "",
  payerEmail = "",
  txId = "",
  proofFile = null,
  notes = "",
}) => {
  const methodObj =
    PAYMENT_METHODS.find((item) => item.id === paymentMethod) ||
    PAYMENT_METHODS[0];
  const amountLabel = service?.price ? helpPriceLabel(service.price) : "Quote / Tuvugane";
  const subjectPrefix = paymentMethod === "payment-link" ? "Payment Link Request" : "PAID Order Proof";

  const fields = {
    _subject: `[Imyanya ${subjectPrefix}] ${orderRef} — ${service?.label || "Service"} (${amountLabel})`,
    _template: "table",
    _captcha: "false",
    "Order Reference": orderRef,
    Category: isEmployer ? "Employer Hiring Service" : "Job Seeker Application / CV Service",
    "Service Package": service?.label || "",
    Amount: amountLabel,
    "Payment Method": methodObj.label,
    "Customer Name": String(fullName || "").trim(),
    "Payment Phone": String(payerPhone || "").trim() || "-",
    "Customer Email": String(payerEmail || "").trim() || "-",
    "Transaction ID": String(txId || "").trim() || "-",
    "Proof File": proofFile?.name || (String(txId || "").trim() ? "Transaction ID provided" : "Pending"),
    "Company / Organisation": String(company || "").trim() || "-",
    "Job Title": String(jobTitle || "").trim() || "-",
    "Job URL": String(jobUrl || "").trim() || "-",
    Source: sourceLabels[source] || String(source || "").trim() || "Website",
    Notes: String(notes || "").trim() || "-",
  };

  if (String(payerEmail || "").trim()) {
    fields._replyto = String(payerEmail).trim();
  }

  return fields;
};

export const buildInboxEmailMailtoUrl = ({
  inboxEmail = "nowdidier@gmail.com",
  orderRef = "",
  service,
  isEmployer = false,
  company = "",
  jobTitle = "",
  jobUrl = "",
  paymentMethod = "mtn-momo",
  fullName = "",
  payerPhone = "",
  payerEmail = "",
  txId = "",
  proofFileName = "",
  notes = "",
}) => {
  const methodObj =
    PAYMENT_METHODS.find((item) => item.id === paymentMethod) ||
    PAYMENT_METHODS[0];
  const amountLabel = service?.price ? helpPriceLabel(service.price) : "Tuvugane";
  const subject = `[Imyanya Paid Order ${orderRef}] ${service?.label || "Service"} (${amountLabel})`;
  const bodyLines = [
    `Order Reference: ${orderRef}`,
    `Type: ${isEmployer ? "Employer Paid Service" : "Job Seeker Paid Service"}`,
    `Service: ${service?.label || ""}`,
    `Amount: ${amountLabel}`,
    `Payment Method: ${methodObj.label}`,
    `Name: ${String(fullName || "").trim() || "-"}`,
    `Phone Used to Pay: ${String(payerPhone || "").trim() || "-"}`,
    `Reply Email: ${String(payerEmail || "").trim() || "-"}`,
    `Transaction ID: ${String(txId || "").trim() || "-"}`,
    `Proof Screenshot File: ${proofFileName || "(Please attach your screenshot before sending)"}`,
    company ? `Company: ${company}` : null,
    jobTitle ? `Job: ${jobTitle}` : null,
    jobUrl ? `Job Link: ${jobUrl}` : null,
    notes ? `Notes: ${notes}` : null,
  ].filter(Boolean);

  return `mailto:${encodeURIComponent(inboxEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
};

export const submitPaymentProofToInbox = async ({
  endpoint,
  payload,
  proofFile = null,
  fetchImpl = typeof fetch === "function" ? fetch : null,
}) => {
  if (!endpoint || !fetchImpl || typeof FormData === "undefined") {
    return {
      ok: false,
      channel: "fallback",
      message: "Direct inbox transport unavailable; use email or WhatsApp below.",
    };
  }

  const formData = new FormData();
  Object.entries(payload || {}).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      formData.append(key, String(val));
    }
  });
  if (proofFile) {
    formData.append("attachment", proofFile, proofFile.name || "payment-proof.png");
  }

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    });
    const data = await response.json().catch(() => null);
    const succeeded =
      response.ok && (data === null || data.success === true || data.success === "true" || !data.error);

    if (!succeeded) {
      return {
        ok: false,
        channel: "fallback",
        message: data?.message || "Could not deliver directly via form endpoint.",
      };
    }

    return {
      ok: true,
      channel: "inbox-api",
      message: "Delivered to Imyanya team inbox with payment proof.",
    };
  } catch (error) {
    return {
      ok: false,
      channel: "fallback",
      message: error?.message || "Network error delivering to inbox endpoint.",
    };
  }
};

export const readSavedHelpOrders = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(HELP_ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

export const saveHelpOrder = (order) => {
  if (!order?.ref || typeof window === "undefined" || !window.localStorage) {
    return [];
  }
  try {
    const existing = readSavedHelpOrders().filter(
      (item) => item?.ref !== order.ref
    );
    const next = [order, ...existing].slice(0, 8);
    window.localStorage.setItem(HELP_ORDERS_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch (error) {
    return [];
  }
};
