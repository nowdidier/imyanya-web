import React from "react";
import { useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import dayjs from "dayjs";
import { pdf } from "@react-pdf/renderer";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Container,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { TabTitle } from "../../../utils/generalFunction";
import toastMessages from "../../../utils/toastMessages";
import errorHandling from "../../../utils/errorHandling";
import {
  APP_NAME,
  ROUTES,
  HELP_TO_APPLY_CONFIG,
} from "../../../configs/constants";
import { useHelpToApply, helpPriceLabel } from "../../../components/HelpToApply";
import CvBuilderPdf from "../../../components/CvBuilderPdf";
import jobSeekerProfileService from "../../../services/jobSeekerProfileService";
import resumeService from "../../../services/resumeService";
import {
  buildCvDocument,
  downloadBlob,
  downloadDocx,
  sanitizeFilename,
} from "../../../utils/docxBuilders";
import {
  CV_ACCENT_PALETTES,
  CV_DRAFT_STORAGE_KEY,
  CV_SAMPLE_TEMPLATES,
  clearBuilderDraft,
  computeCvReadiness,
  getAccentPalette,
  readBuilderDraft,
  writeBuilderDraft,
} from "../../../utils/careerBuilderUtils";

const emptyExperience = () => ({
  jobTitle: "",
  employer: "",
  start: "",
  end: "",
  current: false,
  details: "",
});

const emptyEducation = () => ({ degree: "", school: "", year: "" });
const emptyLanguage = () => ({ name: "", level: "" });
const emptyCertificate = () => ({ name: "", issuer: "", year: "" });
const emptyReferee = () => ({
  name: "",
  position: "",
  organisation: "",
  phone: "",
  email: "",
});

const DEFAULT_FORM = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  address: "",
  nationality: "",
  dateOfBirth: "",
  portfolio: "",
  summary: "",
  skills: "",
};

const LANGUAGE_LEVELS = ["Fluent", "Very good", "Good", "Basic", "Beginner"];

const levelFromRating = (rating) =>
  ({ 5: "Fluent", 4: "Very good", 3: "Good", 2: "Basic", 1: "Beginner" }[
    Number(rating)
  ] || "");

const fieldProps = { fullWidth: true, size: "small", variant: "outlined" };

const toYear = (value) => {
  if (!value) return "";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY") : String(value);
};

const SECTION_LINKS = [
  { id: "cv-sec-personal", label: "1. Personal" },
  { id: "cv-sec-summary", label: "2. Summary" },
  { id: "cv-sec-experience", label: "3. Experience" },
  { id: "cv-sec-education", label: "4. Education" },
  { id: "cv-sec-skills", label: "5. Skills" },
  { id: "cv-sec-languages", label: "6. Languages" },
  { id: "cv-sec-certificates", label: "7. Certificates" },
  { id: "cv-sec-referees", label: "8. Referees" },
];

const CvBuilderPage = () => {
  TabTitle(`CV yo mu Rwanda — Free CV Builder (Word & PDF Download) | ${APP_NAME}`);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const { openHelp } = useHelpToApply();

  const cvService = HELP_TO_APPLY_CONFIG.SERVICES.CV_LETTER_SUBMIT;

  const initialDraft = React.useMemo(
    () => readBuilderDraft(CV_DRAFT_STORAGE_KEY),
    []
  );

  const [form, setForm] = React.useState(() =>
    initialDraft?.form ? { ...DEFAULT_FORM, ...initialDraft.form } : DEFAULT_FORM
  );
  const [experience, setExperience] = React.useState(() =>
    Array.isArray(initialDraft?.experience) && initialDraft.experience.length > 0
      ? initialDraft.experience
      : [emptyExperience()]
  );
  const [education, setEducation] = React.useState(() =>
    Array.isArray(initialDraft?.education) && initialDraft.education.length > 0
      ? initialDraft.education
      : [emptyEducation()]
  );
  const [languages, setLanguages] = React.useState(() =>
    Array.isArray(initialDraft?.languages) && initialDraft.languages.length > 0
      ? initialDraft.languages
      : [emptyLanguage()]
  );
  const [certificates, setCertificates] = React.useState(() =>
    Array.isArray(initialDraft?.certificates) &&
    initialDraft.certificates.length > 0
      ? initialDraft.certificates
      : [emptyCertificate()]
  );
  const [referees, setReferees] = React.useState(() =>
    Array.isArray(initialDraft?.referees) && initialDraft.referees.length > 0
      ? initialDraft.referees
      : [emptyReferee()]
  );
  const [accentId, setAccentId] = React.useState(
    () => initialDraft?.accentId || CV_ACCENT_PALETTES[0].id
  );
  const [savedNotice, setSavedNotice] = React.useState(() =>
    initialDraft?.savedAt
      ? `Restored draft (${dayjs(initialDraft.savedAt).format("HH:mm")})`
      : "Auto-saves locally"
  );

  const [isDownloading, setIsDownloading] = React.useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = React.useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(false);

  const accentPalette = React.useMemo(() => getAccentPalette(accentId), [accentId]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const ok = writeBuilderDraft(CV_DRAFT_STORAGE_KEY, {
        form,
        experience,
        education,
        languages,
        certificates,
        referees,
        accentId,
      });
      if (ok) {
        setSavedNotice(`Saved locally at ${dayjs().format("HH:mm")}`);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [form, experience, education, languages, certificates, referees, accentId]);

  const readiness = React.useMemo(
    () =>
      computeCvReadiness({
        form,
        experience,
        education,
        languages,
        certificates,
        referees,
      }),
    [form, experience, education, languages, certificates, referees]
  );

  const handleOpenHelp = () =>
    openHelp({
      source: "cv-builder",
      preselectService: cvService.id,
      initialName: form.fullName,
      initialEmail: form.email,
      initialPhone: form.phone,
      jobTitle: form.title,
    });

  const setField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const setExpField = (index, key) => (event) => {
    const value =
      event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setExperience((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  };

  const setEduField = (index, key) => (event) =>
    setEducation((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: event.target.value } : item))
    );

  const setListField = (setter) => (index, key) => (event) =>
    setter((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: event.target.value } : item))
    );

  const setLangField = setListField(setLanguages);
  const setCertField = setListField(setCertificates);
  const setRefField = setListField(setReferees);

  const handleLoadSample = (sampleKey) => {
    const sample = CV_SAMPLE_TEMPLATES[sampleKey];
    if (!sample) return;
    setForm({ ...DEFAULT_FORM, ...sample.form });
    setExperience(sample.experience.map((item) => ({ ...item })));
    setEducation(sample.education.map((item) => ({ ...item })));
    setLanguages(sample.languages.map((item) => ({ ...item })));
    setCertificates(sample.certificates.map((item) => ({ ...item })));
    setReferees(sample.referees.map((item) => ({ ...item })));
    toastMessages.success(`Loaded "${sample.label}" — edit with your real details.`);
  };

  const handleClearDraft = () => {
    clearBuilderDraft(CV_DRAFT_STORAGE_KEY);
    setForm(DEFAULT_FORM);
    setExperience([emptyExperience()]);
    setEducation([emptyEducation()]);
    setLanguages([emptyLanguage()]);
    setCertificates([emptyCertificate()]);
    setReferees([emptyReferee()]);
    setSavedNotice("Cleared draft");
    toastMessages.info("CV builder draft cleared.");
  };

  const handleLoadProfile = async () => {
    if (!isAuthenticated) {
      toastMessages.info("Please sign in as a job seeker first.");
      return;
    }
    setIsLoadingProfile(true);
    try {
      const profileRes = await jobSeekerProfileService.getProfile();
      const profile = profileRes.data || {};

      let detail = null;
      try {
        const resumesRes = await jobSeekerProfileService.getResumes(
          currentUser?.jobSeekerProfileId,
          {}
        );
        const list = Array.isArray(resumesRes.data)
          ? resumesRes.data
          : resumesRes.data?.results || [];
        const active = list.find((item) => item?.isActive) || list[0];
        if (active?.slug) {
          const detailRes = await resumeService.getResumeDetail(active.slug);
          detail = detailRes.data || null;
        }
      } catch (resumeError) {
        // Profile basics below still apply without a saved resume.
      }

      setForm((prev) => ({
        ...prev,
        fullName: profile?.user?.fullName || currentUser?.fullName || prev.fullName,
        email: currentUser?.email || prev.email,
        phone:
          profile?.phone ||
          currentUser?.jobSeekerProfile?.phone ||
          prev.phone,
        address: profile?.location?.address || prev.address,
        nationality: prev.nationality || "Rwandan",
        title: detail?.title || prev.title,
        summary: prev.summary,
        skills:
          (detail?.advancedSkills || [])
            .map((skill) => skill?.name)
            .filter(Boolean)
            .join(", ") || prev.skills,
      }));

      const mappedLanguages = (detail?.languageSkills || [])
        .map((lang) => ({
          name: lang?.language || "",
          level: levelFromRating(lang?.level),
        }))
        .filter((item) => item.name);
      if (mappedLanguages.length > 0) setLanguages(mappedLanguages);

      const mappedCertificates = (detail?.certificateDetails || [])
        .map((cert) => ({
          name: cert?.name || "",
          issuer: cert?.trainingPlace || "",
          year: toYear(cert?.startDate),
        }))
        .filter((item) => item.name || item.issuer);
      if (mappedCertificates.length > 0) setCertificates(mappedCertificates);

      const mappedExperience = (detail?.experienceDetails || []).map((item) => ({
        jobTitle: item?.jobName || "",
        employer: item?.companyName || "",
        start: toYear(item?.startDate),
        end: toYear(item?.endDate),
        current: !item?.endDate,
        details: String(item?.description || "")
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
      }));
      if (mappedExperience.length > 0) setExperience(mappedExperience);

      const mappedEducation = (detail?.educationDetails || []).map((item) => ({
        degree: [item?.degreeName, item?.major].filter(Boolean).join(" — ") || "",
        school: item?.trainingPlaceName || "",
        year: toYear(item?.completedDate || item?.startDate),
      }));
      if (mappedEducation.length > 0) setEducation(mappedEducation);

      toastMessages.success(
        detail
          ? "Your Imyanya profile was loaded into the builder."
          : "Your contact information was loaded. No saved resume found — fill in the rest manually."
      );
    } catch (error) {
      errorHandling(error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleDownload = async () => {
    if (!form.fullName.trim()) {
      toastMessages.warn("Please enter your full name first.");
      return;
    }
    setIsDownloading(true);
    try {
      const doc = buildCvDocument({
        ...form,
        experience,
        education,
        languages,
        certificates,
        referees,
        accentHex: accentPalette.hex,
      });
      await downloadDocx(
        doc,
        `CV-yo-mu-Rwanda-${sanitizeFilename(form.fullName, "my-cv")}`
      );
      toastMessages.success("Your CV was downloaded as a Word file.");
    } catch (error) {
      toastMessages.warn("Download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!form.fullName.trim()) {
      toastMessages.warn("Please enter your full name first.");
      return;
    }
    setIsDownloadingPdf(true);
    try {
      const blob = await pdf(
        <CvBuilderPdf
          data={{
            ...form,
            experience,
            education,
            languages,
            certificates,
            referees,
            accentHex: accentPalette.hex,
          }}
        />
      ).toBlob();
      downloadBlob(
        blob,
        `CV-yo-mu-Rwanda-${sanitizeFilename(form.fullName, "my-cv")}.pdf`
      );
      toastMessages.success("Your CV was downloaded as PDF.");
    } catch (error) {
      toastMessages.warn("Download failed. Please try again.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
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
          <Typography color="text.secondary">CV yo mu Rwanda</Typography>
        </Breadcrumbs>

        {/* Workspace Masthead + Readiness Meter */}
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
                RWANDA CV STUDIO · WORD (.DOCX) &amp; A4 PDF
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
                CV yo mu Rwanda
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.65 }}>
                Fill in the sections below — or load your Imyanya profile or a
                sample starter — then export a clean Word (.docx) or PDF CV. Your
                edits auto-save privately in this browser.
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
                    CV Readiness · {readiness.statusLabel}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    fontWeight={800}
                    color={readiness.score >= 80 ? "success.main" : "primary.main"}
                    className="tabular-nums"
                  >
                    {readiness.score}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={readiness.score}
                  color={readiness.score >= 80 ? "success" : "primary"}
                  sx={{ height: 7, borderRadius: 4, mb: 1 }}
                />
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                >
                  <Typography variant="caption" color="text.secondary">
                    {readiness.completedCount}/{readiness.totalSections} sections filled
                  </Typography>
                  <Typography
                    variant="caption"
                    className="font-mono-label"
                    color="text.secondary"
                  >
                    {savedNotice}
                  </Typography>
                </Stack>
                {readiness.missingChecklist.length > 0 && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.75 }}
                  >
                    Next recommended: {readiness.missingChecklist.slice(0, 2).join(", ")}
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          {/* Action Toolbar: Profile Sync + Starter Templates + Theme Accent + Clear */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
          >
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
            >
              {isAuthenticated ? (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AssignmentIndIcon fontSize="small" />}
                  disabled={isLoadingProfile}
                  onClick={handleLoadProfile}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 1.5,
                    whiteSpace: "nowrap",
                  }}
                >
                  {isLoadingProfile ? "Loading profile…" : "Import Imyanya profile"}
                </Button>
              ) : (
                <Button
                  component={RouterLink}
                  to={`/${ROUTES.AUTH.LOGIN}`}
                  size="small"
                  variant="outlined"
                  startIcon={<AssignmentIndIcon fontSize="small" />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 1.5,
                    whiteSpace: "nowrap",
                  }}
                >
                  Sign in to import profile
                </Button>
              )}

              <Button
                size="small"
                variant="outlined"
                startIcon={<AutoAwesomeOutlinedIcon fontSize="small" />}
                onClick={() => handleLoadSample("fresh-graduate")}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  borderColor: "divider",
                  whiteSpace: "nowrap",
                }}
              >
                Sample: Fresh Graduate
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AutoAwesomeOutlinedIcon fontSize="small" />}
                onClick={() => handleLoadSample("experienced-pro")}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  borderColor: "divider",
                  whiteSpace: "nowrap",
                }}
              >
                Sample: Experienced Pro
              </Button>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Accent:
                </Typography>
                {CV_ACCENT_PALETTES.map((palette) => (
                  <Box
                    key={palette.id}
                    component="button"
                    type="button"
                    title={palette.label}
                    aria-label={`Use ${palette.label} accent`}
                    onClick={() => setAccentId(palette.id)}
                    sx={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      bgcolor: palette.hex,
                      border: "2px solid",
                      borderColor:
                        accentId === palette.id ? "text.primary" : "transparent",
                      cursor: "pointer",
                      p: 0,
                    }}
                  />
                ))}
              </Stack>
              <Button
                size="small"
                color="error"
                variant="text"
                startIcon={<DeleteOutlineIcon fontSize="small" />}
                onClick={handleClearDraft}
                sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
              >
                Reset draft
              </Button>
            </Stack>
          </Stack>

          {/* Section Quick-Jump Bar */}
          <Stack
            direction="row"
            spacing={0.75}
            sx={{ mt: 2, pt: 1.75, borderTop: "1px solid", borderColor: "divider", overflowX: "auto" }}
          >
            {SECTION_LINKS.map((sec) => (
              <Button
                key={sec.id}
                size="small"
                variant="text"
                onClick={() => scrollToSection(sec.id)}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 12.5,
                  color: "text.secondary",
                  whiteSpace: "nowrap",
                  px: 1.25,
                  "&:hover": { color: "primary.main", bgcolor: "action.hover" },
                }}
              >
                {sec.label}
              </Button>
            ))}
          </Stack>
        </Box>

        <Grid container spacing={3} alignItems="flex-start">
          {/* Builder Form Sections */}
          <Grid item xs={12} md={7}>
            <Stack spacing={2.5}>
              <Box
                id="cv-sec-personal"
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  1. Personal details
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
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Professional title"
                      value={form.title}
                      onChange={setField("title")}
                      placeholder="e.g. Primary School Teacher"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Email"
                      value={form.email}
                      onChange={setField("email")}
                      placeholder="you@example.com"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      {...fieldProps}
                      label="Phone"
                      value={form.phone}
                      onChange={setField("phone")}
                      placeholder="+250 7xx xxx xxx"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      {...fieldProps}
                      label="Address"
                      value={form.address}
                      onChange={setField("address")}
                      placeholder="Kigali, Rwanda"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      {...fieldProps}
                      label="Nationality"
                      value={form.nationality}
                      onChange={setField("nationality")}
                      placeholder="Rwandan"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      {...fieldProps}
                      label="Date of birth"
                      value={form.dateOfBirth}
                      onChange={setField("dateOfBirth")}
                      placeholder="01/01/1998"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      {...fieldProps}
                      label="LinkedIn / portfolio link"
                      value={form.portfolio}
                      onChange={setField("portfolio")}
                      placeholder="linkedin.com/in/you"
                    />
                  </Grid>
                </Grid>
              </Box>

              <Box
                id="cv-sec-summary"
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  2. Professional summary
                </Typography>
                <TextField
                  {...fieldProps}
                  multiline
                  minRows={3}
                  value={form.summary}
                  onChange={setField("summary")}
                  placeholder="2–4 sentences: years of experience, key strengths, and the value you bring to employers in Rwanda."
                />
              </Box>

              <Box
                id="cv-sec-experience"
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
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    3. Work experience
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setExperience((prev) => [...prev, emptyExperience()])
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Add role
                  </Button>
                </Stack>
                <Stack spacing={2.5} divider={<Divider />}>
                  {experience.map((item, index) => (
                    <Box key={index}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                          Role {index + 1}
                        </Typography>
                        {experience.length > 1 && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Remove role"
                            onClick={() =>
                              setExperience((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Job title"
                            value={item.jobTitle}
                            onChange={setExpField(index, "jobTitle")}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Employer"
                            value={item.employer}
                            onChange={setExpField(index, "employer")}
                          />
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <TextField
                            {...fieldProps}
                            label="Start"
                            value={item.start}
                            onChange={setExpField(index, "start")}
                            placeholder="2021"
                          />
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <TextField
                            {...fieldProps}
                            label="End"
                            value={item.end}
                            onChange={setExpField(index, "end")}
                            placeholder="2024"
                            disabled={item.current}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                checked={item.current}
                                onChange={setExpField(index, "current")}
                              />
                            }
                            label="I currently work here"
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            {...fieldProps}
                            multiline
                            minRows={2}
                            label="Achievements (one per line)"
                            value={item.details}
                            onChange={setExpField(index, "details")}
                            placeholder={
                              "Increased sales by 20%\nTrained 5 new staff"
                            }
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box
                id="cv-sec-education"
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
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    4. Education
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setEducation((prev) => [...prev, emptyEducation()])
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Add education
                  </Button>
                </Stack>
                <Stack spacing={2} divider={<Divider />}>
                  {education.map((item, index) => (
                    <Box key={index}>
                      <Stack direction="row" justifyContent="flex-end">
                        {education.length > 1 && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Remove education"
                            onClick={() =>
                              setEducation((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Degree / certificate"
                            value={item.degree}
                            onChange={setEduField(index, "degree")}
                            placeholder="e.g. Bachelor of Education"
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            {...fieldProps}
                            label="School"
                            value={item.school}
                            onChange={setEduField(index, "school")}
                            placeholder="e.g. UR College"
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <TextField
                            {...fieldProps}
                            label="Year"
                            value={item.year}
                            onChange={setEduField(index, "year")}
                            placeholder="2023"
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box
                id="cv-sec-skills"
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  5. Skills
                </Typography>
                <TextField
                  {...fieldProps}
                  multiline
                  minRows={2}
                  value={form.skills}
                  onChange={setField("skills")}
                  placeholder="Separate skills with commas: Excel, Customer care, Driving licence"
                  helperText="Separate skills with commas. Languages go in section 6."
                />
              </Box>

              <Box
                id="cv-sec-languages"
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
                  alignItems="center"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    6. Languages
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setLanguages((prev) => [...prev, emptyLanguage()])
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Add language
                  </Button>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Employers in Rwanda expect Kinyarwanda plus English and/or French.
                </Typography>
                <Stack spacing={2} divider={<Divider />}>
                  {languages.map((item, index) => (
                    <Box key={index}>
                      <Stack direction="row" justifyContent="flex-end">
                        {languages.length > 1 && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Remove language"
                            onClick={() =>
                              setLanguages((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Language"
                            value={item.name}
                            onChange={setLangField(index, "name")}
                            placeholder="e.g. English"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            select
                            label="Level"
                            value={item.level}
                            onChange={setLangField(index, "level")}
                          >
                            {LANGUAGE_LEVELS.map((level) => (
                              <MenuItem key={level} value={level}>
                                {level}
                              </MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box
                id="cv-sec-certificates"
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
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    7. Certificates &amp; training
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setCertificates((prev) => [...prev, emptyCertificate()])
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Add certificate
                  </Button>
                </Stack>
                <Stack spacing={2} divider={<Divider />}>
                  {certificates.map((item, index) => (
                    <Box key={index}>
                      <Stack direction="row" justifyContent="flex-end">
                        {certificates.length > 1 && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Remove certificate"
                            onClick={() =>
                              setCertificates((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Certificate name"
                            value={item.name}
                            onChange={setCertField(index, "name")}
                            placeholder="e.g. CPA, Driving licence Cat. B"
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            {...fieldProps}
                            label="Issuer"
                            value={item.issuer}
                            onChange={setCertField(index, "issuer")}
                            placeholder="e.g. ICPAR"
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <TextField
                            {...fieldProps}
                            label="Year"
                            value={item.year}
                            onChange={setCertField(index, "year")}
                            placeholder="2023"
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box
                id="cv-sec-referees"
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
                  alignItems="center"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="h6" fontWeight={800}>
                    8. Referees
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      setReferees((prev) => [...prev, emptyReferee()])
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Add referee
                  </Button>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Two or three professional referees (former supervisor or
                  lecturer). Always ask their permission first.
                </Typography>
                <Stack spacing={2} divider={<Divider />}>
                  {referees.map((item, index) => (
                    <Box key={index}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                          Referee {index + 1}
                        </Typography>
                        {referees.length > 1 && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="Remove referee"
                            onClick={() =>
                              setReferees((prev) =>
                                prev.filter((_, i) => i !== index)
                              )
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                      <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Full name"
                            value={item.name}
                            onChange={setRefField(index, "name")}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Position / title"
                            value={item.position}
                            onChange={setRefField(index, "position")}
                            placeholder="e.g. Head Teacher"
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Organisation"
                            value={item.organisation}
                            onChange={setRefField(index, "organisation")}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            {...fieldProps}
                            label="Phone"
                            value={item.phone}
                            onChange={setRefField(index, "phone")}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            {...fieldProps}
                            label="Email"
                            value={item.email}
                            onChange={setRefField(index, "email")}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </Grid>

          {/* Sticky Live Sheet Preview + Downloads + Pay-First Paid Service CTA */}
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
                      Live A4 Preview
                    </Typography>
                    <Typography variant="caption" className="font-mono-label" color="text.secondary">
                      {accentPalette.label}
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      bgcolor: "#ffffff",
                      color: "#111827",
                      border: "1px solid #d1d5db",
                      borderRadius: 1.5,
                      p: 2.5,
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.06)",
                      "& .MuiTypography-colorTextSecondary": { color: "#4b5563" },
                    }}
                  >
                    <Typography variant="h6" fontWeight={800} align="center">
                      {form.fullName || "Your Name"}
                    </Typography>
                    {form.title && (
                      <Typography
                        align="center"
                        fontWeight={700}
                        sx={{ color: accentPalette.hex, fontSize: 13.5, mt: 0.25 }}
                      >
                        {form.title}
                      </Typography>
                    )}
                    <Typography
                      variant="caption"
                      align="center"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.5 }}
                    >
                      {[form.email, form.phone, form.address]
                        .filter(Boolean)
                        .join("  |  ") || "email  |  phone  |  address"}
                    </Typography>
                    {[form.nationality, form.dateOfBirth, form.portfolio].filter(
                      Boolean
                    ).length > 0 && (
                      <Typography
                        variant="caption"
                        align="center"
                        color="text.secondary"
                        sx={{ display: "block", mt: 0.25 }}
                      >
                        {[form.nationality, form.dateOfBirth, form.portfolio]
                          .filter(Boolean)
                          .join("  |  ")}
                      </Typography>
                    )}

                    <Divider sx={{ my: 1.5 }} />

                    {form.summary && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1.5, fontSize: 12, lineHeight: 1.55 }}
                      >
                        {form.summary}
                      </Typography>
                    )}

                    <Typography
                      variant="caption"
                      fontWeight={800}
                      sx={{
                        color: accentPalette.hex,
                        display: "block",
                        borderBottom: `1px solid ${accentPalette.hex}`,
                        pb: 0.25,
                      }}
                    >
                      WORK EXPERIENCE
                    </Typography>
                    {experience.filter((e) => e.jobTitle || e.employer)
                      .length === 0 && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                        Your roles will appear here…
                      </Typography>
                    )}
                    {experience
                      .filter((e) => e.jobTitle || e.employer)
                      .map((e, i) => (
                        <Box key={i} sx={{ mt: 0.9 }}>
                          <Typography variant="caption" fontWeight={700} sx={{ display: "block" }}>
                            {[e.jobTitle, e.employer].filter(Boolean).join(" — ")}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: 11 }}>
                            {[e.start, e.current ? "Present" : e.end]
                              .filter(Boolean)
                              .join(" – ")}
                          </Typography>
                        </Box>
                      ))}

                    <Typography
                      variant="caption"
                      fontWeight={800}
                      sx={{
                        color: accentPalette.hex,
                        display: "block",
                        mt: 1.5,
                        borderBottom: `1px solid ${accentPalette.hex}`,
                        pb: 0.25,
                      }}
                    >
                      EDUCATION
                    </Typography>
                    {education
                      .filter((e) => e.degree || e.school)
                      .map((e, i) => (
                        <Typography
                          key={i}
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {[e.degree, e.school, e.year].filter(Boolean).join(", ")}
                        </Typography>
                      ))}

                    {form.skills && (
                      <>
                        <Typography
                          variant="caption"
                          fontWeight={800}
                          sx={{
                            color: accentPalette.hex,
                            display: "block",
                            mt: 1.5,
                            borderBottom: `1px solid ${accentPalette.hex}`,
                            pb: 0.25,
                          }}
                        >
                          SKILLS
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {form.skills}
                        </Typography>
                      </>
                    )}

                    {languages.filter((l) => l.name).length > 0 && (
                      <>
                        <Typography
                          variant="caption"
                          fontWeight={800}
                          sx={{
                            color: accentPalette.hex,
                            display: "block",
                            mt: 1.5,
                            borderBottom: `1px solid ${accentPalette.hex}`,
                            pb: 0.25,
                          }}
                        >
                          LANGUAGES
                        </Typography>
                        {languages
                          .filter((l) => l.name)
                          .map((l, i) => (
                            <Typography
                              key={i}
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: "block", mt: 0.35 }}
                            >
                              {l.name}
                              {l.level ? ` — ${l.level}` : ""}
                            </Typography>
                          ))}
                      </>
                    )}

                    {certificates.filter((c) => c.name || c.issuer).length > 0 && (
                      <>
                        <Typography
                          variant="caption"
                          fontWeight={800}
                          sx={{
                            color: accentPalette.hex,
                            display: "block",
                            mt: 1.5,
                            borderBottom: `1px solid ${accentPalette.hex}`,
                            pb: 0.25,
                          }}
                        >
                          CERTIFICATES
                        </Typography>
                        {certificates
                          .filter((c) => c.name || c.issuer)
                          .map((c, i) => (
                            <Typography
                              key={i}
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: "block", mt: 0.35 }}
                            >
                              {[c.name, c.issuer, c.year]
                                .filter(Boolean)
                                .join(", ")}
                            </Typography>
                          ))}
                      </>
                    )}

                    {referees.filter((r) => r.name || r.phone || r.email).length >
                      0 && (
                      <>
                        <Typography
                          variant="caption"
                          fontWeight={800}
                          sx={{
                            color: accentPalette.hex,
                            display: "block",
                            mt: 1.5,
                            borderBottom: `1px solid ${accentPalette.hex}`,
                            pb: 0.25,
                          }}
                        >
                          REFEREES
                        </Typography>
                        {referees
                          .filter((r) => r.name || r.phone || r.email)
                          .map((r, i) => (
                            <Box key={i} sx={{ mt: 0.5 }}>
                              <Typography variant="caption" fontWeight={700} sx={{ display: "block" }}>
                                {[r.name, r.position, r.organisation]
                                  .filter(Boolean)
                                  .join(", ")}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                                {[r.phone, r.email].filter(Boolean).join("  |  ")}
                              </Typography>
                            </Box>
                          ))}
                      </>
                    )}
                  </Box>

                  <Stack direction="row" spacing={1.25} sx={{ mt: 2 }}>
                    <Button
                      fullWidth
                      disableElevation
                      size="large"
                      variant="contained"
                      startIcon={<DownloadOutlinedIcon />}
                      disabled={isDownloading || isDownloadingPdf}
                      onClick={handleDownload}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 2,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isDownloading ? "Preparing…" : "Word (.docx)"}
                    </Button>
                    <Button
                      fullWidth
                      size="large"
                      variant="outlined"
                      startIcon={<PictureAsPdfOutlinedIcon />}
                      disabled={isDownloading || isDownloadingPdf}
                      onClick={handleDownloadPdf}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 2,
                        borderColor: "divider",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isDownloadingPdf ? "Preparing…" : "Download PDF"}
                    </Button>
                  </Stack>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 1, textAlign: "center" }}
                  >
                    100% free export — Word opens in MS Word, WPS &amp; Google Docs.
                  </Typography>
                </Box>

                {/* Pay-First Hands-On Service Box */}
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
                    Turagufasha kubyandika? — {helpPriceLabel(cvService.price)}
                  </Typography>
                  <Stack spacing={0.6} sx={{ mb: 1.5 }}>
                    <Stack direction="row" spacing={0.75} alignItems="flex-start">
                      <CheckCircleOutlineIcon sx={{ fontSize: 15, color: "success.main", mt: 0.25 }} />
                      <Typography variant="caption" color="text.secondary">
                        Full tailored CV + formal cover letter written from your details
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.75} alignItems="flex-start">
                      <CheckCircleOutlineIcon sx={{ fontSize: 15, color: "success.main", mt: 0.25 }} />
                      <Typography variant="caption" color="text.secondary">
                        Same-day priority submission + 1 free edit round included
                      </Typography>
                    </Stack>
                  </Stack>
                  <Alert severity="warning" sx={{ mb: 1.5, py: 0.25, borderRadius: 1.5 }}>
                    <Typography variant="caption" fontWeight={700}>
                      Pay first via MoMo Pay 156833 before we proceed — we only reply to confirmed payments.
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
                    Pay {helpPriceLabel(cvService.price)} via MoMo &amp; Get Started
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

export default CvBuilderPage;
