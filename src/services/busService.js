import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  BUS_ALERTS_STORAGE_KEY,
  BUS_ORDERS_STORAGE_KEY,
  BUS_PASSES_STORAGE_KEY,
  BUS_TRIPS_STORAGE_KEY,
  BUS_UPDATED_EVENT,
  SEED_BUS_STOP_ALERTS,
  SEED_BUS_TRIPS,
  applyBusStopAlertToTrip,
  buildBusBookingRecords,
  buildBusWhatsAppCheckoutUrl,
  buildCustomDrawnTripRecord,
  buildDirectCallUrl,
  buildDirectSmsUrl,
  computeBusStatusBadge,
  mergeBusTrips,
  redeemBusPass,
  sanitizeRwandaPhoneDigits,
  validateBusBooking,
  validateCustomDrawnRoute,
} from "../utils/busUtils";

const BUS_TRIPS_COLLECTION = "busTrips";
const BUS_ALERTS_COLLECTION = "busStopAlerts";
const BUS_PASSES_COLLECTION = "busPasses";
const BUS_ORDERS_COLLECTION = "busOrders";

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

const dispatchBusUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(BUS_UPDATED_EVENT, { detail }));
  }
};

const pickFirestoreTripFields = (trip) => ({
  id: String(trip.id),
  slug: String(trip.slug || trip.id),
  routeCode: String(trip.routeCode || ""),
  operatorName: String(trip.operatorName || ""),
  plateNumber: String(trip.plateNumber || ""),
  coachModel: String(trip.coachModel || ""),
  originCity: String(trip.originCity || ""),
  originStop: String(trip.originStop || ""),
  destinationCity: String(trip.destinationCity || ""),
  destinationStop: String(trip.destinationStop || ""),
  corridorSummary: String(trip.corridorSummary || ""),
  distanceKm: Number(trip.distanceKm || 10),
  durationMinutes: Number(trip.durationMinutes || 30),
  departureTimeLabel: String(trip.departureTimeLabel || ""),
  fareRwf: Number(trip.fareRwf || 500),
  capacityTotal: Number(trip.capacityTotal || 36),
  seatsRemaining: Number(trip.seatsRemaining ?? 0),
  occupiedSeats: Array.isArray(trip.occupiedSeats) ? trip.occupiedSeats : [],
  statusBadge: String(trip.statusBadge || "available"),
  currentStopName: String(trip.currentStopName || ""),
  nextStopName: String(trip.nextStopName || ""),
  etaMinutes: Number(trip.etaMinutes || 10),
  speedKmh: Number(trip.speedKmh || 50),
  routeProgressPct: Number(trip.routeProgressPct || 0),
  currentLat: Number(trip.currentLat || -1.9437),
  currentLng: Number(trip.currentLng || 30.0442),
  waypoints: Array.isArray(trip.waypoints) ? trip.waypoints.slice(0, 12) : [],
  amenities: Array.isArray(trip.amenities) ? trip.amenities.slice(0, 12) : [],
  driverName: String(trip.driverName || ""),
  holderName: String(trip.holderName || trip.driverName || "Ticket Holder").slice(0, 80),
  holderRole: String(trip.holderRole || "Route Ticket Holder").slice(0, 60),
  safetyBadge: String(trip.safetyBadge || ""),
  whatsappDispatchPhone: sanitizeRwandaPhoneDigits(trip.whatsappDispatchPhone || "250789690247"),
  isPublic: true,
});

export const getCachedBusTrips = () => {
  const local = readJsonSafe(BUS_TRIPS_STORAGE_KEY, []);
  return mergeBusTrips([Array.isArray(local) ? local : [], SEED_BUS_TRIPS]);
};

export const getCachedBusStopAlerts = () => {
  const local = readJsonSafe(BUS_ALERTS_STORAGE_KEY, []);
  const byId = new Map();
  for (const list of [Array.isArray(local) ? local : [], SEED_BUS_STOP_ALERTS]) {
    for (const item of list) {
      if (item?.id && !byId.has(item.id)) byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
};

export const getSavedBusPasses = () => {
  const local = readJsonSafe(BUS_PASSES_STORAGE_KEY, []);
  return Array.isArray(local) ? local : [];
};

export const getSavedBusOrders = () => {
  const local = readJsonSafe(BUS_ORDERS_STORAGE_KEY, []);
  return Array.isArray(local) ? local : [];
};

export const fetchAllBusTrips = async () => {
  const cached = getCachedBusTrips();
  if (!db) return cached;

  try {
    const q = query(
      collection(db, BUS_TRIPS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const firestoreTrips = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      firestoreTrips.push({
        ...data,
        id: data.id || docSnap.id,
        slug: data.slug || docSnap.id,
        createdAt: coerceIso(data.createdAt),
        updatedAt: coerceIso(data.updatedAt),
        isFirestoreBacked: true,
      });
    });

    const merged = mergeBusTrips([firestoreTrips, cached]);
    writeJsonSafe(BUS_TRIPS_STORAGE_KEY, merged.slice(0, 60));
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, BUS_TRIPS_COLLECTION);
    } catch {
      return cached;
    }
    return cached;
  }
};

export const fetchAllBusStopAlerts = async () => {
  const cached = getCachedBusStopAlerts();
  if (!db) return cached;

  try {
    const q = query(
      collection(db, BUS_ALERTS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const firestoreAlerts = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      firestoreAlerts.push({
        ...data,
        id: data.id || docSnap.id,
        createdAt: coerceIso(data.createdAt),
        updatedAt: coerceIso(data.updatedAt),
        isFirestoreBacked: true,
      });
    });

    const byId = new Map();
    for (const item of [...firestoreAlerts, ...cached]) {
      if (item?.id && !byId.has(item.id)) byId.set(item.id, item);
    }
    const merged = Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    writeJsonSafe(BUS_ALERTS_STORAGE_KEY, merged.slice(0, 60));
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, BUS_ALERTS_COLLECTION);
    } catch {
      return cached;
    }
    return cached;
  }
};

export const subscribeBusRealtime = (onTripsUpdate, onAlertsUpdate) => {
  if (!db) return () => {};

  const unsubs = [];
  try {
    const tripsQuery = query(
      collection(db, BUS_TRIPS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    unsubs.push(
      onSnapshot(
        tripsQuery,
        (snap) => {
          const remoteTrips = [];
          snap.forEach((docSnap) => {
            const data = docSnap.data() || {};
            remoteTrips.push({
              ...data,
              id: data.id || docSnap.id,
              slug: data.slug || docSnap.id,
              createdAt: coerceIso(data.createdAt),
              updatedAt: coerceIso(data.updatedAt),
              isFirestoreBacked: true,
            });
          });
          if (remoteTrips.length > 0) {
            const merged = mergeBusTrips([remoteTrips, getCachedBusTrips()]);
            writeJsonSafe(BUS_TRIPS_STORAGE_KEY, merged.slice(0, 60));
            onTripsUpdate?.(merged);
          }
        },
        () => {}
      )
    );

    const alertsQuery = query(
      collection(db, BUS_ALERTS_COLLECTION),
      where("isPublic", "==", true),
      limit(50)
    );
    unsubs.push(
      onSnapshot(
        alertsQuery,
        (snap) => {
          const remoteAlerts = [];
          snap.forEach((docSnap) => {
            const data = docSnap.data() || {};
            remoteAlerts.push({
              ...data,
              id: data.id || docSnap.id,
              createdAt: coerceIso(data.createdAt),
              updatedAt: coerceIso(data.updatedAt),
              isFirestoreBacked: true,
            });
          });
          if (remoteAlerts.length > 0) {
            const byId = new Map();
            for (const item of [...remoteAlerts, ...getCachedBusStopAlerts()]) {
              if (item?.id && !byId.has(item.id)) byId.set(item.id, item);
            }
            const merged = Array.from(byId.values()).sort(
              (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
            );
            writeJsonSafe(BUS_ALERTS_STORAGE_KEY, merged.slice(0, 60));
            onAlertsUpdate?.(merged);
          }
        },
        () => {}
      )
    );
  } catch {
    // fallback silently to cached polls
  }

  return () => {
    unsubs.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore unsubscribe error
      }
    });
  };
};

export const publishCustomDrawnBusRoute = async (draft = {}) => {
  const { valid, errors } = validateCustomDrawnRoute(draft);
  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check custom bus route fields.");
    err.fieldErrors = errors;
    throw err;
  }

  const built = buildCustomDrawnTripRecord(draft);
  const { createdAtIso, ...rest } = built;
  const optimisticTrip = {
    ...rest,
    createdAt: createdAtIso,
    updatedAt: createdAtIso,
    isFirestoreBacked: Boolean(db),
  };

  const merged = mergeBusTrips([[optimisticTrip], getCachedBusTrips()]);
  writeJsonSafe(BUS_TRIPS_STORAGE_KEY, merged.slice(0, 60));
  dispatchBusUpdated({ action: "publish-drawn-route", trip: optimisticTrip });

  if (db) {
    const firestorePayload = {
      ...pickFirestoreTripFields(rest),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, BUS_TRIPS_COLLECTION, firestorePayload.id), firestorePayload);
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${BUS_TRIPS_COLLECTION}/${firestorePayload.id}`
        );
      } catch {
        // Local drawn route retained
      }
    }
  }

  return optimisticTrip;
};

export const submitBusStopAlert = async ({
  trip,
  stopName = "",
  alertType = "seats_available",
  reportedSeatsLeft = 0,
  reporterName = "",
  reporterRole = "ticket_holder",
  contactPhone = "",
  message = "",
  autoBuyChannel = "whatsapp",
} = {}) => {
  if (!trip?.id) {
    throw new Error("Select a bus route to post a ticket notice or stop alert.");
  }
  const cleanName = String(reporterName || "").trim();
  const cleanStop = String(stopName || trip.currentStopName || trip.originStop || "").trim();
  if (cleanName.length < 2) {
    throw new Error("Enter your name or stage post (2+ characters).");
  }
  if (cleanStop.length < 2) {
    throw new Error("Select or type the bus stop location.");
  }

  const cleanPhone = sanitizeRwandaPhoneDigits(
    contactPhone || trip.whatsappDispatchPhone || "250789690247"
  );
  const normalizedSeats = Math.max(
    0,
    Math.min(
      Number(trip.capacityTotal || 60),
      alertType === "sold_out" ? 0 : Math.round(Number(reportedSeatsLeft || 0))
    )
  );
  const allowedChannel = ["whatsapp", "call", "sms", "none"].includes(autoBuyChannel)
    ? autoBuyChannel
    : "whatsapp";
  const nowIso = new Date().toISOString();
  const alertId = `alt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  let defaultMsg = `${normalizedSeats} seat(s) reported open at ${cleanStop} on ${trip.operatorName}. Contact ${cleanName} directly.`;
  if (alertType === "sold_out") {
    defaultMsg = `0 seats remaining at ${cleanStop} (${trip.routeCode}). Contact stage holder for next coach.`;
  } else if (alertType === "want_ticket") {
    defaultMsg = `Need ${Math.max(1, normalizedSeats)} ticket(s) from ${cleanStop} on ${trip.routeCode}. Contact me directly if you hold seats.`;
  } else if (alertType === "ticket_for_transfer") {
    defaultMsg = `I hold ${Math.max(1, normalizedSeats)} spare ticket(s) at ${cleanStop} (${trip.routeCode}). WhatsApp or call me directly.`;
  }

  const cleanMessage = String(message || "").trim().slice(0, 300) || defaultMsg;

  const optimisticAlert = {
    id: alertId,
    tripId: String(trip.id),
    routeCode: String(trip.routeCode || "").slice(0, 32),
    stopName: cleanStop.slice(0, 100),
    alertType,
    reportedSeatsLeft: normalizedSeats,
    reporterName: cleanName.slice(0, 80),
    reporterRole,
    contactPhone: cleanPhone.slice(0, 40),
    message: cleanMessage,
    autoBuyChannel: allowedChannel,
    isPublic: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const nextAlerts = [optimisticAlert, ...getCachedBusStopAlerts()].slice(0, 60);
  writeJsonSafe(BUS_ALERTS_STORAGE_KEY, nextAlerts);

  const shouldMutateTripInventory =
    alertType !== "want_ticket" &&
    alertType !== "ticket_for_transfer" &&
    alertType !== "commuter_watch";
  let nextTrip = trip;
  if (shouldMutateTripInventory) {
    nextTrip = applyBusStopAlertToTrip(trip, optimisticAlert);
    const updatedTrips = getCachedBusTrips().map((item) =>
      item.id === trip.id ? nextTrip : item
    );
    writeJsonSafe(BUS_TRIPS_STORAGE_KEY, updatedTrips);
  }

  dispatchBusUpdated({ action: "bus-stop-alert", alert: optimisticAlert, trip: nextTrip });

  if (db) {
    try {
      await setDoc(doc(db, BUS_ALERTS_COLLECTION, optimisticAlert.id), {
        id: optimisticAlert.id,
        tripId: optimisticAlert.tripId,
        routeCode: optimisticAlert.routeCode,
        stopName: optimisticAlert.stopName,
        alertType: optimisticAlert.alertType,
        reportedSeatsLeft: optimisticAlert.reportedSeatsLeft,
        reporterName: optimisticAlert.reporterName,
        reporterRole: optimisticAlert.reporterRole,
        contactPhone: optimisticAlert.contactPhone,
        message: optimisticAlert.message,
        autoBuyChannel: optimisticAlert.autoBuyChannel,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${BUS_ALERTS_COLLECTION}/${optimisticAlert.id}`
        );
      } catch {
        // Alert cached optimistically
      }
    }

    if (shouldMutateTripInventory && trip.isFirestoreBacked) {
      try {
        await updateDoc(doc(db, BUS_TRIPS_COLLECTION, trip.id), {
          seatsRemaining: nextTrip.seatsRemaining,
          occupiedSeats: nextTrip.occupiedSeats,
          statusBadge: nextTrip.statusBadge,
          currentStopName: nextTrip.currentStopName,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `${BUS_TRIPS_COLLECTION}/${trip.id}`
          );
        } catch {
          // Local trip state updated
        }
      }
    }
  }

  return { alert: optimisticAlert, updatedTrip: nextTrip };
};

export const submitBusSeatDirectConnection = async ({
  trip,
  seatLabels = [],
  boardingStop = "",
  dropoffStop = "",
  passengerName = "",
  passengerPhone = "",
  passengerEmail = "",
  paymentChannel = "whatsapp_direct",
} = {}) => {
  const { valid, errors } = validateBusBooking({
    trip,
    seatLabels,
    boardingStop,
    dropoffStop,
    passengerName,
    passengerPhone,
  });

  if (!valid) {
    const err = new Error(Object.values(errors)[0] || "Check your seat handoff details.");
    err.fieldErrors = errors;
    throw err;
  }

  const { totals, passRecord, orderRecord } = buildBusBookingRecords({
    trip,
    seatLabels,
    boardingStop,
    dropoffStop,
    passengerName,
    passengerPhone,
    passengerEmail,
    paymentChannel,
  });

  const whatsappCheckoutUrl = buildBusWhatsAppCheckoutUrl({
    trip,
    pass: passRecord,
    boardingStop,
    dropoffStop,
    seatLabels: passRecord.seatLabels,
    totalPaidRwf: totals.grandTotalRwf,
    passengerName,
    passengerPhone,
  });

  const callUrl = buildDirectCallUrl(trip.whatsappDispatchPhone);
  const smsUrl = buildDirectSmsUrl({
    phone: trip.whatsappDispatchPhone,
    message: `Imyanya Bus Request ${passRecord.bookingCode}: Seat(s) ${passRecord.seatLabels.join(", ")} on ${trip.routeCode} (${passRecord.boardingStop} -> ${passRecord.dropoffStop}) for ${passengerName} (${passengerPhone}).`,
  });

  const optimisticPass = {
    ...passRecord,
    whatsappCheckoutUrl,
    holderCallUrl: callUrl,
    holderSmsUrl: smsUrl,
    holderName: trip.holderName || trip.driverName || "Stage Dispatch",
    isFirestoreBacked: Boolean(db),
  };

  writeJsonSafe(
    BUS_PASSES_STORAGE_KEY,
    [optimisticPass, ...getSavedBusPasses()].slice(0, 50)
  );
  writeJsonSafe(
    BUS_ORDERS_STORAGE_KEY,
    [orderRecord, ...getSavedBusOrders()].slice(0, 50)
  );

  const currentOccupied = new Set(Array.isArray(trip.occupiedSeats) ? trip.occupiedSeats : []);
  passRecord.seatLabels.forEach((lbl) => currentOccupied.add(lbl));
  const nextOccupied = Array.from(currentOccupied);
  const nextRemaining = Math.max(0, Number(trip.seatsRemaining || 0) - passRecord.seatLabels.length);
  const nextStatusBadge = computeBusStatusBadge(nextRemaining, trip.capacityTotal);

  const updatedTrips = getCachedBusTrips().map((item) =>
    item.id === trip.id
      ? {
          ...item,
          seatsRemaining: nextRemaining,
          occupiedSeats: nextOccupied,
          statusBadge: nextStatusBadge,
          updatedAt: new Date().toISOString(),
        }
      : item
  );
  writeJsonSafe(BUS_TRIPS_STORAGE_KEY, updatedTrips);
  dispatchBusUpdated({ action: "connect-bus-seat", pass: optimisticPass, tripId: trip.id });

  if (db) {
    const firestorePass = {
      id: passRecord.id,
      bookingCode: passRecord.bookingCode,
      tripId: passRecord.tripId,
      routeCode: passRecord.routeCode,
      operatorName: passRecord.operatorName,
      plateNumber: passRecord.plateNumber,
      boardingStop: passRecord.boardingStop,
      dropoffStop: passRecord.dropoffStop,
      departureTimeLabel: passRecord.departureTimeLabel,
      seatLabels: passRecord.seatLabels,
      totalPaidRwf: passRecord.totalPaidRwf,
      holderInitials: passRecord.holderInitials,
      paymentChannel: passRecord.paymentChannel,
      checkedIn: false,
      checkedInAtIso: "",
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, BUS_PASSES_COLLECTION, firestorePass.id), firestorePass);
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${BUS_PASSES_COLLECTION}/${firestorePass.id}`
        );
      } catch {
        // Optimistic pass retained
      }
    }

    const firestoreOrder = {
      id: orderRecord.id,
      bookingCode: orderRecord.bookingCode,
      tripId: orderRecord.tripId,
      routeCode: orderRecord.routeCode,
      boardingStop: orderRecord.boardingStop,
      dropoffStop: orderRecord.dropoffStop,
      seatLabels: orderRecord.seatLabels,
      passengerCount: orderRecord.passengerCount,
      fareTotalRwf: orderRecord.fareTotalRwf,
      serviceFeeRwf: 0,
      grandTotalRwf: orderRecord.grandTotalRwf,
      paymentChannel: orderRecord.paymentChannel,
      paymentTxId: orderRecord.paymentTxId,
      passengerName: orderRecord.passengerName,
      passengerPhone: orderRecord.passengerPhone,
      passengerEmail: orderRecord.passengerEmail,
      status: orderRecord.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, BUS_ORDERS_COLLECTION, firestoreOrder.id), firestoreOrder);
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${BUS_ORDERS_COLLECTION}/${firestoreOrder.id}`
        );
      } catch {
        // Order stored locally
      }
    }

    if (trip.isFirestoreBacked) {
      try {
        await updateDoc(doc(db, BUS_TRIPS_COLLECTION, trip.id), {
          seatsRemaining: nextRemaining,
          occupiedSeats: nextOccupied,
          statusBadge: nextStatusBadge,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `${BUS_TRIPS_COLLECTION}/${trip.id}`
          );
        } catch {
          // Ignore sync conflict cleanly
        }
      }
    }
  }

  return {
    pass: optimisticPass,
    order: orderRecord,
    totals,
    whatsappCheckoutUrl,
    callUrl,
    smsUrl,
  };
};

// Backwards-compatible alias if any consumer imports the old symbol name
export const submitBusSeatAutoPurchase = submitBusSeatDirectConnection;

export const lookupBusPassForGate = async (rawCode = "") => {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return null;
  const passId = code.toLowerCase();

  const localPass = getSavedBusPasses().find(
    (p) => String(p.bookingCode || "").toUpperCase() === code || String(p.id || "") === passId
  );

  if (db) {
    try {
      const snap = await getDoc(doc(db, BUS_PASSES_COLLECTION, passId));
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

export const redeemBusPassAtGate = async (pass) => {
  const result = redeemBusPass(pass);
  if (!result.valid || !result.updatedPass) return result;

  const nextPass = result.updatedPass;
  const updatedList = getSavedBusPasses().map((p) =>
    p.id === nextPass.id || p.bookingCode === nextPass.bookingCode ? nextPass : p
  );
  if (!updatedList.some((p) => p.bookingCode === nextPass.bookingCode)) {
    updatedList.unshift(nextPass);
  }
  writeJsonSafe(BUS_PASSES_STORAGE_KEY, updatedList.slice(0, 50));
  dispatchBusUpdated({ action: "redeem-bus-pass", pass: nextPass });

  if (db && nextPass.id) {
    try {
      await updateDoc(doc(db, BUS_PASSES_COLLECTION, nextPass.id), {
        checkedIn: true,
        checkedInAtIso: nextPass.checkedInAtIso,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `${BUS_PASSES_COLLECTION}/${nextPass.id}`
        );
      } catch {
        // Local check-in persisted
      }
    }
  }

  return result;
};
