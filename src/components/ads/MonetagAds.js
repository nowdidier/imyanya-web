import React from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography } from "@mui/material";

import { isEmployerHost } from "../../configs/constants";
import {
  getAdsConfig,
  getMonetagZonesForPath,
  isMonetagExcludedPath,
  isMonetagHighTrafficPath,
  shouldLoadMonetagAds,
} from "../../configs/ads";
import {
  PRIVACY_CONSENT_UPDATED_EVENT,
  hasAdvertisingConsent,
  readStoredConsent,
} from "../../utils/consentUtils";

const MONETAG_SCRIPT_ATTR = "data-imyanya-monetag";

const hasMonetagScriptInDom = (scriptUrl = "", zoneId = "") => {
  if (typeof document === "undefined") return false;
  const scripts = Array.from(document.querySelectorAll("script"));
  return scripts.some((node) => {
    const src = String(node.getAttribute("src") || "").trim();
    const zone = String(node.getAttribute("data-zone") || "").trim();
    const isTaggedMonetag = node.getAttribute(MONETAG_SCRIPT_ATTR) === "true";
    if (zoneId && zone === zoneId && (isTaggedMonetag || src)) return true;
    if (scriptUrl && src === scriptUrl) return true;
    if (isTaggedMonetag && zoneId && !zone) return true;
    return false;
  });
};

const injectMonetagZoneOnce = ({ scriptUrl = "", zoneId = "" }) => {
  if (typeof document === "undefined" || !scriptUrl) return;
  if (hasMonetagScriptInDom(scriptUrl, zoneId)) return;

  const script = document.createElement("script");
  script.src = scriptUrl;
  script.async = true;
  script.setAttribute("data-cfasync", "false");
  script.setAttribute(MONETAG_SCRIPT_ATTR, "true");
  if (zoneId) {
    script.setAttribute("data-zone", zoneId);
  }
  document.head.appendChild(script);
};

/**
 * Coordinates Imyanya's separate Monetag zones:
 * - In-Page Push (12553969) on high-traffic public pages
 * - Vignette Banner (12553971) on job detail & news/article pages only
 * - Push Notifications (12553967) on news/article pages once configured
 * Keeps auth, application, employer, dashboard, and checkout routes ad-free in React placements.
 */
export function MonetagAds({
  children = null,
  label = "Advertisement",
  placement = "global",
  highTrafficOnly = true,
}) {
  const location = useLocation();
  const config = React.useMemo(() => getAdsConfig(), []);
  const isEmployerDomain = React.useMemo(() => isEmployerHost(), []);
  const [adConsent, setAdConsent] = React.useState(() =>
    hasAdvertisingConsent(readStoredConsent())
  );

  React.useEffect(() => {
    const handleConsentUpdate = (event) => {
      setAdConsent(hasAdvertisingConsent(event?.detail || readStoredConsent()));
    };
    window.addEventListener(PRIVACY_CONSENT_UPDATED_EVENT, handleConsentUpdate);
    return () =>
      window.removeEventListener(PRIVACY_CONSENT_UPDATED_EVENT, handleConsentUpdate);
  }, []);

  const canLoad =
    adConsent &&
    shouldLoadMonetagAds({
      pathname: location.pathname,
      enabled: config.enabled,
      scriptUrl: config.scriptUrl,
      isEmployerDomain,
      highTrafficOnly,
    });

  const activeZones = React.useMemo(
    () =>
      getMonetagZonesForPath({
        pathname: location.pathname,
        config,
        isEmployerDomain,
        highTrafficOnly,
      }),
    [location.pathname, config, isEmployerDomain, highTrafficOnly]
  );

  React.useEffect(() => {
    if (!canLoad || typeof document === "undefined") return;
    for (const zone of activeZones) {
      injectMonetagZoneOnce({ scriptUrl: zone.scriptUrl, zoneId: zone.zoneId });
    }
  }, [canLoad, activeZones]);

  const isRouteAllowed =
    !isEmployerDomain &&
    !isMonetagExcludedPath(location.pathname) &&
    (!highTrafficOnly || isMonetagHighTrafficPath(location.pathname));

  if (!children || !adConsent || !config.enabled || !isRouteAllowed) {
    return null;
  }

  return (
    <Box
      className="monetag-container"
      aria-label={label}
      data-testid="monetag-ad-placement"
      data-ad-placement={placement}
      data-monetag-zone={config.zoneId}
      data-monetag-zones={activeZones.map((z) => z.zoneId).filter(Boolean).join(",")}
      sx={{ my: 2, textAlign: "center" }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          mb: 0.5,
          fontSize: 10.5,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  );
}

export default MonetagAds;
