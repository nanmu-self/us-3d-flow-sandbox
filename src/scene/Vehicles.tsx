import { Suspense, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { AirplaneModel } from './AirplaneModel'
import { ShipModel } from './ShipModel'

/** 干线运输工具：沿各自航线巡航，空运是 GLB 飞机、海运是 GLB 明轮蒸汽船，两条线同时跑 */
export function Vehicles({
  curve,
  kind,
  speed,
  start,
  yOffset = 0,
  range = [0, 1],
}: {
  curve: THREE.CatmullRomCurve3
  kind: 'air' | 'sea'
  speed: number
  start: number
  /** 让船底压到水面的垂直偏移（世界坐标） */
  yOffset?: number
  /** 只在这一段航线上往返（海运限制在真正的海面上，别开上岸） */
  range?: [number, number]
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [t0, t1] = range
  const limited = t0 > 0 || t1 < 1
  const progress = useRef(Math.min(Math.max(start, t0), t1))
  const lookAt = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    progress.current += Math.min(delta, 0.1) * speed
    if (progress.current > t1) progress.current = t0

    const t = progress.current
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)

    group.position.copy(point)
    group.position.y += yOffset
    // 朝向要从「已经下移过的实际位置」出发，否则船会被瞄准高处的航线点而抬头
    lookAt.copy(group.position).add(tangent)
    group.lookAt(lookAt)

    // 出港 / 到港时淡入淡出，避免循环回起点时「瞬移」
    if (limited) {
      const local = t1 > t0 ? (t - t0) / (t1 - t0) : 0
      const fadeIn = THREE.MathUtils.smoothstep(local, 0, 0.05)
      const fadeOut = 1 - THREE.MathUtils.smoothstep(local, 0.95, 1)
      group.scale.setScalar(Math.min(fadeIn, fadeOut))
    }
  })

  return (
    <group ref={groupRef}>
      <Suspense fallback={null}>{kind === 'air' ? <AirplaneModel /> : <ShipModel />}</Suspense>
    </group>
  )
}
