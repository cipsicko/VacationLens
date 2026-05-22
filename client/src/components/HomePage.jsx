import {
  Alert,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Select,
  Toolbar,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import EditNoteIcon from '@mui/icons-material/EditNote';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../i18n/i18n';
import BalanceEntryDialog from './BalanceEntryDialog';

export default function HomePage({ onSave, configLoading, configError }) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);

  const ctaDisabled = configLoading || !!configError;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* ── AppBar ───────────────────────────────────────────────────────── */}
      <AppBar position="sticky" color="primary" enableColorOnDark>
        <Toolbar sx={{ gap: 1 }}>
          <BeachAccessIcon sx={{ mr: 0.5, color: 'secondary.light' }} />
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            {t('appName')}
          </Typography>

          {/* Language selector */}
          <Select
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            size="small"
            variant="outlined"
            sx={{
              color: 'white',
              fontSize: '0.8rem',
              minWidth: 0,
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.4)' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.8)' },
              '.MuiSvgIcon-root': { color: 'white' },
              '.MuiSelect-select': { py: 0.75, px: 1.5 },
            }}
          >
            {LANGUAGES.map(({ code, label, flag }) => (
              <MenuItem key={code} value={code} sx={{ gap: 1 }}>
                <span>{flag}</span>
                <span>{label}</span>
              </MenuItem>
            ))}
          </Select>
        </Toolbar>
      </AppBar>

      {/* ── Error banner ─────────────────────────────────────────────────── */}
      {configError && (
        <Alert severity="error" icon={<WarningAmberIcon />} sx={{ borderRadius: 0 }}>
          {t('errors.configUnavailable')}
        </Alert>
      )}
      <Container
        maxWidth="sm"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: { xs: 6, sm: 10 },
          px: 2,
        }}
      >
        {/* App tagline */}
        <BeachAccessIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" fontWeight={700} color="text.primary" textAlign="center" mb={1}>
          {t('home.headline')}
        </Typography>
        <Typography variant="body1" color="text.secondary" textAlign="center" mb={5}>
          {t('home.subheadline')}
        </Typography>

        {/* CTA card */}
        <Paper
          elevation={3}
          sx={{
            width: '100%',
            borderRadius: 3,
            overflow: 'hidden',
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          {/* Card accent bar */}
          <Box sx={{ height: 5, bgcolor: 'primary.main' }} />

          <Box sx={{ p: { xs: 3, sm: 4 } }}>
            <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
              <EditNoteIcon sx={{ color: 'primary.main', fontSize: 28 }} />
              <Typography variant="h6" fontWeight={700} color="text.primary">
                {t('home.card.title')}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" mb={3}>
              {t('home.card.description')}
            </Typography>

            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={ctaDisabled ? <CircularProgress size={16} color="inherit" /> : <EditNoteIcon />}
              onClick={() => setDialogOpen(true)}
              disabled={ctaDisabled}
              fullWidth
              sx={{ borderRadius: 2, py: 1.25, fontWeight: 700 }}
            >
              {t('home.card.cta')}
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <Box
        component="footer"
        sx={{
          py: 2,
          textAlign: 'center',
          bgcolor: 'background.paper',
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {t('footer.copyright', { year: new Date().getFullYear() })}
          {' · '}
          <span style={{ opacity: 0.6 }}>v{__APP_VERSION__}</span>
        </Typography>
      </Box>

      {/* ── Dialog ───────────────────────────────────────────────────────── */}
      <BalanceEntryDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={onSave}
      />
    </Box>
  );
}
