# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. `publicProfiles/{slug}` documents MUST ONLY represent active, non-deleted, signed-up job-seeker profiles (`isSignedUpUser == true`, `isDeleted == false`, `isActive == true`, `source in ['signed-up', 'imyanya-resume']`).
2. Every document ID `{slug}` MUST match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters, and `incoming().slug == slug`.
3. `createdAt` is immutable after creation (`incoming().createdAt == existing().createdAt`) and timestamps MUST equal `request.time`.
4. Strict allowlisted keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) prevent arbitrary ghost/shadow fields or oversized payloads.
5. `avatarUrl` and `logoUrl` on `publicProfiles/{slug}` MUST be strings of at most 500 characters when present.
6. `skills` (<= 20 entries) and `languages` (<= 15 entries) are strictly bounded arrays.
7. Public queries MUST filter `isSignedUpUser == true`, `isDeleted == false`, `isActive == true` (enforced by `allow list` against `resource.data`).
8. `publicCompanies/{slug}` documents MUST ONLY represent active, signed-up company profiles (`isSignedUp == true`, `isActive == true`) with strictly bounded media URLs (`companyImageUrl` <= 500, `companyCoverImageUrl` <= 500) and immutable `id`/`slug`/`createdAt`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified/Non-Signed-Up Seed Injection**: `create` with `isSignedUpUser: false` or `source: "directory"`.
2. **Soft-Deleted Record Injection**: `create` with `isDeleted: true` or `isActive: false`.
3. **Ghost/Shadow Field Injection**: `create` or `update` containing undeclared key `{ isAdmin: true }` or `{ rank: 1 }`.
4. **Slug Path Poisoning**: `create` at `publicProfiles/a` with `incoming().slug: "b"` or invalid slug `"../admin"`.
5. **1MB String / Data URI Exhaustion**: `create` with `bio` length > 1000, `fullName` length > 120, or `avatarUrl`/`logoUrl`/`companyImageUrl` > 500.
6. **Unbounded Array Attack**: `create` with `skills` having 21 items (> 20) or non-string first element `[123]`.
7. **Timestamp Forgery on Create**: `create` with client string `"2020-01-01T00:00:00Z"` instead of `request.time`.
8. **Immutable `createdAt` Mutation**: `update` changing `createdAt` or `id` or `slug`.
9. **Wrong-Type Counters**: `create` or `update` setting `viewsCount: "999"` (string) or negative `viewsCount: -5`.
10. **Blanket List Scraping Bypass**: `list` query without `where('isSignedUpUser', '==', true)` / active guards attempting to read soft-deleted records.
11. **Missing Required Keys on Create**: `create` omitting `fullName`, `headline`, or `source` (or `companyName` on `publicCompanies`).
12. **Arbitrary Unknown Collection Write**: `create` on `/admins/evil` or `/shadow/doc` blocked by default-deny catch-all.

## 3. Site Ratings (`/siteRatings/{ratingId}`) Invariants & Adversarial Checks
1. **Strict Blueprint Keys**: `hasAll` + `hasOnly` require `['id', 'rating', 'reviewerName', 'reviewerRole', 'comment', 'highlights', 'channel', 'avatarUrl', 'helpfulCount', 'isPublic', 'createdAt', 'updatedAt']` and forbid ghost fields (`isVerified`, `isAdmin`, etc.).
2. **Value & Boundary Guards**: `rating` MUST be numeric `>= 1 && <= 5`; `comment` MUST be `3..500` chars; `reviewerName` `1..80` chars; `highlights` `<= 6` strings; `reviewerRole in ['job_seeker', 'employer', 'contractor', 'visitor']`; `channel in ['home_inline', 'feedback_modal', 'quick_star', 'contact_page']`.
3. **Public Visibility & Server Timestamps**: `isPublic == true`, `createdAt == request.time`, `updatedAt == request.time`, `allow list: if resource.data.isPublic == true`.
4. **Update Scope**: Only incremental helpful voting (`affectedKeys().hasOnly(['helpfulCount', 'updatedAt'])` and `incoming().helpfulCount == existing().helpfulCount + 1` with immutable `id`/`createdAt`/`rating`/`comment`) is permitted; no overwriting others' reviews or deleting them.

## 4. Ibibanza Land Plots, Plot Inquiries & Paid Service Orders
1. **`landPlots/{plotId}` PII Separation**: Public plot documents MUST contain only public land attributes (`title`, `district`, `sectorAddress`, `lat`, `lng`, `plotSizeSqm`, `priceRwf`, `zoningType`, `upiMasked`, `commissionPct`, `listingPackage`, `isPublic`) and NEVER store seller phone/email PII or raw full UPI. Only `viewsCount` / `inquiriesCount` incremental updates are allowed on existing plots.
2. **`plotInquiries/{inquiryId}` Write-Only Lead Vault**: Stores buyer viewing leads, counter-offers (`buyer_offer`), district plot alerts (`buyer_alert`), escort bookings, and seller commission mandate contacts. Public `get` and `list` remain denied (`false`) so buyer/seller contact details and brokerage leads cannot be scraped.
3. **`serviceOrders/{orderId}` Write-Only Checkout Intake**: Stores MoMo Pay 156833 payment proof / service package orders with strict allowlist keys, server `request.time` timestamps, and public reads denied.

## 5. Imyanya Tickets (`ticketEvents`, `ticketPasses`, `ticketOrders`)
1. **`ticketEvents/{eventId}` Public Event Catalog**: Publicly readable (`isPublic == true`) event schedule, venue coordinates, organizer display name, and bounded tier pricing (`tiers <= 6`). Updates strictly allow only monotonic `ticketsSold` increments.
2. **`ticketPasses/{passId}` Zero-PII QR Gate Registry**: Stores ONLY the QR ticket code, event/tier summary, quantity, holder initials (no phone/email PII), and `checkedIn` status. Terminal state locking (`existing().checkedIn == false && incoming().checkedIn == true`) ensures each pass can only be redeemed once at an event gate.
3. **`ticketOrders/{orderId}` Write-Only Attendee Checkout Ledger**: Stores full attendee name, WhatsApp/phone, email, and MoMo Pay `156833` Transaction ID with public `get` and `list` denied (`false`) to protect buyer PII.

