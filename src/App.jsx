import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Loader from './components/Loader.jsx'
import Navbar from './components/Navbar.jsx'
import Scene3D from './components/Scene3D.jsx'
import Hero from './components/Hero.jsx'
import Vehicles from './components/Vehicles.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [ready, setReady] = useState(false)
  const [assetsReady, setAssetsReady] = useState(false)
  const lenisRef = useRef(null)

  // 3D sahne ilk karesini çizince CarModel bu olayı yayınlar
  useEffect(() => {
    const onSceneReady = () => setAssetsReady(true)
    window.addEventListener('emremotors:scene-ready', onSceneReady, { once: true })
    return () => window.removeEventListener('emremotors:scene-ready', onSceneReady)
  }, [])

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenisRef.current = lenis
    lenis.stop() // loader bitene kadar scroll kilitli

    lenis.on('scroll', ScrollTrigger.update)
    const update = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    if (ready) {
      lenisRef.current?.start()
      ScrollTrigger.refresh()
    }
  }, [ready])

  const scrollTo = (target) => {
    lenisRef.current?.scrollTo(target, { offset: 0, duration: 1.6 })
  }

  return (
    <>
      <Loader assetsReady={assetsReady} onDone={() => setReady(true)} />
      <Navbar scrollTo={scrollTo} />
      <Scene3D ready={ready} scrollTo={scrollTo} />
      <main>
        <Hero ready={ready} scrollTo={scrollTo} />
        <Vehicles />
        <About />
        <Contact />
      </main>
      <Footer scrollTo={scrollTo} />
    </>
  )
}
