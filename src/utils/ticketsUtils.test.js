import test from "node:test";
import assert from "node:assert/strict";
import {
  SEED_TICKET_EVENTS,
  TICKET_CATEGORIES,
  calculateTicketOrderTotals,
  filterTicketEvents,
  validateTicketPurchase,
  validateOrganizerEventSubmission,
  buildTicketPurchaseRecords,
  buildOrganizerEventRecords,
  verifyAndRedeemPass,
} from "./ticketsUtils";

test("SEED_TICKET_EVENTS has valid Kigali and upcountry venues and tiers", () => {
  assert.ok(SEED_TICKET_EVENTS.length >= 6);
  for (const evt of SEED_TICKET_EVENTS) {
    assert.ok(evt.id && evt.title && evt.venueName);
    assert.ok(TICKET_CATEGORIES.includes(evt.category));
    assert.ok(Array.isArray(evt.tiers) && evt.tiers.length >= 2);
    assert.ok(evt.lat > -3 && evt.lat < -1);
    assert.ok(evt.lng > 28.5 && evt.lng < 31);
  }
});

test("calculateTicketOrderTotals applies promo codes and 5% Imyanya ticket service fee", () => {
  const noPromo = calculateTicketOrderTotals({
    unitPriceRwf: 10000,
    quantity: 2,
    promoCode: "",
  });
  assert.equal(noPromo.subtotalRwf, 20000);
  assert.equal(noPromo.discountRwf, 0);
  assert.equal(noPromo.serviceFeeRwf, 1000); // 5% of 20,000
  assert.equal(noPromo.grandTotalRwf, 21000);
  assert.equal(noPromo.organizerPayoutRwf, 20000);

  const withPromo = calculateTicketOrderTotals({
    unitPriceRwf: 20000,
    quantity: 1,
    promoCode: "imyanya10",
  });
  assert.equal(withPromo.discountPct, 10);
  assert.equal(withPromo.discountRwf, 2000);
  assert.equal(withPromo.afterDiscountRwf, 18000);
  assert.equal(withPromo.serviceFeeRwf, 900); // 5% of 18,000
  assert.equal(withPromo.grandTotalRwf, 18900);

  const freeRsvp = calculateTicketOrderTotals({ unitPriceRwf: 0, quantity: 1 });
  assert.equal(freeRsvp.serviceFeeRwf, 0);
  assert.equal(freeRsvp.grandTotalRwf, 0);
});

test("filterTicketEvents filters by category, city, price, and search keyword", () => {
  const concerts = filterTicketEvents(SEED_TICKET_EVENTS, { category: "Concerts & Music" });
  assert.ok(concerts.length >= 2);
  assert.ok(concerts.every((e) => e.category === "Concerts & Music"));

  const rubavu = filterTicketEvents(SEED_TICKET_EVENTS, { city: "Rubavu" });
  assert.equal(rubavu.length, 1);

  const ibibanzaExpo = filterTicketEvents(SEED_TICKET_EVENTS, { query: "ibibanza" });
  assert.equal(ibibanzaExpo.length, 1);
});

test("validateTicketPurchase enforces attendee details and MoMo Tx ID for paid tickets", () => {
  const evt = SEED_TICKET_EVENTS[0];
  const tier = evt.tiers[0];
  const totals = calculateTicketOrderTotals({ unitPriceRwf: tier.priceRwf, quantity: 2 });

  const fail = validateTicketPurchase({
    event: evt,
    tier,
    quantity: 2,
    attendeeName: "A",
    attendeePhone: "078",
    paymentTxId: "",
    totals,
  });
  assert.equal(fail.valid, false);
  assert.ok(fail.errors.attendeeName);
  assert.ok(fail.errors.attendeePhone);
  assert.ok(fail.errors.paymentTxId);

  const ok = validateTicketPurchase({
    event: evt,
    tier,
    quantity: 2,
    attendeeName: "Eric Nshimiyimana",
    attendeePhone: "0788123456",
    paymentTxId: "MP261208.1510.Z123",
    totals,
  });
  assert.equal(ok.valid, true);
});

test("buildTicketPurchaseRecords isolates PII and verifyAndRedeemPass blocks double entry", () => {
  const evt = SEED_TICKET_EVENTS[1];
  const tier = evt.tiers[1];
  const { passRecord, orderRecord } = buildTicketPurchaseRecords({
    event: evt,
    tier,
    draft: {
      quantity: 2,
      promoCode: "IMYANYA10",
      attendeeName: "Claudine Mukamana",
      attendeePhone: "0789112233",
      attendeeEmail: "claudine@example.rw",
      paymentTxId: "MP261208.1600.A999",
    },
  });

  assert.match(passRecord.ticketCode, /^IMY-TKT-\d{6}-[A-Z0-9]{6}$/);
  assert.equal(passRecord.holderInitials, "C.M.");
  assert.equal("attendeePhone" in passRecord, false);
  assert.equal("attendeeEmail" in passRecord, false);
  assert.equal(orderRecord.promoCodeUsed, "IMYANYA10");

  const firstScan = verifyAndRedeemPass(passRecord);
  assert.equal(firstScan.valid, true);
  assert.equal(firstScan.updatedPass.checkedIn, true);

  const secondScan = verifyAndRedeemPass(firstScan.updatedPass);
  assert.equal(secondScan.valid, false);
  assert.equal(secondScan.alreadyUsed, true);
});

test("validateOrganizerEventSubmission and buildOrganizerEventRecords enforce 5% payout mandate", () => {
  const bad = validateOrganizerEventSubmission({ title: "Hi", agreedCommission: false });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.agreedCommission);

  const draft = {
    title: "Kigali Tech & Design Mixer",
    category: "Conferences & Tech",
    city: "Kigali",
    venueName: "Norrsken House Kigali",
    dateLabel: "Fri, Jan 15, 2027 · 5:30 PM",
    organizerName: "Norrsken Community",
    organizerPhone: "0788445566",
    summary: "An evening networking session for founders, designers, and engineers in Kigali.",
    regularPriceRwf: 5000,
    vipPriceRwf: 15000,
    capacityTotal: 300,
    agreedCommission: true,
  };
  const checked = validateOrganizerEventSubmission(draft);
  assert.equal(checked.valid, true);

  const { publicEvent } = buildOrganizerEventRecords(draft);
  assert.equal(publicEvent.tiers.length, 2);
  assert.equal(publicEvent.commissionPct, 5);
});
