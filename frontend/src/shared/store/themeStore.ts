import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ThemeSetting = 'light' | 'system';

interface ThemeStore {
  themeSetting: ThemeSetting;
  setThemeSetting: (setting: ThemeSetting) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      themeSetting: 'light', // Light is the default experience

      setThemeSetting: (themeSetting) => set({ themeSetting }),
    }),
    {
      name: 'snyco-theme-setting',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
