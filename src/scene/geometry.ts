import * as THREE from 'three'
import { FLOW_NODES } from '../data/flow'
import type { Transport } from '../data/flow'

type Tuple3 = [number, number, number]

/** 两条线路的视觉色：空运青、海运琥珀 */
export type Tone = 'air' | 'sea' | 'base'

export const TONE_COLOR: Record<Tone, string> = {
  air: '#38e0ff',
  sea: '#ffb545',
  base: '#38e0ff',
}

export const TONE_GLOW: Record<Tone, string> = {
  air: '#c9fbff',
  sea: '#ffe6b8',
  base: '#c9fbff',
}

/** 7 个流程节点在沙盘上的位置；索引 2（头程干线）在两条线路上各有一个 */
const GROUND_NODES: Record<number, Tuple3> = {
  0: [-10.2, 0.5, 2.2],
  1: [-7.48, 0.5, 1.65],
  3: [5.6, 0.5, -1.6],
  4: [7.8, 0.5, 1.2],
  5: [10.0, 0.5, 1.1],
  6: [12.4, 0.5, 0.6],
}

const TRUNK_NODES: Record<Transport, Tuple3> = {
  air: [-0.8, 4.2, 0],
  // 海运贴海面，给船留出船体高度
  sea: [-0.8, 0.55, 0],
}

export function nodePosition(index: number, transport: Transport = 'air'): THREE.Vector3 {
  const tuple = index === 2 ? TRUNK_NODES[transport] : (GROUND_NODES[index] ?? [0, 0.5, 0])
  return new THREE.Vector3(tuple[0], tuple[1], tuple[2])
}

const curveCache = new Map<Transport, THREE.CatmullRomCurve3>()

/** 中国 → 美国的示意航线：空运走高空弧线，海运贴海面，两条同时存在 */
export function getCurve(transport: Transport): THREE.CatmullRomCurve3 {
  const cached = curveCache.get(transport)
  if (cached) return cached

  const trunk = nodePosition(2, transport)
  const midHeight = transport === 'air' ? 2.6 : 0.5

  const points: Tuple3[] = [
    [-11.0, 0.5, 2.4],
    [GROUND_NODES[0][0], GROUND_NODES[0][1], GROUND_NODES[0][2]],
    [GROUND_NODES[1][0], GROUND_NODES[1][1], GROUND_NODES[1][2]],
    [-4.4, midHeight, 1.6],
    [trunk.x, trunk.y, trunk.z],
    [2.2, midHeight, -1.6],
    [GROUND_NODES[3][0], GROUND_NODES[3][1], GROUND_NODES[3][2]],
    [GROUND_NODES[4][0], GROUND_NODES[4][1], GROUND_NODES[4][2]],
    [GROUND_NODES[5][0], GROUND_NODES[5][1], GROUND_NODES[5][2]],
    [GROUND_NODES[6][0], GROUND_NODES[6][1], GROUND_NODES[6][2]],
    [13.0, 0.5, -0.2],
  ]

  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'catmullrom',
    0.4,
  )
  curveCache.set(transport, curve)
  return curve
}

/**
 * 海运工具的活动范围：从离开中国海岸到抵达美国海岸之间的那一段。
 * 船再往前开就上岸了，所以只在这段里循环，靠淡入淡出掩盖循环点。
 */
export function seaLane(curve: THREE.CatmullRomCurve3): [number, number] {
  const samples = 400
  let t0 = 0
  let t1 = 1
  let leftShore = false

  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples
    const point = curve.getPointAt(t)
    if (!leftShore && point.x > -6.2) {
      leftShore = true
      t0 = t
    }
    if (leftShore && point.x > 4.1) {
      t1 = t
      break
    }
  }

  return [t0, Math.max(t1, t0 + 0.1)]
}

/** 总览视角：需要完整覆盖 -12.6 ~ 13.4 的沙盘宽度，留出两侧标签空间 */
export const OVERVIEW = {
  position: new THREE.Vector3(2.2, 13.1, 20.6),
  target: new THREE.Vector3(1.6, 0.4, 0.2),
}

export function focusView(index: number) {
  // 干线节点在两条线上各有一个，取中间高度，把飞机和船一起框进来
  const anchor = index === 2 ? new THREE.Vector3(-0.8, 2.4, 0) : nodePosition(index)
  const offset = index === 2 ? new THREE.Vector3(1.6, 5.4, 11.2) : new THREE.Vector3(1.6, 4.4, 7.6)

  return {
    position: new THREE.Vector3(anchor.x + offset.x, anchor.y + offset.y, anchor.z + offset.z),
    target: anchor,
  }
}

export interface LabelAnchor {
  index: number
  no: string
  text: string
  tone: Tone
  position: THREE.Vector3
}

/** 3D 标签锚点：干线节点拆成「03 空运」「03 海运」两个 */
export function labelAnchors(): LabelAnchor[] {
  const anchors: LabelAnchor[] = []

  FLOW_NODES.forEach((node, index) => {
    if (index === 2) {
      for (const tone of ['air', 'sea'] as const) {
        const point = nodePosition(2, tone)
        point.y += 0.34
        anchors.push({
          index,
          no: node.no,
          text: tone === 'air' ? '空运' : '海运',
          tone,
          position: point,
        })
      }
      return
    }

    const point = nodePosition(index)
    point.y += 0.34
    anchors.push({ index, no: node.no, text: node.short, tone: 'base', position: point })
  })

  return anchors
}
