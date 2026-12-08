import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { labelAnchors } from './geometry'
import { publishLabel } from './labelBus'

/** 把节点锚点投影成屏幕坐标，交给 Canvas 外的 DOM 标签层 */
export function LabelProjector() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const scratch = useMemo(() => new THREE.Vector3(), [])
  const anchors = useMemo(() => labelAnchors().map((anchor) => anchor.position), [])

  useFrame(() => {
    for (let slot = 0; slot < anchors.length; slot += 1) {
      scratch.copy(anchors[slot]).project(camera)
      const x = (scratch.x * 0.5 + 0.5) * size.width
      const y = (-scratch.y * 0.5 + 0.5) * size.height
      const inFront = scratch.z > -1 && scratch.z < 1
      const visible = inFront && x > -60 && x < size.width + 60 && y > -20 && y < size.height + 20
      publishLabel(slot, x, y, visible)
    }
  })

  return null
}
