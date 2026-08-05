const LINKS = [
  ['Araçlar', '#araclar'],
  ['Biz Kimiz', '#hakkimizda'],
  ['İletişim', '#iletisim'],
]

export default function Footer({ scrollTo }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-logo">
          Emre <span>Motors</span>
        </div>
        <nav className="footer-nav">
          {LINKS.map(([label, target]) => (
            <button key={target} onClick={() => scrollTo(target)}>
              {label}
            </button>
          ))}
        </nav>
        <p className="footer-copy">© 2026 Emre Motors. Tüm hakları saklıdır.</p>
      </div>
    </footer>
  )
}
