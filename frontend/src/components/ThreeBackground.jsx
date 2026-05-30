import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Particles() {
  const ref = useRef()
  const count = 600
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 15 * Math.cbrt(Math.random())
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    return pos
  }, [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial color="#00d4ff" size={0.04} transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

function WireframeShapes() {
  const icoRef = useRef()
  const torusRef = useRef()

  useFrame((_, delta) => {
    if (icoRef.current) {
      icoRef.current.rotation.x += delta * 0.08
      icoRef.current.rotation.y += delta * 0.05
    }
    if (torusRef.current) {
      torusRef.current.rotation.x -= delta * 0.04
      torusRef.current.rotation.z += delta * 0.06
    }
  })

  return (
    <>
      <mesh ref={icoRef}>
        <icosahedronGeometry args={[4, 1]} />
        <meshBasicMaterial color="#00d4ff" wireframe transparent opacity={0.08} />
      </mesh>
      <mesh ref={torusRef}>
        <torusGeometry args={[6, 0.02, 16, 100]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.15} />
      </mesh>
    </>
  )
}

export default function ThreeBackground() {
  return (
    <div className="three-bg">
      <Canvas camera={{ position: [0, 0, 12], fov: 60 }} gl={{ alpha: true }}>
        <Particles />
        <WireframeShapes />
      </Canvas>
    </div>
  )
}
