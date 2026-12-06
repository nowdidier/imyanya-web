import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Card, Stack, Typography } from "@mui/material";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";

import {
  RPPA_PDF_URL,
  findRppaContractorMatch,
  loadRppaDirectory,
} from "../../utils/rppaDirectoryUtils";

const RppaCertificationCard = ({ companyName = "", taxCode = "" }) => {
  const [match, setMatch] = React.useState(null);

  React.useEffect(() => {
    let active = true;
    if (!companyName && !taxCode) {
      setMatch(null);
      return undefined;
    }

    loadRppaDirectory()
      .then((dataset) => {
        if (!active) return;
        setMatch(findRppaContractorMatch(dataset, { companyName, taxCode }));
      })
      .catch(() => {
        if (active) setMatch(null);
      });

    return () => {
      active = false;
    };
  }, [companyName, taxCode]);

  if (!match) return null;

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2.5,
        borderRadius: 2,
        borderColor: "divider",
        boxShadow: "none",
      }}
    >
      <Stack spacing={1.25}>
        <Stack direction="row" spacing={1} alignItems="center">
          <VerifiedOutlinedIcon sx={{ fontSize: 18, color: "success.main" }} />
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            RPPA Registered Contractor
          </Typography>
        </Stack>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontVariantNumeric: "tabular-nums",
            fontSize: 11.5,
          }}
        >
          Registry #{match.no} · TIN {match.tin} · {match.refNumber}
        </Typography>

        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
            Categorized in Rwanda Public Procurement Authority (11 Dec 2025) under:{" "}
            <Box component="span" sx={{ color: "text.primary", fontWeight: 600 }}>
              {match.categoryShorts.join(" · ")}
            </Box>
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            component="a"
            href={match.pdfUrl || RPPA_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            size="small"
            variant="outlined"
            startIcon={<PictureAsPdfOutlinedIcon sx={{ fontSize: 15 }} />}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.25 }}
          >
            Official RPPA Notice
          </Button>
          <Button
            component={RouterLink}
            to={`/companies?view=rppa&q=${encodeURIComponent(match.tin)}`}
            size="small"
            variant="text"
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            View in RPPA Directory →
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};

export default RppaCertificationCard;
