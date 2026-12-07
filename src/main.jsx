import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router';
import App from './App';
import './index.css';

// HashRouter keeps the page in the URL after a # (for example #/member/schedule).
// GitHub Pages only serves index.html, so with BrowserRouter a refresh on
// /member/schedule would show a 404. With the hash, refresh works everywhere.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
