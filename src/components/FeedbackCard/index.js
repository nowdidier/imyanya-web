import React from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";

const formatShortDate = (value) => {
  if (!value) return "Verified feedback";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Verified feedback";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitials = (name = "") => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "IM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const FeedbackCard = ({
  id,
  avatarUrl = "",
  fullName = "Imyanya Member",
  rating = 5,
  reviewerRoleLabel = "Member",
  highlights = [],
  content = "",
  helpfulCount = 0,
  createdAt = null,
  hasVotedHelpful = false,
  onHelpful = null,
}) => {
  const safeRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  return (
    <Card
      variant="outlined"
      data-testid={id ? `rating-card-${id}` : "rating-card"}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: 2.5,
        borderRadius: 2,
        borderColor: "divider",
        boxShadow: "none",
        bgcolor: "background.paper",
        transition: "border-color 0.2s ease, transform 0.2s ease",
        "&:hover": {
          borderColor: "primary.main",
          transform: "translateY(-2px)",
        },
      }}
    >
      <Box>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 1.5 }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
            <Avatar
              src={avatarUrl || undefined}
              alt={fullName}
              sx={{
                width: 40,
                height: 40,
                bgcolor: "primary.main",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              {getInitials(fullName)}
            </Avatar>
            <Box minWidth={0}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                noWrap
                sx={{ color: "text.primary", lineHeight: 1.25 }}
              >
                {fullName}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                  lineHeight: 1.35,
                }}
              >
                {reviewerRoleLabel} · {formatShortDate(createdAt)}
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction="row"
            spacing={0.25}
            alignItems="center"
            aria-label={`${safeRating} out of 5 stars`}
            sx={{ flexShrink: 0 }}
          >
            {[1, 2, 3, 4, 5].map((star) =>
              star <= safeRating ? (
                <StarIcon key={star} sx={{ fontSize: 16, color: "#f59e0b" }} />
              ) : (
                <StarBorderIcon
                  key={star}
                  sx={{ fontSize: 16, color: "text.disabled" }}
                />
              )
            )}
            <Typography
              variant="caption"
              sx={{
                ml: 0.5,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
                color: "text.primary",
              }}
            >
              {safeRating}.0
            </Typography>
          </Stack>
        </Stack>

        <Typography
          variant="body2"
          sx={{
            color: "text.primary",
            lineHeight: 1.65,
            wordBreak: "break-word",
          }}
        >
          {content}
        </Typography>

        {Array.isArray(highlights) && highlights.length > 0 && (
          <Typography
            variant="caption"
            sx={{
              display: "block",
              mt: 1.25,
              color: "text.secondary",
              lineHeight: 1.5,
            }}
          >
            Liked: {highlights.join(" · ")}
          </Typography>
        )}
      </Box>

      {typeof onHelpful === "function" && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
          sx={{ mt: 1.75, pt: 1.25, borderTop: "1px solid", borderColor: "divider" }}
        >
          <Button
            type="button"
            size="small"
            variant="text"
            disabled={hasVotedHelpful}
            onClick={onHelpful}
            startIcon={
              hasVotedHelpful ? (
                <ThumbUpAltIcon sx={{ fontSize: 15 }} />
              ) : (
                <ThumbUpOffAltIcon sx={{ fontSize: 15 }} />
              )
            }
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: 12.5,
              minHeight: 34,
              color: hasVotedHelpful ? "primary.main" : "text.secondary",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {hasVotedHelpful ? "Helpful" : "Helpful"} ({Number(helpfulCount || 0)})
          </Button>
        </Stack>
      )}
    </Card>
  );
};

const Loading = () => (
  <Card
    variant="outlined"
    sx={{
      p: 2.5,
      borderRadius: 2,
      borderColor: "divider",
      boxShadow: "none",
    }}
  >
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
      <Skeleton variant="circular" width={40} height={40} />
      <Box sx={{ flex: 1 }}>
        <Skeleton height={18} width="55%" />
        <Skeleton height={14} width="40%" />
      </Box>
    </Stack>
    <Skeleton height={16} />
    <Skeleton height={16} width="90%" />
    <Skeleton height={16} width="72%" />
  </Card>
);

FeedbackCard.Loading = Loading;

export default FeedbackCard;
