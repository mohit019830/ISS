import React, { createContext, useState, useEffect } from 'react';

export const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // ISS State
  const [issData, setIssData] = useState({
    currentPosition: null,
    trajectory: [], // Last 15 coordinates
    speed: 0,
    speedHistory: [], // Last 30 speed measurements
    astronauts: [],
    astrosCount: 0,
    nearestLocation: 'Calculating...'
  });

  // News State
  const [newsData, setNewsData] = useState({
    articles: [],
    categories: {} // For chart visualization
  });

  // Theme effect
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <DashboardContext.Provider value={{
      theme,
      toggleTheme,
      issData,
      setIssData,
      newsData,
      setNewsData
    }}>
      {children}
    </DashboardContext.Provider>
  );
};
