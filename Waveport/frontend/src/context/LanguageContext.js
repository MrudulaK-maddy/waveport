import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from './translations';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem('waveport_lang') || 'en');
  useEffect(() => { localStorage.setItem('waveport_lang', language); }, [language]);
  const t = (key) => translations[language]?.[key] || translations['en']?.[key] || key;
  const changeLanguage = (lang) => { if (['en','kn','hi'].includes(lang)) setLanguage(lang); };
  return <LanguageContext.Provider value={{ language, t, changeLanguage }}>{children}</LanguageContext.Provider>;
};

export const useTranslation = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider');
  return ctx;
};
