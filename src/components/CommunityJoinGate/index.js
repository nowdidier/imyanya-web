import React from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import SubscriptionsOutlinedIcon from "@mui/icons-material/SubscriptionsOutlined";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTelegramPlane,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import {
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "../../configs/constants";
import toastMessages from "../../utils/toastMessages";
import {
  COMMUNITY_PRE_JOIN_DISCLOSURES,
  MOMO_PAY_ID,
  MOMO_PAY_OWNER,
  OFFICIAL_COMMUNITY_PLATFORMS,
  formatCommunityUssdCode,
  getCommunityPlatformMeta,
  resolveCommunityPlatformFromUrl,
  validateCommunityJoinRequest,
} from "./communityJoinUtils";

const PLATFORM_ICON_MAP = {
  whatsapp: <FaWhatsapp size={16} />,
  telegram: <FaTelegramPlane size={15} />,
  youtube: <FaYoutube size={16} />,
  instagram: <FaInstagram size={15} />,
  facebook: <FaFacebookF size={14} />,
  linkedin: <FaLinkedinIn size={14} />,
  twitter: <FaXTwitter size={14} />,
};

const FOLLOWED_LS_KEY = "imyanya-followed-platforms-v1";

const readFollowedIds = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(FOLLOWED_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeFollowedIds = (ids) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(FOLLOWED_LS_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
};

const CommunityJoinContext = React.createContext(null);

export const useOptionalCommunityJoin = () =>
  React.useContext(CommunityJoinContext);

export const useCommunityJoin = () => {
  const ctx = React.useContext(CommunityJoinContext);
  if (!ctx) {
    throw new Error(
      "useCommunityJoin must be used within a CommunityJoinProvider"
    );
  }
  return ctx;
};

const CommunityJoinDialog = ({ request, onClose }) => {
  const [acknowledged, setAcknowledged] = React.useState(false);
  const [followedIds, setFollowedIds] = React.useState(() => readFollowedIds());

  React.useEffect(() => {
    if (request) {
      setAcknowledged(false);
      setFollowedIds(readFollowedIds());
    }
  }, [request]);

  if (!request) return null;

  const platformMeta = getCommunityPlatformMeta(request.platform);
  const validation = validateCommunityJoinRequest({
    platform: request.platform,
    url: request.url,
    acknowledged,
  });

  const markPlatformFollowed = (platformId) => {
    setFollowedIds((prev) => {
      if (prev.includes(platformId)) return prev;
      const next = [...prev, platformId];
      writeFollowedIds(next);
      return next;
    });
  };

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard?.writeText(value);
      toastMessages.success(label);
    } catch {
      toastMessages.warn("Copy failed. Please copy it manually.");
    }
  };

  const followedCount = OFFICIAL_COMMUNITY_PLATFORMS.filter((p) =>
    followedIds.includes(p.id)
  ).length;

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      scroll="body"
      aria-labelledby="community-join-gate-title"
      data-testid="community-join-gate-dialog"
    >
      <DialogTitle sx={{ pb: 1.25 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              bgcolor: platformMeta.color,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {PLATFORM_ICON_MAP[platformMeta.id] || <FaWhatsapp size={19} />}
          </Box>
          <Box>
            <Typography
              id="community-join-gate-title"
              variant="h6"
              component="h2"
              fontWeight={800}
              sx={{ lineHeight: 1.2 }}
            >
              Read Before Joining {platformMeta.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Your choice: subscribe or follow official channels, or pay for hands-on support
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 2 }}>
        <Stack spacing={2}>
          {/* User Choice: Subscribe / Follow Every Official Platform */}
          <Paper
            variant="outlined"
            sx={{ p: 1.5, borderRadius: 2 }}
            data-testid="community-all-platforms-box"
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1, flexWrap: "wrap", rowGap: 0.5 }}
            >
              <Stack direction="row" spacing={0.75} alignItems="center">
                <SubscriptionsOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight={800}>
                  Subscribe or Follow Our Platforms (Optional — Your Choice)
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                {followedCount}/{OFFICIAL_COMMUNITY_PLATFORMS.length} opened
              </Typography>
            </Stack>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 1.25, lineHeight: 1.45 }}
            >
              Pick whichever platforms you use to receive new job updates — subscribing, following, or paying is always your choice.
            </Typography>
            <Grid container spacing={1}>
              {OFFICIAL_COMMUNITY_PLATFORMS.map((platform) => {
                const isOpened = followedIds.includes(platform.id);
                return (
                  <Grid item xs={12} sm={6} key={platform.id}>
                    <Button
                      component="a"
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-community-confirmed="true"
                      data-testid={`platform-choice-${platform.id}`}
                      fullWidth
                      size="small"
                      variant={isOpened ? "contained" : "outlined"}
                      onClick={() => markPlatformFollowed(platform.id)}
                      startIcon={
                        isOpened ? (
                          <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />
                        ) : (
                          PLATFORM_ICON_MAP[platform.id]
                        )
                      }
                      endIcon={<OpenInNewIcon sx={{ fontSize: 12 }} />}
                      sx={{
                        justifyContent: "space-between",
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: 12,
                        py: 0.65,
                        px: 1.25,
                        borderRadius: 1.5,
                        ...(isOpened
                          ? {
                              "&&": {
                                bgcolor: "#16a34a",
                                color: "#ffffff",
                                boxShadow: "none",
                              },
                              "&&:hover": { bgcolor: "#15803d" },
                            }
                          : {
                              borderColor: "divider",
                              color: "text.primary",
                              "&:hover": {
                                borderColor: platform.color,
                                color: platform.color,
                                bgcolor: "action.hover",
                              },
                            }),
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          flex: 1,
                          textAlign: "left",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {platform.label}
                      </Box>
                      <Box
                        component="span"
                        sx={{
                          ml: 0.75,
                          fontSize: 11,
                          opacity: 0.85,
                          flexShrink: 0,
                        }}
                      >
                        {isOpened ? "Done" : platform.actionLabel}
                      </Box>
                    </Button>
                  </Grid>
                );
              })}
            </Grid>
          </Paper>

          {/* Optional Paid Service Notice */}
          <Alert
            severity="warning"
            icon={<PaymentsOutlinedIcon fontSize="small" />}
            sx={{ borderRadius: 2 }}
          >
            <Typography variant="body2" fontWeight={800} sx={{ mb: 0.5 }}>
              Or Pay for Hands-On Support (Optional) — MoMo Pay {MOMO_PAY_ID} Only
            </Typography>
            <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
              If you want admin to write your CV/letter, apply for you, or post a job,{" "}
              <strong>pay FIRST before reaching out to admin</strong>: Merchant ID{" "}
              <strong>{MOMO_PAY_ID}</strong> ({MOMO_PAY_OWNER}) · Dial{" "}
              <strong>{formatCommunityUssdCode(1000)}</strong> (replace 1000 with your package price).{" "}
              <strong>No personal phone number, calls, or SMS line is used.</strong>
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", rowGap: 0.75 }}>
              <Button
                type="button"
                size="small"
                variant="outlined"
                color="warning"
                startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                onClick={() => copyText(MOMO_PAY_ID, `Merchant ID ${MOMO_PAY_ID} copied.`)}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
              >
                Copy {MOMO_PAY_ID}
              </Button>
              <Button
                type="button"
                size="small"
                variant="outlined"
                color="warning"
                startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                onClick={() =>
                  copyText(
                    formatCommunityUssdCode(1000),
                    "MoMo USSD code copied."
                  )
                }
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
              >
                Copy *182*8*1*156833*1000#
              </Button>
              <Button
                component="a"
                href="/paid-services"
                size="small"
                variant="contained"
                color="warning"
                onClick={onClose}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5, boxShadow: "none" }}
              >
                View Paid Services
              </Button>
            </Stack>
          </Alert>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
              <GavelOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="subtitle2" fontWeight={800}>
                What Every Member Must Know
              </Typography>
            </Stack>
            <List dense disablePadding>
              {COMMUNITY_PRE_JOIN_DISCLOSURES.map((item) => (
                <ListItem
                  key={item.id}
                  disableGutters
                  sx={{ alignItems: "flex-start", py: 0.4 }}
                >
                  <ListItemIcon sx={{ minWidth: 26, mt: 0.35 }}>
                    <CheckCircleOutlineIcon
                      sx={{ fontSize: 16, color: "success.main" }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    secondary={item.body}
                    primaryTypographyProps={{
                      variant: "body2",
                      fontWeight: 700,
                      lineHeight: 1.35,
                    }}
                    secondaryTypographyProps={{
                      variant: "caption",
                      sx: { display: "block", lineHeight: 1.45, mt: 0.15 },
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>

          <Box
            sx={{
              p: 1.25,
              borderRadius: 1.75,
              border: "1px solid",
              borderColor: acknowledged ? "success.main" : "divider",
              bgcolor: acknowledged
                ? (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(22, 163, 74, 0.12)"
                      : "rgba(22, 163, 74, 0.06)"
                : "action.hover",
            }}
          >
            <FormControlLabel
              sx={{ alignItems: "flex-start", m: 0 }}
              control={
                <Checkbox
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  inputProps={{ "data-testid": "community-join-ack-checkbox" }}
                  sx={{ p: 0.5, mr: 1 }}
                />
              }
              label={
                <Typography variant="caption" sx={{ fontWeight: 700, lineHeight: 1.5 }}>
                  I have read everything above and understand the group rules, that browsing, subscribing, and following are my choice, and that hands-on admin services require payment to MoMo Pay {MOMO_PAY_ID} BEFORE reaching out to admin.
                </Typography>
              }
            />
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.75, gap: 1, flexWrap: "wrap" }}>
        <Button onClick={onClose} color="inherit" sx={{ textTransform: "none", fontWeight: 600 }}>
          Cancel
        </Button>
        {validation.valid ? (
          <Button
            component="a"
            href={request.url}
            target="_blank"
            rel="noopener noreferrer"
            data-community-confirmed="true"
            data-testid="community-join-continue-btn"
            variant="contained"
            endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
            onClick={() => {
              markPlatformFollowed(platformMeta.id);
              setTimeout(onClose, 150);
            }}
            sx={{
              textTransform: "none",
              fontWeight: 800,
              "&&": {
                bgcolor: platformMeta.color,
                color: "#ffffff",
                boxShadow: "none",
              },
              "&&:hover": {
                bgcolor: platformMeta.hoverColor,
              },
            }}
          >
            {platformMeta.continueLabel}
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            data-testid="community-join-continue-btn"
            variant="contained"
            endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
            sx={{ textTransform: "none", fontWeight: 800 }}
          >
            {platformMeta.continueLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export const CommunityJoinProvider = ({ children }) => {
  const [request, setRequest] = React.useState(null);

  const openCommunityJoin = React.useCallback((options = {}) => {
    const inferredPlatform =
      options.platform ||
      resolveCommunityPlatformFromUrl(options.url) ||
      "whatsapp";
    const resolvedUrl =
      options.url ||
      (inferredPlatform === "telegram"
        ? getTelegramContactUrl()
        : getWhatsAppContactUrl());
    if (!resolvedUrl) return;
    setRequest({
      platform: inferredPlatform,
      url: resolvedUrl,
      source: options.source || "app",
    });
  }, []);

  const closeCommunityJoin = React.useCallback(() => {
    setRequest(null);
  }, []);

  // Intercept every unconfirmed Imyanya group/channel/social link click globally
  // so users always see their subscribe, follow, or pay choices + rules first.
  React.useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const handleGlobalClick = (event) => {
      if (event.defaultPrevented) return;
      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;
      if (anchor.getAttribute("data-community-confirmed") === "true") return;

      const href = anchor.getAttribute("href") || "";
      const platform = resolveCommunityPlatformFromUrl(href);
      if (!platform) return;

      event.preventDefault();
      event.stopPropagation();
      setRequest({
        platform,
        url: href,
        source: anchor.getAttribute("data-testid") || "global-link",
      });
    };

    document.addEventListener("click", handleGlobalClick, true);
    return () => document.removeEventListener("click", handleGlobalClick, true);
  }, []);

  const value = React.useMemo(
    () => ({ openCommunityJoin, closeCommunityJoin }),
    [openCommunityJoin, closeCommunityJoin]
  );

  return (
    <CommunityJoinContext.Provider value={value}>
      {children}
      <CommunityJoinDialog request={request} onClose={closeCommunityJoin} />
    </CommunityJoinContext.Provider>
  );
};

export default CommunityJoinProvider;
