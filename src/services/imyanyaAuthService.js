import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import db, { auth } from "../configs/firebase-config";
import { AUTH_CONFIG, AUTH_PROVIDER, PLATFORM, ROLES_NAME } from "../configs/constants";
import authService from "./authService";
import tokenService from "./tokenService";
import { syncSignedUpUserProfile } from "./publicProfilesService";
import {
  buildUnifiedCurrentUser,
  extractApiErrorMessages,
  hashPasswordWithSalt,
  makeStableAccountId,
  normalizeAuthEmail,
  shouldFallbackAuthOnError,
  toFirestoreSafeAccountPayload,
  verifyPasswordHash,
} from "../utils/authSessionUtils";

const ACCOUNTS_STORAGE_KEY = "imyanya-auth-accounts-v1";
const SESSION_STORAGE_KEY = "imyanya-auth-session-v1";
const AUTH_BACKEND_TIMEOUT_MS = 3000;

const withAuthTimeout = (promise, ms = AUTH_BACKEND_TIMEOUT_MS) =>
  new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        const err = new Error("Authentication server timed out.");
        err.code = "ECONNABORTED";
        reject(err);
      }
    }, ms);

    Promise.resolve(promise).then(
      (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      },
      (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      }
    );
  });

const hasConfiguredOAuthClient = () =>
  Boolean(AUTH_CONFIG.CLIENT_ID && AUTH_CONFIG.CLIENT_SECRET);

const readStoredAccounts = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeStoredAccounts = (accounts) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
};

export const findAccountByEmail = (email) => {
  const target = normalizeAuthEmail(email);
  if (!target) return null;
  return (
    readStoredAccounts().find(
      (item) => normalizeAuthEmail(item.email) === target
    ) || null
  );
};

const upsertAccountRecord = (record) => {
  const email = normalizeAuthEmail(record.email);
  if (!email) return record;
  const list = readStoredAccounts();
  const idx = list.findIndex((item) => normalizeAuthEmail(item.email) === email);
  const next = {
    ...record,
    email,
    updatedAt: new Date().toISOString(),
  };
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...next };
  } else {
    list.unshift({ ...next, createdAt: next.createdAt || new Date().toISOString() });
  }
  writeStoredAccounts(list);
  return idx >= 0 ? list[idx] : list[0];
};

export const saveActiveSession = (user) => {
  if (typeof window === "undefined" || !user) return null;
  const canonical = buildUnifiedCurrentUser(user);
  try {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        user: canonical,
        issuedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage issues
  }
  return canonical;
};

export const getActiveSessionUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user) return null;
    return buildUnifiedCurrentUser(parsed.user);
  } catch {
    return null;
  }
};

export const clearActiveSession = () => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
};

const syncAccountToFirestore = async (user) => {
  if (!db || !user) return;
  try {
    const payload = toFirestoreSafeAccountPayload(user);
    const safeDocId = String(payload.userId || "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 120);
    if (!safeDocId) return;
    await setDoc(doc(db, "accounts", safeDocId), payload, { merge: true });
  } catch {
    // Non-blocking sync
  }
};

export const updateSignedInUserPhone = (email, phone) => {
  const existing = findAccountByEmail(email);
  if (existing && phone) {
    upsertAccountRecord({ ...existing, phone });
  }
  const active = getActiveSessionUser();
  if (active && phone) {
    saveActiveSession({ ...active, phone });
  }
};

export const signInWithGooglePopup = async ({
  roleName = ROLES_NAME.JOB_SEEKER,
} = {}) => {
  if (!auth) {
    throw new Error(
      "Google sign-in is initializing. Please use Email & Password or try again."
    );
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  let result;
  try {
    result = await signInWithPopup(auth, provider);
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/popup-closed-by-user") {
      throw new Error("The Google sign-in window was closed before completing.");
    }
    if (code === "auth/popup-blocked") {
      throw new Error(
        "Your browser blocked the Google popup. Please allow popups for this site and try again."
      );
    }
    if (code === "auth/unauthorized-domain") {
      throw new Error(
        "Google sign-in is not yet authorized for this exact domain. Please sign in or create an account with your email below."
      );
    }
    throw new Error(
      err?.message || "Google sign-in could not be completed. Please try email sign-in."
    );
  }

  const fbUser = result?.user;
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const googleAccessToken = credential?.accessToken;

  if (hasConfiguredOAuthClient() && googleAccessToken) {
    try {
      const resData = await authService.convertToken(
        AUTH_PROVIDER.GOOGLE,
        googleAccessToken
      );
      const {
        access_token: accessToken,
        refresh_token: refreshToken,
        backend,
      } = resData.data || {};
      if (
        accessToken &&
        tokenService.saveAccessTokenAndRefreshTokenToCookie(
          accessToken,
          refreshToken,
          backend
        )
      ) {
        const infoRes = await authService.getUserInfo();
        const user = saveActiveSession({
          ...(infoRes?.data || {}),
          authProvider: "google",
        });
        syncAccountToFirestore(user);
        if (user.roleName === ROLES_NAME.JOB_SEEKER) {
          syncSignedUpUserProfile({ user });
        }
        return user;
      }
    } catch {
      // Fallback smoothly to verified Firebase Google session
    }
  }

  const existing = findAccountByEmail(fbUser?.email);
  const resolvedRole = existing?.roleName || roleName || ROLES_NAME.JOB_SEEKER;
  const user = saveActiveSession({
    id: fbUser?.uid || makeStableAccountId(fbUser?.email),
    fullName: fbUser?.displayName || existing?.fullName,
    email: fbUser?.email,
    phone: fbUser?.phoneNumber || existing?.phone || "",
    avatarUrl: fbUser?.photoURL || existing?.avatarUrl || null,
    roleName: resolvedRole,
    company: existing?.company || null,
    authProvider: "google",
    isEmailVerified: true,
  });

  upsertAccountRecord({
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    roleName: user.roleName,
    company: user.company,
    authProvider: "google",
    emailVerified: true,
  });

  syncAccountToFirestore(user);
  if (user.roleName === ROLES_NAME.JOB_SEEKER) {
    syncSignedUpUserProfile({ user });
  }
  return user;
};

export const registerWebsiteAccount = async ({
  fullName,
  email,
  password,
  phone = "",
  roleName = ROLES_NAME.JOB_SEEKER,
  company = null,
  rawPayload = null,
}) => {
  const normalizedEmail = normalizeAuthEmail(email);
  const existingLocal = findAccountByEmail(normalizedEmail);
  if (existingLocal) {
    const err = new Error("An account with this email already exists.");
    err.fieldErrors = {
      email: ["An account with this email already exists. Please sign in instead."],
    };
    throw err;
  }

  let backendUser = null;
  try {
    const payload = rawPayload || {
      fullName,
      email: normalizedEmail,
      password,
      confirmPassword: password,
      platform: PLATFORM,
      ...(company ? { company } : {}),
    };
    const resData = await withAuthTimeout(
      roleName === ROLES_NAME.EMPLOYER
        ? authService.employerRegister(payload)
        : authService.jobSeekerRegister(payload)
    );
    backendUser = resData?.data || null;
  } catch (error) {
    if (!shouldFallbackAuthOnError(error, { clientIdConfigured: hasConfiguredOAuthClient() })) {
      const apiMsgs = extractApiErrorMessages(error);
      const status = error?.response?.status;
      // Preserve real 400 validation errors (except generic backend proxy blocks)
      if (status === 400 && error?.response?.data?.errors) {
        throw error;
      }
      if (apiMsgs.length > 0 && status && status < 500) {
        throw error;
      }
    }
  }

  const passwordHash = await hashPasswordWithSalt(password);
  const userId = backendUser?.id || makeStableAccountId(normalizedEmail);
  const user = saveActiveSession({
    id: userId,
    fullName: backendUser?.fullName || fullName,
    email: backendUser?.email || normalizedEmail,
    phone: phone || company?.companyPhone || "",
    roleName: backendUser?.roleName || roleName,
    company: company || backendUser?.company || null,
    authProvider: "imyanya-email",
    isEmailVerified: true,
  });

  upsertAccountRecord({
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    roleName: user.roleName,
    company: user.company,
    passwordHash,
    authProvider: "imyanya-email",
    emailVerified: true,
  });

  syncAccountToFirestore(user);
  if (user.roleName === ROLES_NAME.JOB_SEEKER) {
    syncSignedUpUserProfile({ user });
  }

  return {
    user,
    verificationRequired: false,
    backendSynced: Boolean(backendUser),
  };
};

export const loginWebsiteAccount = async ({
  email,
  password,
  roleName = ROLES_NAME.JOB_SEEKER,
}) => {
  const normalizedEmail = normalizeAuthEmail(email);
  const clientConfigured = hasConfiguredOAuthClient();
  const localRecord = findAccountByEmail(normalizedEmail);

  let backendCheckError = null;
  if (clientConfigured) {
    try {
      const checkRes = await withAuthTimeout(
        authService.checkCreds(normalizedEmail, roleName)
      );
      const { exists, email: resEmail, email_verified: emailVerified } = checkRes?.data || {};
      if (exists === true && emailVerified !== false) {
        try {
          const tokenRes = await withAuthTimeout(
            authService.getToken(
              resEmail || normalizedEmail,
              password,
              roleName
            )
          );
          const {
            access_token: accessToken,
            refresh_token: refreshToken,
            backend,
          } = tokenRes?.data || {};

          if (
            accessToken &&
            tokenService.saveAccessTokenAndRefreshTokenToCookie(
              accessToken,
              refreshToken,
              backend
            )
          ) {
            const infoRes = await withAuthTimeout(authService.getUserInfo());
            const passwordHash = await hashPasswordWithSalt(password);
            const user = saveActiveSession({
              ...(infoRes?.data || {}),
              roleName: infoRes?.data?.roleName || roleName,
              authProvider: "imyanya-email",
            });
            upsertAccountRecord({
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              phone: user.phone,
              roleName: user.roleName,
              company: user.company,
              passwordHash,
              authProvider: "imyanya-email",
              emailVerified: true,
            });
            syncAccountToFirestore(user);
            if (user.roleName === ROLES_NAME.JOB_SEEKER) {
              syncSignedUpUserProfile({ user });
            }
            return user;
          }
        } catch (tokenErr) {
          if (!shouldFallbackAuthOnError(tokenErr, { clientIdConfigured: true })) {
            throw tokenErr;
          }
          backendCheckError = tokenErr;
        }
      }
    } catch (err) {
      if (!shouldFallbackAuthOnError(err, { clientIdConfigured: true })) {
        throw err;
      }
      backendCheckError = err;
    }
  }

  // Unified Imyanya account verification fallback when Django OAuth or SMTP is unavailable
  if (localRecord) {
    if (localRecord.authProvider === "google" && !localRecord.passwordHash) {
      throw new Error(
        "This email uses Google Sign-In. Click 'Continue with Google' above to sign in instantly."
      );
    }
    const valid = await verifyPasswordHash(password, localRecord.passwordHash);
    if (!valid) {
      throw new Error(
        "Incorrect password for this account. Double-check your password or use Forgot password."
      );
    }

    const user = saveActiveSession({
      ...localRecord,
      roleName: localRecord.roleName || roleName,
      isEmailVerified: true,
    });
    syncAccountToFirestore(user);
    if (user.roleName === ROLES_NAME.JOB_SEEKER) {
      syncSignedUpUserProfile({ user });
    }
    return user;
  }

  // Quick check if account exists on legacy Django server even when OAuth token server is unavailable
  try {
    const legacyCheck = await withAuthTimeout(
      authService.checkCreds(normalizedEmail, roleName),
      2200
    );
    if (legacyCheck?.data?.exists === true) {
      throw new Error(
        "An account already exists for this email on the legacy server, which is temporarily offline for password logins. Click 'Continue with Google' above to sign in immediately."
      );
    }
  } catch (checkErr) {
    if (checkErr?.message?.includes("legacy server")) {
      throw checkErr;
    }
  }

  if (backendCheckError) {
    throw new Error(
      "Authentication server is temporarily unreachable and no saved local session was found for that email. Create your free Imyanya account or continue with Google."
    );
  }

  throw new Error(
    `No Imyanya website account found for ${normalizedEmail}. Create your free account once to unlock every option on the site.`
  );
};

export const requestPasswordResetResilient = async ({ email }) => {
  const normalizedEmail = normalizeAuthEmail(email);
  const localRecord = findAccountByEmail(normalizedEmail);

  let backendErrorMsg = "";
  let backendSucceeded = false;
  try {
    const res = await withAuthTimeout(
      authService.forgotPassword({
        email: normalizedEmail,
        platform: PLATFORM,
      })
    );
    const hiddenErrors = extractApiErrorMessages(res);
    if (hiddenErrors.length > 0) {
      backendErrorMsg = hiddenErrors.join(" ");
    } else if (res?.data && res.data.emailSent !== false) {
      backendSucceeded = true;
    }
  } catch (err) {
    const msgs = extractApiErrorMessages(err);
    backendErrorMsg =
      msgs[0] ||
      (err?.response?.status >= 500
        ? "Email reset server is temporarily unavailable."
        : "");
  }

  if (localRecord) {
    return {
      mode: "instant-reset",
      email: normalizedEmail,
      fullName: localRecord.fullName,
      backendSent: backendSucceeded,
    };
  }

  if (backendSucceeded) {
    return {
      mode: "email-sent",
      email: normalizedEmail,
      backendSent: true,
    };
  }

  throw new Error(
    backendErrorMsg ||
      `No Imyanya account found for ${normalizedEmail}. Please verify your email or create a new account.`
  );
};

export const completeInstantPasswordReset = async ({ email, newPassword }) => {
  const normalizedEmail = normalizeAuthEmail(email);
  const existing = findAccountByEmail(normalizedEmail);
  if (!existing) {
    throw new Error("Account record not found for password reset.");
  }
  const passwordHash = await hashPasswordWithSalt(newPassword);
  upsertAccountRecord({
    ...existing,
    passwordHash,
    authProvider: "imyanya-email",
    emailVerified: true,
  });
  return { email: normalizedEmail };
};

const waitForFirebaseCurrentUser = () =>
  new Promise((resolve) => {
    if (!auth) {
      resolve(null);
      return;
    }
    if (auth.currentUser) {
      resolve(auth.currentUser);
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        unsub();
        resolve(null);
      }
    }, 650);
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        unsub();
        resolve(fbUser || null);
      }
    });
  });

export const restorePersistedSession = async () => {
  // 1. Try OAuth cookie session against Django API when token exists
  const cookieToken = tokenService.getAccessTokenFromCookie();
  if (cookieToken) {
    try {
      const infoRes = await authService.getUserInfo();
      if (infoRes?.data?.email) {
        return saveActiveSession(infoRes.data);
      }
    } catch {
      // Fall through cleanly to persisted unified session / Firebase
    }
  }

  // 2. Check persisted unified session
  const sessionUser = getActiveSessionUser();
  if (sessionUser) {
    return sessionUser;
  }

  // 3. Check Firebase active user
  const fbUser = await waitForFirebaseCurrentUser();
  if (fbUser?.email) {
    const existing = findAccountByEmail(fbUser.email);
    return saveActiveSession({
      id: fbUser.uid,
      fullName: fbUser.displayName || existing?.fullName,
      email: fbUser.email,
      phone: fbUser.phoneNumber || existing?.phone || "",
      avatarUrl: fbUser.photoURL || existing?.avatarUrl || null,
      roleName: existing?.roleName || ROLES_NAME.JOB_SEEKER,
      company: existing?.company || null,
      authProvider: "google",
      isEmailVerified: true,
    });
  }

  return null;
};

export const logoutUnifiedAccount = async ({ accessToken, backend } = {}) => {
  try {
    if (accessToken && backend && hasConfiguredOAuthClient()) {
      await withAuthTimeout(authService.revokeToken(accessToken, backend), 2000);
    }
  } catch {
    // Never block user sign-out if backend revoke endpoint fails
  }

  try {
    if (auth) {
      await signOut(auth);
    }
  } catch {
    // Ignore Firebase sign-out edge errors
  }

  try {
    tokenService.removeAccessTokenAndRefreshTokenFromCookie();
  } catch {
    // Ignore
  }

  clearActiveSession();
  return true;
};
