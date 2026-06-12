import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('focusflow-theme') || 'theme-nightowl';
  });

  useEffect(() => {
    // Remove all possible theme classes
    document.body.classList.remove('theme-minimal', 'theme-nightowl', 'theme-gamer', 'theme-exam');
    // Add current theme
    document.body.classList.add(theme);
    localStorage.setItem('focusflow-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
