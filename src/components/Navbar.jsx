import { useEffect, useState } from 'react'

const LINKS = [
  ['Ana Sayfa', '#hero'],
  ['Araçlar', '#araclar'],
  ['Biz Kimiz', '#hakkimizda'],
  ['İletişim', '#iletisim'],
]

export default function Navbar({ scrollTo }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (target) => {
    setOpen(false)
    scrollTo(target)
  }

  return (
    <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-inner">
        <button className="nav-logo" onClick={() => go('#hero')}>
          {/* Logo bir wordmark olduğu için marka adı ayrıca yazılmıyor */}
          <img src="/logo.png" alt="Emre Motors logosu" className="nav-logo-img" />
        </button>
        <nav className={`nav-links${open ? ' open' : ''}`}>
          {LINKS.map(([label, target]) => (
            <button key={target} onClick={() => go(target)}>
              {label}
            </button>
          ))}
        </nav>
        <button
          className={`nav-toggle${open ? ' open' : ''}`}
          aria-label="Menü"
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
