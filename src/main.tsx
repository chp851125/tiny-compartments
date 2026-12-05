import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installAudio } from './audio'
import { installDragScroll } from './dragScroll'
import './index.css'
import './theme.css'

installDragScroll()
installAudio()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
