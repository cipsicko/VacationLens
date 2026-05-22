import { useRef, useState } from 'react';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickerDay } from '@mui/x-date-pickers/PickerDay';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Popover,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WorkIcon from '@mui/icons-material/Work';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { useTranslation } from 'react-i18next';

dayjs.extend(isoWeek);

/* ── Dot indicator constants ─────────────────────────────────────────────── */
const DOT = { size: 5, gap: 3 };

/**
 * CompanyCalendar
 *
 * Props:
 *   fridayOffDays  {string[]}  ISO dates "YYYY-MM-DD" — shown with a blue dot.
 *   fixedClosures  {object[]}  [{ date: "YYYY-MM-DD", reason: string }] — red dot.
 */
export default function CompanyCalendar({ fridayOffDays = [], fixedClosures = [] }) {
  const theme = useTheme();
  const { t } = useTranslation();

  // Build fast lookup maps
  const fridaySet = new Set(fridayOffDays);
  const closureMap = new Map(fixedClosures.map((c) => [c.date, c.reason]));

  // Popover state
  const [popover, setPopover] = useState({ open: false, anchor: null, date: null });

  function handleDayClick(dayjsDate, event) {
    setPopover({ open: true, anchor: event.currentTarget, date: dayjsDate });
  }

  function handlePopoverClose() {
    setPopover((p) => ({ ...p, open: false }));
  }

  /* ── Classify the selected date ─────────────────────────────────────────── */
  function classifyDate(dayjsDate) {
    if (!dayjsDate) return null;
    const iso = dayjsDate.format('YYYY-MM-DD');
    const dow = dayjsDate.isoWeekday(); // 1=Mon … 7=Sun

    if (closureMap.has(iso))
      return { type: 'closure', label: t('calendar.dayType.closure'), reason: closureMap.get(iso) };
    if (fridaySet.has(iso))
      return { type: 'friday', label: t('calendar.dayType.friday'), reason: t('calendar.dayReason.friday') };
    if (dow === 6 || dow === 7)
      return { type: 'weekend', label: t('calendar.dayType.weekend'), reason: t('calendar.dayReason.weekend') };
    return { type: 'working', label: t('calendar.dayType.working'), reason: t('calendar.dayReason.working') };
  }

  const classification = classifyDate(popover.date);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'visible',
      }}
    >
      <CardContent sx={{ p: '0 !important' }}>
        {/* Card header */}
        <Box sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
          <Typography variant="overline" fontWeight={700} color="text.secondary">
            {t('calendar.title')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
            <Legend color={theme.palette.primary.main} label={t('calendar.legend.fridayOff')} />
            <Legend color={theme.palette.error.main} label={t('calendar.legend.closure')} />
          </Box>
        </Box>

        <Divider />

        {/* Calendar */}
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateCalendar
            readOnly
            showDaysOutsideCurrentMonth
            slots={{ day: CustomDay }}
            slotProps={{
              day: {
                fridaySet,
                closureMap,
                onDayClick: handleDayClick,
              },
            }}
            sx={{
              width: '100%',
              mx: 'auto',
              '& .MuiPickersCalendarHeader-root': {
                px: 1.5,
                mt: 0.5,
                mb: 0,
              },
              '& .MuiDayCalendar-header': {
                px: 1,
                justifyContent: 'space-around',
              },
              '& .MuiDayCalendar-weekContainer': {
                px: 1,
                justifyContent: 'space-around',
                mb: 0.25,
              },
              '& .MuiDayCalendar-monthContainer': {
                pb: 1,
              },
            }}
          />
        </LocalizationProvider>
      </CardContent>

      {/* Popover */}
      <Popover
        open={popover.open}
        anchorEl={popover.anchor}
        onClose={handlePopoverClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: theme.shadows[6],
              p: 2,
              minWidth: 220,
            },
          },
        }}
      >
        {classification && popover.date && (
          <DatePopoverContent
            date={popover.date}
            classification={classification}
            theme={theme}
          />
        )}
      </Popover>
    </Card>
  );
}

/* ── Custom Day renderer ─────────────────────────────────────────────────── */
function CustomDay({ fridaySet, closureMap, onDayClick, day, ...pickersDayProps }) {
  const theme = useTheme();
  const iso = day.format('YYYY-MM-DD');
  const isFridayOff = fridaySet.has(iso);
  const isClosure = closureMap.has(iso);
  const anchorRef = useRef(null);

  return (
    <Box
      ref={anchorRef}
      sx={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <PickerDay
        {...pickersDayProps}
        day={day}
        disableRipple={false}
        onClick={(e) => onDayClick(day, { currentTarget: anchorRef.current })}
        sx={{
          ...(isFridayOff && {
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            fontWeight: 700,
            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) },
          }),
          ...(isClosure && {
            bgcolor: alpha(theme.palette.error.main, 0.1),
            fontWeight: 700,
            color: theme.palette.error.dark,
            '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.2) },
          }),
        }}
      />
      {/* Dot indicators below the day number */}
      <Box
        sx={{ display: 'flex', gap: `${DOT.gap}px`, position: 'absolute', bottom: 1, height: DOT.size }}
      >
        {isFridayOff && <Dot color={theme.palette.primary.main} />}
        {isClosure && <Dot color={theme.palette.error.main} />}
      </Box>
    </Box>
  );
}

/* ── Popover content ─────────────────────────────────────────────────────── */
function DatePopoverContent({ date, classification, theme }) {
  const CONFIG = {
    working: {
      icon: <WorkIcon fontSize="small" sx={{ color: theme.palette.success.main }} />,
      chipColor: 'success',
    },
    friday: {
      icon: <BeachAccessIcon fontSize="small" sx={{ color: theme.palette.primary.main }} />,
      chipColor: 'primary',
    },
    closure: {
      icon: <EventBusyIcon fontSize="small" sx={{ color: theme.palette.error.main }} />,
      chipColor: 'error',
    },
    weekend: {
      icon: <CheckCircleIcon fontSize="small" sx={{ color: theme.palette.text.disabled }} />,
      chipColor: 'default',
    },
  };

  const { icon, chipColor } = CONFIG[classification.type];

  return (
    <Box>
      <Typography variant="subtitle2" fontWeight={700} color="text.primary" mb={0.5}>
        {date.format('dddd, MMMM D YYYY')}
      </Typography>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        {icon}
        <Chip label={classification.label} color={chipColor} size="small" sx={{ fontWeight: 600 }} />
      </Box>

      <Typography variant="body2" color="text.secondary">
        {classification.reason}
      </Typography>
    </Box>
  );
}

/* ── Tiny dot component ──────────────────────────────────────────────────── */
function Dot({ color }) {
  return (
    <Box
      sx={{
        width: DOT.size,
        height: DOT.size,
        borderRadius: '50%',
        bgcolor: color,
        flexShrink: 0,
      }}
    />
  );
}

/* ── Legend item ─────────────────────────────────────────────────────────── */
function Legend({ color, label }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}
