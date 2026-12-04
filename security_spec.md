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
