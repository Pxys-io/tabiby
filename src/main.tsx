import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeMockData } from './utils/mockData'
import './index.css'
import App from './App.tsx'

// Initialize mock data
initializeMockData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
