import { useMemo } from 'react'
import { OceanSurface } from './OceanSurface'
import { GROUND_D, GROUND_W, buildWorldTexture } from './worldTexture'

/**
 * 沙盘底板：运行时用 Canvas 画出来的世界地图贴图（深海渐变 + 经纬网 + 中美轮廓），
 * 上面再叠一层带陆地遮罩的海面波纹。不请求任何外部图片。
 */
export function WorldMap() {
  const { map, mask } = useMemo(() => buildWorldTexture(), [])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <planeGeometry args={[GROUND_W, GROUND_D]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>

      <OceanSurface map={map} mask={mask} />
    </group>
  )
}
