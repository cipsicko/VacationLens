import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Skeleton,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { useTranslation } from 'react-i18next';

/**
 * SummaryCards
 *
 * Props (all optional — shows skeletons while loading):
 *   loading  {boolean}
 *   data     {object}
 *     ├─ netHours              {number}   Current available hours
 *     ├─ netDays               {number}   Current available days
 *     ├─ fridayOffHours        {number}   Company Friday-off hours in window
 *     ├─ fixedClosureHours     {number}   Company fixed-closure hours in window
 *     ├─ companyOffDates       {string[]} Upcoming company-off dates
 *     ├─ vacationResidueHours  {number}   Starting balance from latest slip
 *     └─ vacationEstimateDec   {number}   Estimate at December 31st (from slip)
 */
export default function SummaryCards({ loading = false, data = {} }) {
  const {
    netHours = 0,
    netDays = 0,
    fridayOffHours = 0,
    fixedClosureHours = 0,
    companyOffDates = [],
    vacationResidueHours = 0,
    vacationEstimateDec = 0,
  } = data;

  const committedHours = fridayOffHours + fixedClosureHours;

  // Yearly progress: how much of the Dec estimate is already committed / used
  const usedHours = vacationResidueHours - netHours;
  const progressPct =
    vacationEstimateDec > 0
      ? Math.min(100, Math.round((usedHours / vacationEstimateDec) * 100))
      : 0;
  const remainingPct = Math.max(0, 100 - progressPct);

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 3,
        alignItems: 'stretch',
        width: '100%',
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(3, minmax(0, 1fr))',
        },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <AvailabilityCard loading={loading} netHours={netHours} netDays={netDays} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <CommitmentsCard
          loading={loading}
          fridayOffHours={fridayOffHours}
          fixedClosureHours={fixedClosureHours}
          committedHours={committedHours}
          companyOffDates={companyOffDates}
        />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <YearlyProgressCard
          loading={loading}
          progressPct={progressPct}
          remainingPct={remainingPct}
          usedHours={usedHours}
          vacationEstimateDec={vacationEstimateDec}
        />
      </Box>
    </Box>
  );
}

/* ── Card 1 · Current Availability ──────────────────────────────────────── */
function AvailabilityCard({ loading, netHours, netDays }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const isLow = netHours < 16;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        borderTop: `4px solid ${isLow ? theme.palette.warning.main : theme.palette.primary.main}`,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <CardContent sx={{ p: { xs: 2, lg: 2.5 }, '&:last-child': { pb: { xs: 2, lg: 2.5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary" fontWeight={600}>
            {t('summaryCards.currentAvailability.title')}
          </Typography>
        </Box>

        {loading ? (
          <>
            <Skeleton variant="text" width="60%" height={72} />
            <Skeleton variant="text" width="40%" />
          </>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography
                variant="h3"
                fontWeight={800}
                color={isLow ? 'warning.dark' : 'primary.main'}
                lineHeight={1}
              >
                {netHours}
              </Typography>
              <Typography variant="h5" color="text.secondary" fontWeight={400}>
                {t('summaryCards.currentAvailability.unit')}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" mt={1}>
              {t('summaryCards.currentAvailability.days', { count: netDays })}
            </Typography>

            {isLow && (
              <Chip
                label={t('summaryCards.currentAvailability.lowBalance')}
                color="warning"
                size="small"
                sx={{ mt: 2, fontWeight: 600 }}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Card 2 · Company Commitments ────────────────────────────────────────── */
function CommitmentsCard({
  loading,
  fridayOffHours,
  fixedClosureHours,
  committedHours,
  companyOffDates,
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        borderTop: `4px solid ${theme.palette.secondary.main}`,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <CardContent sx={{ p: { xs: 2, lg: 2.5 }, '&:last-child': { pb: { xs: 2, lg: 2.5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <EventBusyIcon fontSize="small" sx={{ color: 'secondary.dark' }} />
          <Typography variant="overline" color="text.secondary" fontWeight={600}>
            {t('summaryCards.companyCommitments.title')}
          </Typography>
        </Box>

        {loading ? (
          <>
            <Skeleton variant="text" width="50%" height={48} />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="80%" />
          </>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
              <Typography variant="h3" fontWeight={800} color="secondary.dark" lineHeight={1}>
                {committedHours}
              </Typography>
              <Typography variant="h6" color="text.secondary" fontWeight={400}>
                {t('summaryCards.companyCommitments.upcomingHours')}
              </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <CommitmentRow
              icon={<BeachAccessIcon fontSize="small" sx={{ color: 'primary.light' }} />}
              label={t('summaryCards.companyCommitments.fridayOff')}
              hours={fridayOffHours}
              theme={theme}
            />
            <CommitmentRow
              icon={<EventBusyIcon fontSize="small" sx={{ color: 'secondary.main' }} />}
              label={t('summaryCards.companyCommitments.fixedClosures')}
              hours={fixedClosureHours}
              theme={theme}
              sx={{ mt: 1.5 }}
            />

            {companyOffDates.length > 0 && (
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {companyOffDates.slice(0, 4).map((d) => (
                  <Chip
                    key={d}
                    label={d}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', color: 'text.secondary' }}
                  />
                ))}
                {companyOffDates.length > 4 && (
                  <Chip
                    label={t('summaryCards.companyCommitments.more', { count: companyOffDates.length - 4 })}
                    size="small"
                    sx={{ fontSize: '0.7rem' }}
                  />
                )}
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function CommitmentRow({ icon, label, hours, theme, sx = {} }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 1.5,
        py: 1,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.primary.main, 0.05),
        ...sx,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {icon}
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Box>
      <Typography variant="body2" fontWeight={700} color="text.primary">
        {hours} hrs
      </Typography>
    </Box>
  );
}

/* ── Card 3 · Yearly Progress ────────────────────────────────────────────── */
function YearlyProgressCard({ loading, progressPct, remainingPct, usedHours, vacationEstimateDec }) {
  const theme = useTheme();
  const { t } = useTranslation();

  const progressColor =
    progressPct >= 90
      ? theme.palette.error.main
      : progressPct >= 65
      ? theme.palette.warning.main
      : theme.palette.primary.main;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        borderTop: `4px solid ${progressColor}`,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <CardContent sx={{ p: { xs: 2, lg: 2.5 }, '&:last-child': { pb: { xs: 2, lg: 2.5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <TrendingDownIcon fontSize="small" sx={{ color: progressColor }} />
          <Typography variant="overline" color="text.secondary" fontWeight={600}>
            {t('summaryCards.yearlyProgress.title')}
          </Typography>
        </Box>

        {loading ? (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
              <Skeleton variant="circular" width={96} height={96} />
            </Box>
            <Skeleton variant="rounded" height={8} sx={{ borderRadius: 4 }} />
          </>
        ) : (
          <>
            {/* Circular gauge */}
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', my: 1 }}>
              {/* Background track */}
              <CircularProgress
                variant="determinate"
                value={100}
                size={100}
                thickness={5}
                sx={{ color: alpha(progressColor, 0.12), position: 'absolute' }}
              />
              {/* Actual progress */}
              <CircularProgress
                variant="determinate"
                value={progressPct}
                size={100}
                thickness={5}
                sx={{ color: progressColor }}
              />
              <Box sx={{ position: 'absolute', textAlign: 'center' }}>
                <Typography variant="h5" fontWeight={800} sx={{ color: progressColor, lineHeight: 1 }}>
                  {progressPct}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('summaryCards.yearlyProgress.used')}
                </Typography>
              </Box>
            </Box>

            {/* Linear bar breakdown */}
            <Box sx={{ mt: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('summaryCards.yearlyProgress.committedLabel')}
                </Typography>
                <Typography variant="caption" fontWeight={700} color="text.primary">
                  {usedHours} / {vacationEstimateDec} hrs
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={progressPct}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: alpha(progressColor, 0.12),
                  '& .MuiLinearProgress-bar': { bgcolor: progressColor, borderRadius: 4 },
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75 }}>
                <Typography variant="caption" color="text.secondary">
                  0
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('summaryCards.yearlyProgress.decEstimate', { hours: vacationEstimateDec })}
                </Typography>
              </Box>
            </Box>

            <Chip
              label={t('summaryCards.yearlyProgress.remaining', { pct: remainingPct })}
              size="small"
              sx={{
                mt: 2,
                fontWeight: 600,
                bgcolor: alpha(progressColor, 0.1),
                color: progressColor,
              }}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
