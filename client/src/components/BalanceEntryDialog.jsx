import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlined';
import SaveIcon from '@mui/icons-material/Save';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useTranslation } from 'react-i18next';

const FIELD_KEYS = [
  'vacationResidue',
  'vacationEstimate',
  'rolResidue',
  'rolEstimate',
];

const INITIAL_FORM = {
  vacationResidue: '',
  vacationEstimate: '',
  rolResidue: '',
  rolEstimate: '',
};

/**
 * BalanceEntryDialog
 *
 * Props:
 *   open      {boolean}               Controls dialog visibility.
 *   onClose   {() => void}            Called when the dialog is dismissed.
 *   onSave    {(payload) => Promise}  Called with validated form data on Save.
 *                                     Should return a Promise; the dialog shows
 *                                     a spinner while it resolves.
 */
export default function BalanceEntryDialog({ open, onClose, onSave }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  /* ── Handlers ─────────────────────────────────────────────────────────── */
  function handleChange(key, raw) {
    setForm((prev) => ({ ...prev, [key]: raw }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const next = {};
    FIELD_KEYS.forEach((key) => {
      const val = form[key].trim();
      const label = t(`dialog.fields.${key}.label`);
      if (val === '') {
        next[key] = t('dialog.validation.required', { field: label });
      } else if (isNaN(Number(val)) || Number(val) < 0) {
        next[key] = t('dialog.validation.mustBePositive');
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;

    const payload = {
      vacation_residue: parseFloat(form.vacationResidue),
      vacation_estimate_dec: parseFloat(form.vacationEstimate),
      rol_residue: parseFloat(form.rolResidue),
      rol_estimate_dec: parseFloat(form.rolEstimate),
    };

    setSaving(true);
    try {
      await onSave?.(payload);
      handleClose();
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    if (saving) return;
    setForm(INITIAL_FORM);
    setErrors({});
    onClose?.();
  }

  /* ── Render ───────────────────────────────────────────────────────────── */
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: { borderRadius: 3, overflow: 'hidden' },
      }}
    >
      {/* Title */}
      <DialogTitle
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          py: 2.5,
          px: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <EditNoteIcon />
        <Typography variant="h6" component="span" fontWeight={700} sx={{ flex: 1 }}>
          {t('dialog.title')}
        </Typography>
        <Tooltip title={t('dialog.helpTooltip')} arrow placement="left">
          <IconButton
            size="small"
            onClick={() => setHelpOpen(true)}
            aria-label={t('dialog.helpTooltip')}
            sx={{ color: 'primary.contrastText', opacity: 0.8, '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.12)' } }}
          >
            <HelpOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </DialogTitle>

      <Divider />

      {/* Content */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {t('dialog.intro')}
        </Typography>

        <Stack spacing={3}>
          {/* Vacation section */}
          <SectionLabel label={t('dialog.sections.vacation')} color={theme.palette.primary.main} theme={theme} />

          {['vacationResidue', 'vacationEstimate'].map((key) => (
            <HoursField
              key={key}
              fieldKey={key}
              label={t(`dialog.fields.${key}.label`)}
              helperText={errors[key] || t(`dialog.fields.${key}.helper`)}
              error={!!errors[key]}
              value={form[key]}
              onChange={handleChange}
              disabled={saving}
            />
          ))}

          {/* ROL section */}
          <SectionLabel
            label={t('dialog.sections.rol')}
            color={theme.palette.secondary.dark}
            theme={theme}
          />

          {['rolResidue', 'rolEstimate'].map((key) => (
            <HoursField
              key={key}
              fieldKey={key}
              label={t(`dialog.fields.${key}.label`)}
              helperText={errors[key] || t(`dialog.fields.${key}.helper`)}
              error={!!errors[key]}
              value={form[key]}
              onChange={handleChange}
              disabled={saving}
            />
          ))}
        </Stack>
      </DialogContent>

      <Divider />

      {/* Actions */}
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          disabled={saving}
          variant="outlined"
          color="inherit"
          sx={{ color: 'text.secondary', borderColor: 'divider', minWidth: 100 }}
        >
          {t('dialog.actions.cancel')}
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          variant="contained"
          color="primary"
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
          sx={{ minWidth: 100 }}
        >
          {saving ? t('dialog.actions.saving') : t('dialog.actions.save')}
        </Button>
      </DialogActions>
      {/* Help image dialog */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}
      >
        <DialogTitle
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            py: 2,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <HelpOutlineIcon />
          <Typography variant="h6" component="span" fontWeight={700} sx={{ flex: 1 }}>
            {t('dialog.helpDialogTitle')}
          </Typography>
          <IconButton
            size="small"
            onClick={() => setHelpOpen(false)}
            aria-label="close"
            sx={{ color: 'primary.contrastText', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2, bgcolor: '#f5f7fa' }}>
          <Box
            component="img"
            src="/help-images/payslip-guide.svg"
            alt={t('dialog.helpImageAlt')}
            sx={{ width: '100%', height: 'auto', display: 'block', borderRadius: 1 }}
          />
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}

/* ── Sub-components ──────────────────────────────────────────────────────── */

function SectionLabel({ label, color, theme }) {
  return (
    <Typography
      variant="overline"
      fontWeight={700}
      sx={{
        color,
        bgcolor: alpha(color, 0.08),
        px: 1.5,
        py: 0.5,
        borderRadius: 1,
        display: 'inline-block',
        letterSpacing: '0.08em',
      }}
    >
      {label}
    </Typography>
  );
}

function HoursField({ fieldKey, label, helperText, error, value, onChange, disabled }) {
  return (
    <TextField
      label={label}
      variant="outlined"
      fullWidth
      type="number"
      inputProps={{ min: 0, step: 0.5 }}
      value={value}
      onChange={(e) => onChange(fieldKey, e.target.value)}
      error={error}
      helperText={helperText}
      disabled={disabled}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <AccessTimeIcon fontSize="small" sx={{ color: 'text.disabled', mr: 0.5 }} />
            <Typography variant="body2" color="text.secondary">
              hrs
            </Typography>
          </InputAdornment>
        ),
      }}
    />
  );
}
