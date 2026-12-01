import React, { createContext, useContext, useState, useEffect } from 'react';
import { vscDarkPlus, dracula, atomDark, ghcolors } from 'react-syntax-highlighter/dist/esm/styles/prism';

const SettingsContext = createContext();

export const themes = {
  'VS Code Dark': vscDarkPlus,
  'Dracula': dracula,
  'Atom Dark': atomDark,
  'GitHub Light': ghcolors
};

export const SettingsProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('nyagram-theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [syntaxThemeName, setSyntaxThemeName] = useState(() => 
    localStorage.getItem('nyagram-syntax') || 'VS Code Dark'
  );

  const [isAutoScrollEnabled, setAutoScrollEnabled] = useState(() => {
    const saved = localStorage.getItem('nyagram-autoscroll');
    return saved !== 'false';
  });

  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('nyagram-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('nyagram-syntax', syntaxThemeName);
  }, [syntaxThemeName]);

  useEffect(() => {
    localStorage.setItem('nyagram-autoscroll', isAutoScrollEnabled);
  }, [isAutoScrollEnabled]);

  const toggleTheme = () => setIsDark(!isDark);
  
  const toggleAutoScroll = () => setAutoScrollEnabled(!isAutoScrollEnabled);

  const addNotification = (message, type = 'success', duration = 3000) => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type, duration }]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <SettingsContext.Provider value={{
      isDark, toggleTheme,
      syntaxThemeName, setSyntaxThemeName, syntaxTheme: themes[syntaxThemeName],
      isAutoScrollEnabled, toggleAutoScroll,
      notifications, addNotification, removeNotification,
      isSettingsOpen, setSettingsOpen
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);