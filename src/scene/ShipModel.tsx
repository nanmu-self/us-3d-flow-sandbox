import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGLTF } from './gltf'

const MODEL_URL = '/models/river-paddle-steamer-9984d3.glb'
/** 沙盘里一艘船的目标船长（世界单位），比飞机大一档 */
const TARGET_LENGTH = 2.4

/**
 * 内河明轮蒸汽船。模型自带 6 秒循环动画（明轮转动 + 烟囱冒烟），这里用 AnimationMixer 播放。
 * 原始船长 12m，按包围盒归一化并居中，船底保持在本地 y=0，船头朝 +Z。
 */
export function ShipModel() {
  const { scene, animations } = useGLTF(MODEL_URL)
  const mixer = useRef<THREE.AnimationMixer | null>(null)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    clone.scale.setScalar(TARGET_LENGTH / size.z)

    // 冒烟粒子会把包围盒顶得很高，只按 X/Z 居中，纵向保持船底在 0
    const scaled = new THREE.Box3().setFromObject(clone)
    clone.position.set(-(scaled.min.x + scaled.max.x) / 2, 0, -(scaled.min.z + scaled.max.z) / 2)
    return clone
  }, [scene])

  useEffect(() => {
    if (!animations.length) return
    const m = new THREE.AnimationMixer(model)
    m.clipAction(animations[0]).play()
    mixer.current = m

    return () => {
      m.stopAllAction()
      m.uncacheRoot(model)
      mixer.current = null
    }
  }, [model, animations])

  useFrame((_, delta) => {
    mixer.current?.update(Math.min(delta, 0.1))
  })

  return <primitive object={model} />
}

useGLTF.preload(MODEL_URL)
