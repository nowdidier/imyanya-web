import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Grid,
  IconButton,
  Link,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ShareIcon from "@mui/icons-material/Share";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { QRCode } from "antd";

import { ROUTES } from "../../configs/constants";
import { RPPA_PDF_URL, buildRppaCompanySlug } from "../../utils/rppaDirectoryUtils";
import SeoBreadcrumbs from "../SeoBreadcrumbs";
import ClaimOrganisationButton from "../ClaimOrganisationButton";
import HiringCTA from "../HiringCTA";
import Map from "../Map";

const RppaCompanyView = ({ record, dataset, onShare }) => {
  const nav = useNavigate();
  const [copiedTin, setCopiedTin] = React.useState(false);

  const initials =
    String(record?.companyName || "")
      .replace(/["'"]/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "RW";

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://imyanya.rw/companies/${record?.slug || ""}`;

  const related = React.useMemo(() => {
    const records = Array.isArray(dataset?.records) ? dataset.records : [];
    const primaryCode = record?.categoryCodes?.[0];
    return records
      .filter(
        (item) =>
          item.no !== record?.no &&
          (!primaryCode || item.categoryCodes.includes(primaryCode))
      )
      .slice(0, 6);
  }, [dataset, record]);

  const handleCopyTin = () => {
    if (!record?.tin) return;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(record.tin).catch(() => {});
    }
    setCopiedTin(true);
    window.setTimeout(() => setCopiedTin(false), 1800);
  };

  const pdfHref = dataset?.pdfUrl || RPPA_PDF_URL;
  const refNumber = dataset?.refNumber || "N°010/2025/2026-0380/RPPA";
  const publishedDate = dataset?.publishedDate || "2025-12-11";

  return (
    <Box data-testid="rppa-registered-business-view">
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Companies in Rwanda", href: `/${ROUTES.JOB_SEEKER.COMPANY_EN}` },
          {
            label: "RPPA Registered Businesses",
            href: `/${ROUTES.JOB_SEEKER.COMPANY_EN}?view=rppa`,
          },
          { label: record.companyName },
        ]}
      />

      <Stack spacing={2.5}>
        <Card
          variant="outlined"
          sx={{
            overflow: "hidden",
            boxShadow: "none",
            borderRadius: 2,
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              height: { xs: 110, md: 140 },
              background:
                "linear-gradient(125deg, rgba(68,29,160,0.92) 0%, rgba(28,84,178,0.88) 55%, rgba(16,185,129,0.78) 100%)",
            }}
          />
          <Box sx={{ p: { xs: 2.25, md: 3 }, pt: 1.5 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={3}
              alignItems={{ xs: "center", md: "flex-end" }}
            >
              <Avatar
                variant="rounded"
                sx={{
                  width: 108,
                  height: 108,
                  mt: -7,
                  bgcolor: "primary.main",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: 34,
                  border: "3px solid",
                  borderColor: "background.paper",
                  borderRadius: 2,
                }}
              >
                {initials}
              </Avatar>

              <Stack
                flex={1}
                spacing={0.85}
                alignItems={{ xs: "center", md: "flex-start" }}
                sx={{ textAlign: { xs: "center", md: "left" } }}
              >
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: { xs: "center", md: "flex-start" },
                    flexWrap: "wrap",
                    gap: 0.6,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 700,
                    fontSize: 11,
                    lineHeight: 1.4,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "success.main",
                  }}
                >
                  <VerifiedOutlinedIcon sx={{ fontSize: 15, flexShrink: 0 }} />
                  <span>
                    RPPA OFFICIAL REGISTRY · #{record.no} · REF {refNumber}
                  </span>
                </Box>

                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 800,
                    fontSize: { xs: 23, sm: 28, md: 31 },
                    letterSpacing: "-0.02em",
                    lineHeight: 1.2,
                  }}
                >
                  {record.companyName}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  flexWrap="wrap"
                  useFlexGap
                  justifyContent={{ xs: "center", md: "flex-start" }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      color: "text.primary",
                    }}
                  >
                    RRA TIN: {record.tin}
                  </Typography>
                  <Tooltip title={copiedTin ? "TIN copied" : "Copy RRA TIN"}>
                    <IconButton
                      size="small"
                      onClick={handleCopyTin}
                      aria-label={`Copy RRA TIN ${record.tin}`}
                      sx={{ p: 0.4, color: "text.secondary" }}
                    >
                      {copiedTin ? (
                        <CheckIcon sx={{ fontSize: 15, color: "success.main" }} />
                      ) : (
                        <ContentCopyIcon sx={{ fontSize: 14 }} />
                      )}
                    </IconButton>
                  </Tooltip>
                  <Typography variant="body2" color="text.secondary">
                    · Published {publishedDate} · Rwanda
                  </Typography>
                </Stack>
              </Stack>

              <Stack
                direction="row"
                spacing={1.25}
                alignItems="center"
                flexShrink={0}
                flexWrap="wrap"
                useFlexGap
              >
                <Box
                  sx={{
                    p: 0.65,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "#ffffff",
                    display: { xs: "none", sm: "inline-flex" },
                  }}
                >
                  <QRCode value={shareUrl} size={64} bordered={false} />
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<ShareIcon />}
                  onClick={onShare}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 1.5,
                    boxShadow: "none",
                  }}
                >
                  Share
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Card>

        <Grid container spacing={2.5}>
          <Grid item xs={12} md={8}>
            <Stack spacing={2.5}>
              <Card
                variant="outlined"
                sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 2, boxShadow: "none" }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 700,
                    mb: 1.25,
                  }}
                >
                  Official Rwanda Business Registration &amp; RPPA Classification
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 2 }}>
                  <strong>{record.companyName}</strong> is an officially registered
                  Rwanda business (RRA Taxpayer Identification Number{" "}
                  <strong>{record.tin}</strong>, Registry Entry{" "}
                  <strong>#{record.no}</strong>) listed under the Rwanda Public
                  Procurement Authority (RPPA) updated Category F &amp; E
                  classification (Ref <strong>{refNumber}</strong>, published{" "}
                  {publishedDate}).
                </Typography>

                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  Certified Procurement &amp; Engineering Categories
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2.5 }}>
                  {(record.categoryLabels || []).map((label) => (
                    <Chip
                      key={label}
                      label={label}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderRadius: 1,
                        borderColor: "primary.main",
                        color: "primary.main",
                      }}
                    />
                  ))}
                </Stack>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Button
                    component="a"
                    href="https://org.rdb.rw/queries/"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                  >
                    Verify on Official RDB Registry
                  </Button>
                  <Button
                    component="a"
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    startIcon={<PictureAsPdfOutlinedIcon fontSize="small" />}
                    endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                    sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                  >
                    View Official RPPA PDF
                  </Button>
                </Stack>
              </Card>

              <Card
                variant="outlined"
                sx={{
                  p: { xs: 2.25, md: 3 },
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 700,
                    mb: 1.25,
                  }}
                >
                  Rwanda Procurement &amp; Vendor Verification Guide
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 1.5 }}>
                  RPPA Category F and E classifications indicate contractors vetted for
                  Rwanda public works, consultancy, engineering supervision, or institutional
                  supply tenders advertised through the official{" "}
                  <strong>Umucyo e-Procurement</strong> portal. Job seekers, subcontractors,
                  and private buyers should still complete standard pre-contract checks before
                  entering employment or commercial agreements with{" "}
                  <strong>{record.companyName}</strong>.
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    pl: 2.5,
                    m: 0,
                    "& li": { color: "text.secondary", lineHeight: 1.7, mb: 0.65 },
                  }}
                >
                  <li>
                    <strong>RDB Corporate Standing:</strong> Confirm active company status,
                    beneficial directors, and registered headquarters using{" "}
                    <strong>TIN {record.tin}</strong> on{" "}
                    <Link
                      href="https://org.rdb.rw/queries/"
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                    >
                      org.rdb.rw
                    </Link>
                    .
                  </li>
                  <li>
                    <strong>RRA Tax &amp; EBM v2 Compliance:</strong> Request a current Rwanda
                    Revenue Authority (RRA) Tax Clearance Certificate and ensure invoices use
                    Electronic Billing Machine (EBM v2).
                  </li>
                  <li>
                    <strong>RSSB &amp; Employment Verification:</strong> Prospective employees
                    and subcontractors should request written contracts aligned with Rwanda
                    Labour Law N° 66/2018 and monthly RSSB pension/medical declarations.
                  </li>
                </Box>
              </Card>

              <Card
                variant="outlined"
                sx={{
                  p: { xs: 2.25, md: 3 },
                  borderRadius: 2,
                  boxShadow: "none",
                  bgcolor: "background.default",
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  Own or Manage {record.companyName}?
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 2 }}>
                  Claim this registered business profile on Imyanya to add your
                  company logo, office address, active job vacancies, and direct
                  manpower recruitment tools across Rwanda.
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <ClaimOrganisationButton
                    companyName={record.companyName}
                    address="Rwanda"
                    variant="contained"
                  />
                  <Button
                    variant="outlined"
                    onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                  >
                    Browse Active Jobs in Rwanda
                  </Button>
                </Stack>
              </Card>
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={2.5}>
              <HiringCTA variant="card" />

              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2, boxShadow: "none" }}>
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, mb: 1.5 }}
                >
                  Rwanda Registry Location
                </Typography>
                <Map
                  title={record.companyName}
                  subTitle={`TIN ${record.tin} · Rwanda`}
                  fallbackQuery={`${record.companyName} Rwanda`}
                  height={210}
                />
              </Card>

              {related.length > 0 && (
                <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2, boxShadow: "none" }}>
                  <Typography
                    variant="h6"
                    sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, mb: 1.25 }}
                  >
                    More Registered Businesses
                  </Typography>
                  <Stack spacing={1}>
                    {related.map((rel) => (
                      <Link
                        key={rel.no}
                        component={RouterLink}
                        to={`/companies/${rel.slug || buildRppaCompanySlug(rel)}`}
                        variant="body2"
                        sx={{
                          color: "primary.main",
                          fontWeight: 600,
                          textDecoration: "none",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        · {rel.companyName} (TIN {rel.tin})
                      </Link>
                    ))}
                    <Button
                      variant="text"
                      onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}?view=rppa`)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        justifyContent: "flex-start",
                        p: 0,
                        pt: 0.5,
                      }}
                    >
                      Search RPPA registered businesses →
                    </Button>
                  </Stack>
                </Card>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

export default RppaCompanyView;
