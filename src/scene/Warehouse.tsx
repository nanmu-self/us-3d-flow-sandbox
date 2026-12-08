import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/warehouse-with-loading-docks.glb'
/** 模型 x 向原始宽 60（含场地），归一化到 3.2 个世界单位 */
const RAW_WIDTH = 60
const TARGET_WIDTH = 3.2
const SCALE = TARGET_WIDTH / RAW_WIDTH

/** 模型自带的月台卡车太小，和场景里的揽收卡车放一起会显得像玩具，直接去掉 */
const HIDDEN_MATERIALS = new Set(['Trailer_White', 'Trailer_Grey', 'Cab_Red', 'Car_Glass'])

interface WarehouseProps {
  position: [number, number, number]
  rotationY?: number
}

/**
 * 带装卸月台的货仓（vinish.dev，CC BY 4.0）。
 * 归一化后按 X/Z 居中、底部贴地，月台门朝本地 +Z。
 */
export function Warehouse({ position, rotationY = 0 }: WarehouseProps) {
  const { scene } = useGLTF(MODEL_URL)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const hidden: THREE.Object3D[] = []
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      if (material?.name && HIDDEN_MATERIALS.has(material.name)) hidden.push(mesh)
    })
    // 先移出层级，否则包围盒会把隐藏的卡车算进去，导致对不齐
    hidden.forEach((mesh) => mesh.removeFromParent())

    clone.scale.setScalar(SCALE)

    const box = new THREE.Box3().setFromObject(clone)
    clone.position.set(
      -(box.min.x + box.max.x) / 2,
      -box.min.y,
      -(box.min.z + box.max.z) / 2,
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
