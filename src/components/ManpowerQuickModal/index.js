import React from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ConstructionOutlinedIcon from "@mui/icons-material/ConstructionOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import RWANDA_DISTRICT_COORDS from "../../data/rwandaDistricts";
import {
  AVAILABILITY_OPTIONS,
  MANPOWER_ROLE_PRESETS,
  NO_DEGREE_CATEGORIES,
  NO_DEGREE_EDUCATION_OPTIONS,
  TALENT_CATEGORY_OPTIONS,
} from "../../utils/publicProfilesUtils";
import { saveWorkerPublicProfile } from "../../services/publicProfilesService";
import toastMessages from "../../utils/toastMessages";

const toTitleCase = (str = "") =>
  String(str || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

const RWANDA_DISTRICTS = RWANDA_DISTRICT_COORDS.filter(
  (entry) =>
    !entry.names.some(
      (n) => n.includes("province") || n.includes("city of kigali") || n === "kigali city"
    )
).map((entry) => toTitleCase(entry.names[0]));

const DEFAULT_PRESET = MANPOWER_ROLE_PRESETS[0];

const buildInitialForm = (currentUser = null) => ({
  presetId: DEFAULT_PRESET.id,
  fullName: currentUser?.fullName || "",
  whatsappPhone: currentUser?.phone || "",
  email: currentUser?.email || "",
  headline: DEFAULT_PRESET.headline,
  category: DEFAULT_PRESET.category,
  district: "Gasabo",
  sectorAddress: "",
  education: NO_DEGREE_EDUCATION_OPTIONS[0],
  availability: "Daily Casual / Manpower",
  skills: DEFAULT_PRESET.skills.join(", "),
  bio: "",
});

const ManpowerQuickModal = ({
  open = false,
  onClose,
  onCreated,
  currentUser = null,
}) => {
  const [form, setForm] = React.useState(() => buildInitialForm(currentUser));
  const [errors, setErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setErrors({});
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser?.fullName || "",
        whatsappPhone: prev.whatsappPhone || currentUser?.phone || "",
        email: prev.email || currentUser?.email || "",
      }));
    }
  }, [open, currentUser]);

  const handleSelectPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      presetId: preset.id,
      headline: preset.headline,
      category: preset.category,
      skills: preset.skills.join(", "),
    }));
    setErrors((prev) => ({
      ...prev,
      headline: undefined,
      skills: undefined,
    }));
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || (field === "whatsappPhone" && errors.contact)) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        contact: field === "whatsappPhone" ? undefined : prev.contact,
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await saveWorkerPublicProfile(form, { currentUser });
      if (!result.ok) {
        setErrors(result.errors || {});
        return;
      }
      toastMessages.success(
        `${result.profile.fullName} is now live on Give Directly — employers can call or WhatsApp directly!`
      );
      setForm(buildInitialForm(currentUser));
      setErrors({});
      if (onCreated) onCreated(result.profile);
      if (onClose) onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2.5 },
        "data-testid": "manpower-quick-modal",
      }}
    >
      <DialogTitle
        sx={{
          pb: 1.5,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1.5,
              display: "grid",
              placeItems: "center",
              bgcolor: "rgba(13, 148, 136, 0.12)",
              color: "#0d9488",
              flexShrink: 0,
            }}
          >
            <ConstructionOutlinedIcon fontSize="small" />
          </Box>
          <Box>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{ fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif" }}
            >
              Add Manpower / No-Degree Worker Profile
            </Typography>
            <Typography variant="caption" color="text.secondary">
              No degree, CV, or email required — publish in 60 seconds so employers in Rwanda can call you directly.
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={onClose} size="small" aria-label="Close modal">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 2.25 }}>
          <Alert severity="success" icon={<CheckCircleOutlineIcon />} sx={{ mb: 2.25, borderRadius: 1.5 }}>
            <Typography variant="body2" fontWeight={600}>
              Open to everyone: manpower helpers, builders, drivers, cleaners, security guards, cooks, mechanics &amp; farm/shop workers.
            </Typography>
          </Alert>

          <Typography
            variant="caption"
            fontWeight={800}
            color="text.secondary"
            sx={{
              display: "block",
              mb: 1,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            1. Tap a quick work type (or customize below)
          </Typography>

          <Grid container spacing={1} sx={{ mb: 2.5 }}>
            {MANPOWER_ROLE_PRESETS.map((preset) => {
              const selected = form.presetId === preset.id;
              return (
                <Grid item xs={6} sm={4} md={3} key={preset.id}>
                  <Button
                    type="button"
                    fullWidth
                    variant={selected ? "contained" : "outlined"}
                    onClick={() => handleSelectPreset(preset)}
                    data-testid={`manpower-preset-${preset.id}`}
                    sx={{
                      justifyContent: "flex-start",
                      textAlign: "left",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: 12.5,
                      borderRadius: 1.5,
                      py: 0.9,
                      px: 1.25,
                      lineHeight: 1.25,
                      height: "100%",
                      ...(selected
                        ? {
                            bgcolor: "#0d9488",
                            color: "#ffffff",
                            "&:hover": { bgcolor: "#0f766e" },
                          }
                        : {}),
                    }}
                  >
                    {preset.label}
                  </Button>
                </Grid>
              );
            })}
          </Grid>

          <Typography
            variant="caption"
            fontWeight={800}
            color="text.secondary"
            sx={{
              display: "block",
              mb: 1.25,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            2. Your details &amp; phone number
          </Typography>

          <Grid container spacing={1.75}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                required
                label="Full Name"
                placeholder="e.g. Jean Bosco Habimana"
                value={form.fullName}
                onChange={handleChange("fullName")}
                error={Boolean(errors.fullName)}
                helperText={errors.fullName}
                inputProps={{ "data-testid": "manpower-name-input" }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                required
                label="Phone / WhatsApp Number"
                placeholder="e.g. 0788 123 456"
                value={form.whatsappPhone}
                onChange={handleChange("whatsappPhone")}
                error={Boolean(errors.contact)}
                helperText={errors.contact || "Employers call or WhatsApp this number directly"}
                inputProps={{ "data-testid": "manpower-phone-input" }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                required
                label="Job / Trade Headline"
                placeholder="e.g. Manpower & Site Helper"
                value={form.headline}
                onChange={handleChange("headline")}
                error={Boolean(errors.headline)}
                helperText={errors.headline}
                inputProps={{ "data-testid": "manpower-headline-input" }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                size="small"
                label="Work Category"
                value={form.category}
                onChange={handleChange("category")}
              >
                {NO_DEGREE_CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
                {TALENT_CATEGORY_OPTIONS.filter((c) => !NO_DEGREE_CATEGORIES.includes(c)).map(
                  (cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  )
                )}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                size="small"
                required
                label="Rwanda District"
                value={form.district}
                onChange={handleChange("district")}
                error={Boolean(errors.district)}
                helperText={errors.district}
                inputProps={{ "data-testid": "manpower-district-select" }}
              >
                {RWANDA_DISTRICTS.map((dist) => (
                  <MenuItem key={dist} value={dist}>
                    {dist}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                size="small"
                label="Sector / Neighborhood (Optional)"
                placeholder="e.g. Kimironko, Nyabugogo"
                value={form.sectorAddress}
                onChange={handleChange("sectorAddress")}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                size="small"
                label="Availability"
                value={form.availability}
                onChange={handleChange("availability")}
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                size="small"
                label="Schooling / Trade Credential"
                value={form.education}
                onChange={handleChange("education")}
              >
                {NO_DEGREE_EDUCATION_OPTIONS.map((edu) => (
                  <MenuItem key={edu} value={edu}>
                    {edu}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                required
                label="What work can you do? (Skills)"
                placeholder="e.g. Loading, Cleaning, Bricklaying"
                value={form.skills}
                onChange={handleChange("skills")}
                error={Boolean(errors.skills)}
                helperText={errors.skills || "Separate skills with commas"}
                inputProps={{ "data-testid": "manpower-skills-input" }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={2}
                label="Short Note for Employers (Optional)"
                placeholder="Mention shift hours, driving permit class, or days available..."
                value={form.bio}
                onChange={handleChange("bio")}
              />
            </Grid>
          </Grid>

          {errors.submit && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errors.submit}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: "1px solid", borderColor: "divider" }}>
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            data-testid="manpower-submit-btn"
            sx={{
              textTransform: "none",
              fontWeight: 800,
              borderRadius: 1.5,
              px: 3,
              whiteSpace: "nowrap",
              "&&": { bgcolor: "#0d9488", color: "#ffffff", backgroundImage: "none" },
              "&&:hover": { bgcolor: "#0f766e", backgroundImage: "none" },
            }}
          >
            {submitting ? "Publishing..." : "Publish Profile to Give Directly"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default ManpowerQuickModal;
