import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// 1. Import all three languages
import enLang from './en.json';
import hiLang from './hi.json';
import mrLang from './mr.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: enLang,
      hi: hiLang,
      mr: mrLang // 2. Add Marathi here
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;