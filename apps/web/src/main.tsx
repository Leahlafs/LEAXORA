import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './themes.css';
import './styles.css';
import './learning.css';
import './workshops.css';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el contenedor de LEAXORA.');

createRoot(root).render(<StrictMode><App /></StrictMode>);
