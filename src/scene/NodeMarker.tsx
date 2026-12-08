import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TONE_COLOR, TONE_GLOW } from './geometry'
import type { Tone } from './geometry'

interface NodeMarkerProps {
  index: number
  position: THREE.Vector3
  tone: Tone
  active: boolean
  onSelect: (index: number) => void
}

/** 流程节点标记：地面光环 + 光柱 + 悬浮光点，可点击 / 悬停（文字标签在 DOM 层） */
export function NodeMarker({ index, position, tone, active, onSelect }: NodeMarkerProps) {
  const haloRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const height = position.y

  useFrame((state) => {
    const halo = haloRef.current
    if (!halo) return
    const pulse = active ? 1 + Math.sin(state.clock.elapsedTime * 3) * 0.12 : 1
    halo.scale.setScalar(pulse)
    halo.rotation.z = state.clock.elapsedTime * (active ? 0.9 : 0.25)
  })

  const lit = active || hovered
  const accent = lit ? TONE_GLOW[tone] : TONE_COLOR[tone]

  return (
    <group position={position}>
      {/* 光柱 */}
      <mesh position={[0, -height / 2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, height, 6]} />
        <meshBasicMaterial color={accent} transparent opacity={active ? 0.75 : 0.35} />
      </mesh>

      {/* 地面光环 */}
      <mesh rotation-x={-Math.PI / 2} position-y={-height + 0.04}>
        <ringGeometry args={[0.26, 0.34, 32]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={active ? 0.9 : 0.45}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* 核心光球：引导推进到当前节点时放大 */}
      <mesh scale={active ? 1.6 : hovered ? 1.25 : 1}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial color={lit ? TONE_GLOW[tone] : TONE_COLOR[tone]} toneMapped={false} />
      </mesh>

      {/* 悬浮光环 */}
      <mesh ref={haloRef} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.2, 0.008, 8, 40]} />
        <meshBasicMaterial color={accent} transparent opacity={0.85} toneMapped={false} />
      </mesh>

      {/* 点击热区 */}
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onSelect(index)
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = ''
        }}
      >
        <sphereGeometry args={[0.45, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
