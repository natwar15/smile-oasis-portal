import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { translations, languages } from '../data/translations';

interface LanguageContextType {
  lang: string;
  setLang: (lang: string) => void;
  t: (key: string) => string;
  tArray: (key: string) => string[];
  tRaw: (key: string) => any;
  isRtl: boolean;
  currentLanguage: (typeof languages)[number];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * Navigates a nested object using dot notation, supporting both object keys and array indices
 * @param obj The object to navigate
 * @param path The dot-separated path (e.g., "questions.0.title" or "landing.privacyDetails")
 * @returns The value at the path, or undefined if not found
 */
function getValueByPath(obj: any, path: string): any {
  const segments = path.split('.');
  let current = obj;

  for (const segment of segments) {
    if (current === null || current === undefined) {
      return undefined;
    }

    // Try to parse as array index
    const arrayIndex = parseInt(segment, 10);
    if (!isNaN(arrayIndex) && Array.isArray(current)) {
      current = current[arrayIndex];
    } else {
      current = current[segment];
    }
  }

  return current;
}

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [lang, setLangState] = useState<string>('en');

  // Initialize language on mount
  useEffect(() => {
    // Try to get saved language from localStorage
    const savedLang = localStorage.getItem('smile-oasis-lang');
    if (savedLang && translations[savedLang as keyof typeof translations]) {
      setLangState(savedLang);
      applyLanguage(savedLang);
      return;
    }

    // Try to detect browser language
    const browserLang = navigator.language.split('-')[0]; // e.g., "en" from "en-US"
    if (translations[browserLang as keyof typeof translations]) {
      setLangState(browserLang);
      applyLanguage(browserLang);
      return;
    }

    // Fallback to English
    applyLanguage('en');
  }, []);

  const applyLanguage = (newLang: string) => {
    // Update document direction for RTL languages
    const isRtl = ['ar', 'fa', 'ku'].includes(newLang);
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  };

  const setLang = useCallback((newLang: string) => {
    // Validate language exists
    if (translations[newLang as keyof typeof translations]) {
      setLangState(newLang);
      localStorage.setItem('smile-oasis-lang', newLang);
      applyLanguage(newLang);
    }
  }, []);

  const t = useCallback(
    (key: string): string => {
      // Try to get value from current language
      const translationObj = translations[lang as keyof typeof translations];
      let value = getValueByPath(translationObj, key);

      if (value !== undefined && typeof value === 'string') {
        return value;
      }

      // Fallback to English if not found in current language
      if (lang !== 'en') {
        const enTranslationObj = translations.en;
        value = getValueByPath(enTranslationObj, key);

        if (value !== undefined && typeof value === 'string') {
          return value;
        }
      }

      // Final fallback: return the key itself
      return key;
    },
    [lang]
  );

  const tArray = useCallback(
    (key: string): string[] => {
      // Try to get value from current language
      const translationObj = translations[lang as keyof typeof translations];
      let value = getValueByPath(translationObj, key);

      if (value !== undefined && Array.isArray(value)) {
        return value as string[];
      }

      // Fallback to English if not found in current language
      if (lang !== 'en') {
        const enTranslationObj = translations.en;
        value = getValueByPath(enTranslationObj, key);

        if (value !== undefined && Array.isArray(value)) {
          return value as string[];
        }
      }

      // Return empty array as fallback
      return [];
    },
    [lang]
  );

  const tRaw = useCallback(
    (key: string): any => {
      const translationObj = translations[lang as keyof typeof translations];
      let value = getValueByPath(translationObj, key);
      if (value !== undefined) return value;
      if (lang !== 'en') {
        value = getValueByPath(translations.en, key);
        if (value !== undefined) return value;
      }
      return undefined;
    },
    [lang]
  );

  const isRtl = ['ar', 'fa', 'ku'].includes(lang);

  const currentLanguage = languages.find((l) => l.code === lang) || languages[0];

  const value: LanguageContextType = {
    lang,
    setLang,
    t,
    tArray,
    tRaw,
    isRtl,
    currentLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

/**
 * Hook to use the Language context
 * @returns The language context with lang, setLang, t, tArray, isRtl, and currentLanguage
 * @throws Error if used outside of LanguageProvider
 */
export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);

  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }

  return context;
};
