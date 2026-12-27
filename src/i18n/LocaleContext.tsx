import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { AppLanguage } from './types';
import { getLoadedLocalePack, loadLocale } from './localeLoader';

interface LocaleContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  isLocaleLoading: boolean;
  /** Incrementa quando um pacote lazy termina de carregar, garantindo re-render imediato. */
  localeVersion: number;
}

const LocaleContext = createContext<LocaleContextValue>({
  language: 'pt-BR',
  setLanguage: () => undefined,
  isLocaleLoading: false,
  localeVersion: 0
});

interface LocaleProviderProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  children: React.ReactNode;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({
  language,
  onChangeLanguage,
  children
}) => {
  const [isLocaleLoading, setIsLocaleLoading] = useState(
    () => language !== 'pt-BR' && !getLoadedLocalePack(language)
  );
  const [localeVersion, setLocaleVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (language === 'pt-BR' || getLoadedLocalePack(language)) {
      void loadLocale(language); // Garante document.documentElement.lang atualizado
      setIsLocaleLoading(false);
      return;
    }

    setIsLocaleLoading(true);
    void loadLocale(language).then(() => {
      if (cancelled) return;
      setIsLocaleLoading(false);
      setLocaleVersion((v) => v + 1);
    });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      language,
      setLanguage: onChangeLanguage,
      isLocaleLoading,
      localeVersion
    }),
    [language, onChangeLanguage, isLocaleLoading, localeVersion]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
