import * as React from "react";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  normalizeLanguage,
  translate,
} from "../locales/translations";

const LanguageContext = React.createContext({
  lang: DEFAULT_LANGUAGE,
  setLang: () => {},
  t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars),
  languages: SUPPORTED_LANGUAGES,
});

const readInitialLanguage = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved) return normalizeLanguage(saved);
    }
  } catch (e) {
    // ignore storage errors
  }
  return DEFAULT_LANGUAGE;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = React.useState(readInitialLanguage);

  const setLang = React.useCallback((nextLang) => {
    const normalized = normalizeLanguage(nextLang);
    setLangState(normalized);
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
      }
    } catch (e) {
      // ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dataset.lang = lang;
    }
  }, [lang]);

  const t = React.useCallback(
    (key, vars) => translate(lang, key, vars),
    [lang]
  );

  const value = React.useMemo(
    () => ({
      lang,
      setLang,
      t,
      languages: SUPPORTED_LANGUAGES,
    }),
    [lang, setLang, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => React.useContext(LanguageContext);

export default LanguageContext;
