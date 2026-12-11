import test from "node:test";
import assert from "node:assert/strict";
import {
  SEED_BUS_STOP_ALERTS,
  SEED_BUS_TRIPS,
  applyBusStopAlertToTrip,
  buildBusBookingRecords,
  buildBusPassWhatsAppShareMessage,
  buildBusWhatsAppCheckoutUrl,
  buildCustomDrawnTripRecord,
  buildDirectCallUrl,
  buildDirectSmsUrl,
  buildStopAlertDirectWhatsAppUrl,
  calculateBusOrderTotals,
  calculateBusSegmentFareRwf,
  calculateRouteDistanceKm,
  computeBusStatusBadge,
  filterBusTrips,
  generateCoachSeatDeck,
  mergeBusTrips,
  redeemBusPass,
  validateBusBooking,
  validateCustomDrawnRoute,
} from "./busUtils.js";

test("calculateRouteDistanceKm computes plausible Haversine road corridor km", () => {
  const huyeTrip = SEED_BUS_TRIPS[0];
  const km = calculateRouteDistanceKm(huyeTrip.waypoints);
  assert.ok(km >= 95 && km <= 165, `expected realistic Kigali-Huye corridor distance, got ${km}`);
});

test("generateCoachSeatDeck produces 2x2 layout and flags occupied seats accurately", () => {
  const trip = SEED_BUS_TRIPS[0];
  const deck = generateCoachSeatDeck(trip.capacityTotal, trip.occupiedSeats);
  assert.equal(deck.length, 10);
  const allSeats = deck.flatMap((row) => row.seats.filter(Boolean));
  assert.equal(allSeats.length, 40);
  const freeSeats = allSeats.filter((s) => !s.isOccupied);
  assert.equal(freeSeats.length, trip.seatsRemaining);
  assert.equal(allSeats[0].label, "1A");
  assert.equal(allSeats[0].isWindow, true);
  assert.equal(allSeats[1].isWindow, false);
});

test("calculateBusOrderTotals charges 0 website payment fees for direct peer coordination", () => {
  const trip = SEED_BUS_TRIPS[0];
  const fullFare = calculateBusSegmentFareRwf({
    trip,
    boardingStopName: trip.waypoints[0].name,
    dropoffStopName: trip.waypoints[trip.waypoints.length - 1].name,
  });
  const halfFare = calculateBusSegmentFareRwf({
    trip,
    boardingStopName: trip.waypoints[2].name,
    dropoffStopName: trip.waypoints[4].name,
  });
  assert.equal(fullFare, trip.fareRwf);
  assert.ok(halfFare < fullFare && halfFare >= 300);

  const totals = calculateBusOrderTotals({
    trip,
    boardingStopName: trip.waypoints[0].name,
    dropoffStopName: trip.waypoints[trip.waypoints.length - 1].name,
    seatCount: 2,
  });
  assert.equal(totals.fareTotalRwf, fullFare * 2);
  assert.equal(totals.serviceFeeRwf, 0);
  assert.equal(totals.grandTotalRwf, totals.fareTotalRwf);
});

test("applyBusStopAlertToTrip updates seats on capacity broadcasts and preserves inventory for peer requests", () => {
  const rubavuTrip = SEED_BUS_TRIPS[1];
  const soldOutTrip = applyBusStopAlertToTrip(rubavuTrip, {
    alertType: "sold_out",
    reportedSeatsLeft: 0,
    stopName: "Musanze Central Park",
  });
  assert.equal(soldOutTrip.seatsRemaining, 0);
  assert.equal(soldOutTrip.statusBadge, "full");
  assert.equal(soldOutTrip.occupiedSeats.length, soldOutTrip.capacityTotal);

  const wantTicketNoChange = applyBusStopAlertToTrip(soldOutTrip, {
    alertType: "want_ticket",
    reportedSeatsLeft: 2,
    stopName: "Musanze Central Park",
  });
  assert.equal(wantTicketNoChange.seatsRemaining, 0);

  const reopenedTrip = applyBusStopAlertToTrip(soldOutTrip, {
    alertType: "seats_available",
    reportedSeatsLeft: 8,
    stopName: "Musanze Central Park",
  });
  assert.equal(reopenedTrip.seatsRemaining, 8);
  assert.equal(reopenedTrip.statusBadge, "available");
  assert.equal(reopenedTrip.occupiedSeats.length, reopenedTrip.capacityTotal - 8);
});

test("validateBusBooking requires zero payment txId and builds direct WhatsApp/Call/SMS links", () => {
  const huyeTrip = SEED_BUS_TRIPS[0];
  const bad = validateBusBooking({
    trip: huyeTrip,
    seatLabels: [],
    boardingStop: huyeTrip.waypoints[0].name,
    dropoffStop: huyeTrip.waypoints[5].name,
    passengerName: "Eric",
    passengerPhone: "0788000111",
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.seats);

  const goodCheck = validateBusBooking({
    trip: huyeTrip,
    seatLabels: ["9A", "9B"],
    boardingStop: huyeTrip.waypoints[1].name,
    dropoffStop: huyeTrip.waypoints[5].name,
    passengerName: "Diane Uwera",
    passengerPhone: "+250788445566",
    paymentChannel: "whatsapp_direct",
  });
  assert.equal(goodCheck.valid, true);

  const built = buildBusBookingRecords({
    trip: huyeTrip,
    seatLabels: ["9A", "9B"],
    boardingStop: huyeTrip.waypoints[1].name,
    dropoffStop: huyeTrip.waypoints[5].name,
    passengerName: "Diane Uwera",
    passengerPhone: "+250788445566",
    paymentChannel: "call_direct",
  });
  assert.match(built.bookingCode, /^IMY-BUS-\d{6}-[A-Z0-9]+$/);
  assert.equal(built.passRecord.holderInitials, "D.U.");
  assert.equal(built.passRecord.checkedIn, false);
  assert.equal(built.orderRecord.serviceFeeRwf, 0);
  assert.equal(built.orderRecord.paymentTxId, "DIRECT-P2P");
  assert.equal(built.orderRecord.status, "direct_handoff_pending");
  assert.deepEqual(built.passRecord.seatLabels, ["9A", "9B"]);

  const waUrl = buildBusWhatsAppCheckoutUrl({
    trip: huyeTrip,
    pass: built.passRecord,
    boardingStop: built.passRecord.boardingStop,
    dropoffStop: built.passRecord.dropoffStop,
    seatLabels: built.passRecord.seatLabels,
    totalPaidRwf: built.totals.grandTotalRwf,
    passengerName: "Diane Uwera",
    passengerPhone: "+250788445566",
  });
  assert.ok(waUrl.startsWith("https://wa.me/"));
  const decodedWa = decodeURIComponent(waUrl);
  assert.ok(decodedWa.includes(built.bookingCode));
  assert.ok(!decodedWa.includes("156833"), "WhatsApp dispatch must not demand site MoMo payment");

  const callUrl = buildDirectCallUrl("0788412901");
  assert.equal(callUrl, "tel:+250788412901");

  const smsUrl = buildDirectSmsUrl({ phone: "0788412901", message: "Seat 9A" });
  assert.equal(smsUrl, "sms:+250788412901?body=Seat%209A");

  const shareText = buildBusPassWhatsAppShareMessage({ trip: huyeTrip, pass: built.passRecord });
  assert.ok(shareText.includes(built.bookingCode));

  const alertWaUrl = buildStopAlertDirectWhatsAppUrl({
    alert: SEED_BUS_STOP_ALERTS.find((a) => a.alertType === "want_ticket"),
    trip: huyeTrip,
  });
  assert.ok(alertWaUrl.startsWith("https://wa.me/250788749210"));

  const firstGate = redeemBusPass(built.passRecord);
  assert.equal(firstGate.valid, true);
  assert.equal(firstGate.updatedPass.checkedIn, true);
  const secondGate = redeemBusPass(firstGate.updatedPass);
  assert.equal(secondGate.valid, false);
  assert.equal(secondGate.alreadyUsed, true);
});

test("validateCustomDrawnRoute and buildCustomDrawnTripRecord build a valid map-drawn route", () => {
  const invalid = validateCustomDrawnRoute({
    operatorName: "A",
    plateNumber: "",
    waypoints: [{ name: "One", lat: -1.94, lng: 30.05 }],
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.waypoints);

  const validDraft = {
    operatorName: "Stella Express",
    plateNumber: "RAG 808 K",
    coachModel: "Yutong Comfort 36",
    holderName: "Jean Claude",
    whatsappDispatchPhone: "0788555444",
    fareRwf: 2500,
    capacityTotal: 36,
    seatsRemaining: 36,
    waypoints: [
      { name: "Nyabugogo Stage", city: "Kigali", lat: -1.9437, lng: 30.0442 },
      { name: "Musanze Terminal", city: "Musanze", lat: -1.5008, lng: 29.6339 },
      { name: "Cyanika Border", city: "Burera", lat: -1.3372, lng: 29.7491 },
    ],
  };
  assert.equal(validateCustomDrawnRoute(validDraft).valid, true);

  const builtTrip = buildCustomDrawnTripRecord(validDraft);
  assert.equal(builtTrip.plateNumber, "RAG 808 K");
  assert.equal(builtTrip.holderName, "Jean Claude");
  assert.equal(builtTrip.whatsappDispatchPhone, "250788555444");
  assert.equal(builtTrip.waypoints.length, 3);
  assert.ok(builtTrip.distanceKm > 50);
  assert.equal(builtTrip.statusBadge, "available");
  assert.equal(computeBusStatusBadge(0, 36), "full");

  const filtered = filterBusTrips([builtTrip, ...SEED_BUS_TRIPS], {
    query: "Stella",
    availability: "open",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, builtTrip.id);

  const merged = mergeBusTrips([[builtTrip], SEED_BUS_TRIPS]);
  assert.equal(merged.length, SEED_BUS_TRIPS.length + 1);
});
