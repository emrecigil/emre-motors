import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import PlaceholderCar from './PlaceholderCar.jsx'
import { throttle } from '../store/throttle.js'

/*
  Loader'a "sahne gerçekten çizildi" sinyali: Suspense çözülüp model ilk kez
  render edildikten 2 kare sonra ateşlenir (1. karede shader derlemesi olur).
  Loader bu sinyali beklediği için perde açıldığında sahne hep hazırdır.
*/
function SceneReadyPing() {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 2) window.dispatchEvent(new Event('emremotors:scene-ready'))
  })
  return null
}

/*
  Farklı bir .glb kullanmak istersen: dosyayı public/models/ içine koy,
  GLB_PATH'i güncelle. Model sahneye ~4.4 birim uzunlukta ve burnu +x
  yönüne bakacak şekilde oturmalı — gerekirse scale / rotation ayarla.
*/
const USE_GLB = true
const GLB_PATH = '/models/2018_ferrari_812_superfast.glb'

// model kök frame'inde tekerlek yarıçapı ≈ 0.0033, scale 93 → ~0.31 dünya birimi
const WHEEL_RADIUS = 0.31

/*
  Modelde tekerlekler tek node değil: "Wheel" materyalli ~328 küçük mesh.
  Bbox merkezlerine göre 4 kümeye (ön/arka × sol/sağ) ayırıp her kümeyi
  kendi merkezinde bir pivot gruba bağlıyoruz; pivotu döndürmek tekeri çevirir.
  Kök frame'de aks, x ekseni yönünde.
*/
function buildWheelPivots(scene) {
  scene.updateMatrixWorld(true)
  const rootInv = scene.matrixWorld.clone().invert()

  const parts = []
  scene.traverse((obj) => {
    if (obj.isMesh && /wheel/i.test(obj.material?.name ?? '')) {
      obj.geometry.computeBoundingBox()
      const rel = rootInv.clone().multiply(obj.matrixWorld)
      const box = obj.geometry.boundingBox.clone().applyMatrix4(rel)
      parts.push({ mesh: obj, box, center: box.getCenter(new THREE.Vector3()) })
    }
  })
  if (!parts.length) return []

  const clusters = new Map()
  for (const p of parts) {
    const key = `${p.center.z > 0 ? 'F' : 'R'}${p.center.x > 0 ? 'L' : 'R'}`
    if (!clusters.has(key)) clusters.set(key, [])
    clusters.get(key).push(p)
  }

  return [...clusters.values()].map((list) => {
    // rot-balans: pivot, parça merkezlerinin ortalamasına değil kümenin
    // BİRLEŞİK bbox merkezine oturmalı — lastik yuvarlak olduğu için
    // kutunun merkezi tam göbektir; ortalama, jant kolu dağılımına göre
    // kayıp eksantrik (yalpalı) dönüşe yol açıyordu
    const union = new THREE.Box3()
    for (const p of list) union.union(p.box)
    const pivot = new THREE.Group()
    pivot.position.copy(union.getCenter(new THREE.Vector3()))
    scene.add(pivot)
    pivot.updateMatrixWorld(true)
    // attach dünya konumunu koruyarak yeniden ebeveynler
    for (const p of list) pivot.attach(p.mesh)
    return pivot
  })
}

function GlbCar({ wheelSpeed }) {
  const { scene } = useGLTF(GLB_PATH)
  const pivots = useMemo(() => buildWheelPivots(scene), [scene])

  // gerçek gölgeler: araba hem gölge düşürür hem kendi üstüne alır
  // (çamurluk içleri, alt gölgeler)
  useMemo(() => {
    scene.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [scene])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    // scroll çıkışı geri gidiş, pedal ileri gidiş; strobe olmasın diye
    // üst sınırlar var (işaretler görsel olarak doğrulandı)
    const reverse = Math.min(wheelSpeed.current.v, 50)
    const forward = Math.min(throttle.vel / WHEEL_RADIUS, 50)
    for (const p of pivots) p.rotation.x += (forward - reverse) * dt
  })

  // model 0.047 birim uzunlukta geliyor → 93x büyütünce ~4.4 birim;
  // orijinalde burun +z'de, PI/2 dönüşle +x'e bakıyor
  return <primitive object={scene} scale={93} rotation-y={Math.PI / 2} position={[0, 0, 0]} />
}

useGLTF.preload(GLB_PATH)

export default function CarModel({ wheelSpeed }) {
  if (!USE_GLB)
    return (
      <>
        <PlaceholderCar wheelSpeed={wheelSpeed} />
        <SceneReadyPing />
      </>
    )

  return (
    <Suspense fallback={<PlaceholderCar wheelSpeed={wheelSpeed} />}>
      <GlbCar wheelSpeed={wheelSpeed} />
      <SceneReadyPing />
    </Suspense>
  )
}
