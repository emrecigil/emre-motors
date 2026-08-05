import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'

/*
  Stilize placeholder süperaraba — gerçek .glb modeli gelene kadar sahnede durur.
  Araç +x yönüne bakar; tekerlekler wheelSpeed ref'i ile döner.
*/

const BODY = { color: '#a50f1c', metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }
const DARK = { color: '#0b0d12', metalness: 0.6, roughness: 0.5 }
const GLASS = { color: '#0a0f1a', metalness: 0.9, roughness: 0.05 }

function Wheel({ position, speedRef }) {
  const group = useRef()

  useFrame((_, delta) => {
    // z ekseni aks yönü: grubu z'de döndürmek tekeri "yuvarlar"
    group.current.rotation.z -= (2 + speedRef.current.v) * delta
  })

  return (
    <group ref={group} position={position}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.42, 0.42, 0.32, 32]} />
        <meshStandardMaterial color="#08090c" roughness={0.9} metalness={0.2} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.26, 0.26, 0.34, 6]} />
        <meshStandardMaterial color="#c9ccd4" metalness={1} roughness={0.25} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.09, 0.09, 0.36, 16]} />
        <meshStandardMaterial color="#1a1d24" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  )
}

export default function PlaceholderCar({ wheelSpeed }) {
  const body = useRef()

  useFrame((state) => {
    // süspansiyon hissi: gövde hafifçe salınır, tekerlekler yerde kalır
    body.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.012
  })

  return (
    <group>
      <group ref={body}>
        {/* ana gövde */}
        <RoundedBox args={[4.2, 0.5, 1.85]} radius={0.12} smoothness={4} position={[0, 0.55, 0]}>
          <meshPhysicalMaterial {...BODY} />
        </RoundedBox>

        {/* burun (öne doğru alçalan kaput) */}
        <RoundedBox
          args={[1.35, 0.32, 1.68]}
          radius={0.1}
          smoothness={4}
          position={[1.85, 0.48, 0]}
          rotation-z={-0.09}
        >
          <meshPhysicalMaterial {...BODY} />
        </RoundedBox>

        {/* arka omuz */}
        <RoundedBox args={[1.5, 0.56, 1.9]} radius={0.15} smoothness={4} position={[-1.45, 0.6, 0]}>
          <meshPhysicalMaterial {...BODY} />
        </RoundedBox>

        {/* kabin — koyu cam */}
        <RoundedBox args={[1.7, 0.5, 1.42]} radius={0.22} smoothness={4} position={[-0.35, 0.96, 0]}>
          <meshPhysicalMaterial {...GLASS} />
        </RoundedBox>

        {/* ön splitter ve marşpiyeller */}
        <RoundedBox args={[0.55, 0.1, 1.8]} radius={0.04} smoothness={2} position={[2.3, 0.26, 0]}>
          <meshStandardMaterial {...DARK} />
        </RoundedBox>
        <RoundedBox args={[2.4, 0.12, 0.14]} radius={0.04} smoothness={2} position={[0.1, 0.28, 0.95]}>
          <meshStandardMaterial {...DARK} />
        </RoundedBox>
        <RoundedBox args={[2.4, 0.12, 0.14]} radius={0.04} smoothness={2} position={[0.1, 0.28, -0.95]}>
          <meshStandardMaterial {...DARK} />
        </RoundedBox>

        {/* spoyler */}
        <RoundedBox args={[0.45, 0.06, 1.7]} radius={0.03} smoothness={2} position={[-2.15, 1.08, 0]}>
          <meshStandardMaterial {...DARK} />
        </RoundedBox>
        <mesh position={[-2.1, 0.92, 0.55]}>
          <boxGeometry args={[0.08, 0.28, 0.08]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        <mesh position={[-2.1, 0.92, -0.55]}>
          <boxGeometry args={[0.08, 0.28, 0.08]} />
          <meshStandardMaterial {...DARK} />
        </mesh>

        {/* farlar — bloom ile parlar */}
        <mesh position={[2.52, 0.5, 0.55]}>
          <boxGeometry args={[0.06, 0.09, 0.42]} />
          <meshStandardMaterial color="#ffffff" emissive="#cfe4ff" emissiveIntensity={4} />
        </mesh>
        <mesh position={[2.52, 0.5, -0.55]}>
          <boxGeometry args={[0.06, 0.09, 0.42]} />
          <meshStandardMaterial color="#ffffff" emissive="#cfe4ff" emissiveIntensity={4} />
        </mesh>

        {/* stop lambası şeridi */}
        <mesh position={[-2.22, 0.74, 0]}>
          <boxGeometry args={[0.05, 0.07, 1.5]} />
          <meshStandardMaterial color="#ff2233" emissive="#ff2233" emissiveIntensity={5} />
        </mesh>
      </group>

      {/* tekerlekler gövde salınımından bağımsız */}
      <Wheel position={[1.45, 0.42, 0.88]} speedRef={wheelSpeed} />
      <Wheel position={[1.45, 0.42, -0.88]} speedRef={wheelSpeed} />
      <Wheel position={[-1.45, 0.42, 0.88]} speedRef={wheelSpeed} />
      <Wheel position={[-1.45, 0.42, -0.88]} speedRef={wheelSpeed} />

      {/* alt neon — zemine lacivert parıltı verir */}
      <pointLight position={[0, 0.18, 0]} intensity={2.6} distance={5} decay={0.8} color="#3e6fd9" />
    </group>
  )
}
