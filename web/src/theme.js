import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#c9a56d",
      contrastText: "#17191c"
    },
    secondary: {
      main: "#b7b2aa"
    },
    error: {
      main: "#cb735e"
    },
    background: {
      default: "#101214",
      paper: "#191b1e"
    },
    text: {
      primary: "#f3ead8",
      secondary: "#b7b2aa"
    },
    divider: "rgba(201, 165, 109, 0.2)"
  },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", sans-serif',
    button: {
      fontWeight: 600,
      textTransform: "none"
    }
  },
  shape: {
    borderRadius: 6
  },
  components: {
    MuiAccordion: {
      styleOverrides: {
        root: {
          color: "#f3ead8",
          backgroundColor: "#191b1e",
          border: "1px solid rgba(201, 165, 109, 0.2)",
          borderRadius: "6px !important",
          boxShadow: "none",
          "&::before": {
            display: "none"
          },
          "& + &": {
            marginTop: 8
          }
        }
      }
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          minHeight: 46,
          padding: "0 12px",
          "&.Mui-expanded": {
            minHeight: 46
          }
        },
        content: {
          margin: "10px 0",
          fontWeight: 600,
          "&.Mui-expanded": {
            margin: "10px 0"
          }
        },
        expandIconWrapper: {
          color: "#c9a56d"
        }
      }
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: 12,
          borderTop: "1px solid rgba(201, 165, 109, 0.14)"
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          transition: "background-color 120ms ease, border-color 120ms ease"
        },
        containedPrimary: {
          color: "#17191c",
          "&:hover": {
            backgroundColor: "#d8b77f"
          }
        },
        outlined: {
          borderColor: "rgba(201, 165, 109, 0.45)"
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#121416",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(201, 165, 109, 0.3)"
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(201, 165, 109, 0.7)"
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#c9a56d"
          }
        }
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#b7b2aa",
          "&.Mui-focused": {
            color: "#c9a56d"
          }
        }
      }
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: "#8d7958",
          "&.Mui-checked": {
            color: "#c9a56d"
          }
        }
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          border: "1px solid rgba(201, 165, 109, 0.25)",
          backgroundImage: "none"
        }
      }
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          border: "1px solid rgba(201, 165, 109, 0.35)",
          backgroundColor: "#191b1e",
          color: "#f3ead8"
        },
        arrow: {
          color: "#191b1e"
        }
      }
    }
  }
});

export default theme;
