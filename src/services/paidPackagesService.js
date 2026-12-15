import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../configs/firebase-config";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  SERVICE_ORDERS_STORAGE_KEY,
  SERVICE_ORDERS_UPDATED_EVENT,
  buildServiceOrderPayload,
  validateServiceOrder,
} from "../utils/paidPackagesUtils";

const SERVICE_ORDERS_COLLECTION = "serviceOrders";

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

const dispatchBrowserEvent = (name) => {
  if (!isBrowser()) return;
  try {
    window.dispatchEvent(new CustomEvent(name));
  } catch (err) {
    // Ignore event dispatch failure in tests
  }
};

export const getSavedServiceOrders = () => {
  const local = readLocalJson(SERVICE_ORDERS_STORAGE_KEY, []);
  return Array.isArray(local) ? local : [];
};

export const submitPaidServiceOrder = async (draft = {}) => {
  const { valid, errors } = validateServiceOrder(draft);
  if (!valid) {
    const firstMsg = Object.values(errors)[0] || "Please check your order details.";
    const err = new Error(firstMsg);
    err.fieldErrors = errors;
    throw err;
  }

  const order = buildServiceOrderPayload(draft);
  const existing = getSavedServiceOrders();
  writeLocalJson(SERVICE_ORDERS_STORAGE_KEY, [order, ...existing.slice(0, 29)]);
  dispatchBrowserEvent(SERVICE_ORDERS_UPDATED_EVENT);

  if (db) {
    const path = `${SERVICE_ORDERS_COLLECTION}/${order.id}`;
    try {
      await setDoc(doc(db, SERVICE_ORDERS_COLLECTION, order.id), {
        id: order.id,
        packageId: order.packageId,
        packageTitle: order.packageTitle,
        pillar: order.pillar,
        amountRwf: order.amountRwf,
        paymentMethod: order.paymentMethod,
        transactionId: order.transactionId,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        briefNotes: order.briefNotes,
        status: order.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  return order;
};
