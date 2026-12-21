import React, { createContext, useContext, useEffect, useState } from 'react';
import shadesData from '../data/shades.json';
import type { Shade } from '../utils/matcher';

const STORAGE_KEY = 'shadematch_my_shade_id';
const ALL_SHADES = shadesData as Shade[];

interface MyShadeContextValue {
  myShade: Shade | null;
  saveMyShade: (shade: Shade) => void;
  clearMyShade: () => void;
}

const MyShadeContext = createContext<MyShadeContextValue>({
  myShade: null,
  saveMyShade: () => {},
  clearMyShade: () => {},
});

export function MyShadeProvider({ children }: { children: React.ReactNode }) {
  const [myShade, setMyShade] = useState<Shade | null>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_KEY);
      if (!savedId) return null;
      return ALL_SHADES.find((s) => s.id === savedId) ?? null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (myShade) {
        localStorage.setItem(STORAGE_KEY, myShade.id);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [myShade]);

  const saveMyShade = (shade: Shade) => setMyShade(shade);
  const clearMyShade = () => setMyShade(null);

  return (
    <MyShadeContext.Provider value={{ myShade, saveMyShade, clearMyShade }}>
      {children}
    </MyShadeContext.Provider>
  );
}

export function useMyShade() {
  return useContext(MyShadeContext);
}
