import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'iconify-icon';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseProvider';
import { registerPortfolioIcons } from './icons/registerIcons';
import './index.css';
import { App } from './App';

registerPortfolioIcons();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <FirebaseProvider>
        <App />
      </FirebaseProvider>
    </ErrorBoundary>
  </StrictMode>,
);
