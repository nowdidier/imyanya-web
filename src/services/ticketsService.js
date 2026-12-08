import {
  collection,
  doc,
  getDoc,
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
  SEED_TICKET_EVENTS,
  TICKETS_UPDATED_EVENT,
  TICKET_EVENTS_STORAGE_KEY,
  TICKET_ORDERS_STORAGE_KEY,
  TICKET_PASSES_STORAGE_KEY,
  buildOrganizerEventRecords,
  buildTicketPurchaseRecords,
  mergeTicketEvents,
  validateOrganizerEventSubmission,
  validateTicketPurchase,
  verifyAndRedeemPass,
} from "../utils/ticketsUtils";
import { submitPaymentProofToInbox } from "../components/HelpToApply/helpToApplyUtils";

const TICKET_EVENTS_COLLECTION = "ticketEvents";
const TICKET_PASSES_COLLECTION = "ticketPasses";
const TICKET_ORDERS_COLLECTION = "ticketOrders";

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

const dispatchTicketsUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(TICKETS_UPDATED_EVENT, { detail }));
  }
};

export const getCachedTicketEvents = () => {
  const local = readJsonSafe(TICKET_EVENTS_STORAGE_KEY, []);
  return mergeTicketEvents([Array.isArray(local) ? local : [], SEED_TICKET_EVENTS]);
};

export const getSavedTicketPasses = () => {
  const local = readJsonSafe(TICKET_PASSES_STORAGE_KEY, []);
  return Array.isArray(local) ? local : [];
};

export const getSavedTicketOrders = () => {
  const local = readJsonSafe(TICKET_ORDERS_STORAGE_KEY, []);
  return Array.isArray(local) ? local : [];
};

export const fetchAllTicketEvents = async () => {
  const cached = getCachedTicketEvents();
  if (!db) return cached;

  try {
    const q = query(
      collection(db, TICKET_EVENTS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const firestoreEvents = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      firestoreEvents.push({
        ...data,
        id: data.id || docSnap.id,
        slug: data.slug || docSnap.id,
        createdAt: coerceIso(data.createdAt),
        updatedAt: coerceIso(data.updatedAt),
        isFirestoreBacked: true,
      });
    });

    const merged = mergeTicketEvents([firestoreEvents, cached]);
    writeJsonSafe(TICKET_EVENTS_STORAGE_KEY, merged.slice(0, 60));
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, TICKET_EVENTS_COLLECTION);
    } catch {
      return cached;
    }
    return cached;
  }
};

export const submitTicketPurchase = async ({ event, tier, draft = {} }) => {
  const records = buildTicketPurchaseRecords({ event, tier, draft });
  const { valid, errors } = validateTicketPurchase({
    event,
    tier,
    quantity: draft.quantity,
    attendeeName: draft.attendeeName,
    attendeePhone: draft.attendeePhone,
    attendeeEmail: draft.attendeeEmail,
    paymentTxId: draft.paymentTxId,
    totals: records.totals,
  });
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check ticket checkout details.");
    err.fieldErrors = errors;
    throw err;
  }

  const { passRecord, orderRecord, totals } = records;
  const optimisticPass = {
    ...passRecord,
    isFirestoreBacked: Boolean(db),
  };

  writeJsonSafe(
    TICKET_PASSES_STORAGE_KEY,
    [optimisticPass, ...getSavedTicketPasses()].slice(0, 50)
  );
  writeJsonSafe(
    TICKET_ORDERS_STORAGE_KEY,
    [orderRecord, ...getSavedTicketOrders()].slice(0, 50)
  );

  const updatedEvents = getCachedTicketEvents().map((evt) =>
    evt.id === event?.id
      ? { ...evt, ticketsSold: Number(evt.ticketsSold || 0) + Number(totals.quantity || 1) }
      : evt
  );
  writeJsonSafe(TICKET_EVENTS_STORAGE_KEY, updatedEvents);
  dispatchTicketsUpdated({ action: "purchase-ticket", pass: optimisticPass });

  if (db) {
    const firestorePass = { ...optimisticPass };
    delete firestorePass.createdAtIso;
    delete firestorePass.isFirestoreBacked;
    try {
      await setDoc(doc(db, TICKET_PASSES_COLLECTION, firestorePass.id), {
        ...firestorePass,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${TICKET_PASSES_COLLECTION}/${firestorePass.id}`
        );
      } catch {
        // Optimistic pass retained
      }
    }

    const firestoreOrder = { ...orderRecord };
    delete firestoreOrder.createdAtIso;
    try {
      await setDoc(doc(db, TICKET_ORDERS_COLLECTION, firestoreOrder.id), {
        ...firestoreOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${TICKET_ORDERS_COLLECTION}/${firestoreOrder.id}`
        );
      } catch {
        // Order logged locally
      }
    }

    if (event?.isFirestoreBacked && event?.id) {
      try {
        await updateDoc(doc(db, TICKET_EVENTS_COLLECTION, event.id), {
          ticketsSold: increment(Number(totals.quantity || 1)),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `${TICKET_EVENTS_COLLECTION}/${event.id}`
          );
        } catch {
          // Ignore update failure cleanly
        }
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    payload: {
      _subject: `[Imyanya Tickets] ${passRecord.ticketCode} — ${event.title}`,
      _template: "table",
      _captcha: "false",
      "Ticket Code": passRecord.ticketCode,
      Event: event.title,
      Tier: `${totals.quantity}x ${tier.name}`,
      "Total Paid (RWF)": totals.grandTotalRwf.toLocaleString("en-US"),
      "Imyanya 5% Commission": totals.serviceFeeRwf.toLocaleString("en-US"),
      "Promo Used": orderRecord.promoCodeUsed || "None",
      "MoMo 156833 Tx ID": orderRecord.paymentTxId,
      "Attendee Name": orderRecord.attendeeName,
      "Attendee Phone": orderRecord.attendeePhone,
      "Attendee Email": orderRecord.attendeeEmail || "-",
    },
  }).catch(() => {});

  return { pass: optimisticPass, order: orderRecord, totals };
};

export const submitOrganizerEvent = async (draft = {}) => {
  const { valid, errors } = validateOrganizerEventSubmission(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check event fields.");
    err.fieldErrors = errors;
    throw err;
  }

  const { publicEvent } = buildOrganizerEventRecords(draft);
  const { isoCreatedAt, ...firestoreFields } = publicEvent;
  const optimisticEvent = {
    ...firestoreFields,
    createdAt: isoCreatedAt,
    updatedAt: isoCreatedAt,
    isFirestoreBacked: Boolean(db),
  };

  const merged = mergeTicketEvents([[optimisticEvent], getCachedTicketEvents()]);
  writeJsonSafe(TICKET_EVENTS_STORAGE_KEY, merged.slice(0, 60));
  dispatchTicketsUpdated({ action: "create-event", event: optimisticEvent });

  if (db) {
    try {
      await setDoc(doc(db, TICKET_EVENTS_COLLECTION, firestoreFields.id), {
        ...firestoreFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${TICKET_EVENTS_COLLECTION}/${firestoreFields.id}`
        );
      } catch {
        // Optimistic event retained locally
      }
    }
  }

  submitPaymentProofToInbox({
    endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
    payload: {
      _subject: `[Imyanya Tickets New Event] ${publicEvent.title}`,
      _template: "table",
      _captcha: "false",
      "Event ID": publicEvent.id,
      Title: publicEvent.title,
      Venue: `${publicEvent.venueName}, ${publicEvent.city}`,
      Schedule: publicEvent.dateLabel,
      Organizer: publicEvent.organizerName,
      "Organizer Phone": draft.organizerPhone,
      "Organizer Email": draft.organizerEmail || "-",
      "Commission Rate": `${publicEvent.commissionPct}%`,
      Capacity: String(publicEvent.capacityTotal),
    },
  }).catch(() => {});

  return optimisticEvent;
};

export const lookupTicketPassForGate = async (rawCode = "") => {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return null;
  const passId = code.toLowerCase();

  const localPass = getSavedTicketPasses().find(
    (p) => String(p.ticketCode || "").toUpperCase() === code || String(p.id || "") === passId
  );

  if (db) {
    try {
      const snap = await getDoc(doc(db, TICKET_PASSES_COLLECTION, passId));
      if (snap.exists()) {
        const data = snap.data() || {};
        return {
          ...data,
          id: data.id || snap.id,
          createdAtIso: coerceIso(data.createdAt),
          isFirestoreBacked: true,
        };
      }
    } catch {
      // Fallback to local wallet
    }
  }

  return localPass || null;
};

export const redeemTicketPassAtGate = async (pass) => {
  const result = verifyAndRedeemPass(pass);
  if (!result.valid || !result.updatedPass) {
    return result;
  }

  const nextPass = result.updatedPass;
  const updatedList = getSavedTicketPasses().map((p) =>
    p.id === nextPass.id || p.ticketCode === nextPass.ticketCode ? nextPass : p
  );
  if (!updatedList.some((p) => p.ticketCode === nextPass.ticketCode)) {
    updatedList.unshift(nextPass);
  }
  writeJsonSafe(TICKET_PASSES_STORAGE_KEY, updatedList.slice(0, 50));
  dispatchTicketsUpdated({ action: "redeem-pass", pass: nextPass });

  if (db && nextPass.id) {
    try {
      await updateDoc(doc(db, TICKET_PASSES_COLLECTION, nextPass.id), {
        checkedIn: true,
        checkedInAtIso: nextPass.checkedInAtIso,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `${TICKET_PASSES_COLLECTION}/${nextPass.id}`
        );
      } catch {
        // Local check-in persisted
      }
    }
  }

  return result;
};
