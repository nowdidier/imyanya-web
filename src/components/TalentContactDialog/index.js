import React from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { FaTelegramPlane, FaWhatsapp } from "react-icons/fa";

import {
  buildCandidateMailtoUrl,
  buildCandidateTelegramUrl,
  buildCandidateWhatsAppUrl,
  formatRwandaWhatsappDigits,
  getInitials,
  pickGradientForName,
} from "../../utils/publicProfilesUtils";
import { recordTalentContactInquiry } from "../../services/publicProfilesService";
import toastMessages from "../../utils/toastMessages";

const TalentContactDialog = ({ open, onClose, profile }) => {
  const [form, setForm] = React.useState({
    senderName: "",
    companyName: "",
    roleTitle: "",
    senderContact: "",
    message: "",
  });
  const [submittedEntry, setSubmittedEntry] = React.useState(null);
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setSubmittedEntry(null);
      setErrorMsg("");
      setForm({
        senderName: "",
        companyName: "",
        roleTitle: "",
        senderContact: "",
        message: "",
      });
    }
  }, [open, profile?.slug]);

  if (!profile) return null;

  const whatsappUrl = buildCandidateWhatsAppUrl(profile, {
    senderName: form.senderName,
    companyName: form.companyName,
    roleTitle: form.roleTitle,
    customMessage: form.message,
  });
  const telegramUrl = buildCandidateTelegramUrl(profile);
  const mailtoUrl = buildCandidateMailtoUrl(profile, {
    senderName: form.senderName,
    companyName: form.companyName,
    roleTitle: form.roleTitle,
    customMessage: form.message,
  });
  const callDigits = formatRwandaWhatsappDigits(profile.whatsappPhone);

  const handleField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleLogQuickClick = (channel) => {
    recordTalentContactInquiry({
      targetSlug: profile.slug,
      targetName: profile.fullName,
      senderName: form.senderName || "Interested Employer",
      companyName: form.companyName,
      roleTitle: form.roleTitle,
      senderContact: form.senderContact,
      message: form.message,
      channel,
    });
  };

  const handleSubmitInquiry = (e) => {
    e.preventDefault();
    if (!String(form.senderName || "").trim()) {
      setErrorMsg("Please enter your name or company name.");
      return;
    }
    if (!String(form.senderContact || "").trim()) {
      setErrorMsg("Please include your phone number or email so the candidate can reply.");
      return;
    }
    if (!String(form.message || "").trim()) {
      setErrorMsg("Please write a short message about the opportunity.");
      return;
    }

    setErrorMsg("");
    const saved = recordTalentContactInquiry({
      targetSlug: profile.slug,
      targetName: profile.fullName,
      senderName: form.senderName,
      companyName: form.companyName,
      roleTitle: form.roleTitle,
      senderContact: form.senderContact,
      message: form.message,
      channel: "portal-message",
    });
    setSubmittedEntry(saved);
    toastMessages.success(`Contact request saved for ${profile.fullName}.`);
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="talent-contact-dialog-title"
    >
      <DialogTitle id="talent-contact-dialog-title" sx={{ pr: 6 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            sx={{
              width: 44,
              height: 44,
              backgroundImage: pickGradientForName(profile.fullName),
              color: "white",
              fontWeight: 800,
              fontSize: 15,
            }}
          >
            {getInitials(profile.fullName)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography fontWeight={800} noWrap>
              Contact {profile.fullName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
              {profile.headline} · <LocationOnIcon sx={{ fontSize: 12, verticalAlign: "middle" }} />{" "}
              {profile.district}
            </Typography>
          </Box>
        </Stack>
        <IconButton
          aria-label="Close contact dialog"
          onClick={onClose}
          sx={{ position: "absolute", right: 10, top: 10 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
              Instant direct contact
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
              {whatsappUrl && (
                <Button
                  component="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="small"
                  onClick={() => handleLogQuickClick("whatsapp")}
                  startIcon={<FaWhatsapp />}
                  data-testid="talent-contact-whatsapp"
                  sx={{
                    borderRadius: 999,
                    fontWeight: 800,
                    textTransform: "none",
                    "&&": {
                      bgcolor: "#25D366",
                      color: "#052e16",
                      backgroundImage: "none",
                    },
                    "&&:hover": { bgcolor: "#1ebe5d", backgroundImage: "none" },
                  }}
                >
                  WhatsApp Direct
                </Button>
              )}

              {telegramUrl && (
                <Button
                  component="a"
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="small"
                  onClick={() => handleLogQuickClick("telegram")}
                  startIcon={<FaTelegramPlane />}
                  data-testid="talent-contact-telegram"
                  sx={{
                    borderRadius: 999,
                    fontWeight: 800,
                    textTransform: "none",
                    "&&": {
                      bgcolor: "#229ED9",
                      color: "#ffffff",
                      backgroundImage: "none",
                    },
                    "&&:hover": { bgcolor: "#1b89be", backgroundImage: "none" },
                  }}
                >
                  Telegram
                </Button>
              )}

              {mailtoUrl && (
                <Button
                  component="a"
                  href={mailtoUrl}
                  variant="outlined"
                  size="small"
                  onClick={() => handleLogQuickClick("email")}
                  startIcon={<EmailOutlinedIcon />}
                  data-testid="talent-contact-email"
                  sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
                >
                  Email ({profile.email})
                </Button>
              )}

              {callDigits && (
                <Button
                  component="a"
                  href={`tel:+${callDigits}`}
                  variant="outlined"
                  size="small"
                  onClick={() => handleLogQuickClick("phone")}
                  startIcon={<PhoneOutlinedIcon />}
                  sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
                >
                  Call {profile.whatsappPhone}
                </Button>
              )}
            </Stack>
          </Box>

          <Divider />

          {submittedEntry ? (
            <Alert
              severity="success"
              icon={<CheckCircleIcon />}
              sx={{ borderRadius: 2 }}
            >
              <Typography fontWeight={700} variant="body2">
                Opportunity note recorded ({submittedEntry.id})
              </Typography>
              <Typography variant="caption" sx={{ display: "block", mt: 0.5 }}>
                You can also tap WhatsApp or Email above to send your message straight to{" "}
                {profile.fullName} right now.
              </Typography>
            </Alert>
          ) : (
            <Box component="form" id="talent-inquiry-form" onSubmit={handleSubmitInquiry}>
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2" fontWeight={800}>
                    Send job interest / interview request
                  </Typography>
                  <Chip size="small" label={profile.availability} color="success" variant="outlined" />
                </Stack>

                {errorMsg && (
                  <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {errorMsg}
                  </Alert>
                )}

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                  <TextField
                    size="small"
                    label="Your name *"
                    value={form.senderName}
                    onChange={handleField("senderName")}
                    fullWidth
                  />
                  <TextField
                    size="small"
                    label="Company / Organisation"
                    value={form.companyName}
                    onChange={handleField("companyName")}
                    fullWidth
                  />
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                  <TextField
                    size="small"
                    label="Role / Position offered"
                    placeholder="e.g. Accountant, Site Supervisor"
                    value={form.roleTitle}
                    onChange={handleField("roleTitle")}
                    fullWidth
                  />
                  <TextField
                    size="small"
                    label="Your phone or email *"
                    placeholder="+25078... or hr@company.rw"
                    value={form.senderContact}
                    onChange={handleField("senderContact")}
                    fullWidth
                  />
                </Stack>

                <TextField
                  size="small"
                  label="Message to candidate *"
                  placeholder={`Hi ${profile.fullName}, we have an opening in ${profile.district}...`}
                  value={form.message}
                  onChange={handleField("message")}
                  multiline
                  minRows={3}
                  fullWidth
                />
              </Stack>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.75 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", fontWeight: 700 }}>
          Close
        </Button>
        {!submittedEntry && (
          <Button
            type="submit"
            form="talent-inquiry-form"
            variant="contained"
            startIcon={<SendIcon />}
            sx={{ textTransform: "none", fontWeight: 800, borderRadius: 999 }}
          >
            Save & Send Interest
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default TalentContactDialog;
