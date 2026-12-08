import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useSandbox } from '../state/sandbox'
import { OVERVIEW, focusView } from './geometry'

interface ControlsLike {
  target: THREE.Vector3
  update: () => void
}

/** 单段飞行时长：比自动播放的停留时间短，保证「飞到位 → 停留读数 → 再飞」的节奏 */
const FLIGHT_MS = 1300

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

/**
 * 镜头运镜：引导模式沿节点推进，自由探索模式只在用户点节点时飞一次，
 * 其余时间把控制权交还给 OrbitControls。
 */
export function CameraRig() {
  const { activeIndex, cardOpen } = useSandbox()
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls) as unknown as ControlsLike | null

  const flight = useRef({
    startedAt: 0,
    active: false,
    fromPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  })

  useEffect(() => {
    const view = activeIndex !== null && cardOpen ? focusView(activeIndex) : OVERVIEW
    const current = flight.current
    current.fromPos.copy(camera.position)
    current.fromTarget.copy(controls?.target ?? OVERVIEW.target)
    current.toPos.copy(view.position)
    current.toTarget.copy(view.target)
    current.startedAt = performance.now()
    current.active = true
  }, [activeIndex, cardOpen, camera, controls])

  useFrame(() => {
    const current = flight.current
    if (!current.active) return

    const ratio = Math.min((performance.now() - current.startedAt) / FLIGHT_MS, 1)
    const eased = easeInOut(ratio)

    camera.position.lerpVectors(current.fromPos, current.toPos, eased)
    if (controls) {
      controls.target.lerpVectors(current.fromTarget, current.toTarget, eased)
      controls.update()
    } else {
      camera.lookAt(current.toTarget)
    }

    if (ratio >= 1) current.active = false
  })

  return null
}
