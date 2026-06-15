import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, User } from '../types';
import { loadCurrentUser, loadState, saveCurrentUser, saveState } from './store';

interface AppContextValue {
  state: AppState;
  currentUser: User | null;
  toast: string | null;
  setToast: (message: string | null) => void;
  login: (user: User) => void;
  logout: () => void;
  updateState: (producer: (draft: AppState) => void, message?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [currentUser, setCurrentUser] = useState<User | null>(() => loadCurrentUser());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    saveCurrentUser(currentUser);
  }, [currentUser]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      currentUser,
      toast,
      setToast,
      login: (user) => {
        setCurrentUser(user);
        saveCurrentUser(user);
      },
      logout: () => {
        setCurrentUser(null);
        saveCurrentUser(null);
      },
      updateState: (producer, message) => {
        const next = structuredClone(state);
        producer(next);
        saveState(next);
        setState(next);
        if (message) setToast(message);
      }
    }),
    [state, currentUser, toast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
