import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../configs/firebase-config";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  JOB_ALERT_STORAGE_KEY,
  JOB_ALERT_UPDATED_EVENT,
  buildJobAlertPayload,
  maskAlertEmail,
  validateJobAlertSubscription,
} from "../utils/jobAlertNewsletterUtils";

const JOB_ALERTS_COLLECTION = "jobAlertSubscribers";

const isBrowser = () => typeof window !== "undefined";

const readLocalJson = (key, fallback) => {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    return fallback;
  }
};

const writeLocalJson = (key, value) => {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Ignore storage quota errors
  }
};

const removeLocalKey = (key) => {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    // Ignore storage errors
  }
};

const dispatchBrowserEvent = (name) => {
  if (!isBrowser()) return;
  try {
    window.dispatchEvent(new CustomEvent(name));
  } catch (err) {
    // Ignore custom event errors in test environments
  }
};

export const getSavedJobAlertSubscription = () => {
  const saved = readLocalJson(JOB_ALERT_STORAGE_KEY, null);
  if (!saved || typeof saved !== "object" || !saved.id) return null;
  return saved;
};

export const clearSavedJobAlertSubscription = () => {
  removeLocalKey(JOB_ALERT_STORAGE_KEY);
  dispatchBrowserEvent(JOB_ALERT_UPDATED_EVENT);
};

export const subscribeToDailyJobAlerts = async (draft = {}, options = {}) => {
  const mergedDraft = {
    ...draft,
    source: options.source || draft.source || "home_page",
  };

  const { valid, errors } = validateJobAlertSubscription(mergedDraft);
  if (!valid) {
    const firstMsg = Object.values(errors)[0] || "Please check your email and alert preferences.";
    const err = new Error(firstMsg);
    err.fieldErrors = errors;
    throw err;
  }

  const payload = buildJobAlertPayload(mergedDraft);

  if (db) {
    const path = `${JOB_ALERTS_COLLECTION}/${payload.id}`;
    try {
      await setDoc(doc(db, JOB_ALERTS_COLLECTION, payload.id), {
        id: payload.id,
        email: payload.email,
        emailHash: payload.emailHash,
        sector: payload.sector,
        district: payload.district,
        frequency: payload.frequency,
        status: payload.status,
        source: payload.source,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  const savedSummary = {
    id: payload.id,
    emailMasked: maskAlertEmail(payload.email),
    sector: payload.sector,
    district: payload.district,
    frequency: payload.frequency,
    status: payload.status,
    source: payload.source,
    subscribedAtIso: new Date().toISOString(),
  };

  writeLocalJson(JOB_ALERT_STORAGE_KEY, savedSummary);
  dispatchBrowserEvent(JOB_ALERT_UPDATED_EVENT);

  return {
    ...savedSummary,
    email: payload.email,
  };
};
