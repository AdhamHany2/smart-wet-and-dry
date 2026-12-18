import { createTheme, type Direction } from '@mui/material/styles';

export const DESIGN_TOKENS = {
  obsidian: '#090a0d',
  graphite: '#111318',
  recessed: '#171a21',
  hairline: '#262a34',
  chalk: '#f1f3f5',
  ash: '#8b92a1',
  verdigris: '#1f9d8b',
  verdigrisLight: '#2bb5a0',
  steelWet: '#4b8bbe',
  stoneDry: '#c4c9d4',
  ochreWarn: '#ca8a04',
  brickAlert: '#dc2626',
  monoFont: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  sansFont: '"IBM Plex Sans Arabic", system-ui, -apple-system, "Segoe UI", sans-serif',
} as const;

export function createDashboardTheme(direction: Direction) {
  return createTheme({
    direction,
    palette: {
      mode: 'dark',
      primary: {
        main: DESIGN_TOKENS.verdigris,
        light: DESIGN_TOKENS.verdigrisLight,
        dark: '#167a6c',
        contrastText: '#f1f3f5',
      },
      secondary: {
        main: DESIGN_TOKENS.steelWet,
        light: '#6ea7d6',
        dark: '#356c99',
      },
      success: {
        main: DESIGN_TOKENS.verdigris,
        light: DESIGN_TOKENS.verdigrisLight,
        dark: '#167a6c',
      },
      warning: {
        main: DESIGN_TOKENS.ochreWarn,
        light: '#eab308',
        dark: '#a16207',
      },
      error: {
        main: DESIGN_TOKENS.brickAlert,
        light: '#ef4444',
        dark: '#b91c1c',
      },
      background: {
        default: DESIGN_TOKENS.obsidian,
        paper: DESIGN_TOKENS.graphite,
      },
      text: {
        primary: DESIGN_TOKENS.chalk,
        secondary: DESIGN_TOKENS.ash,
      },
      divider: DESIGN_TOKENS.hairline,
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily: DESIGN_TOKENS.sansFont,
      h1: { fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontWeight: 700, letterSpacing: '-0.015em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      body1: { fontSize: '1rem', lineHeight: 1.6 },
      body2: { fontSize: '0.875rem', lineHeight: 1.55 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            backgroundColor: DESIGN_TOKENS.obsidian,
          },
          body: {
            backgroundColor: DESIGN_TOKENS.obsidian,
            color: DESIGN_TOKENS.chalk,
            minHeight: '100dvh',
            overflowX: 'hidden',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: DESIGN_TOKENS.graphite,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
            boxShadow: '0 8px 24px rgba(9, 10, 13, 0.45)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            minHeight: 44,
            borderRadius: 8,
            padding: '8px 16px',
            boxShadow: 'none',
            transition: 'transform 0.12s ease, background-color 0.16s ease, border-color 0.16s ease',
            '&:hover': {
              boxShadow: 'none',
            },
            '&:active': {
              transform: 'translateY(1px) scale(0.99)',
            },
            '&:focus-visible': {
              outline: `2px solid ${DESIGN_TOKENS.verdigris}`,
              outlineOffset: 2,
            },
          },
          sizeSmall: {
            minHeight: 44,
            padding: '6px 14px',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 44,
            borderRadius: 8,
            '&:focus-visible': {
              outline: `2px solid ${DESIGN_TOKENS.verdigris}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            minHeight: 44,
            borderColor: DESIGN_TOKENS.hairline,
            '&:focus-visible': {
              outline: `2px solid ${DESIGN_TOKENS.verdigris}`,
              outlineOffset: 2,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 6,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: DESIGN_TOKENS.graphite,
            borderRadius: 12,
            border: `1px solid ${DESIGN_TOKENS.hairline}`,
          },
        },
      },
    },
  });
}
