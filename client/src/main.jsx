import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { Toaster } from 'sonner';
import { ErrorBoundary } from 'react-error-boundary';

import axios from 'axios';

import ErrorFallback from './components/ErrorFallback.jsx';

// Axios baseURL'ü kaldırıldı; istekler relative olarak '/api' ile gider
// Vite config içindeki proxy, dev ortamında bu istekleri 3001 portuna yönlendirir.
// axios.defaults.baseURL = 'http://localhost:3001';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      <App />
      <Toaster position="top-right" richColors closeButton />
    </ErrorBoundary>
  </React.StrictMode>
);
