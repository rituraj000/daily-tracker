import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { getNextThemeChange, getThemeForHour } from './utils/theme.js'

const applyTimeBasedTheme = () => {
  const now = new Date()
  document.documentElement.dataset.theme = getThemeForHour(now.getHours())
  const delay = getNextThemeChange(now).getTime() - now.getTime() + 10
  window.setTimeout(applyTimeBasedTheme, Math.max(delay, 1000))
}

applyTimeBasedTheme()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
