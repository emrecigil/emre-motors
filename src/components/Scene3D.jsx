import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Grid,
  Lightformer,
  MeshReflectorMaterial,
  Sparkles,
} from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import CarModel from './CarModel.jsx'
import { throttle, MAX_VEL } from '../store/throttle.js'

gsap.registerPlugin(ScrollTrigger)

/* Mouse'a göre hafif kamera paralaksı + gazlanınca FOV açılması.
   Canvas pointer-events:none olduğu için pencere üzerinden dinliyoruz. */
function CameraRig() {
  const mouse = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useFrame(({ camera }) => {
    camera.position.x += (6.3 + mouse.current.x * 0.55 - camera.position.x) * 0.04
    camera.position.y += (2.1 + mouse.current.y * 0.35 - camera.position.y) * 0.04
    const targetFov = 35 + (throttle.vel / MAX_VEL) * 10
    camera.fov += (targetFov - camera.fov) * 0.08
    camera.updateProjectionMatrix()
    camera.lookAt(0, 0.7, 0)
  })

  return null
}

/* Arabanın koreografisi iki katmanlı:
   - dış grup: scroll'a bağlı çıkış (ScrollTrigger scrub)
   - iç grup: gaz pedalıyla gelen yatay boost + kalkış eğimi + titreşim */
function CarRig({ ready, scrollTo }) {
  const group = useRef()
  const boost = useRef()
  const wheelSpeed = useRef({ v: 0 })

  useEffect(() => {
    if (!ready || !group.current) return

    // delay: perde 0.8 sn'de kalkıyor; araba girişinin çoğu perde sonrası görünsün
    const intro = gsap.fromTo(
      group.current.position,
      { x: 13 },
      { x: 0.4, duration: 1.6, delay: 0.35, ease: 'power3.out' }
    )

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      })
      tl.fromTo(
        group.current.position,
        { x: 0.4, z: 0 },
        { x: -17, z: 3, immediateRender: false },
        0
      )
        .fromTo(
          group.current.rotation,
          { y: 0.45 },
          { y: -0.75, immediateRender: false },
          0
        )
        .fromTo(wheelSpeed.current, { v: 0 }, { v: 45, immediateRender: false }, 0)
    })

    return () => {
      intro.kill()
      ctx.revert()
    }
  }, [ready])

  useFrame((state, delta) => {
    if (!group.current || !boost.current) return
    const dt = Math.min(delta, 0.05)
    const t = throttle

    // gaz fizigi: basılıyken ivmelen, bırakınca sürtünmeyle yavaşla
    // (ivme düşük tutuldu ki kalkış sahnesi ~3 sn izlenebilsin)
    if (t.held && !t.exited) t.vel = Math.min(t.vel + dt * 3.6, MAX_VEL)
    else t.vel = Math.max(t.vel - dt * 26, 0)

    if (t.vel > 0.02) {
      t.boost += t.vel * dt // burun +x yönünde: gazlayınca İLERİ gider
    } else if (!t.held && !t.exited && t.boost !== 0) {
      // pedal bırakıldı, hız bitti: sahne başına yumuşakça geri süzül
      t.boost += (0 - t.boost) * Math.min(dt * 1.6, 1)
      if (Math.abs(t.boost) < 0.01) t.boost = 0
    }

    // çıkış tetiği SADECE pedal boost'una bakar — scroll scrub'ının
    // taşıdığı konuma bakarsa sayfanın altındayken sürekli ateşlenir
    if (!t.exited && t.boost > 15) {
      t.exited = true
      scrollTo('#araclar')
      // canvas tamamen kaybolduktan sonra sıfırla ki geri dönüş görünmesin
      setTimeout(() => {
        t.boost = 0
        t.vel = 0
        t.exited = false
      }, 2100)
    }

    const power = t.vel / MAX_VEL
    // çıkış sonrası otomatik scroll sırasında scrub sola çekerken araba
    // görünür alandan geçmesin: sıfırlanana dek sağda, ekran dışında tut
    boost.current.position.x = t.exited
      ? Math.max(t.boost, 17 - group.current.position.x)
      : t.boost
    // kalkış eğimi: gazlanınca burun hafif şahlanır
    boost.current.rotation.z += (power * 0.05 - boost.current.rotation.z) * 0.12
    // yüksek devirde ince titreşim + rölanti salınımı — GLB'de tekerlekler de
    // gövdeyle birlikte oynadığından genlikler küçük tutuldu (zemin teması)
    const tSec = state.clock.elapsedTime
    boost.current.position.y =
      Math.sin(tSec * 1.1) * 0.005 + Math.sin(tSec * 43) * 0.003 * power
  })

  return (
    <group ref={group} position={[13, 0, 0]} rotation={[0, 0.45, 0]}>
      <group ref={boost}>
        <CarModel wheelSpeed={wheelSpeed} />
        {/* gerçek gölgeye ek: lastik diplerini yere bağlayan koyu çekirdek */}
        <ContactShadows position={[0, 0.02, 0]} opacity={0.5} scale={12} blur={1.6} far={2.2} />
      </group>
    </group>
  )
}

export default function Scene3D({ ready, scrollTo }) {
  const wrapRef = useRef(null)
  // canvas tamamen görünmezken render döngüsü durdurulur: aşağıdaki
  // bölümlerde scroll'u yavaşlatan GPU yükü (yansıma + bloom) sıfırlanır
  const [live, setLive] = useState(true)

  useEffect(() => {
    // araçlar bölümü gelirken 3D sahne yumuşakça kaybolur
    const fade = gsap.to(wrapRef.current, {
      autoAlpha: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '#araclar',
        start: 'top 85%',
        end: 'top 35%',
        scrub: true,
      },
    })
    // solmanın bittiği noktadan itibaren render'ı durdur / dönünce başlat
    const gate = ScrollTrigger.create({
      trigger: '#araclar',
      start: 'top 35%',
      end: '+=99999',
      onToggle: (self) => setLive(!self.isActive),
    })
    return () => {
      fade.scrollTrigger?.kill()
      fade.kill()
      gate.kill()
    }
  }, [])

  return (
    <div className="scene-wrap" ref={wrapRef}>
      <Canvas
        shadows="soft"
        frameloop={live ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [6.3, 2.1, 7], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <fog attach="fog" args={['#04060b', 16, 40]} />

        <ambientLight intensity={0.15} />
        {/* ana ışık: gerçek gölge düşürür; kamera sınırları pedal çıkışını da kapsar */}
        <directionalLight
          position={[5, 8, 4]}
          intensity={1.5}
          color="#ffffff"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-camera-far={30}
          shadow-bias={-0.0003}
          shadow-normalBias={0.02}
        />
        <directionalLight position={[-7, 4, -6]} intensity={0.8} color="#7ea4ff" />

        {/* stüdyo ortam haritası: kaportada şerit lamba yansımaları (ağ gerektirmez) */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            intensity={4}
            rotation-x={Math.PI / 2}
            position={[0, 5, 0]}
            scale={[10, 1.4, 1]}
          />
          <Lightformer
            intensity={2.5}
            rotation-x={Math.PI / 2}
            position={[0, 5, -3]}
            scale={[10, 0.9, 1]}
          />
          <Lightformer
            intensity={2.5}
            rotation-x={Math.PI / 2}
            position={[0, 5, 3]}
            scale={[10, 0.9, 1]}
          />
          <Lightformer
            intensity={1.4}
            rotation-y={-Math.PI / 2}
            position={[-7, 2, 0]}
            scale={[7, 3, 1]}
            color="#7ea4ff"
          />
          <Lightformer
            intensity={1.4}
            rotation-y={Math.PI / 2}
            position={[7, 2, 0]}
            scale={[7, 3, 1]}
            color="#dfe8ff"
          />
        </Environment>

        <CameraRig />
        <CarRig ready={ready} scrollTo={scrollTo} />

        {/* stüdyo zemini: yansıma + sonsuz wireframe grid */}
        <mesh rotation-x={-Math.PI / 2} position-y={0} receiveShadow>
          <planeGeometry args={[90, 90]} />
          <MeshReflectorMaterial
            blur={[240, 60]}
            resolution={512}
            mixBlur={1}
            mixStrength={14}
            roughness={0.9}
            depthScale={1.2}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#050a14"
            metalness={0.55}
            mirror={0.55}
          />
        </mesh>
        <Grid
          position={[0, 0.02, 0]}
          cellSize={0.9}
          cellThickness={0.6}
          cellColor="#10203f"
          sectionSize={4.5}
          sectionThickness={1}
          sectionColor="#1c3568"
          fadeDistance={36}
          fadeStrength={1.5}
          infiniteGrid
        />

        <Sparkles
          count={140}
          scale={[34, 12, 22]}
          position={[0, 4, -4]}
          size={1.8}
          speed={0.25}
          opacity={0.4}
          color="#7ea4ff"
        />

        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={1} luminanceSmoothing={0.3} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
