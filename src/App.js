// App.js

import "sweetalert2/src/sweetalert2.scss";
import "./App.css";

import * as React from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getUserInfo } from "./redux/userSlice";
import { getAllConfig } from "./redux/configSlice";

import { createTheme, ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { enUS, frFR } from "@mui/material/locale";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { buildThemeOptions } from "./themeConfigs/defaultTheme";
import { ConfigProvider, theme as antdTheme } from "antd";
import antdEnUS from "antd/locale/en_US";
import antdFrFR from "antd/locale/fr_FR";
import dayjs from "dayjs";
import "dayjs/locale/fr";
import "dayjs/locale/en";

import { ColorModeProvider, useColorMode } from "./contexts/ColorModeContext";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";

import AppRoutes from "./routes/AppRouter";

import SeoManager from "./components/SeoManager";
import { WhatsAppContactButton } from "./whatsapp";
import HelpToApplyProvider from "./components/HelpToApply";
import CommunityJoinProvider from "./components/CommunityJoinGate";
import MonetagAds from "./components/ads/MonetagAds";
import PrivacyConsentBanner from "./components/PrivacyConsentBanner";
import Feedback from "./components/Feedback";
import ScrollToTop from "./components/ScrollToTop";
import { captureInboundReferral } from "./utils/referral";
import { syncSignedUpUserProfile } from "./services/publicProfilesService";
import { startOpportunitiesAutoPipeline } from "./services/opportunitiesAggregatorService";
import { recordDailySiteVisit } from "./services/siteVisitorsService";
import jobSeekerProfileService from "./services/jobSeekerProfileService";
import tokenService from "./services/tokenService";

import { CV_TYPES, ROLES_NAME, ROUTES } from "./configs/constants";

const PUBLIC_BOOTSTRAP_TIMEOUT_MS = 2500;
const PRIVATE_BOOTSTRAP_TIMEOUT_MS = 12000;

const BLOCKING_ROUTE_PREFIXES = [
  `/${ROUTES.JOB_SEEKER.DASHBOARD}`,
  `/${ROUTES.JOB_SEEKER.PROFILE}`,
  `/${ROUTES.JOB_SEEKER.STEP_PROFILE.split("/:")[0]}`,
  `/${ROUTES.JOB_SEEKER.ATTACHED_PROFILE.split("/:")[0]}`,
  `/${ROUTES.JOB_SEEKER.MY_JOB}`,
  `/${ROUTES.JOB_SEEKER.MY_COMPANY}`,
  `/${ROUTES.JOB_SEEKER.NOTIFICATION}`,
  `/${ROUTES.JOB_SEEKER.ACCOUNT}`,
  `/${ROUTES.JOB_SEEKER.CHAT}`,
  `/${ROUTES.EMPLOYER.JOB_POST}`,
  `/${ROUTES.EMPLOYER.APPLIED_PROFILE}`,
  `/${ROUTES.EMPLOYER.SAVED_PROFILE}`,
  `/${ROUTES.EMPLOYER.PROFILE}`,
  `/${ROUTES.EMPLOYER.PROFILE_DETAIL.split("/:")[0]}`,
  `/${ROUTES.EMPLOYER.NOTIFICATION}`,
  `/${ROUTES.EMPLOYER.ACCOUNT}`,
  `/${ROUTES.EMPLOYER.SETTING}`,
  `/${ROUTES.EMPLOYER.CHAT}`,
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isBlockingRoute = (pathname = "") =>
  BLOCKING_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));

const removeInitialLoader = () => {
  const loader = document.getElementById("initial-loader");

  if (loader) {
    requestAnimationFrame(() => {
      loader.classList.add("fade-out");

      setTimeout(() => {
        loader.remove();
      }, 500);
    });
  }
};

function AppShell() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { mode, isDark } = useColorMode();
  const { lang } = useLanguage();

  const [isInitializing, setIsInitializing] = React.useState(() =>
    isBlockingRoute(location.pathname)
  );
  const bootstrapStartedRef = React.useRef(false);
  const lastAccessKeyRef = React.useRef("");

  const { isAllowVerifyEmail } = useSelector((state) => state.auth || {});

  const {
    isAuthenticated = false,
    currentUser = null,
  } = useSelector((state) => state.user || {});
  const { allConfig } = useSelector((state) => state.config || {});

  const hideChatFeatures =
    location.pathname.startsWith(`/${ROUTES.JOB_SEEKER.CHAT}`) ||
    location.pathname.startsWith(`/${ROUTES.EMPLOYER.CHAT}`);

  const isAuthRoute = [
    `/${ROUTES.AUTH.LOGIN}`,
    `/${ROUTES.AUTH.REGISTER}`,
    `/${ROUTES.AUTH.EMPLOYER_LOGIN}`,
    `/${ROUTES.AUTH.EMPLOYER_REGISTER}`,
    `/${ROUTES.AUTH.FORGOT_PASSWORD}`,
    `/${ROUTES.AUTH.RESET_PASSWORD}`,
  ].some((prefix) => location.pathname.startsWith(prefix));

  const settings = {
    isAuthenticated,
    isJobSeekerRole: currentUser?.roleName === ROLES_NAME.JOB_SEEKER,
    isEmployerRole: currentUser?.roleName === ROLES_NAME.EMPLOYER,
    isAllowVerifyEmail,
  };

  React.useEffect(() => {
    dayjs.locale(lang === "fr" ? "fr" : "en");
  }, [lang]);

  const theme = React.useMemo(
    () =>
      createTheme(
        buildThemeOptions(mode),
        lang === "fr" ? frFR : enUS
      ),
    [mode, lang]
  );

  React.useEffect(() => {
    captureInboundReferral();
    removeInitialLoader();
  }, []);

  React.useEffect(() => {
    const accessKey = `${location.pathname}${location.search || ""}`;
    if (lastAccessKeyRef.current === accessKey) {
      return;
    }
    lastAccessKeyRef.current = accessKey;
    recordDailySiteVisit();
  }, [location.pathname, location.search]);

  React.useEffect(() => {
    if (bootstrapStartedRef.current) {
      return undefined;
    }

    bootstrapStartedRef.current = true;
    let isMounted = true;

    const finishInitializing = () => {
      if (!isMounted) return;
      setIsInitializing(false);
      removeInitialLoader();
    };

    const initializeApp = async () => {
      try {
        const [configResult, userResult] = await Promise.allSettled([
          dispatch(getAllConfig()).unwrap(),
          dispatch(getUserInfo()).unwrap(),
        ]);

        const loadedConfig =
          configResult.status === "fulfilled" ? configResult.value : null;
        const user = userResult.status === "fulfilled" ? userResult.value : null;

        if (user?.roleName === ROLES_NAME.JOB_SEEKER) {
          syncSignedUpUserProfile({ user, allConfig: loadedConfig });
          if (tokenService.getAccessTokenFromCookie()) {
            Promise.allSettled([
              jobSeekerProfileService.getProfile(),
              user.jobSeekerProfileId
                ? jobSeekerProfileService.getResumes(user.jobSeekerProfileId, {
                    resumeType: CV_TYPES.cvWebsite,
                  })
                : Promise.resolve(null),
            ]).then(([profRes, resumeRes]) => {
              syncSignedUpUserProfile({
                user,
                profile: profRes?.status === "fulfilled" ? profRes.value?.data : null,
                resume: resumeRes?.status === "fulfilled" ? resumeRes.value?.data : null,
                allConfig: loadedConfig,
              });
            });
          }
        }
      } catch (err) {
        console.error("Initialization failed:", err);
      }
    };

    const bootstrapPromise = initializeApp();
    const maxWait = isBlockingRoute(location.pathname)
      ? PRIVATE_BOOTSTRAP_TIMEOUT_MS
      : PUBLIC_BOOTSTRAP_TIMEOUT_MS;

    Promise.race([bootstrapPromise, wait(maxWait)]).finally(finishInitializing);
    bootstrapPromise.finally(finishInitializing);

    return () => {
      isMounted = false;
    };
  }, [dispatch, location.pathname]);

  React.useEffect(() => {
    if (isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER) {
      syncSignedUpUserProfile({ user: currentUser, allConfig });
    }
  }, [isAuthenticated, currentUser, allConfig]);

  React.useEffect(() => {
    return startOpportunitiesAutoPipeline({
      cityDict: allConfig?.cityDict || {},
    });
  }, [allConfig]);

  if (isInitializing) {
    return null;
  }

  return (
    <>
      <ConfigProvider
        locale={lang === "fr" ? antdFrFR : antdEnUS}
        theme={{
          algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: isDark ? "#a78bfa" : "#441da0",
          },
        }}
      >
        <ThemeProvider theme={theme}>
          <CssBaseline enableColorScheme />

          <CommunityJoinProvider>
            <HelpToApplyProvider>
              <SeoManager />
              <MonetagAds />

              <AppRoutes settings={settings} />

              <ToastContainer
                autoClose={1300}
                position="top-right"
                style={{ top: "74px" }}
                theme={isDark ? "dark" : "light"}
              />

              {!hideChatFeatures && (
                <>
                  {!isAuthRoute && <Feedback />}

                  <WhatsAppContactButton />
                </>
              )}
            </HelpToApplyProvider>
          </CommunityJoinProvider>

          <PrivacyConsentBanner />
        </ThemeProvider>
      </ConfigProvider>

      <ScrollToTop />
    </>
  );
}

function App() {
  return (
    <ColorModeProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </ColorModeProvider>
  );
}

export default App;
