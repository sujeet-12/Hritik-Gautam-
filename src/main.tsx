import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'iconify-icon';
import { registerPortfolioIcons } from './icons/registerIcons';
import './index.css';
import { App } from './App';

registerPortfolioIcons();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
