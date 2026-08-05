import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CARS } from './Vehicles.jsx'

gsap.registerPlugin(ScrollTrigger)

/*
  Showroom künyesi. Bu proje bir portfolyo demosu olduğu için değerler
  temsilidir — gerçek bir galeri için burayı ve aşağıdaki MAP_QUERY'yi
  güncellemek yeterli.
*/
const INFO = [
  ['Adres', 'Örnek Mah. 1234. Sk. No:1, Çankaya / Ankara'],
  ['Telefon', '+90 (312) 000 00 00'],
  ['GSM', '+90 (500) 000 00 00'],
  ['Instagram', '@emremotors'],
  ['Çalışma', 'Pzt – Cmt, 10:00 – 19:00'],
]

// Google Maps embed'inin arayacağı konum metni
const MAP_QUERY = 'Çankaya, Ankara'

export default function Contact() {
  const rootRef = useRef(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.contact .section-head, .contact-info, .contact-form, .map-box', {
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact', start: 'top 75%' },
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  // Backend yok: form şimdilik yalnızca teşekkür mesajı gösterir.
  const onSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section className="section contact" id="iletisim" ref={rootRef}>
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">İletişim</p>
          <h2 className="section-title">Bize Ulaşın</h2>
          <p className="section-desc">
            Showroom ziyaretleri randevu iledir. Formu doldurun, ekibimiz aynı
            gün içinde size dönüş yapsın.
          </p>
        </div>
        <div className="contact-grid">
          <div>
            <div className="contact-info">
              {INFO.map(([key, val]) => (
                <div className="info-row" key={key}>
                  <span className="info-key">{key}</span>
                  <span className="info-val">{val}</span>
                </div>
              ))}
            </div>
            {sent ? (
              <div className="form-success">
                Talebiniz alındı. Ekibimiz en kısa sürede sizinle iletişime
                geçecektir. Emre Motors'u tercih ettiğiniz için teşekkür ederiz.
              </div>
            ) : (
              <form className="contact-form" onSubmit={onSubmit}>
                <input type="text" name="name" placeholder="Ad Soyad" required />
                <input type="tel" name="phone" placeholder="Telefon" required />
                <select name="car" defaultValue="">
                  <option value="" disabled>
                    İlgilendiğiniz Araç (opsiyonel)
                  </option>
                  {CARS.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.brand} {c.model}
                    </option>
                  ))}
                  <option value="diger">Diğer</option>
                </select>
                <textarea name="message" rows="4" placeholder="Mesajınız" />
                <button type="submit" className="btn btn-primary">
                  Gönder
                </button>
              </form>
            )}
          </div>
          <div className="map-box">
            {/* Konumu değiştirmek için yukarıdaki MAP_QUERY'yi güncelle */}
            <iframe
              title="Emre Motors Konum"
              src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
