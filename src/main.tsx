import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { preloadArt } from './assets'
import { installAudio } from './audio'
import { installDragScroll } from './dragScroll'
import './index.css'
import './theme.css'

installDragScroll()
installAudio()

const bar = document.getElementById('load-bar')

// 圖片全部下載完才顯示遊戲，避免畫面先空著
preloadArt((ratio) => {
  if (bar) bar.style.width = `${ratio * 100}%`
}).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
