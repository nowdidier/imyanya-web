export const buildPaletteColors = (mode = "light") => {
  const isDark = mode === "dark";

  return {
    primary: {
      main: isDark ? "#a78bfa" : "#441da0",
      light: isDark ? "#c4b5fd" : "#6b45c9",
      dark: isDark ? "#7c3aed" : "#2f1578",
      contrastText: isDark ? "#0f172a" : "#ffffff",
      background: isDark ? "rgba(167, 139, 250, 0.14)" : "rgba(68, 29, 160, 0.06)",
      gradient: "linear-gradient(45deg, #441da0 30%, #6b45c9 90%)",
    },
    secondary: {
      main: "#ff9800",
      light: "#ffb74d",
      dark: "#f57c00",
      contrastText: "#1f1235",
      background: isDark ? "rgba(255, 152, 0, 0.14)" : "#fffaf5",
      backgroundHover: isDark ? "rgba(255, 152, 0, 0.22)" : "#fff5e6",
      gradient: "linear-gradient(45deg, #ff9800 30%, #ffb74d 90%)",
    },
    hot: {
      main: isDark ? "#ff6b6b" : "#ff3b3b",
      light: "#ff8787",
      dark: "#cc2f2f",
      background: isDark ? "rgba(255, 107, 107, 0.16)" : "rgba(255, 59, 59, 0.1)",
      contrastText: "#ffffff",
    },
    success: {
      main: isDark ? "#4ade80" : "#2e7d32",
      light: "#86efac",
      dark: "#1b5e20",
      background: isDark ? "rgba(74, 222, 128, 0.14)" : "rgba(46, 125, 50, 0.06)",
    },
    error: {
      main: isDark ? "#f87171" : "#d32f2f",
      light: "#fca5a5",
      dark: "#c62828",
      background: isDark ? "rgba(248, 113, 113, 0.14)" : "rgba(211, 47, 47, 0.08)",
    },
    warning: {
      main: "#fca34d",
      light: "#fdb872",
      dark: "#f88c1a",
    },
    info: {
      main: isDark ? "#38bdf8" : "#0288d1",
      light: "#7dd3fc",
      dark: "#01579b",
      background: isDark ? "rgba(56, 189, 248, 0.14)" : "rgba(2, 136, 209, 0.06)",
    },
    grey: isDark
      ? {
          50: "#161f32",
          100: "#1e293b",
          200: "#283548",
          300: "#334155",
          400: "#475569",
          500: "#64748b",
          600: "#94a3b8",
          700: "#cbd5e1",
          800: "#e2e8f0",
          900: "#f8fafc",
        }
      : {
          50: "#f8f9fa",
          100: "#f0f1f5",
          200: "#e9ecef",
          300: "#dee2e6",
          400: "#ced4da",
          500: "#adb5bd",
          600: "#6c757d",
          700: "#495057",
          800: "#343a40",
          900: "#212529",
        },
    search: {
      highlight: isDark ? "#c4b5fd" : "#441da0",
      background: isDark ? "rgba(167, 139, 250, 0.12)" : "rgba(68, 29, 160, 0.05)",
      text: isDark ? "#f1f5f9" : "#212529",
    },
    text: {
      primary: isDark ? "#f1f5f9" : "#212529",
      secondary: isDark ? "#94a3b8" : "#6c757d",
      disabled: isDark ? "#64748b" : "#adb5bd",
      placeholder: isDark ? "#64748b" : "#9e9e9e",
      italic: {
        color: isDark ? "#94a3b8" : "#9e9e9e",
        fontSize: "0.813rem",
      },
    },
    card: {
      border: isDark ? "rgba(148, 163, 184, 0.18)" : "#e9ecef",
      background: isDark ? "#121826" : "#ffffff",
      hover: isDark ? "rgba(167, 139, 250, 0.08)" : "rgba(68, 29, 160, 0.02)",
    },
    surface: {
      subtle: isDark ? "#182235" : "#f8fafc",
      elevated: isDark ? "#1b253b" : "#ffffff",
      tintBlue: isDark ? "rgba(56, 189, 248, 0.1)" : "#f8fbff",
      tintPurple: isDark ? "rgba(139, 92, 246, 0.12)" : "#f6f1ff",
    },
    feedback: {
      button: {
        background: "rgba(255, 152, 0, 0.95)",
        hover: "rgba(255, 152, 0, 1)",
        shadow: "rgba(255, 152, 0, 0.3)",
        gradient: "linear-gradient(45deg, #ff9800 30%, #ffb74d 90%)",
      },
      dialog: {
        background: isDark ? "#121826" : "#ffffff",
        border: "rgba(255, 152, 0, 0.25)",
      },
    },
    sidebar: {
      background: isDark ? "#121826" : "#ffffff",
      hoverBg: isDark ? "rgba(167, 139, 250, 0.08)" : "rgba(68, 29, 160, 0.04)",
      activeBg: isDark ? "rgba(167, 139, 250, 0.16)" : "rgba(68, 29, 160, 0.08)",
      activeText: isDark ? "#c4b5fd" : "#441da0",
      text: isDark ? "#94a3b8" : "#64748b",
      divider: isDark ? "rgba(148, 163, 184, 0.15)" : "#f1f5f9",
      width: 280,
    },
  };
};

const customShadowsFor = (isDark) => ({
  mini: isDark ? "0 1px 2px rgba(0,0,0,0.4)" : "0 1px 2px rgba(0,0,0,0.1)",
  small: isDark ? "0 2px 10px rgba(0,0,0,0.45)" : "0 2px 8px rgba(0,0,0,0.1)",
  medium: isDark
    ? "0 4px 18px rgba(0, 0, 0, 0.55)"
    : "0 4px 16px rgba(187, 0, 255, 0.15)",
  large: isDark
    ? "0 8px 32px rgba(0, 0, 0, 0.65)"
    : "0 8px 30px rgba(68, 29, 160, 0.12)",
  glow: isDark
    ? "0 0 0 1px rgba(167, 139, 250, 0.22), 0 14px 40px -10px rgba(0, 0, 0, 0.7)"
    : "0 0 0 1px rgba(109, 40, 217, 0.14), 0 12px 40px -8px rgba(109, 40, 217, 0.35)",
  card: isDark
    ? "0 4px 22px -4px rgba(0, 0, 0, 0.55)"
    : "0 4px 20px -4px rgba(68, 29, 160, 0.1)",
  info: isDark ? "0 2px 20px rgba(0, 0, 0, 0.45)" : "0 2px 20px rgba(0, 0, 0, 0.05)",
  feedback: "0 8px 20px rgba(255, 152, 0, 0.25)",
  sidebar: isDark ? "0px 2px 20px rgba(0, 0, 0, 0.5)" : "0px 2px 20px rgba(0, 0, 0, 0.05)",
  selectFocus: isDark
    ? "0 0 0 3px rgba(167, 139, 250, 0.28)"
    : "0 0 0 3px rgba(107, 69, 201, 0.25)",
});

export const buildThemeOptions = (inputMode = "light") => {
  const mode = inputMode === "dark" ? "dark" : "light";
  const isDark = mode === "dark";
  const colors = buildPaletteColors(mode);
  const customShadows = customShadowsFor(isDark);

  return {
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1300,
        xl: 1500,
      },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? "#0b0f19" : "#f8f9fa",
            backgroundImage: isDark
              ? "radial-gradient(1200px 600px at 100% -10%, rgba(124, 58, 237, 0.14), transparent 60%), radial-gradient(1000px 500px at -10% 30%, rgba(255, 152, 0, 0.08), transparent 55%)"
              : "radial-gradient(1200px 600px at 100% -10%, rgba(107, 69, 201, 0.07), transparent 60%), radial-gradient(1000px 500px at -10% 30%, rgba(255, 152, 0, 0.05), transparent 55%)",
            color: colors.text.primary,
            scrollbarColor: `${colors.primary.main} ${colors.grey[200]}`,
            "&::-webkit-scrollbar, & *::-webkit-scrollbar": {
              width: "6px",
              height: "6px",
              backgroundColor: colors.grey[200],
            },
            "&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb": {
              borderRadius: "10px",
              backgroundColor: colors.primary.main,
              minHeight: 24,
              border: `2px solid ${colors.grey[200]}`,
            },
            "&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover": {
              backgroundColor: colors.primary.dark,
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            borderRadius: "12px",
            fontWeight: 600,
            boxShadow: "none",
            transition:
              "transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease",
            "&:hover": {
              boxShadow: "none",
            },
            "&.MuiButton-contained": {
              boxShadow: isDark
                ? "0 4px 14px -4px rgba(0, 0, 0, 0.5)"
                : "0 4px 14px -4px rgba(68, 29, 160, 0.35)",
              "&:hover": {
                transform: "translateY(-1px)",
                boxShadow: isDark
                  ? "0 8px 20px -6px rgba(0, 0, 0, 0.65)"
                  : "0 8px 20px -6px rgba(68, 29, 160, 0.45)",
              },
            },
            "&.MuiButton-containedPrimary": {
              backgroundImage:
                "linear-gradient(135deg, #441da0 0%, #6d28d9 60%, #8b5cf6 100%)",
              backgroundColor: "transparent",
              color: "#ffffff",
              boxShadow: "0 6px 18px -6px rgba(109, 40, 217, 0.55)",
              "&:hover": {
                backgroundImage:
                  "linear-gradient(135deg, #3a1890 0%, #5f21c4 60%, #7c3aed 100%)",
                backgroundColor: "transparent",
                transform: "translateY(-1px)",
                boxShadow: "0 10px 26px -8px rgba(109, 40, 217, 0.6)",
              },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: "999px",
            padding: "3px 0",
            height: "auto",
            fontWeight: 500,
            "&.MuiChip-outlined": {
              borderWidth: "1.5px",
            },
            "&.MuiChip-filled": {
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.08)",
            },
          },
          label: {
            fontSize: "0.875rem",
            fontWeight: 400,
          },
          icon: {
            marginLeft: "8px",
            marginRight: "-4px",
          },
          deleteIcon: {
            marginRight: "8px",
            marginLeft: "-4px",
            "&:hover": {
              opacity: 0.8,
            },
          },
          colorPrimary: {
            "&.MuiChip-filled": {
              backgroundColor: isDark ? "#7c3aed" : colors.primary.light,
              color: "#ffffff",
            },
            "&.MuiChip-outlined": {
              borderColor: colors.primary.main,
              color: colors.primary.main,
            },
          },
          colorSecondary: {
            "&.MuiChip-filled": {
              backgroundColor: colors.secondary.light,
              color: colors.secondary.contrastText,
            },
            "&.MuiChip-outlined": {
              borderColor: colors.secondary.main,
              color: colors.secondary.main,
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: "16px",
            backgroundColor: isDark ? "#121826" : "#ffffff",
            backgroundImage: "none",
            border: isDark
              ? "1px solid rgba(148, 163, 184, 0.18)"
              : "1px solid rgba(68, 29, 160, 0.06)",
            boxShadow: isDark
              ? "0 2px 12px rgba(0, 0, 0, 0.38)"
              : "0 1px 3px rgba(31, 38, 135, 0.04), 0 8px 24px -8px rgba(68, 29, 160, 0.10)",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: isDark
                ? "0 12px 32px -10px rgba(0, 0, 0, 0.65)"
                : "0 2px 6px rgba(31, 38, 135, 0.06), 0 16px 40px -12px rgba(68, 29, 160, 0.18)",
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: "16px",
            backgroundImage: "none",
          },
        },
      },
      MuiPagination: {
        styleOverrides: {
          root: {
            "& .MuiPaginationItem-root": {
              borderRadius: "12px",
              fontWeight: 600,
            },
            "& .MuiPaginationItem-root.Mui-selected": {
              backgroundImage:
                "linear-gradient(135deg, #441da0 0%, #6d28d9 100%)",
              color: "#fff",
              border: "none",
              boxShadow: "0 4px 12px -4px rgba(109, 40, 217, 0.5)",
              "&:hover": {
                backgroundImage:
                  "linear-gradient(135deg, #3a1890 0%, #5f21c4 100%)",
              },
            },
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            borderCollapse: "separate",
            borderSpacing: 0,
            borderRadius: "10px",
            overflow: "hidden",
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: "10px",
            overflow: "hidden",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${colors.grey[200]}`,
            padding: "12px 16px",
          },
          head: {
            fontWeight: 600,
            backgroundColor: colors.grey[50],
            borderBottom: `1.5px solid ${colors.grey[200]}`,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&:last-child td": {
              borderBottom: 0,
            },
            "&:hover": {
              backgroundColor: colors.grey[50],
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            borderRadius: 0,
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "#121826" : "#fff",
            padding: "8px",
            borderRadius: "12px",
            "& .MuiTabs-indicator": {
              display: "none",
            },
          },
          scrollButtons: {
            "&.Mui-disabled": {
              opacity: 0.3,
            },
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: "48px",
            padding: "12px 16px",
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 500,
            fontSize: "0.875rem",
            color: colors.text.secondary,
            "&:hover": {
              backgroundColor: colors.grey[50],
              color: colors.primary.main,
            },
            "&.Mui-selected": {
              backgroundColor: colors.primary.background,
              color: colors.primary.main,
              fontWeight: 600,
            },
            "& .MuiSvgIcon-root": {
              fontSize: "1.25rem",
              marginRight: "8px",
            },
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: colors.card.border,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            "&.Mui-focused": {
              boxShadow: `${customShadows.selectFocus} !important`,
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: `${colors.primary.main} !important`,
                borderWidth: "1.5px",
              },
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              padding: "4px 8px",
            },
          },
          paper: {
            boxShadow: isDark
              ? "0 8px 28px rgba(0, 0, 0, 0.65)"
              : "0 4px 20px rgba(0, 0, 0, 0.1)",
            borderRadius: "8px",
            marginTop: "4px",
          },
          option: {
            padding: "8px 12px",
            "&:hover": {
              backgroundColor: colors.primary.background,
            },
            '&[aria-selected="true"]': {
              backgroundColor: colors.primary.background,
              fontWeight: 500,
            },
          },
          endAdornment: {
            color: colors.primary.main,
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            boxShadow: customShadows.small,
            "&:hover": {
              boxShadow: customShadows.medium,
            },
          },
          sizeSmall: {
            width: 36,
            height: 36,
          },
        },
      },
    },

    palette: {
      mode,
      primary: colors.primary,
      secondary: colors.secondary,
      hot: colors.hot,
      success: colors.success,
      error: colors.error,
      warning: colors.warning,
      info: colors.info,
      grey: colors.grey,
      text: colors.text,
      background: {
        default: isDark ? "#0b0f19" : "#f8f9fa",
        paper: isDark ? "#121826" : "#ffffff",
      },
      divider: isDark ? "rgba(148, 163, 184, 0.18)" : "#e9ecef",
      search: colors.search,
      surface: colors.surface,
      feedback: colors.feedback,
    },

    customShadows,

    shadows: [
      "none",
      "0px 1px 2px rgba(0, 0, 0, 0.05)",
      "0px 1px 3px rgba(0, 0, 0, 0.1), 0px 1px 2px rgba(0, 0, 0, 0.06)",
      "0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -1px rgba(0, 0, 0, 0.06)",
      "0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -2px rgba(0, 0, 0, 0.05)",
      "0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 10px 10px -5px rgba(0, 0, 0, 0.04)",
      "0px 2px 4px rgba(0, 0, 0, 0.05), 0px 1px 16px rgba(0, 0, 0, 0.03)",
      "0px 1px 3px rgba(0, 0, 0, 0.08)",
      "0px 2px 4px rgba(0, 0, 0, 0.12)",
      "0px 3px 5px rgba(0, 0, 0, 0.14)",
      "0px 4px 6px rgba(0, 0, 0, 0.16)",
      "0px 5px 7px rgba(0, 0, 0, 0.18)",
      "0px 6px 8px rgba(0, 0, 0, 0.20)",
      "0px 7px 9px rgba(0, 0, 0, 0.22)",
      "0px 8px 10px rgba(0, 0, 0, 0.24)",
      "0px 9px 11px rgba(0, 0, 0, 0.26)",
      "0px 10px 12px rgba(0, 0, 0, 0.28)",
      "0px 11px 13px rgba(0, 0, 0, 0.30)",
      "0px 12px 14px rgba(0, 0, 0, 0.32)",
      "0px 13px 15px rgba(0, 0, 0, 0.34)",
      "0px 14px 16px rgba(0, 0, 0, 0.36)",
      "0px 15px 17px rgba(0, 0, 0, 0.38)",
      "0px 16px 18px rgba(0, 0, 0, 0.40)",
      "0px 17px 19px rgba(0, 0, 0, 0.42)",
      "0px 18px 20px rgba(0, 0, 0, 0.44)",
      "0px 19px 21px rgba(0, 0, 0, 0.46)",
      "0px 20px 22px rgba(0, 0, 0, 0.48)",
      "0px 21px 23px rgba(0, 0, 0, 0.50)",
      "0px 22px 24px rgba(0, 0, 0, 0.52)",
      "0px 23px 25px rgba(0, 0, 0, 0.54)",
    ],

    typography: {
      fontFamily: [
        "Inter",
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "Roboto",
        '"Helvetica Neue"',
        "Arial",
        "sans-serif",
      ].join(","),
      h1: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "2.75rem",
        fontWeight: 800,
        lineHeight: 1.15,
        letterSpacing: "-0.025em",
      },
      h2: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "2.125rem",
        fontWeight: 800,
        lineHeight: 1.2,
        letterSpacing: "-0.02em",
      },
      h3: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "1.75rem",
        fontWeight: 700,
        lineHeight: 1.25,
        letterSpacing: "-0.015em",
      },
      h4: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "1.5rem",
        fontWeight: 700,
        lineHeight: 1.3,
        letterSpacing: "-0.01em",
      },
      h5: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "1.25rem",
        fontWeight: 700,
        lineHeight: 1.35,
        letterSpacing: "-0.01em",
      },
      h6: {
        fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
        fontSize: "1.125rem",
        fontWeight: 700,
        lineHeight: 1.4,
        letterSpacing: "-0.01em",
      },
      subtitle1: {
        fontSize: "1rem",
        fontWeight: 500,
        lineHeight: 1.5,
      },
      subtitle2: {
        fontSize: "0.875rem",
        fontWeight: 500,
        lineHeight: 1.5,
      },
      body1: {
        fontSize: "1rem",
        lineHeight: 1.5,
      },
      body2: {
        fontSize: "0.875rem",
        lineHeight: 1.5,
      },
      button: {
        fontSize: "0.875rem",
        fontWeight: 600,
        textTransform: "none",
      },
      caption: {
        fontSize: "0.75rem",
        lineHeight: 1.5,
      },
    },

    shape: {
      borderRadius: 10,
    },

    zIndex: {
      card: 0,
    },

    props: {
      MuiTooltip: {
        arrow: true,
      },
      MuiAppBar: {
        color: "inherit",
      },
    },

    overrides: {
      MuiAppBar: {
        colorInherit: {
          backgroundColor: "#689f38",
          color: "#fff",
        },
      },
    },
  };
};

const defaultTheme = buildThemeOptions("light");

export default defaultTheme;
