import * as React from "react";
import { Box, Stack, Typography } from "@mui/material";

// Editorial section header: unboxed tracked kicker + high-contrast Bricolage Grotesque
// heading + clean subtitle + optional right-aligned action.
const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  action,
  align = "left",
  sx = {},
}) => (
  <Box sx={{ mb: 3, ...sx }}>
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      alignItems={{ xs: align === "center" ? "center" : "flex-start", sm: "flex-end" }}
      justifyContent="space-between"
    >
      <Box sx={{ textAlign: align, maxWidth: 740 }}>
        {eyebrow && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent={align === "center" ? "center" : "flex-start"}
            sx={{ mb: 0.75 }}
          >
            <Box
              component="span"
              aria-hidden="true"
              sx={{
                width: 18,
                height: 2,
                bgcolor: "secondary.main",
                display: "inline-block",
              }}
            />
            <Typography
              component="span"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
                fontSize: 11.5,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "primary.main",
              }}
            >
              {eyebrow}
            </Typography>
          </Stack>
        )}
        <Typography
          variant="h4"
          component="h2"
          fontWeight={800}
          color="text.primary"
          gutterBottom={Boolean(subtitle)}
          sx={{
            fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem" },
            lineHeight: 1.18,
            letterSpacing: "-0.02em",
            textWrap: "balance",
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ lineHeight: 1.65, fontSize: { xs: "0.938rem", sm: "1rem" } }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Stack>
  </Box>
);

export default SectionHeader;
