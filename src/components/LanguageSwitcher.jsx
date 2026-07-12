import React from 'react';
import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  // This function runs when the user picks a new language from the dropdown
  const changeLanguage = (event) => {
    i18n.changeLanguage(event.target.value);
  };

  // We use .substring(0,2) to ensure 'en-US' just becomes 'en'
  const currentLang = i18n.language ? i18n.language.substring(0, 2) : 'en';

  return (
    <select 
      value={currentLang} 
      onChange={changeLanguage}
      style={{
        padding: '8px 12px',
        borderRadius: '10px',
        border: '1.5px solid #e2e8f0',
        background: '#fff',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '13px',
        color: '#0f172a',
        outline: 'none',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}
    >
      <option value="en">🇬🇧 English</option>
      <option value="hi">🇮🇳 हिंदी (Hindi)</option>
      <option value="mr">🚩 मराठी (Marathi)</option>
    </select>
  );
}