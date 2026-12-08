// scene-bump
import { Suspense, useMemo } from 'react'
import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { Vector3 } from 'three'
import { FLOW_NODES } from '../data/flow'
import { useSandbox } from '../state/sandbox'
import { CameraRig } from './CameraRig'
import { Containers } from './Containers'
import { Forklift } from './Forklift'
import { LabelProjector } from './LabelProjector'
import { NodeMarker } from './NodeMarker'
import { RouteLine } from './RouteLine'
import { SeaLife } from './SeaLife'
import { StudioEnv } from './StudioEnv'
import { Truck } from './Truck'
import { Vehicles } from './Vehicles'
import { Warehouse } from './Warehouse'
import { WorldMap } from './WorldMap'
import { OVERVIEW, getCurve, nodePosition, seaLane } from './geometry'
import type { Tone } from './geometry'

interface MarkerSpec {
  key: string
  index: number
  tone: Tone
  position: Vector3
}

/** 3D 沙盘：空运、海运两条航线并行。几何体全部程序化生成，后续可替换成 GLB 低模。 */
export function SandboxScene() {
  const { activeIndex, mode, focusNode } = useSandbox()

  const airCurve = useMemo(() => getCurve('air'), [])
  const seaCurve = useMemo(() => getCurve('sea'), [])
  const seaRange = useMemo(() => seaLane(seaCurve), [seaCurve])

  const markers = useMemo<MarkerSpec[]>(() => {
    const list: MarkerSpec[] = []
    FLOW_NODES.forEach((node, index) => {
      if (index === 2) {
        list.push({ key: 'trunk-air', index, tone: 'air', position: nodePosition(2, 'air') })
        list.push({ key: 'trunk-sea', index, tone: 'sea', position: nodePosition(2, 'sea') })
        return
      }
      list.push({ key: node.id, index, tone: 'base', position: nodePosition(index) })
    })
    return list
  }, [])

  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{
        position: [OVERVIEW.position.x, OVERVIEW.position.y, OVERVIEW.position.z],
        fov: 42,
        near: 0.1,
        far: 140,
      }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#060d16')}
    >
      <fog attach="fog" args={['#060d16', 26, 66]} />

      <hemisphereLight args={['#9adcff', '#0a1a2a', 1.1]} />
      <directionalLight position={[8, 14, 6]} intensity={1.6} />
      <directionalLight position={[-10, 6, -8]} intensity={0.6} color="#2f7fd0" />

      <WorldMap />

      <Suspense fallback={null}>
        <StudioEnv />
        {/* 国内集货仓 / 美国海外仓：带装卸月台的 GLB，月台门朝 +Z */}
        <Warehouse position={[-10.8, 0.02, -0.7]} />
        <Warehouse position={[10.6, 0.02, -1.4]} />
        {/* 国内集货仓旁的揽收卡车，模型来自 Blender 导出的 truck.glb */}
        <Truck position={[-11.8, 0.02, 1.7]} rotationY={Math.PI} />
        {/* 集装箱堆场：国内仓 2 个、美国海外仓旁 4 个 */}
        <Containers />
        {/* 两处仓库旁的叉车：模型货叉朝本地 +Z（Steel 齿在 z 0.75~2.2），转过来对着堆场 */}
        <Forklift position={[-9.9, 0, 2.3]} rotationY={Math.PI / 2} />
        <Forklift position={[8.1, 0, 1.4]} />
        {/* 海面生物：鲨鱼 / 鹰鳐 / 水母，在中美之间的开阔海域巡游 */}
        <SeaLife />
      </Suspense>

      <RouteLine curve={airCurve} tone="air" speed={0.05} />
      <RouteLine curve={seaCurve} tone="sea" speed={0.022} />

      <Vehicles curve={airCurve} kind="air" speed={0.05} start={0.1} />
      <Vehicles
        curve={seaCurve}
        kind="sea"
        speed={0.022}
        start={seaRange[0] + 0.1}
        yOffset={-0.66}
        range={seaRange}
      />

      {markers.map((marker) => (
        <NodeMarker
          key={marker.key}
          index={marker.index}
          position={marker.position}
          tone={marker.tone}
          active={activeIndex === marker.index}
          onSelect={focusNode}
        />
      ))}

      <CameraRig />
      <LabelProjector />

      <OrbitControls
        makeDefault
        enabled={mode === 'explore'}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={5}
        maxDistance={32}
        maxPolarAngle={Math.PI / 2.05}
        target={[OVERVIEW.target.x, OVERVIEW.target.y, OVERVIEW.target.z]}
      />
    </Canvas>
  )
}
