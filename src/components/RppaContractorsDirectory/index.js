import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  IconButton,
  InputAdornment,
  Pagination,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { buildClaimUrl } from "../ClaimOrganisationButton";
import { normalizeCompanyKey } from "../../utils/companyDirectoryUtils";
import {
  RPPA_CATEGORY_META,
  RPPA_PDF_URL,
  buildRppaCompanySlug,
  filterRppaCompanies,
  loadRppaDirectory,
  normalizeRppaNameKey,
} from "../../utils/rppaDirectoryUtils";

const PAGE_SIZE = 25;

const RppaContractorsDirectory = ({
  verifiedCompanies = [],
  initialQuery = "",
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [dataset, setDataset] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [query, setQuery] = React.useState(initialQuery);

  React.useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);
  const [selectedCategory, setSelectedCategory] = React.useState("ALL");
  const [page, setPage] = React.useState(1);
  const [copiedTin, setCopiedTin] = React.useState("");
  const [reloadNonce, setReloadNonce] = React.useState(0);

  const listTopRef = React.useRef(null);

  React.useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError("");

    loadRppaDirectory()
      .then((data) => {
        if (!active) return;
        setDataset(data);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err?.message || "Unable to load the RPPA contractors registry."
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadNonce]);

  // Index verified Imyanya companies by exact & normalized name so matches link directly
  const verifiedByKey = React.useMemo(() => {
    const map = new Map();
    for (const c of Array.isArray(verifiedCompanies) ? verifiedCompanies : []) {
      if (!c?.companyName || !c?.slug) continue;
      const k1 = normalizeCompanyKey(c.companyName);
      const k2 = normalizeRppaNameKey(c.companyName);
      if (k1 && !map.has(k1)) map.set(k1, c);
      if (k2 && !map.has(k2)) map.set(k2, c);
    }
    return map;
  }, [verifiedCompanies]);

  const filteredRecords = React.useMemo(() => {
    if (!dataset?.records) return [];
    return filterRppaCompanies(dataset.records, {
      query,
      categoryCode: selectedCategory,
    });
  }, [dataset, query, selectedCategory]);

  React.useEffect(() => {
    setPage(1);
  }, [query, selectedCategory]);

  const totalCount = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, totalCount);
  const pagedRows = React.useMemo(
    () =>
      filteredRecords.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredRecords, safePage]
  );

  const handleCopyTin = (tin) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tin).catch(() => {});
    }
    setCopiedTin(tin);
    window.setTimeout(() => {
      setCopiedTin((prev) => (prev === tin ? "" : prev));
    }, 1800);
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategory("ALL");
    setPage(1);
  };

  const handlePageChange = (_event, nextPage) => {
    setPage(nextPage);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const categories = dataset?.categories || RPPA_CATEGORY_META;
  const totalRegistryCount = dataset?.totalCount || 4839;
  const pdfHref = dataset?.pdfUrl || RPPA_PDF_URL;
  const hasActiveFilters = Boolean(query.trim()) || selectedCategory !== "ALL";

  return (
    <Stack spacing={2.5} ref={listTopRef} sx={{ scrollMarginTop: 80 }}>
      {/* Registry Header & Official Signed PDF Link */}
      <Card
        variant="outlined"
        sx={{
          p: { xs: 2, md: 2.75 },
          borderRadius: 2,
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "none",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Typography
              variant="overline"
              sx={{
                display: "block",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: "0.08em",
                color: "primary.main",
                mb: 0.5,
              }}
            >
              RPPA OFFICIAL REGISTRY · REF{" "}
              {dataset?.refNumber || "N°010/2025/2026-0380/RPPA"} · 11 DECEMBER
              2025
            </Typography>
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 700,
                letterSpacing: "-0.015em",
                mb: 0.5,
              }}
            >
              RPPA Category F &amp; E Construction Contractors (
              {totalRegistryCount.toLocaleString()})
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              Search all {totalRegistryCount.toLocaleString()} Rwanda building and civil
              engineering contractors officially categorized by the Rwanda Public
              Procurement Authority by company name, RRA TIN, or procurement work
              category.
            </Typography>
          </Box>

          <Button
            component="a"
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            startIcon={<PictureAsPdfOutlinedIcon fontSize="small" />}
            endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 1.5,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            Official RPPA PDF (338 pp.)
          </Button>
        </Stack>
      </Card>

      {/* Search & Category Segmented Filters */}
      <Card
        variant="outlined"
        sx={{
          p: { xs: 2, md: 2.25 },
          borderRadius: 2,
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "none",
        }}
      >
        <Stack spacing={1.75}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            alignItems={{ xs: "stretch", sm: "center" }}
          >
            <TextField
              fullWidth
              size="small"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company name, RRA TIN (e.g. 101400346), or #registry number..."
              inputProps={{
                "aria-label":
                  "Search RPPA contractors by company name, TIN, or number",
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                },
              }}
            />

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outlined"
                color="inherit"
                onClick={handleResetFilters}
                startIcon={<RestartAltOutlinedIcon sx={{ fontSize: 17 }} />}
                sx={{
                  height: 40,
                  px: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 1.5,
                  borderColor: "divider",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                Reset
              </Button>
            )}
          </Stack>

          {/* Interactive Specialty Category Filter Bar */}
          <Box
            role="group"
            aria-label="Filter RPPA contractors by category"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
            }}
          >
            <Button
              type="button"
              size="small"
              variant={selectedCategory === "ALL" ? "contained" : "outlined"}
              onClick={() => setSelectedCategory("ALL")}
              sx={{
                px: 1.35,
                py: 0.55,
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12,
                borderRadius: 1.25,
                boxShadow: "none",
                borderColor: "divider",
                color:
                  selectedCategory === "ALL" ? "#ffffff" : "text.secondary",
                whiteSpace: "nowrap",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              All ({totalRegistryCount.toLocaleString()})
            </Button>

            {categories.map((cat) => {
              const active = selectedCategory === cat.code;
              const filterLabel =
                cat.code === "W" ? "Water Supply (Cat. F)" : cat.short;
              return (
                <Button
                  key={cat.code}
                  type="button"
                  size="small"
                  variant={active ? "contained" : "outlined"}
                  onClick={() => setSelectedCategory(cat.code)}
                  title={cat.label}
                  sx={{
                    px: 1.35,
                    py: 0.55,
                    textTransform: "none",
                    fontWeight: active ? 700 : 600,
                    fontSize: 12,
                    borderRadius: 1.25,
                    boxShadow: "none",
                    borderColor: "divider",
                    color: active ? "#ffffff" : "text.secondary",
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {filterLabel}
                  {typeof cat.count === "number"
                    ? ` · ${cat.count.toLocaleString()}`
                    : ""}
                </Button>
              );
            })}
          </Box>
        </Stack>
      </Card>

      {/* Results Header & Data View */}
      <Card
        variant="outlined"
        sx={{
          borderRadius: 2,
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: { xs: 2, md: 2.5 },
            py: 1.75,
            borderBottom: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {isLoading
              ? "Loading RPPA Contractors..."
              : `Matching Contractors (${totalCount.toLocaleString()})`}
          </Typography>

          {!isLoading && !loadError && totalCount > 0 && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              Showing {rangeStart.toLocaleString()}–{rangeEnd.toLocaleString()}{" "}
              of {totalCount.toLocaleString()} · Page {safePage} of{" "}
              {totalPages.toLocaleString()}
            </Typography>
          )}
        </Box>

        {isLoading ? (
          <Stack divider={<Box sx={{ borderBottom: "1px solid", borderColor: "divider" }} />}>
            {Array.from({ length: 8 }).map((_, idx) => (
              <Box key={idx} sx={{ px: 2.5, py: 1.5 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Skeleton width={40} height={20} />
                  <Skeleton width="35%" height={22} />
                  <Skeleton width={95} height={20} />
                  <Skeleton width="30%" height={20} />
                </Stack>
              </Box>
            ))}
          </Stack>
        ) : loadError ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Could not load RPPA registry data
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {loadError}
            </Typography>
            <Button
              type="button"
              variant="contained"
              onClick={() => setReloadNonce((n) => n + 1)}
              sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}
            >
              Retry loading registry
            </Button>
          </Box>
        ) : pagedRows.length === 0 ? (
          <Box sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              No RPPA contractors match your search
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Try another company name keyword, a 9-digit RRA TIN, or clear the
              selected work category.
            </Typography>
            <Button
              type="button"
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Show all {totalRegistryCount.toLocaleString()} contractors
            </Button>
          </Box>
        ) : (
          <>
            {/* Desktop High-Density Table */}
            <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
              <Table size="small" aria-label="RPPA Category F contractors table">
                <TableHead>
                  <TableRow
                    sx={{
                      bgcolor: isDark
                        ? "rgba(148, 163, 184, 0.05)"
                        : "rgba(15, 23, 42, 0.02)",
                    }}
                  >
                    <TableCell
                      align="right"
                      sx={{
                        width: 72,
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "text.secondary",
                      }}
                    >
                      No.
                    </TableCell>
                    <TableCell
                      sx={{
                        minWidth: 215,
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Company Name
                    </TableCell>
                    <TableCell
                      sx={{
                        width: 155,
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      RRA TIN
                    </TableCell>
                    <TableCell
                      sx={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Certified Categories
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        width: 150,
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Employer Profile
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedRows.map((row) => {
                    const matchedOrg =
                      verifiedByKey.get(row.exactKey) ||
                      verifiedByKey.get(normalizeRppaNameKey(row.companyName));
                    const targetSlug = matchedOrg
                      ? matchedOrg.slug
                      : row.slug || buildRppaCompanySlug(row);
                    const isCopied = copiedTin === row.tin;

                    return (
                      <TableRow
                        key={row.no}
                        hover
                        sx={{
                          "& td": { py: 1.25, borderColor: "divider" },
                        }}
                      >
                        <TableCell
                          align="right"
                          sx={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontVariantNumeric: "tabular-nums",
                            fontSize: 12.5,
                            color: "text.secondary",
                          }}
                        >
                          {row.no}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={0.75}
                            alignItems="center"
                            flexWrap="wrap"
                            useFlexGap
                          >
                            <Typography
                              component={RouterLink}
                              to={`/companies/${targetSlug}`}
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: matchedOrg ? "primary.main" : "text.primary",
                                textDecoration: "none",
                                "&:hover": {
                                  color: "primary.main",
                                  textDecoration: "underline",
                                },
                              }}
                            >
                              {row.companyName}
                            </Typography>
                            {matchedOrg && (
                              <VerifiedOutlinedIcon
                                titleAccess="On Imyanya Employer Directory"
                                sx={{ fontSize: 15, color: "success.main" }}
                              />
                            )}
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontVariantNumeric: "tabular-nums",
                                fontSize: 13,
                                color: "text.primary",
                              }}
                            >
                              {row.tin}
                            </Typography>
                            <Tooltip
                              title={isCopied ? "TIN copied" : "Copy RRA TIN"}
                            >
                              <IconButton
                                size="small"
                                aria-label={`Copy TIN ${row.tin} for ${row.companyName}`}
                                onClick={() => handleCopyTin(row.tin)}
                                sx={{ p: 0.4, color: "text.secondary" }}
                              >
                                {isCopied ? (
                                  <CheckIcon
                                    sx={{ fontSize: 14, color: "success.main" }}
                                  />
                                ) : (
                                  <ContentCopyIcon sx={{ fontSize: 13 }} />
                                )}
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontSize: 13, lineHeight: 1.5 }}
                          >
                            {row.categoryShorts.join(" · ")}
                          </Typography>
                        </TableCell>

                        <TableCell align="right">
                          {matchedOrg ? (
                            <Button
                              component={RouterLink}
                              to={`/companies/${targetSlug}`}
                              size="small"
                              variant="text"
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                              }}
                            >
                              View profile →
                            </Button>
                          ) : (
                            <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                              <Button
                                component={RouterLink}
                                to={`/companies/${targetSlug}`}
                                size="small"
                                variant="text"
                                sx={{
                                  textTransform: "none",
                                  fontWeight: 700,
                                  fontSize: 12,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Details →
                              </Button>
                              <Button
                                component="a"
                                href={buildClaimUrl({
                                  companyName: row.companyName,
                                  address: "Rwanda",
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                                size="small"
                                variant="outlined"
                                sx={{
                                  textTransform: "none",
                                  fontWeight: 600,
                                  fontSize: 12,
                                  borderRadius: 1.25,
                                  borderColor: "divider",
                                  color: "text.primary",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Claim
                              </Button>
                            </Stack>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Mobile Hairline Stack List */}
            <Stack
              sx={{ display: { xs: "flex", md: "none" } }}
              divider={
                <Box
                  sx={{ borderBottom: "1px solid", borderColor: "divider" }}
                />
              }
            >
              {pagedRows.map((row) => {
                const matchedOrg =
                  verifiedByKey.get(row.exactKey) ||
                  verifiedByKey.get(normalizeRppaNameKey(row.companyName));
                const targetSlug = matchedOrg
                  ? matchedOrg.slug
                  : row.slug || buildRppaCompanySlug(row);
                const isCopied = copiedTin === row.tin;

                return (
                  <Box key={row.no} sx={{ p: 2 }}>
                    <Stack spacing={0.75}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontVariantNumeric: "tabular-nums",
                            color: "text.secondary",
                            fontWeight: 600,
                          }}
                        >
                          #{row.no} · TIN {row.tin}
                        </Typography>
                        <IconButton
                          size="small"
                          aria-label={`Copy TIN ${row.tin} for ${row.companyName}`}
                          onClick={() => handleCopyTin(row.tin)}
                          sx={{ p: 0.5, color: "text.secondary" }}
                        >
                          {isCopied ? (
                            <CheckIcon
                              sx={{ fontSize: 15, color: "success.main" }}
                            />
                          ) : (
                            <ContentCopyIcon sx={{ fontSize: 14 }} />
                          )}
                        </IconButton>
                      </Stack>

                      <Typography
                        component={RouterLink}
                        to={`/companies/${targetSlug}`}
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          color: "primary.main",
                          textDecoration: "none",
                        }}
                      >
                        {row.companyName}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
                        {row.categoryShorts.join(" · ")}
                      </Typography>

                      <Stack direction="row" spacing={1} alignItems="center" sx={{ pt: 0.5 }}>
                        <Button
                          component={RouterLink}
                          to={`/companies/${targetSlug}`}
                          size="small"
                          variant="text"
                          sx={{ p: 0, textTransform: "none", fontWeight: 700 }}
                        >
                          {matchedOrg ? "View profile →" : "Business details →"}
                        </Button>
                        {!matchedOrg && (
                          <Button
                            component="a"
                            href={buildClaimUrl({
                              companyName: row.companyName,
                              address: "Rwanda",
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            variant="outlined"
                            sx={{
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: 12,
                              borderRadius: 1.25,
                              borderColor: "divider",
                            }}
                          >
                            Claim
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </Box>
                );
              })}
            </Stack>

            {totalPages > 1 && (
              <Box
                sx={{
                  py: 2,
                  px: 2,
                  borderTop: "1px solid",
                  borderColor: "divider",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Pagination
                  color="primary"
                  size="medium"
                  variant="text"
                  count={totalPages}
                  page={safePage}
                  onChange={handlePageChange}
                />
              </Box>
            )}
          </>
        )}
      </Card>
    </Stack>
  );
};

export default RppaContractorsDirectory;
