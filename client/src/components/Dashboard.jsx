import {
  Alert,
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import EditNoteIcon from '@mui/icons-material/EditNote';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../i18n/i18n';
import SummaryCards from './SummaryCards';
import BalanceEntryDialog from './BalanceEntryDialog';
import CompanyCalendar from './CompanyCalendar';
import { useState } from 'react';

/** Returns today as YYYY-MM-DD */
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Returns the last day of the current month as YYYY-MM-DD */
function endOfMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
}

/** Calculates summary data from user slip + company config. */
function calcSummaryData(slipData, companyConfig) {
  const today = todayISO();
  const endOfMonth = endOfMonthISO();

  const friday_off_days = companyConfig?.friday_off_days ?? [];
  const fixed_closures = companyConfig?.fixed_closures ?? [];

  const fridaysInWindow = friday_off_days.filter((d) => d >= today && d <= endOfMonth);
  const closureDatesInWindow = fixed_closures
    .map((c) => c.date)
    .filter((d) => d >= today && d <= endOfMonth);

  const companyOffDates = [...new Set([...fridaysInWindow, ...closureDatesInWindow])];
  const fridayOffHours = fridaysInWindow.length * 8;
  const fixedClosureHours = closureDatesInWindow.length * 8;
  const companyOffHours = companyOffDates.length * 8;

  const vacationResidueHours = slipData?.vacation_residue ?? 0;
  const vacationEstimateDec = slipData?.vacation_estimate_dec ?? 0;
  const netHours = vacationResidueHours - companyOffHours;
  const netDays = +(netHours / 8).toFixed(2);

  return { netHours, netDays, fridayOffHours, fixedClosureHours, companyOffDates, vacationResidueHours, vacationEstimateDec };
}

export default function Dashboard({ onGoHome, onSave, configLoading, configError, companyConfig, slipData }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const { t, i18n } = useTranslation();

  const ctaDisabled = configLoading || !!configError;
  const summaryData = calcSummaryData(slipData, companyConfig);
  const fridayOffDays = companyConfig?.friday_off_days ?? [];
  const fixedClosures = companyConfig?.fixed_closures ?? [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* ── AppBar ────────────────────────────────────────────────────────── */}
      <AppBar position="sticky" color="primary" enableColorOnDark>
        <Toolbar sx={{ gap: 1 }}>
          <BeachAccessIcon sx={{ mr: 0.5, color: 'secondary.light' }} />
          <Typography
            variant="h6"
            component="h1"
            onClick={onGoHome}
            sx={{ flexGrow: 1, cursor: onGoHome ? 'pointer' : 'default' }}
          >
            {t('appName')}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'primary.light', display: { xs: 'none', sm: 'block' }, mr: 2 }}
          >
            {t('appSubtitle')}
          </Typography>

          {/* Language toggle */}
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

      {/* ── Error banner ──────────────────────────────────────────────────── */}
      {configError && (
        <Alert severity="error" icon={<WarningAmberIcon />} sx={{ borderRadius: 0 }}>
          {t('errors.configUnavailable')}
        </Alert>
      )}

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <Container
        maxWidth="lg"
        sx={{
          flex: 1,
          py: { xs: 3, sm: 5 },
          px: { xs: 2, sm: 4 },
        }}
      >
        {/* Page header */}
        <Box mb={4} display="flex" alignItems={{ sm: 'center' }} flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
          <Box flex={1}>
            <Typography variant={isMobile ? 'h5' : 'h4'} fontWeight={700} color="text.primary">
              {t('dashboard.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              {t('dashboard.subtitle')}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={ctaDisabled ? <CircularProgress size={16} color="inherit" /> : <EditNoteIcon />}
            onClick={() => setDialogOpen(true)}
            disabled={ctaDisabled}
            sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, whiteSpace: 'nowrap' }}
          >
            {t('nav.enterSlipData')}
          </Button>
        </Box>

        <Divider sx={{ mb: 4 }} />

        {/* Summary cards */}
        <Box mb={4}>
          <SummaryCards loading={configLoading} data={summaryData} />
        </Box>

        {/* Calendar */}
        <Box mb={4}>
          <CompanyCalendar
            fridayOffDays={fridayOffDays}
            fixedClosures={fixedClosures}
          />
        </Box>
      </Container>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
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

      {/* ── Balance entry dialog ───────────────────────────────────────────── */}
      <BalanceEntryDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={onSave}
      />
    </Box>
  );
}

