'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { translations } from '@/lib/portfolio-translations';

export type PortfolioLanguage = 'en' | 'de' | 'zh';
const LanguageContext = createContext<{ language: PortfolioLanguage; setLanguage: (language: PortfolioLanguage) => void; t: (text: string) => string }>({ language: 'en', setLanguage: () => {}, t: text => text });
const storageKey = 'yidan-portfolio-language';

export function PortfolioLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<PortfolioLanguage>('en');
  useEffect(() => {
    const restore = () => {
      try { const saved = localStorage.getItem(storageKey); if (saved === 'en' || saved === 'de' || saved === 'zh') setLanguage(saved); } catch { /* Reading the page does not require storage. */ }
    };
    restore();
    window.addEventListener('storage', restore);
    return () => window.removeEventListener('storage', restore);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : language;
    return () => { document.documentElement.lang = 'en'; };
  }, [language]);
  function choose(next: PortfolioLanguage) {
    setLanguage(next);
    try { localStorage.setItem(storageKey, next); } catch { /* The current session can still switch languages. */ }
  }
  const t = useCallback((text: string) => language === 'en' ? text : translations[text]?.[language] ?? text, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage: choose, t }}>{children}</LanguageContext.Provider>;
}

export const usePortfolioLanguage = () => useContext(LanguageContext);
export function Text({ children }: { children: string }) { return <>{usePortfolioLanguage().t(children)}</>; }
export function LanguageSwitcher() {
  const { language, setLanguage } = usePortfolioLanguage();
  return <div className="language-switcher" role="group" aria-label="Website language">{(['en', 'de', 'zh'] as const).map(code => <button key={code} type="button" lang={code === 'zh' ? 'zh-Hans' : code} aria-label={code === 'en' ? 'English' : code === 'de' ? 'Deutsch' : '中文'} aria-pressed={language === code} onClick={() => setLanguage(code)}>{code === 'zh' ? '中文' : code.toUpperCase()}</button>)}</div>;
}
