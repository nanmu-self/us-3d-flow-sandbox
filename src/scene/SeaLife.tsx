import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGLTF } from './gltf'

interface CreatureProps {
  url: string
  /** 归一化基准：按哪个轴缩放到 target */
  axis: 'x' | 'y' | 'z'
  target: number
  /** 模型自带的循环动画名，找不到就用第一条 */
  clip: string
  /** 水面上的基准高度（负值让身体压进水里） */
  y: number
  /** 巡游圆心的 (x, z) 与半径 */
  center: [number, number]
  radius: number
  /** 角速度（弧度 / 秒） */
  speed: number
  phase: number
  bob: number
  /** 半透明材质（水母）：关掉深度写入，避免透明面互相硬切 */
  translucent?: boolean
}

function Creature({
  url,
  axis,
  target,
  clip,
  y,
  center,
  radius,
  speed,
  phase,
  bob,
  translucent = false,
}: CreatureProps) {
  const { scene, animations } = useGLTF(url)
  const group = useRef<THREE.Group>(null)
  const mixer = useRef<THREE.AnimationMixer | null>(null)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    clone.scale.setScalar(target / size[axis])

    // 只做水平居中，纵向保持模型原点，方便按水线摆放
    const scaled = new THREE.Box3().setFromObject(clone)
    clone.position.set(-(scaled.min.x + scaled.max.x) / 2, 0, -(scaled.min.z + scaled.max.z) / 2)

    if (translucent) {
      clone.traverse((child) => {
        const mesh = child as THREE.Mesh
        if (!mesh.isMesh) return
        const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        list.forEach((item) => {
          item.transparent = true
          item.depthWrite = false
        })
      })
    }

    return clone
  }, [scene, axis, target, translucent])

  useEffect(() => {
    if (!animations.length) return
    const mixerInstance = new THREE.AnimationMixer(model)
    const found = animations.find((item) => item.name === clip) ?? animations[0]
    mixerInstance.clipAction(found).play()
    mixer.current = mixerInstance

    return () => {
      mixerInstance.stopAllAction()
      mixerInstance.uncacheRoot(model)
      mixer.current = null
    }
  }, [model, animations, clip])

  useFrame((state, delta) => {
    mixer.current?.update(Math.min(delta, 0.1))

    const target3 = group.current
    if (!target3) return

    const t = state.clock.elapsedTime * speed + phase
    target3.position.set(
      center[0] + Math.cos(t) * radius,
      y + Math.sin(t * 2.3) * bob,
      center[1] + Math.sin(t) * radius,
    )
    // 让模型本地 +Z（头朝向）沿圆周切线
    target3.rotation.y = -t
  })

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  )
}

/**
 * 海面生物：在水面附近绕圈巡游，带模型自带的游动动画。
 * 都放在中美之间的开阔海域，避开航线与船舶航道。
 */
export function SeaLife() {
  return (
    <group>
      {/* 尖吻鲭鲨：背部露出水面，绕圈快一点 */}
      <Creature
        url="/models/mako-shark.glb"
        axis="z"
        target={0.55}
        clip="Swim"
        y={0.04}
        center={[-1.0, 3.0]}
        radius={1.6}
        speed={0.19}
        phase={0.4}
        bob={0.015}
      />

      {/* 纳氏鹞鲼：扁平，浮在水面上慢慢绕 */}
      <Creature
        url="/models/spotted-eagle-ray.glb"
        axis="x"
        target={0.7}
        clip="Swim"
        y={0.03}
        center={[1.8, -3.2]}
        radius={1.4}
        speed={0.13}
        phase={2.1}
        bob={0.012}
      />

      {/* 海月水母：伞盖浮出水面，触手沉在水下 */}
      <Creature
        url="/models/moon-jellyfish-0fa43c.glb"
        axis="y"
        target={0.62}
        clip="Swim"
        y={-0.3}
        center={[-3.6, 4.0]}
        radius={0.5}
        speed={0.06}
        phase={1.2}
        bob={0.02}
        translucent
      />
    </group>
  )
}
