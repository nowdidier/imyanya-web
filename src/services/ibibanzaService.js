import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import { HELP_TO_APPLY_CONFIG } from "../configs/constants";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  IBIBANZA_ALERTS_STORAGE_KEY,
  IBIBANZA_SAVED_IDS_KEY,
  IBIBANZA_UPDATED_EVENT,
  LAND_PLOTS_STORAGE_KEY,
  PLOT_INQUIRIES_STORAGE_KEY,
  SEED_LAND_PLOTS,
  buildPlotSubmissionRecord,
  generatePlotRef,
  mergeLandPlots,
  validateDistrictPlotAlert,
  validatePlotInquiry,
  validatePlotSubmission,
} from "../utils/ibibanzaUtils";
import {
  SERVICE_ORDERS_STORAGE_KEY,
  SERVICE_ORDERS_UPDATED_EVENT,
  buildServiceOrderPayload,
  validateServiceOrder,
} from "../utils/paidPackagesUtils";
import { submitPaymentProofToInbox } from "../components/HelpToApply/helpToApplyUtils";

const LAND_PLOTS_COLLECTION = "landPlots";
const PLOT_INQUIRIES_COLLECTION = "plotInquiries";
const SERVICE_ORDERS_COLLECTION = "serviceOrders";

const readJsonSafe = (key, fallback) => {
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJsonSafe = (key, value) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
};

const coerceIso = (val) => {
  if (!val) return new Date().toISOString();
  if (typeof val?.toDate === "function") return val.toDate().toISOString();
  return String(val);
};

export const getCachedLandPlots = () => {
  const local = readJsonSafe(LAND_PLOTS_STORAGE_KEY, []);
  return mergeLandPlots([Array.isArray(local) ? local : [], SEED_LAND_PLOTS]);
};

export const getSavedPlotInquiries = () => {
  const list = readJsonSafe(PLOT_INQUIRIES_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const getSavedServiceOrders = () => {
  const list = readJsonSafe(SERVICE_ORDERS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const getSavedPlotIds = () => {
  const list = readJsonSafe(IBIBANZA_SAVED_IDS_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const toggleSavedPlotId = (plotId) => {
  if (!plotId) return getSavedPlotIds();
  const current = getSavedPlotIds();
  const exists = current.includes(plotId);
  const next = exists ? current.filter((id) => id !== plotId) : [plotId, ...current].slice(0, 30);
  writeJsonSafe(IBIBANZA_SAVED_IDS_KEY, next);
  return next;
};

export const getSavedPlotAlerts = () => {
  const list = readJsonSafe(IBIBANZA_ALERTS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
};

const dispatchIbibanzaUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(IBIBANZA_UPDATED_EVENT, { detail }));
  }
};

const dispatchOrdersUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SERVICE_ORDERS_UPDATED_EVENT, { detail }));
  }
};

export const fetchAllLandPlots = async () => {
  const cached = getCachedLandPlots();
  if (!db) return cached;

  try {
    const q = query(
      collection(db, LAND_PLOTS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const firestorePlots = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      firestorePlots.push({
        ...data,
        id: data.id || docSnap.id,
        slug: data.slug || docSnap.id,
        createdAt: coerceIso(data.createdAt),
        updatedAt: coerceIso(data.updatedAt),
        isFirestoreBacked: true,
      });
    });

    const merged = mergeLandPlots([firestorePlots, cached]);
    writeJsonSafe(LAND_PLOTS_STORAGE_KEY, merged.slice(0, 80));
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, LAND_PLOTS_COLLECTION);
    } catch {
      return cached;
    }
    return cached;
  }
};

export const submitNewLandPlot = async (draft = {}) => {
  const { valid, errors } = validatePlotSubmission(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check required plot fields.");
    err.fieldErrors = errors;
    throw err;
  }

  const { publicPlot, sellerRegistration } = buildPlotSubmissionRecord(draft);
  const { isoCreatedAt, ...firestorePublicFields } = publicPlot;
  const optimisticPlot = {
    ...firestorePublicFields,
    createdAt: isoCreatedAt,
    updatedAt: isoCreatedAt,
    isFirestoreBacked: Boolean(db),
  };

  const nextLocal = mergeLandPlots([[optimisticPlot], getCachedLandPlots()]);
  writeJsonSafe(LAND_PLOTS_STORAGE_KEY, nextLocal.slice(0, 80));
  dispatchIbibanzaUpdated({ action: "create-plot", plot: optimisticPlot });

  const inquiryRef = {
    ...sellerRegistration,
    refCode: generatePlotRef("IMY-LIST"),
    createdAtIso: isoCreatedAt,
  };
  writeJsonSafe(PLOT_INQUIRIES_STORAGE_KEY, [inquiryRef, ...getSavedPlotInquiries()].slice(0, 30));

  if (db) {
    try {
      await setDoc(doc(db, LAND_PLOTS_COLLECTION, publicPlot.id), {
        ...firestorePublicFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${LAND_PLOTS_COLLECTION}/${publicPlot.id}`
        );
      } catch {
        // Optimistic local state preserved
      }
    }

    try {
      await setDoc(doc(db, PLOT_INQUIRIES_COLLECTION, sellerRegistration.id), {
        ...sellerRegistration,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${PLOT_INQUIRIES_COLLECTION}/${sellerRegistration.id}`
        );
      } catch {
        // Seller registration stays queued locally
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    payload: {
      _subject: `[Imyanya Ibibanza Listing] ${inquiryRef.refCode} — ${publicPlot.title}`,
      _template: "table",
      _captcha: "false",
      "Listing Ref": inquiryRef.refCode,
      "Plot Title": publicPlot.title,
      District: `${publicPlot.sectorAddress}, ${publicPlot.district}`,
      "Asking Price": `${publicPlot.priceRwf.toLocaleString("en-US")} RWF`,
      "Size (m2)": `${publicPlot.plotSizeSqm}`,
      "Commission Agreed (%)": `${publicPlot.commissionPct}%`,
      "Selected Package": publicPlot.listingPackage,
      "Seller Name": sellerRegistration.contactName,
      "Seller Phone": sellerRegistration.contactPhone,
      "Seller Email": sellerRegistration.contactEmail || "-",
      "Payment Tx ID": sellerRegistration.paymentTxId || "Commission-only (0 RWF upfront)",
      Details: sellerRegistration.message,
    },
  }).catch(() => {});

  return { plot: optimisticPlot, refCode: inquiryRef.refCode };
};

export const submitPlotBuyerInquiry = async ({ plot, draft = {} }) => {
  const { valid, errors } = validatePlotInquiry(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check required inquiry details.");
    err.fieldErrors = errors;
    throw err;
  }

  const refCode = generatePlotRef("IMY-PLOT");
  const inquiryId = refCode.toLowerCase();
  const commissionPct = Number(plot?.commissionPct || 4);

  const allowedInquiryType = ["escort_booking", "buyer_offer", "buyer_alert"].includes(
    draft.inquiryType
  )
    ? draft.inquiryType
    : "buyer_viewing";
  const offerNotePrefix =
    allowedInquiryType === "buyer_offer" && draft.offerPriceRwf
      ? `Counter-Offer: ${Number(draft.offerPriceRwf).toLocaleString("en-US")} RWF | `
      : "";

  const firestoreInquiry = {
    id: inquiryId,
    plotId: String(plot?.id || "general-plot").slice(0, 128),
    plotTitle: String(plot?.title || "Rwanda Plot Inquiry").slice(0, 140),
    inquiryType: allowedInquiryType,
    contactName: String(draft.buyerName || "").trim().slice(0, 100),
    contactPhone: String(draft.buyerPhone || "").trim().slice(0, 40),
    contactEmail: String(draft.buyerEmail || "").trim().slice(0, 160),
    preferredPackage: String(draft.visitOption || "Site Viewing + Commission Intro").slice(0, 60),
    paymentTxId: String(draft.paymentTxId || "").trim().slice(0, 80),
    agreedCommissionPct: commissionPct,
    message: `${offerNotePrefix}${String(draft.notes || "Buyer requested protected site viewing & UPI verification.").trim()}`.slice(0, 600),
  };

  const localRecord = {
    ...firestoreInquiry,
    refCode,
    createdAtIso: new Date().toISOString(),
  };
  writeJsonSafe(PLOT_INQUIRIES_STORAGE_KEY, [localRecord, ...getSavedPlotInquiries()].slice(0, 30));

  const updatedPlots = getCachedLandPlots().map((item) =>
    item.id === plot?.id
      ? { ...item, inquiriesCount: Number(item.inquiriesCount || 0) + 1 }
      : item
  );
  writeJsonSafe(LAND_PLOTS_STORAGE_KEY, updatedPlots);
  dispatchIbibanzaUpdated({ action: "inquiry", plotId: plot?.id });

  if (db) {
    try {
      await setDoc(doc(db, PLOT_INQUIRIES_COLLECTION, inquiryId), {
        ...firestoreInquiry,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${PLOT_INQUIRIES_COLLECTION}/${inquiryId}`
        );
      } catch {
        // Local inquiry still captured
      }
    }

    if (plot?.isFirestoreBacked && plot?.id) {
      try {
        await updateDoc(doc(db, LAND_PLOTS_COLLECTION, plot.id), {
          inquiriesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `${LAND_PLOTS_COLLECTION}/${plot.id}`
          );
        } catch {
          // Safe fallback
        }
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    payload: {
      _subject: `[Imyanya Ibibanza Buyer Lead] ${refCode} — ${firestoreInquiry.plotTitle}`,
      _template: "table",
      _captcha: "false",
      Reference: refCode,
      Plot: firestoreInquiry.plotTitle,
      "Commission Protected (%)": `${commissionPct}%`,
      "Buyer Name": firestoreInquiry.contactName,
      "Buyer Phone": firestoreInquiry.contactPhone,
      "Buyer Email": firestoreInquiry.contactEmail || "-",
      Option: firestoreInquiry.preferredPackage,
      "MoMo Escort Tx ID": firestoreInquiry.paymentTxId || "-",
      Notes: firestoreInquiry.message,
    },
  }).catch(() => {});

  return { refCode, record: localRecord };
};

export const submitPaidServiceOrder = async (draft = {}) => {
  const { valid, errors, pkg } = validateServiceOrder(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check required order details.");
    err.fieldErrors = errors;
    throw err;
  }

  const { isoCreatedAt, ...firestoreFields } = buildServiceOrderPayload(draft);
  const localRecord = {
    ...firestoreFields,
    createdAtIso: isoCreatedAt,
  };
  writeJsonSafe(SERVICE_ORDERS_STORAGE_KEY, [localRecord, ...getSavedServiceOrders()].slice(0, 25));
  dispatchOrdersUpdated({ action: "create-order", order: localRecord });

  if (db) {
    try {
      await setDoc(doc(db, SERVICE_ORDERS_COLLECTION, firestoreFields.id), {
        ...firestoreFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${SERVICE_ORDERS_COLLECTION}/${firestoreFields.id}`
        );
      } catch {
        // Optimistic order preserved
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    proofFile: draft.proofFile || null,
    payload: {
      _subject: `[Imyanya Paid Service Order] ${firestoreFields.id} — ${firestoreFields.packageTitle} (${pkg.priceLabel})`,
      _template: "table",
      _captcha: "false",
      "Order ID": firestoreFields.id,
      Package: firestoreFields.packageTitle,
      Pillar: firestoreFields.pillar,
      Amount: pkg.priceLabel,
      "Payment Method": firestoreFields.paymentMethod,
      "Transaction ID": firestoreFields.transactionId,
      "Customer Name": firestoreFields.customerName,
      "Customer Phone": firestoreFields.customerPhone || "-",
      "Customer Email": firestoreFields.customerEmail || "-",
      Notes: firestoreFields.briefNotes || "-",
    },
  }).catch(() => {});

  return localRecord;
};

export const submitDistrictPlotAlert = async (draft = {}) => {
  const { valid, errors } = validateDistrictPlotAlert(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check alert fields.");
    err.fieldErrors = errors;
    throw err;
  }

  const refCode = generatePlotRef("IMY-ALRT");
  const inquiryId = refCode.toLowerCase();
  const maxBudgetRwf = Math.round(Number(draft.maxBudgetRwf || 0));

  const alertRecord = {
    id: inquiryId,
    plotId: `alert-${String(draft.district || "rw").toLowerCase()}`,
    plotTitle: `Plot Alert — ${draft.district} (${draft.zoningType || "Any Zoning"})`.slice(0, 140),
    inquiryType: "buyer_alert",
    contactName: String(draft.buyerName || "").trim().slice(0, 100),
    contactPhone: String(draft.buyerPhone || "").trim().slice(0, 40),
    contactEmail: String(draft.buyerEmail || "").trim().slice(0, 160),
    preferredPackage: "Buyer District Plot Alert",
    paymentTxId: "",
    agreedCommissionPct: 4,
    message: `Target District: ${draft.district} | Zoning: ${draft.zoningType || "Any"} | Max Budget: ${maxBudgetRwf.toLocaleString("en-US")} RWF | Min Size: ${draft.minSizeSqm || 300} m²`.slice(0, 600),
  };

  const localRecord = {
    ...alertRecord,
    district: draft.district,
    zoningType: draft.zoningType || "Any",
    maxBudgetRwf,
    minSizeSqm: Number(draft.minSizeSqm || 300),
    refCode,
    createdAtIso: new Date().toISOString(),
  };

  writeJsonSafe(IBIBANZA_ALERTS_STORAGE_KEY, [localRecord, ...getSavedPlotAlerts()].slice(0, 20));
  dispatchIbibanzaUpdated({ action: "create-alert", alert: localRecord });

  if (db) {
    try {
      await setDoc(doc(db, PLOT_INQUIRIES_COLLECTION, inquiryId), {
        ...alertRecord,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${PLOT_INQUIRIES_COLLECTION}/${inquiryId}`
        );
      } catch {
        // Local alert kept
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    payload: {
      _subject: `[Imyanya y'Ibibanza Buyer Alert] ${refCode} — ${draft.district}`,
      _template: "table",
      _captcha: "false",
      Reference: refCode,
      District: draft.district,
      Zoning: draft.zoningType || "Any",
      "Max Budget (RWF)": maxBudgetRwf.toLocaleString("en-US"),
      "Min Size (m2)": String(draft.minSizeSqm || 300),
      "Buyer Name": alertRecord.contactName,
      "Buyer Phone": alertRecord.contactPhone,
      "Buyer Email": alertRecord.contactEmail || "-",
    },
  }).catch(() => {});

  return localRecord;
};

