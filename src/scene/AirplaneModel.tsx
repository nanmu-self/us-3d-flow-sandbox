import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/twin-engine-piston-light-f417c7.glb'
/** 沙盘里一架飞机的目标机长（世界单位），和卡车保持接近的缩放比例 */
const TARGET_LENGTH = 2.0

/**
 * 双发活塞轻型飞机（Polyfork，CC BY 4.0）。
 * 原始机长 ~10m，这里按包围盒归一化并居中，机头朝 +Z 以便沿航线做 lookAt。
 */
export function AirplaneModel() {
  const { scene } = useGLTF(MODEL_URL)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    clone.scale.setScalar(TARGET_LENGTH / size.z)

    const scaled = new THREE.Box3().setFromObject(clone)
    const center = scaled.getCenter(new THREE.Vector3())
    clone.position.set(-center.x, -center.y, -center.z)
    return clone
  }, [scene])

  return <primitive object={model} />
}

useGLTF.preload(MODEL_URL)
