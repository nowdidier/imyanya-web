import test from "node:test";
import assert from "node:assert/strict";
import {
  MANPOWER_ROLE_PRESETS,
  NO_DEGREE_CATEGORIES,
  buildCandidateMailtoUrl,
  buildCandidateTelegramUrl,
  buildCandidateWhatsAppUrl,
  buildFirestorePublicProfilePayload,
  buildManpowerQuickProfileDraft,
  buildPublicProfileFromSignedUpUser,
  filterPublicProfiles,
  filterSignedUpPublicProfiles,
  formatRwandaWhatsappDigits,
  isNoDegreeProfile,
  isSignedUpPublicProfile,
  normalizeDistrictLocation,
  normalizePublicProfile,
  parseSkillsList,
  sanitizeProfileMediaUrl,
  slugifyProfileName,
  toFirestoreSlug,
  toTalentMapPin,
  validatePublicProfileDraft,
} from "./publicProfilesUtils.js";

test("formatRwandaWhatsappDigits normalizes local and international Rwandan phones", () => {
  assert.equal(formatRwandaWhatsappDigits("0788412910"), "250788412910");
  assert.equal(formatRwandaWhatsappDigits("788412910"), "250788412910");
  assert.equal(formatRwandaWhatsappDigits("+250 789 690 247"), "250789690247");
  assert.equal(formatRwandaWhatsappDigits(""), "");
});

test("buildCandidateWhatsAppUrl, buildCandidateTelegramUrl & buildCandidateMailtoUrl build valid contact links", () => {
  const profile = {
    fullName: "Aline Mukamana",
    headline: "React Engineer",
    whatsappPhone: "0788412910",
    email: "aline@example.com",
    telegramHandle: "@alinemukamana_rw",
  };

  const waUrl = buildCandidateWhatsAppUrl(profile, {
    companyName: "Kigali Tech",
    roleTitle: "Frontend Dev",
  });
  assert.ok(waUrl.startsWith("https://wa.me/250788412910?text="));
  assert.ok(decodeURIComponent(waUrl).includes("Kigali Tech"));
  assert.ok(decodeURIComponent(waUrl).includes("Frontend Dev"));

  assert.equal(
    buildCandidateTelegramUrl(profile),
    "https://t.me/alinemukamana_rw"
  );
  assert.equal(
    buildCandidateTelegramUrl({ telegramHandle: "https://t.me/custom_user" }),
    "https://t.me/custom_user"
  );

  const mailUrl = buildCandidateMailtoUrl(profile, { roleTitle: "Frontend Dev" });
  assert.ok(mailUrl.startsWith("mailto:aline@example.com?subject="));
});

test("validatePublicProfileDraft requires name, headline, district, skills, and at least one contact method", () => {
  const invalid = validatePublicProfileDraft({
    fullName: "",
    headline: "",
    district: "",
    skills: "",
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.headline);
  assert.ok(invalid.errors.district);
  assert.ok(invalid.errors.skills);
  assert.ok(invalid.errors.contact);

  const valid = validatePublicProfileDraft({
    fullName: "Didier N.",
    headline: "Accountant",
    district: "Gasabo",
    skills: "QuickBooks, IFRS",
    whatsappPhone: "0789123456",
  });
  assert.equal(valid.valid, true);
});

test("normalizeDistrictLocation resolves Rwanda district coords and slugifyProfileName avoids duplicates", () => {
  const loc = normalizeDistrictLocation("Musanze", 0);
  assert.equal(loc.district, "Musanze");
  assert.ok(Math.abs(loc.lat - -1.5) < 0.05);
  assert.ok(Math.abs(loc.lng - 29.63) < 0.05);

  const slug = slugifyProfileName("Aline Mukamana", [
    "talent-aline-mukamana",
  ]);
  assert.equal(slug, "talent-aline-mukamana-2");
});

test("filterPublicProfiles filters by search query, district, category & converts to map pins", () => {
  const list = [
    normalizePublicProfile({
      fullName: "Aline Mukamana",
      headline: "Software Engineer",
      category: "Technology",
      district: "Gasabo",
      availability: "Immediate",
      skills: "React, TypeScript",
      whatsappPhone: "0788412910",
    }),
    normalizePublicProfile({
      fullName: "Chanceline Uwase",
      headline: "Public Health Nurse",
      category: "Healthcare",
      district: "Huye",
      availability: "2 weeks notice",
      skills: ["Nursing", "HMIS"],
      email: "nurse@example.com",
    }),
  ];

  assert.equal(parseSkillsList("React, Node.js ; SQL").length, 3);
  assert.equal(filterPublicProfiles(list, { district: "Huye" }).length, 1);
  assert.equal(filterPublicProfiles(list, { query: "typescript" }).length, 1);
  assert.equal(filterPublicProfiles(list, { category: "Healthcare" }).length, 1);

  const pin = toTalentMapPin(list[0]);
  assert.equal(pin.kind, "talent");
  assert.ok(pin.key.startsWith("talent-"));
  assert.ok(pin.whatsappUrl.includes("wa.me/250788412910"));

  const pinned = normalizePublicProfile({
    fullName: "Pinned Candidate",
    headline: "Electrician",
    district: "Huye",
    lat: -2.60312,
    lng: 29.74021,
    whatsappPhone: "0788123456",
  });
  assert.equal(pinned.lat, -2.60312);
  assert.equal(pinned.lng, 29.74021);

  const emptyLatLng = normalizePublicProfile({
    fullName: "District Fallback",
    headline: "Driver",
    district: "Musanze",
    lat: "",
    lng: "",
    whatsappPhone: "0788123456",
  });
  assert.ok(Math.abs(emptyLatLng.lat - -1.5) < 0.05);
  assert.ok(Math.abs(emptyLatLng.lng - 29.63) < 0.05);
});

test("filterSignedUpPublicProfiles & buildPublicProfileFromSignedUpUser allow only signed-up job seekers", () => {
  const signedUp = buildPublicProfileFromSignedUpUser({
    user: {
      id: 42,
      fullName: "Nadine Uwimana",
      email: "nadine@example.com",
      roleName: "JOB_SEEKER",
    },
    profile: {
      phone: "0788445566",
      location: {
        city: 1,
        districtDict: { name: "Gasabo" },
        address: "Kimironko, Kigali",
      },
    },
    resume: {
      title: "Frontend Developer",
      career: 34,
      experience: 2,
      description: "React and TypeScript developer.",
    },
    allConfig: {
      cityDict: { 1: "Kigali" },
      careerDict: { 34: "Technology & Software" },
      experienceDict: { 2: "3 years experience" },
    },
  });

  assert.ok(signedUp);
  assert.equal(isSignedUpPublicProfile(signedUp), true);
  assert.equal(signedUp.fullName, "Nadine Uwimana");
  assert.equal(signedUp.whatsappPhone, "0788445566");
  assert.equal(signedUp.district, "Gasabo");
  assert.equal(signedUp.headline, "Frontend Developer");

  const employerBlocked = buildPublicProfileFromSignedUpUser({
    user: { id: 9, fullName: "Acme Ltd", email: "hr@acme.rw", roleName: "EMPLOYER" },
  });
  assert.equal(employerBlocked, null);

  const anonBlocked = buildPublicProfileFromSignedUpUser({ user: null });
  assert.equal(anonBlocked, null);

  const anonymousSeed = normalizePublicProfile({
    fullName: "Fake Seed Profile",
    headline: "Designer",
    district: "Huye",
    isSignedUpUser: false,
    source: "directory",
  });
  assert.equal(isSignedUpPublicProfile(anonymousSeed), false);

  const deletedAccount = { ...signedUp, isDeleted: true };
  assert.equal(isSignedUpPublicProfile(deletedAccount), false);

  const publicOnly = filterSignedUpPublicProfiles([anonymousSeed, deletedAccount, signedUp]);
  assert.equal(publicOnly.length, 1);
  assert.equal(publicOnly[0].fullName, "Nadine Uwimana");
});

test("buildFirestorePublicProfilePayload enforces blueprint field bounds and excludes deleted/non-signed-up users", () => {
  assert.equal(toFirestoreSlug("talent.Aline / Mukamana!!"), "talent-aline-mukamana");

  const payload = buildFirestorePublicProfilePayload({
    id: "signedup-42",
    slug: "talent-nadine-uwimana",
    userId: 42,
    fullName: "Nadine Uwimana",
    headline: "Frontend Developer",
    bio: "A".repeat(1500),
    skills: Array.from({ length: 25 }, (_, i) => `Skill ${i}`),
    isSignedUpUser: true,
    source: "signed-up",
    lat: 120,
    lng: -200,
  });

  assert.ok(payload);
  assert.equal(payload.docId, "talent-nadine-uwimana");
  assert.equal(payload.createFields.userId, "42");
  assert.equal(payload.createFields.bio.length, 1000);
  assert.equal(payload.createFields.skills.length, 20);
  assert.equal(payload.createFields.lat, 90);
  assert.equal(payload.createFields.lng, -180);
  assert.equal(payload.createFields.isSignedUpUser, true);
  assert.equal(payload.createFields.isDeleted, false);
  assert.equal(payload.createFields.isActive, true);
  assert.equal(payload.updatableFields.slug, undefined);
  assert.equal(payload.updatableFields.id, undefined);

  assert.equal(
    buildFirestorePublicProfilePayload({
      fullName: "Deleted User",
      isSignedUpUser: true,
      isDeleted: true,
    }),
    null
  );
});

test("sanitizeProfileMediaUrl, signed-up sync, avatar deletion, Firestore payload, and talent map pins handle photos & logos cleanly", () => {
  assert.equal(
    sanitizeProfileMediaUrl("https://cdn.example.com/photos/nadine.jpg"),
    "https://cdn.example.com/photos/nadine.jpg"
  );
  assert.equal(
    sanitizeProfileMediaUrl("https://res.cloudinary.com/demo/image/upload/v1/default_avatar.png"),
    ""
  );
  assert.equal(
    sanitizeProfileMediaUrl("https://res.cloudinary.com/demo/image/upload/v1/company_logo_default.png"),
    ""
  );
  assert.equal(sanitizeProfileMediaUrl("javascript:alert(1)"), "");
  assert.equal(
    sanitizeProfileMediaUrl(`https://cdn.example.com/${"a".repeat(520)}.png`),
    ""
  );

  const synced = buildPublicProfileFromSignedUpUser({
    user: {
      id: 99,
      fullName: "Nadine Uwimana",
      email: "nadine@example.com",
      roleName: "JOB_SEEKER",
      avatarUrl: "https://cdn.example.com/avatars/nadine.jpg",
      logoUrl: "https://cdn.example.com/logos/studio-rw.png",
    },
  });
  assert.equal(synced.avatarUrl, "https://cdn.example.com/avatars/nadine.jpg");
  assert.equal(synced.logoUrl, "https://cdn.example.com/logos/studio-rw.png");

  const deletedAvatar = buildPublicProfileFromSignedUpUser({
    user: {
      id: 99,
      fullName: "Nadine Uwimana",
      email: "nadine@example.com",
      roleName: "JOB_SEEKER",
      avatarUrl: null,
    },
    existing: synced,
  });
  assert.equal(deletedAvatar.avatarUrl, "");
  assert.equal(deletedAvatar.logoUrl, "https://cdn.example.com/logos/studio-rw.png");

  const payload = buildFirestorePublicProfilePayload(synced);
  assert.equal(payload.updatableFields.avatarUrl, "https://cdn.example.com/avatars/nadine.jpg");
  assert.equal(payload.updatableFields.logoUrl, "https://cdn.example.com/logos/studio-rw.png");
  assert.equal(payload.createFields.avatarUrl, "https://cdn.example.com/avatars/nadine.jpg");

  const pin = toTalentMapPin(synced);
  assert.equal(pin.avatarUrl, "https://cdn.example.com/avatars/nadine.jpg");
  assert.equal(pin.logoUrl, "https://cdn.example.com/logos/studio-rw.png");
});

test("no-degree & manpower helpers support workers without degrees on Give Directly", () => {
  assert.ok(NO_DEGREE_CATEGORIES.includes("Manpower & General Labor"));
  assert.ok(MANPOWER_ROLE_PRESETS.length >= 6);

  const manpowerDraft = buildManpowerQuickProfileDraft(
    {
      fullName: "Jean Bosco Habimana",
      headline: "Manpower & General Laborer",
      category: "Manpower & General Labor",
      district: "Gasabo",
      sectorAddress: "Kimironko, Gasabo",
      whatsappPhone: "0788112233",
      skills: "Loading & Offloading, Site Helper, Cleaning",
      availability: "Daily Casual / Manpower",
      education: "No Degree Required (Hands-On / Manpower)",
    },
    { existingSlugs: [] }
  );

  assert.equal(manpowerDraft.fullName, "Jean Bosco Habimana");
  assert.equal(manpowerDraft.email, "");
  assert.equal(manpowerDraft.isSignedUpUser, true);
  assert.equal(isNoDegreeProfile(manpowerDraft), true);
  assert.equal(isSignedUpPublicProfile(manpowerDraft), true);
  assert.equal(validatePublicProfileDraft(manpowerDraft).valid, true);

  const firestorePayload = buildFirestorePublicProfilePayload(manpowerDraft);
  assert.ok(firestorePayload);
  assert.equal(firestorePayload.createFields.isSignedUpUser, true);
  assert.equal(firestorePayload.createFields.source, "signed-up");
  assert.equal(firestorePayload.createFields.isDeleted, false);
  assert.equal(firestorePayload.createFields.isActive, true);

  const engineer = normalizePublicProfile({
    fullName: "Grace Uwera",
    headline: "Senior Software Engineer",
    category: "Technology",
    education: "BSc Computer Science",
    district: "Kicukiro",
    skills: ["React", "TypeScript"],
    whatsappPhone: "0788223344",
    isSignedUpUser: true,
    source: "signed-up",
  });
  assert.equal(isNoDegreeProfile(engineer), false);

  const driver = normalizePublicProfile({
    fullName: "Patrick Nshuti",
    headline: "Truck & Delivery Driver",
    category: "Technology",
    education: "Driving Permit Cat. C",
    district: "Huye",
    skills: ["Safe Driving", "Delivery"],
    whatsappPhone: "0788334455",
    isSignedUpUser: true,
    source: "signed-up",
  });
  assert.equal(isNoDegreeProfile(driver), true);

  const onlyNoDegree = filterPublicProfiles([engineer, manpowerDraft, driver], {
    noDegreeOnly: true,
  });
  assert.equal(onlyNoDegree.length, 2);
  assert.ok(onlyNoDegree.some((p) => p.fullName === "Jean Bosco Habimana"));
  assert.ok(onlyNoDegree.some((p) => p.fullName === "Patrick Nshuti"));
  assert.ok(!onlyNoDegree.some((p) => p.fullName === "Grace Uwera"));
});

