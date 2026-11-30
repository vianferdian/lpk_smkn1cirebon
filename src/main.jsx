import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';

// Redirect clean pathname (e.g. /peminatan, /formulir, /admin) to hash route for flawless SPA routing
if (
  window.location.pathname !== '/' &&
  window.location.pathname !== '' &&
  !window.location.hash
) {
  const cleanPath = window.location.pathname.replace(/^\/+/, '');
  window.location.replace(`/#/${cleanPath}`);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
