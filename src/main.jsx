import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './locales/i18n'; // Your translation setup

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);