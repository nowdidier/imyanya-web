import React from "react";
import { useTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  Box,
  Button,
  Card,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import {
  faBolt,
  faCalendarDays,
  faCircleDollarToSlot,
  faEye,
  faLocationDot,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { salaryString } from "../../utils/customData";
import { formatRoute, normalizeExternalUrl } from "../../utils/funcUtils";
import { ROUTES } from "../../configs/constants";

const getCompanyInitials = (value = "") => {
  const parts = String(value)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "OP";

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const JobPostLarge = ({
  slug,
  companyImageUrl,
  fallbackLogoUrl,
  companySlug,
  companyName,
  jobName,
  cityId,
  deadline,
  isUrgent,
  isHot,
  salaryMin,
  salaryMax,
  imageUrl,
  applyUrl,
  categoryLabel,
  sourceLabel,
  locationLabel,
  dateLabel,
  salaryLabel,
  viewsCount,
  viewsTooltip,
  summary,
  applyButtonLabel = "Apply on official website",
  onSelect,
  onExternalAction,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const nav = useNavigate();
  const { allConfig } = useSelector((state) => state.config);

  const logoCandidates = React.useMemo(
    () =>
      [imageUrl, companyImageUrl, fallbackLogoUrl]
        .map((src) => String(src || "").trim())
        .filter((src, idx, arr) => src.length > 0 && arr.indexOf(src) === idx),
    [imageUrl, companyImageUrl, fallbackLogoUrl]
  );
  const [logoAttempt, setLogoAttempt] = React.useState(0);

  React.useEffect(() => {
    setLogoAttempt(0);
  }, [logoCandidates]);

  const activeLogoSrc = logoCandidates[logoAttempt] || null;
  const companyProfilePath = companySlug ? `/companies/${companySlug}` : null;
  const location = locationLabel || allConfig?.cityDict?.[cityId];
  const officialApplyUrl = normalizeExternalUrl(applyUrl);
  const deadlineDate =
    deadline && dayjs(deadline).isValid() ? dayjs(deadline) : null;
  const daysLeft = deadlineDate ? deadlineDate.diff(dayjs(), "day") : null;
  const deadlineLabel = dateLabel
    ? dateLabel
    : deadlineDate
      ? daysLeft < 0
        ? "Expired"
        : daysLeft === 0
          ? "Closes today"
          : `Closes ${deadlineDate.format("DD MMM YYYY")}`
      : "Open";
  const hasCustomSelect = typeof onSelect === "function";

  const handleOpen = (event) => {
    if (hasCustomSelect) {
      onSelect(event);
      return;
    }
    if (!slug) return;
    nav(`/${formatRoute(ROUTES.JOB_SEEKER.JOB_DETAIL, slug)}`);
  };

  const handleOpenCompany = (event) => {
    if (!companyProfilePath) return;
    event.preventDefault();
    event.stopPropagation();
    nav(companyProfilePath);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpen(event);
    }
  };

  const salaryText = salaryLabel || salaryString(salaryMin, salaryMax);
  const isExpired = daysLeft !== null && daysLeft < 0;

  return (
    <Card
      variant="outlined"
      role={hasCustomSelect ? "button" : "link"}
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
      sx={{
        boxShadow: "none",
        cursor: slug || hasCustomSelect ? "pointer" : "default",
        p: { xs: 2, sm: 2.25 },
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: "background.paper",
        position: "relative",
        transition: "border-color 0.2s ease, background-color 0.2s ease",
        "&:hover": {
          borderColor: isUrgent
            ? theme.palette.warning.main
            : theme.palette.primary.main,
          bgcolor: isDark ? "rgba(148, 163, 184, 0.04)" : "#fafafe",
        },
        "&:focus-visible": {
          outline: `2px solid ${theme.palette.primary.main}`,
          outlineOffset: 2,
        },
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems="flex-start"
      >
        <Box sx={{ position: "relative", flexShrink: 0 }}>
          {activeLogoSrc ? (
            <Box
              sx={{
                width: 72,
                height: 72,
                border: "1px solid",
                borderRadius: 1.5,
                borderColor: "divider",
                p: 0.75,
                backgroundColor: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <Box
                component="img"
                src={activeLogoSrc}
                alt={companyName || jobName || "Organisation logo"}
                loading="lazy"
                onError={() => setLogoAttempt((prev) => prev + 1)}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: 1.5,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: isDark ? "#2e1065" : "#441da0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 20,
                letterSpacing: 0.5,
              }}
            >
              {getCompanyInitials(companyName)}
            </Box>
          )}
        </Box>

        <Stack flex={1} spacing={0.75} minWidth={0} sx={{ width: "100%" }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="flex-start"
            spacing={1}
          >
            <Box minWidth={0} flex={1}>
              <Typography
                component="h3"
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: { xs: 16.5, sm: 18 },
                  fontWeight: 700,
                  color: "text.primary",
                  lineHeight: 1.3,
                  mb: 0.25,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {jobName || "Untitled job"}
              </Typography>
              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                flexWrap="wrap"
                useFlexGap
              >
                {companyProfilePath ? (
                  <Button
                    type="button"
                    size="small"
                    variant="text"
                    startIcon={<BusinessOutlinedIcon sx={{ fontSize: 15 }} />}
                    onClick={handleOpenCompany}
                    sx={{
                      p: 0,
                      minWidth: 0,
                      textTransform: "none",
                      color: "primary.main",
                      fontSize: 13.5,
                      fontWeight: 700,
                      lineHeight: 1.4,
                      "&:hover": {
                        bgcolor: "transparent",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    {companyName || "Organisation profile"}
                  </Button>
                ) : (
                  <Typography
                    sx={{
                      color: "primary.main",
                      fontSize: 13.5,
                      fontWeight: 600,
                    }}
                    noWrap
                  >
                    {companyName || "Employer"}
                  </Typography>
                )}
                {sourceLabel && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 500,
                      fontSize: 11.5,
                    }}
                  >
                    · {sourceLabel}
                  </Typography>
                )}
                {categoryLabel && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontWeight: 600, fontSize: 12 }}
                  >
                    · {categoryLabel}
                  </Typography>
                )}
              </Stack>
            </Box>

            {(isUrgent || isHot) && (
              <Stack direction="row" spacing={1} flexShrink={0} alignItems="center">
                {isUrgent && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.5,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: isDark ? "#fbbf24" : "#b45309",
                    }}
                  >
                    <FontAwesomeIcon icon={faBolt} />
                    Urgent
                  </Typography>
                )}
                {isHot && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: isDark ? "#fca5a5" : "#b91c1c",
                    }}
                  >
                    Featured
                  </Typography>
                )}
              </Stack>
            )}
          </Stack>

          {summary && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                lineHeight: 1.55,
              }}
            >
              {summary}
            </Typography>
          )}

          {/* Unboxed Architectural Metadata Row */}
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            justifyContent="space-between"
            sx={{ pt: 0.5 }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
              flexWrap="wrap"
              alignItems="center"
              sx={{
                color: "text.secondary",
                fontSize: 13,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {salaryText && (
                <Box
                  component="span"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.65,
                    color: "text.primary",
                    fontWeight: 600,
                  }}
                >
                  <FontAwesomeIcon
                    icon={faCircleDollarToSlot}
                    style={{ opacity: 0.7 }}
                  />
                  <span>{salaryText}</span>
                </Box>
              )}
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.65,
                }}
              >
                <FontAwesomeIcon icon={faLocationDot} style={{ opacity: 0.7 }} />
                <span>{location || "Rwanda"}</span>
              </Box>
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.65,
                  color: isExpired
                    ? "error.main"
                    : isDark
                      ? "#4ade80"
                      : "#15803d",
                  fontWeight: 600,
                }}
              >
                <FontAwesomeIcon icon={faCalendarDays} style={{ opacity: 0.8 }} />
                <span>{deadlineLabel}</span>
              </Box>
              {typeof viewsCount === "number" && viewsCount > 0 && (
                <Tooltip title={viewsTooltip || ""} disableHoverListener={!viewsTooltip} arrow>
                  <Box
                    component="span"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.6,
                    }}
                  >
                    <FontAwesomeIcon icon={faEye} style={{ opacity: 0.7 }} />
                    <span>
                      {viewsCount} {viewsCount === 1 ? "view" : "views"}
                    </span>
                  </Box>
                </Tooltip>
              )}
            </Stack>

            {officialApplyUrl && (
              <Button
                component="a"
                href={officialApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                onClick={(e) => {
                  e.stopPropagation();
                  if (typeof onExternalAction === "function") {
                    onExternalAction(slug);
                  }
                }}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  px: 1.5,
                  py: 0.35,
                  minHeight: 30,
                  whiteSpace: "nowrap",
                  borderColor: "divider",
                }}
              >
                {applyButtonLabel}
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
};

const Loading = () => (
  <Card variant="outlined" sx={{ p: 2, boxShadow: 0, borderRadius: 2 }}>
    <Stack direction="row" spacing={2}>
      <Skeleton variant="rounded" width={72} height={72} />
      <Box flex={1}>
        <Skeleton height={26} width="70%" />
        <Skeleton height={20} width="40%" />
        <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
          <Skeleton height={22} width={110} />
          <Skeleton height={22} width={110} />
          <Skeleton height={22} width={120} />
        </Stack>
      </Box>
    </Stack>
  </Card>
);

const MemoizedJobPostLarge = React.memo(JobPostLarge);
MemoizedJobPostLarge.Loading = Loading;

export default MemoizedJobPostLarge;
