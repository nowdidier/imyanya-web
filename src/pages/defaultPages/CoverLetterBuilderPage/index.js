import React from "react";
import { Link as RouterLink } from "react-router-dom";
import dayjs from "dayjs";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Container,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";

import { TabTitle } from "../../../utils/generalFunction";
import toastMessages from "../../../utils/toastMessages";
import {
  APP_NAME,
  HELP_TO_APPLY_CONFIG,
  ROUTES,
} from "../../../configs/constants";
import { useHelpToApply, helpPriceLabel } from "../../../components/HelpToApply";
import {
  buildCoverLetterDocument,
  downloadDocx,
  sanitizeFilename,
} from "../../../utils/docxBuilders";
import {
  COVER_LETTER_DRAFT_STORAGE_KEY,
  COVER_LETTER_STARTERS,
  clearBuilderDraft,
  computeCoverLetterStats,
  readBuilderDraft,
  writeBuilderDraft,
} from "../../../utils/careerBuilderUtils";

const fieldProps = { fullWidth: true, size: "small", variant: "outlined" };

const DEFAULT_FORM = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  recipientName: "",
  companyName: "",
  companyAddress: "",
  position: "",
  salutation: "Dear Hiring Manager,",
  body: "",
  closing: "Yours sincerely,",
  enclosures: "CV",
};

const CoverLetterBuilderPage = () => {
  TabTitle(`Free Cover Letter Builder (Download Word .docx) | ${APP_NAME}`);

  const { openHelp } = useHelpToApply();
  const letterService = HELP_TO_APPLY_CONFIG.SERVICES.LETTER_SUBMIT;

  const [form, setForm] = React.useState(() => {
    const saved = readBuilderDraft(COVER_LETTER_DRAFT_STORAGE_KEY);
    return saved?.form ? { ...DEFAULT_FORM, ...saved.form } : DEFAULT_FORM;
  });
  const [lastSavedText, setLastSavedText] = React.useState(() => {
    const saved = readBuilderDraft(COVER_LETTER_DRAFT_STORAGE_KEY);
    return saved?.savedAt
      ? `Restored draft (${dayjs(saved.savedAt).format("HH:mm")})`
      : "Auto-saves in this browser";
  });
  const [isDownloading, setIsDownloading] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const saved = writeBuilderDraft(COVER_LETTER_DRAFT_STORAGE_KEY, { form });
      if (saved) {
        setLastSavedText(`Saved locally at ${dayjs().format("HH:mm")}`);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [form]);

  const stats = React.useMemo(() => computeCoverLetterStats(form), [form]);

  const handleOpenHelp = () =>
    openHelp({
      source: "cover-letter-builder",
      preselectService: letterService.id,
      initialName: form.fullName,
      initialEmail: form.email,
      initialPhone: form.phone,
      jobTitle: form.position,
      company: form.companyName,
    });

  const setField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleApplyStarter = (starter) => {
    setForm((prev) => ({
      ...prev,
      position: prev.position || starter.position,
      salutation: starter.salutation,
      closing: starter.closing,
      enclosures: starter.enclosures,
      body: starter.body,
    }));
    toastMessages.success(`Loaded "${starter.label}" structure. Customize with your details.`);
  };

  const handleResetDraft = () => {
    clearBuilderDraft(COVER_LETTER_DRAFT_STORAGE_KEY);
    setForm(DEFAULT_FORM);
    setLastSavedText("Cleared draft");
    toastMessages.info("Cover letter draft cleared.");
  };

  const handleCopyLetterText = async () => {
    const lines = [
      form.fullName,
      [form.address, form.email, form.phone].filter(Boolean).join(" | "),
      "",
      dayjs().format("DD MMMM YYYY"),
      "",
      form.recipientName,
      form.companyName,
      form.companyAddress,
      "",
      form.position ? `Re: Application for the Position of ${form.position}` : "",
      "",
      form.salutation,
      "",
      form.body,
      "",
      form.closing,
      form.fullName,
      form.enclosures ? `Enclosures: ${form.enclosures}` : "",
    ]
      .filter((line, idx, arr) => line !== "" || arr[idx - 1] !== "")
      .join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      toastMessages.success("Full cover letter text copied to clipboard.");
    } catch {
      toastMessages.warn("Copy failed. Please copy manually.");
    }
  };

  const handleDownload = async () => {
    if (!form.fullName.trim()) {
      toastMessages.warn("Please enter your full name first.");
      return;
    }
    if (!form.body.trim()) {
      toastMessages.warn("Please write your letter body first.");
      return;
    }
    setIsDownloading(true);
    try {
      const doc = buildCoverLetterDocument({
        ...form,
        date: dayjs().format("DD MMMM YYYY"),
      });
      await downloadDocx(
        doc,
        `Cover-Letter-${sanitizeFilename(form.fullName, "my-letter")}`
      );
      toastMessages.success("Your cover letter was downloaded as a Word file.");
    } catch (error) {
      toastMessages.warn("Download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 3.5, md: 5.5 } }}>
      <Container maxWidth="lg">
        <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}>
          <Typography
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`}
            sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
          >
            Career Tools
          </Typography>
          <Typography color="text.secondary">Cover Letter Builder</Typography>
        </Breadcrumbs>

        {/* Top Header & Starter Templates Strip */}
        <Box
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography
                variant="caption"
                className="font-mono-label"
                color="primary.main"
                fontWeight={700}
                sx={{ display: "block", mb: 0.75 }}
              >
                FREE APPLICATION LETTER BUILDER · WORD (.DOCX)
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  mb: 1,
                }}
              >
                Cover Letter Builder
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.65 }}>
                Pick a Rwanda starter template below or write from scratch. Your
                draft saves automatically in this browser and exports cleanly to
                Microsoft Word (.docx).
              </Typography>
            </Grid>

            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  p: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "action.hover",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 1 }}
                >
                  <Typography variant="subtitle2" fontWeight={800}>
                    Letter Readiness
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    fontWeight={800}
                    color="primary.main"
                    className="tabular-nums"
                  >
                    {stats.readinessScore}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={stats.readinessScore}
                  sx={{ height: 7, borderRadius: 4, mb: 1 }}
                />
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                >
                  <Typography variant="caption" color="text.secondary" className="tabular-nums">
                    {stats.wordCount} words · {stats.paragraphCount} paragraphs
                  </Typography>
                  <Typography
                    variant="caption"
                    className="font-mono-label"
                    color="text.secondary"
                  >
                    {lastSavedText}
                  </Typography>
                </Stack>
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mr: 1 }}>
              <AutoAwesomeOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="caption" fontWeight={800} color="text.secondary">
                Insert starter draft:
              </Typography>
            </Stack>
            {COVER_LETTER_STARTERS.map((starter) => (
              <Button
                key={starter.id}
                size="small"
                variant="outlined"
                onClick={() => handleApplyStarter(starter)}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  borderColor: "divider",
                  whiteSpace: "nowrap",
                }}
              >
                {starter.label}
              </Button>
            ))}
            <Button
              size="small"
              color="error"
              variant="text"
              startIcon={<DeleteOutlineIcon fontSize="small" />}
              onClick={handleResetDraft}
              sx={{
                ml: { sm: "auto" },
                textTransform: "none",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Clear draft
            </Button>
          </Stack>
        </Box>

        <Grid container spacing={3} alignItems="flex-start">
          {/* Form Workspace */}
          <Grid item xs={12} md={7}>
            <Stack spacing={2.5}>
              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  1. Your contact details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Full name *"
                      value={form.fullName}
                      onChange={setField("fullName")}
                      placeholder="e.g. Ange Uwase"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Email"
                      value={form.email}
                      onChange={setField("email")}
                      placeholder="ange@example.com"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Phone"
                      value={form.phone}
                      onChange={setField("phone")}
                      placeholder="+250 788 xxx xxx"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Your address"
                      value={form.address}
                      onChange={setField("address")}
                      placeholder="Kigali, Rwanda"
                    />
                  </Grid>
                </Grid>
              </Box>

              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  2. Employer &amp; role
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Recipient name (if known)"
                      value={form.recipientName}
                      onChange={setField("recipientName")}
                      placeholder="e.g. Human Resources Manager"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Company / organisation"
                      value={form.companyName}
                      onChange={setField("companyName")}
                      placeholder="e.g. Bright School Kigali"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Company address (optional)"
                      value={form.companyAddress}
                      onChange={setField("companyAddress")}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Position applied for *"
                      value={form.position}
                      onChange={setField("position")}
                      placeholder="e.g. Primary School Teacher"
                      helperText="Shown as the bold subject line: Re: Application for the Position of …"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Salutation"
                      value={form.salutation}
                      onChange={setField("salutation")}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="baseline"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    3. Letter body
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats.guidance}
                  </Typography>
                </Stack>
                <TextField
                  {...fieldProps}
                  multiline
                  minRows={9}
                  value={form.body}
                  onChange={setField("body")}
                  placeholder={
                    "Paragraph 1: which role you apply for and where you saw it.\n\nParagraph 2: your experience and skills matching the requirements.\n\nParagraph 3: why this employer, availability, polite close."
                  }
                  helperText="Separate paragraphs with a blank line."
                />
                <Grid container spacing={2} sx={{ mt: 0.75 }}>
                  <Grid item xs={12} sm={5}>
                    <TextField
                      {...fieldProps}
                      label="Closing"
                      value={form.closing}
                      onChange={setField("closing")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={7}>
                    <TextField
                      {...fieldProps}
                      label="Enclosures"
                      value={form.enclosures}
                      onChange={setField("enclosures")}
                      placeholder="CV, Degree certificate, National ID copy"
                      helperText="Listed at the bottom as: Enclosures: …"
                    />
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          </Grid>

          {/* Sticky Live Paper Preview & Export + Pay-First Help */}
          <Grid item xs={12} md={5}>
            <Box sx={{ position: { md: "sticky" }, top: 16 }}>
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    p: { xs: 2, md: 2.5 },
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2.5,
                    bgcolor: "background.paper",
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 1.5 }}
                  >
                    <Typography variant="subtitle1" fontWeight={800}>
                      Live Paper Preview
                    </Typography>
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<ContentCopyIcon fontSize="small" />}
                      onClick={handleCopyLetterText}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Copy text
                    </Button>
                  </Stack>

                  <Box
                    sx={{
                      bgcolor: "#ffffff",
                      color: "#111827",
                      border: "1px solid #d1d5db",
                      borderRadius: 1.5,
                      p: 2.75,
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.06)",
                      "& .MuiTypography-colorTextSecondary": { color: "#4b5563" },
                    }}
                  >
                    <Typography fontWeight={800} sx={{ fontSize: 16 }}>
                      {form.fullName || "Your Name"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {[
                        form.address,
                        [form.email, form.phone].filter(Boolean).join("  |  "),
                      ]
                        .filter(Boolean)
                        .join("  •  ") || "address  •  email  |  phone"}
                    </Typography>
                    <Typography
                      variant="caption"
                      align="right"
                      color="text.secondary"
                      sx={{ display: "block", mt: 1.5 }}
                    >
                      {dayjs().format("DD MMMM YYYY")}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1.25, fontSize: 12.5 }}>
                      {form.recipientName || "Recipient name"}
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: 12.5 }}>
                      {form.companyName || "Company name"}
                    </Typography>
                    {form.companyAddress && (
                      <Typography variant="body2" sx={{ fontSize: 12.5 }}>
                        {form.companyAddress}
                      </Typography>
                    )}
                    {form.position && (
                      <Typography variant="body2" fontWeight={800} sx={{ mt: 1.5, fontSize: 12.5 }}>
                        Re: Application for the Position of {form.position}
                      </Typography>
                    )}
                    <Typography variant="body2" sx={{ mt: 1.25, fontSize: 12.5 }}>
                      {form.salutation}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1, whiteSpace: "pre-line", fontSize: 12, lineHeight: 1.55 }}
                    >
                      {form.body || "Your paragraphs will appear here…"}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1.5, fontSize: 12.5 }}>
                      {form.closing}
                    </Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ fontSize: 12.5 }}>
                      {form.fullName || "Your Name"}
                    </Typography>
                    {form.enclosures && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mt: 1.25, fontStyle: "italic" }}
                      >
                        Enclosures: {form.enclosures}
                      </Typography>
                    )}
                  </Box>

                  <Button
                    fullWidth
                    disableElevation
                    size="large"
                    variant="contained"
                    startIcon={<DownloadOutlinedIcon />}
                    disabled={isDownloading}
                    onClick={handleDownload}
                    sx={{
                      mt: 2,
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 2,
                    }}
                  >
                    {isDownloading ? "Preparing…" : "Download Word (.docx)"}
                  </Button>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 1, textAlign: "center" }}
                  >
                    100% free download — opens in Microsoft Word, WPS, and Google Docs.
                  </Typography>
                </Box>

                {/* Pay-First Hands-On Encouragement Box */}
                <Box
                  sx={{
                    p: 2.25,
                    borderRadius: 2.5,
                    border: "1px solid",
                    borderColor: "warning.main",
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(245, 158, 11, 0.08)"
                        : "#fffbeb",
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                    <QrCode2Icon color="warning" fontSize="small" />
                    <Typography
                      variant="caption"
                      className="font-mono-label"
                      fontWeight={800}
                      sx={{
                        color: (theme) =>
                          theme.palette.mode === "dark" ? "#fbbf24" : "#92400e",
                      }}
                    >
                      MOMO PAY {HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID} · HANDS-ON SERVICE
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                    Want us to write &amp; submit it for you? ({helpPriceLabel(letterService.price)})
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.55 }}>
                    Skip blank-page stress: our team writes a custom cover letter matched
                    to the job criteria and submits your application. Pay first via MTN
                    MoMo Pay 156833 so we prioritize your request immediately.
                  </Typography>
                  <Alert severity="warning" sx={{ mb: 1.5, py: 0.25, borderRadius: 1.5 }}>
                    <Typography variant="caption" fontWeight={700}>
                      Pay first before we start — we only reply to verified MoMo 156833 payments.
                    </Typography>
                  </Alert>
                  <Button
                    fullWidth
                    disableElevation
                    variant="contained"
                    color="warning"
                    onClick={handleOpenHelp}
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: 2,
                      color: "#111827",
                    }}
                  >
                    Pay {helpPriceLabel(letterService.price)} &amp; Order Letter Help
                  </Button>
                </Box>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default CoverLetterBuilderPage;
