import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './config/queryClient';
import { router } from './app/routes';
import { useThemeStore } from './shared/store/themeStore';

export const App: React.FC = () => {
  const { themeSetting, setThemeSetting } = useThemeStore();

  useEffect(() => {
    const updateTheme = () => {
      const isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = themeSetting === 'system' && isDarkSystem;

      if (shouldBeDark) {
        document.documentElement.classList.add('dark-theme');
      } else {
        document.documentElement.classList.remove('dark-theme');
      }
    };

    updateTheme();

    if (themeSetting === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', updateTheme);
      return () => mediaQuery.removeEventListener('change', updateTheme);
    }
  }, [themeSetting]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Global Application Shell Header */}
      <header className="header">
        <div className="container header-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <a href="/" className="logo">
              <span className="logo-dot"></span>
              <span className="logo-text">Snyco</span>
            </a>
            <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Flight Automation
            </div>
          </div>

          {/* Theme Toggle Component */}
          <div className="theme-toggle-container">
            <button
              type="button"
              className={`theme-toggle-btn ${themeSetting === 'light' ? 'active' : ''}`}
              onClick={() => setThemeSetting('light')}
            >
              Light
            </button>
            <button
              type="button"
              className={`theme-toggle-btn ${themeSetting === 'system' ? 'active' : ''}`}
              onClick={() => setThemeSetting('system')}
            >
              System
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Router View */}
      <RouterProvider router={router} />

      {/* Global Application Shell Footer */}
      <footer className="footer">
        <div className="container">
          &copy; {new Date().getFullYear()} Snyco Flight Automation. All rights reserved.
        </div>
      </footer>
    </QueryClientProvider>
  );
};

export default App;
