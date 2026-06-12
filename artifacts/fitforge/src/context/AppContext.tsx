import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { sb } from '../supabase';
import type { User } from '@supabase/supabase-js';

export interface FoodLogItem {
  n: string; cal: number; p: number; c: number; f: number; fi: number;
  vitC: number; vitD: number; ca: number; fe: number; k: number; s: string;
  qty: number; uid: number;
}

export interface Profile {
  name: string; age: string; weight: string; height: string;
  goalTag: string; injuryTags: string[];
}

export interface PplChecked {
  push: Record<string, boolean>;
  pull: Record<string, boolean>;
  legs: Record<string, boolean>;
}

type Screen = 'home' | 'profile' | 'gym' | 'diet' | 'recovery' | 'myths';

interface AppState {
  currentUser: User | null;
  isGuest: boolean;
  loading: boolean;
  screen: Screen;
  profile: Profile;
  foodLog: FoodLogItem[];
  pplChecked: PplChecked;
  targetCal: number;
  targetProtein: number;
  showWorkoutResetPrompt: boolean;
}

interface AppContextType extends AppState {
  setScreen: (s: Screen) => void;
  setProfile: (p: Partial<Profile>) => void;
  setFoodLog: (fl: FoodLogItem[]) => void;
  setPplChecked: (pc: PplChecked) => void;
  setTargetCal: (v: number) => void;
  setTargetProtein: (v: number) => void;
  setShowWorkoutResetPrompt: (v: boolean) => void;
  login: (email: string, password: string) => Promise<string | null>;
  signup: (email: string, password: string) => Promise<{error: string|null; confirm: boolean}>;
  logout: () => Promise<void>;
  loginAsGuest: () => void;
  saveUserData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const defaultProfile: Profile = {name:'', age:'', weight:'', height:'', goalTag:'', injuryTags:[]};
const defaultPpl: PplChecked = {push:{}, pull:{}, legs:{}};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [screen, setScreenState] = useState<Screen>('home');
  const [profile, setProfileState] = useState<Profile>(defaultProfile);
  const [foodLog, setFoodLog] = useState<FoodLogItem[]>([]);
  const [pplChecked, setPplChecked] = useState<PplChecked>(defaultPpl);
  const [targetCal, setTargetCal] = useState(2800);
  const [targetProtein, setTargetProtein] = useState(100);
  const [showWorkoutResetPrompt, setShowWorkoutResetPrompt] = useState(false);
  const userRef = useRef<User | null>(null);
  const isGuestRef = useRef(false);

  const buildSaveData = useCallback((
    prof: Profile, fl: FoodLogItem[], pc: PplChecked, tCal: number, tProt: number
  ) => ({
    profile: prof,
    foodLog: fl,
    foodLogDate: new Date().toDateString(),
    pplChecked: pc,
    targetCal: tCal,
    targetProtein: tProt,
    lastWorkoutDate: new Date().toDateString(),
    lastUpdated: new Date().toISOString()
  }), []);

  const saveUserData = useCallback(async () => {
    const user = userRef.current;
    const guest = isGuestRef.current;
    if (!user || guest) return;
    setProfileState(prof => {
      setFoodLog(fl => {
        setPplChecked(pc => {
          setTargetCal(tCal => {
            setTargetProtein(tProt => {
              const data = buildSaveData(prof, fl, pc, tCal, tProt);
              sb.from('user_profiles').upsert({ id: user.id, data, updated_at: new Date().toISOString() }).then(({ error }) => {
                if (error) console.error('Save error:', error.message);
              });
              return tProt;
            });
            return tCal;
          });
          return pc;
        });
        return fl;
      });
      return prof;
    });
  }, [buildSaveData]);

  const loadUserData = useCallback(async (user: User) => {
    const { data: row } = await sb.from('user_profiles').select('data').eq('id', user.id).single();
    if (!row) { setPplChecked(defaultPpl); setFoodLog([]); return; }
    const data = row.data as ReturnType<typeof buildSaveData>;
    const today = new Date().toDateString();
    setFoodLog(data.foodLogDate === today ? (data.foodLog || []) : []);
    if (data.lastWorkoutDate && data.lastWorkoutDate !== today) {
      setShowWorkoutResetPrompt(true);
    }
    setPplChecked(data.pplChecked || defaultPpl);
    if (data.targetCal) setTargetCal(data.targetCal);
    if (data.targetProtein) setTargetProtein(data.targetProtein);
    if (data.profile) setProfileState(data.profile);
  }, [buildSaveData]);

  useEffect(() => {
    sb.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        userRef.current = session.user;
        setCurrentUser(session.user);
        await loadUserData(session.user);
      }
      setLoading(false);
    });
    const { data: { subscription } } = sb.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        userRef.current = session.user;
        setCurrentUser(session.user);
        await loadUserData(session.user);
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        userRef.current = null;
        setCurrentUser(null);
        setIsGuest(false);
        isGuestRef.current = false;
        setLoading(false);
      }
    });
    return () => subscription.unsubscribe();
  }, [loadUserData]);

  useEffect(() => {
    userRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    isGuestRef.current = isGuest;
  }, [isGuest]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && userRef.current && !isGuestRef.current) saveUserData();
    };
    const handleUnload = () => {
      if (userRef.current && !isGuestRef.current) saveUserData();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleUnload);
    const interval = setInterval(() => {
      if (userRef.current && !isGuestRef.current) saveUserData();
    }, 30000);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleUnload);
      clearInterval(interval);
    };
  }, [saveUserData]);

  const login = async (email: string, password: string): Promise<string | null> => {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const signup = async (email: string, password: string): Promise<{error: string|null; confirm: boolean}> => {
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) return { error: error.message, confirm: false };
    if (data.user && !data.session) return { error: null, confirm: true };
    return { error: null, confirm: false };
  };

  const logout = async () => {
    if (isGuest) {
      setCurrentUser(null);
      setIsGuest(false);
      isGuestRef.current = false;
      setFoodLog([]);
      setPplChecked(defaultPpl);
      setProfileState(defaultProfile);
      return;
    }
    await saveUserData();
    await sb.auth.signOut();
    setFoodLog([]);
    setPplChecked(defaultPpl);
    setProfileState(defaultProfile);
  };

  const loginAsGuest = () => {
    setCurrentUser({ email: 'Guest', id: 'guest_' + Date.now() } as User);
    setIsGuest(true);
    isGuestRef.current = true;
    setPplChecked(defaultPpl);
    setFoodLog([]);
    setLoading(false);
  };

  const setScreen = (s: Screen) => {
    setScreenState(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setProfile = (p: Partial<Profile>) => {
    setProfileState(prev => ({ ...prev, ...p }));
  };

  return (
    <AppContext.Provider value={{
      currentUser, isGuest, loading, screen, profile, foodLog, pplChecked,
      targetCal, targetProtein, showWorkoutResetPrompt,
      setScreen, setProfile, setFoodLog, setPplChecked, setTargetCal, setTargetProtein,
      setShowWorkoutResetPrompt, login, signup, logout, loginAsGuest, saveUserData
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
