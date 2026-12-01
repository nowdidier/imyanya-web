import * as React from "react";

export const THEME_MODE_STORAGE_KEY = "imyanya-theme-mode-v1";

const ColorModeContext = React.createContext({
  mode: "light",
  isDark: false,
  setMode: () => {},
  toggleColorMode: () => {},
});

const normalizeMode = (value) => (value === "dark" ? "dark" : "light");

const readInitialMode = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    }
  } catch (e) {
    // ignore storage errors
  }
  return "light";
};

export const ColorModeProvider = ({ children }) => {
  const [mode, setModeState] = React.useState(readInitialMode);

  const setMode = React.useCallback((nextMode) => {
    const normalized = normalizeMode(nextMode);
    setModeState(normalized);
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(THEME_MODE_STORAGE_KEY, normalized);
      }
    } catch (e) {
      // ignore storage errors
    }
  }, []);

  const toggleColorMode = React.useCallback(() => {
    setMode(mode === "dark" ? "light" : "dark");
  }, [mode, setMode]);

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.dataset.theme = mode;
      root.classList.toggle("dark", mode === "dark");
      root.style.colorScheme = mode;
    }
  }, [mode]);

  const value = React.useMemo(
    () => ({
      mode,
      isDark: mode === "dark",
      setMode,
      toggleColorMode,
    }),
    [mode, setMode, toggleColorMode]
  );

  return (
    <ColorModeContext.Provider value={value}>
      {children}
    </ColorModeContext.Provider>
  );
};

export const useColorMode = () => React.useContext(ColorModeContext);

export default ColorModeContext;
