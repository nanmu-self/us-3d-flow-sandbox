import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/counterbalance-forklift.glb'
/** 模型原始长 3.66（含货叉），归一化到 0.9 个世界单位，约合真实 3.7m 叉车 */
const TARGET_LENGTH = 0.9

interface ForkliftProps {
  position: [number, number, number]
  rotationY?: number
}

/**
 * 平衡重式叉车（vinish.dev，CC BY 4.0）。
 * 归一化后按 X/Z 居中、底部贴地；模型货叉朝本地 +Z，摆位时按需要旋转。
 */
export function Forklift({ position, rotationY = 0 }: ForkliftProps) {
  const { scene } = useGLTF(MODEL_URL)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    clone.scale.setScalar(TARGET_LENGTH / Math.max(size.x, size.z))

    const scaled = new THREE.Box3().setFromObject(clone)
    clone.position.set(
      -(scaled.min.x + scaled.max.x) / 2,
      -scaled.min.y,
      -(scaled.min.z + scaled.max.z) / 2,
    )
    return clone
  }, [scene])

  return (
    <group position={position} rotation-y={rotationY}>
      <primitive object={model} />
    </group>
  )
}

useGLTF.preload(MODEL_URL)
