import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      light: '#4f83cc',
      main: '#1565c0',   // deep blue
      dark: '#003c8f',
      contrastText: '#ffffff',
    },
    secondary: {
      light: '#ffca28',
      main: '#ffb300',   // amber
      dark: '#c67c00',
      contrastText: '#1a1a1a',
    },
    warning: {
      main: '#ffb300',   // amber reused for warnings
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff',
    },
    text: {
      primary: '#1a2a3a',
      secondary: '#4a5f75',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 700,
      letterSpacing: '0.04em',
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: '0 2px 8px rgba(21,101,192,0.18)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(21,101,192,0.07)',
        },
      },
    },
  },
});

export default theme;
