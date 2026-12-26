import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const KEY = 'kasauti.onboarded.v1';

interface Onboard {
  /** False until the saved flag has been read. */
  ready: boolean;
  onboarded: boolean;
  finish: () => void;
}

const OnboardContext = createContext<Onboard>({ ready: true, onboarded: true, finish: () => {} });

/** Remembers whether the welcome screen has been seen on this phone. */
export function OnboardProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setOnboarded(v === '1'))
      .catch(() => setOnboarded(true)) // storage broken: don't trap people on the welcome screen
      .finally(() => setReady(true));
  }, []);

  const finish = () => {
    setOnboarded(true);
    AsyncStorage.setItem(KEY, '1').catch(() => {});
  };

  return <OnboardContext value={{ ready, onboarded, finish }}>{children}</OnboardContext>;
}

export const useOnboard = () => useContext(OnboardContext);
