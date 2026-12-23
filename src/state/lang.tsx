import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { LANGS, type Lang } from '@/core';

const KEY = 'kasauti.lang';
const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v && (LANGS as readonly string[]).includes(v)) setLangState(v as Lang);
      })
      .catch(() => {});
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(KEY, l).catch(() => {});
  };

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>;
}

export const useLang = () => useContext(LangContext);
