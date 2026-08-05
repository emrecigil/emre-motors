import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'

// StrictMode bilinçli olarak kapalı: çift mount, GSAP intro animasyonlarını
// ve ScrollTrigger kayıtlarını iki kez tetikliyor.
createRoot(document.getElementById('root')).render(<App />)
