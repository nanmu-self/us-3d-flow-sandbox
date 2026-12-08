import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/truck.glb'
/** 沙盘里一辆卡车的目标车长（世界单位），与仓库体块同一量级 */
const TARGET_LENGTH = 1.55

interface TruckProps {
  position: [number, number, number]
  rotationY?: number
}

/**
 * Blender 导出的厢式货车（揽收卡车）。
 * 模型原始车长约 5.8m，这里按包围盒归一化到沙盘尺度，并自动落到地面。
 */
export function Truck({ position, rotationY = 0 }: TruckProps) {
  const { scene } = useGLTF(MODEL_URL)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const scale = TARGET_LENGTH / Math.max(size.x, size.z)
    clone.scale.setScalar(scale)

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
