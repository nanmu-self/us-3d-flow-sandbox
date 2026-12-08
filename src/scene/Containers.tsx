import { useMemo } from 'react'
import type * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/cargo-container-fd73bc.glb'
/** 模型原始尺寸 0.99 × 1.17 × 2.25（长边在 Z），缩放到 1.1 个世界单位长 */
const RAW = { width: 0.99, height: 1.17, length: 2.25 }
const TARGET_LENGTH = 0.95
const SCALE = TARGET_LENGTH / RAW.length

export const CONTAINER_HEIGHT = RAW.height * SCALE

interface ContainerProps {
  position: [number, number, number]
  rotationY?: number
  color: string
}

function Container({ position, rotationY = 0, color }: ContainerProps) {
  const { scene } = useGLTF(MODEL_URL)

  const object = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const source = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      // glTF 导出的都是 MeshStandardMaterial，克隆一份改 baseColor 来做色差
      const tinted = source.clone() as THREE.MeshStandardMaterial
      tinted.color?.set(color)
      mesh.material = tinted
    })
    return clone
  }, [scene, color])

  return (
    <group position={position} rotation-y={rotationY} scale={SCALE}>
      <primitive object={object} />
    </group>
  )
}

/**
 * 集装箱堆场：国内集货仓旁 2 个、美国海外仓旁 4 个（两处都有叠放）。
 * 单材质模型，每个实例克隆一份材质改颜色来做区分。
 */
export function Containers() {
  const H = CONTAINER_HEIGHT

  return (
    <group>
      {/* 国内集货仓 */}
      <Container position={[-9.2, 0, 0.9]} color="#b4741f" />
      <Container position={[-9.2, H, 0.9]} color="#2b7f96" />

      {/* 美国海外仓旁的小堆场 */}
      <Container position={[8.35, 0, 1.5]} color="#b4741f" />
      <Container position={[8.9, 0, 1.5]} color="#8c8f94" />
      <Container position={[8.9, H, 1.5]} color="#5f7d3a" />
      <Container position={[8.35, 0, 0.35]} color="#2b7f96" />
    </group>
  )
}

useGLTF.preload(MODEL_URL)

// 单材质模型，实例间通过克隆材质改 baseColor 区分颜色


