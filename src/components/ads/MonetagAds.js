import React from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography } from "@mui/material";

import { isEmployerHost } from "../../configs/constants";
import {
  getAdsConfig,
  isMonetagExcludedPath,
  shouldLoadMonetagAds,
} from "../../configs/ads";
import {
  PRIVACY_CONSENT_UPDATED_EVENT,
  hasAdvertisingConsent,
  readStoredConsent,
} from "../../utils/consentUtils";

const MONETAG_SCRIPT_ATTR = "data-imyanya-monetag";

/**
 * Loads a configured Monetag zone script at most once per browser session,
 * only on public job-seeker routes when:
 *  - REACT_APP_MONETAG_ENABLED=true
 *  - REACT_APP_MONETAG_SCRIPT_URL is a valid HTTPS tag URL from Monetag
 *  - Not on employers.imyanya.rw or any excluded auth/dashboard/apply route
 *  - User has explicitly granted Advertising consent
 */
export function MonetagAds({ children = null, label = "Advertisement" }) {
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
    });

  React.useEffect(() => {
    if (!canLoad || typeof document === "undefined") return;
    if (document.querySelector(`script[${MONETAG_SCRIPT_ATTR}="true"]`)) {
      return;
    }

    const script = document.createElement("script");
    script.src = config.scriptUrl;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.setAttribute(MONETAG_SCRIPT_ATTR, "true");
    if (config.zoneId) {
      script.setAttribute("data-zone", config.zoneId);
    }
    document.head.appendChild(script);
  }, [canLoad, config.scriptUrl, config.zoneId]);

  if (
    !children ||
    !adConsent ||
    !config.enabled ||
    isEmployerDomain ||
    isMonetagExcludedPath(location.pathname)
  ) {
    return null;
  }

  return (
    <Box
      className="monetag-container"
      aria-label={label}
      data-testid="monetag-ad-placement"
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
