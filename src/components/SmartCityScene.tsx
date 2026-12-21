import { Canvas, useFrame } from '@react-three/fiber'
import { Component, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import * as THREE from 'three'

const towers: { pos: [number, number, number]; size: [number, number, number]; color: string; accent?: boolean }[] = [
  { pos: [0, 0.9, 0], size: [0.48, 1.9, 0.48], color: '#8fe9ff', accent: true },
  { pos: [0.62, 0.6, 0.18], size: [0.38, 1.25, 0.38], color: '#3bb7ea' },
  { pos: [-0.62, 0.52, 0.22], size: [0.42, 1.08, 0.42], color: '#5ad8d2' },
  { pos: [0.2, 0.45, 0.72], size: [0.4, 0.95, 0.36], color: '#4ea9ee' },
  { pos: [-0.38, 0.4, -0.66], size: [0.36, 0.85, 0.36], color: '#76d7ef' },
  { pos: [0.72, 0.32, -0.58], size: [0.3, 0.68, 0.3], color: '#2f91d8' },
  { pos: [-0.92, 0.28, -0.22], size: [0.28, 0.6, 0.28], color: '#65d6c4' },
  { pos: [1.08, 0.26, 0.5], size: [0.28, 0.55, 0.28], color: '#5cc8e8' },
  { pos: [-0.12, 0.3, 1.05], size: [0.3, 0.62, 0.28], color: '#3fb4e0' },
  { pos: [0.55, 0.22, 1.0], size: [0.24, 0.48, 0.24], color: '#7ce4f0' },
  { pos: [-1.0, 0.2, 0.55], size: [0.24, 0.42, 0.24], color: '#43a7dc' },
]

const satellites = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2
  const radius = 2.35 + (i % 3) * 0.22
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, y: 0.65 + (i % 4) * 0.42, s: 0.055 + (i % 3) * 0.02 }
})

function Skyline() {
  const group = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const floaters = useMemo(() => satellites, [])

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12
      group.current.position.y = -0.45 + Math.sin(state.clock.elapsedTime * 0.55) * 0.08
    }
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.06
  })

  return (
    <group ref={group} rotation={[0.16, 0.35, 0]} position={[0, -0.45, 0]}>
      {/* Ocean and island base */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.25, 0.18, 72]} />
        <meshPhysicalMaterial color="#0a7fb5" roughness={0.18} metalness={0.55} clearcoat={0.9} clearcoatRoughness={0.15} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[2.15, 2.3, 0.16, 64]} />
        <meshStandardMaterial color="#0c3458" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[1.72, 1.8, 0.1, 64]} />
        <meshPhysicalMaterial color="#12c7c0" roughness={0.2} metalness={0.25} transmission={0.35} thickness={0.5} transparent opacity={0.92} />
      </mesh>

      {/* Roads / rings */}
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.028, 12, 96]} />
        <meshBasicMaterial color="#bdf7ff" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.024, 12, 96]} />
        <meshBasicMaterial color="#ffd777" transparent opacity={0.72} />
      </mesh>

      {/* Buildings */}
      {towers.map((tower, index) => (
        <group key={index} position={[tower.pos[0], 0.19 + tower.pos[1], tower.pos[2]]}>
          <mesh castShadow>
            <boxGeometry args={tower.size} />
            <meshPhysicalMaterial color={tower.color} roughness={0.12} metalness={0.55} clearcoat={1} clearcoatRoughness={0.12} emissive={tower.accent ? '#0b6bd6' : '#073459'} emissiveIntensity={tower.accent ? 0.35 : 0.18} transparent opacity={0.93} />
          </mesh>
          <mesh position={[0, tower.size[1] / 2 + 0.025, 0]}>
            <boxGeometry args={[tower.size[0] * 0.72, 0.05, tower.size[2] * 0.72]} />
            <meshBasicMaterial color={tower.accent ? '#ffe08a' : '#c6f8ff'} />
          </mesh>
        </group>
      ))}

      {/* Spire on the central tower */}
      <mesh position={[0, 2.12, 0]}>
        <cylinderGeometry args={[0.018, 0.045, 0.6, 12]} />
        <meshBasicMaterial color="#ffe08a" />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial color="#ffd163" />
      </mesh>

      {/* Orbital smart-city ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.45, 0.25, 0]} position={[0, 1.45, 0]}>
        <torusGeometry args={[2.45, 0.018, 10, 120]} />
        <meshBasicMaterial color="#7ee8ff" transparent opacity={0.68} />
      </mesh>
      <mesh rotation={[Math.PI / 2.1, -0.4, 0.2]} position={[0, 1.15, 0]}>
        <torusGeometry args={[2.75, 0.011, 10, 120]} />
        <meshBasicMaterial color="#ffd777" transparent opacity={0.45} />
      </mesh>

      {/* Floating data points */}
      {floaters.map((dot, index) => (
        <mesh key={index} position={[dot.x, dot.y + 0.6, dot.z]}>
          <sphereGeometry args={[dot.s, 14, 14]} />
          <meshBasicMaterial color={index % 3 === 0 ? '#ffd777' : '#9ff5ff'} />
        </mesh>
      ))}

      {/* Sun */}
      <mesh position={[2.15, 2.7, -1.8]}>
        <sphereGeometry args={[0.46, 32, 32]} />
        <meshBasicMaterial color="#ffc85a" />
      </mesh>
      <pointLight position={[2.15, 2.7, -1.8]} intensity={14} distance={9} color="#ffbf47" />
      <pointLight position={[-2.5, 2.4, 1.8]} intensity={16} distance={10} color="#37d9ff" />
    </group>
  )
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function CssFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="animate-blob absolute h-56 w-56 bg-gradient-to-br from-aqua/50 via-ocean/50 to-transparent blur-2xl" />
      <div className="floaty relative grid h-44 w-44 place-items-center rounded-[2.5rem] border border-white/10 bg-white/10 text-7xl shadow-2xl backdrop-blur-xl">🌊</div>
    </div>
  )
}

export default function SmartCityScene({ className }: { className?: string }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div className={className} aria-hidden="true">
      <SceneBoundary fallback={<CssFallback />}>
        <Canvas
          camera={{ position: [7.2, 5.3, 8.4], fov: 36 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          frameloop={reduced ? 'demand' : 'always'}
          style={{ background: 'transparent', width: '100%', height: '100%' }}
        >
          <ambientLight intensity={0.9} color="#cdeeff" />
          <directionalLight position={[4, 8, 5]} intensity={2.4} color="#ffffff" />
          <directionalLight position={[-5, 3, -4]} intensity={1.2} color="#44d7ff" />
          <Skyline />
          <fog attach="fog" args={['#062445', 10, 22]} />
        </Canvas>
      </SceneBoundary>
    </div>
  )
}
