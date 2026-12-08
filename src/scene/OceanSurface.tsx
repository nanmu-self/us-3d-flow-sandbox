import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GROUND_D, GROUND_W } from './worldTexture'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * 海面波纹：三组不同方向的正弦波叠加出缓慢起伏的浪，
 * 再用陆地遮罩把波纹裁掉，只在「海」上流动，陆地上保持干净的贴图。
 */
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uMask;
  uniform vec3 uCrest;
  uniform vec3 uDeep;
  varying vec2 vUv;

  void main() {
    float land = texture2D(uMask, vUv).r;

    // 换算到世界单位尺度，让波纹大小和沙盘对得上
    vec2 p = vUv * vec2(${GROUND_W.toFixed(1)}, ${GROUND_D.toFixed(1)});
    float t = uTime * 0.42;

    // 沿 x 拉长的细密波纹：y 方向高频、x 方向低频，视觉上像一层层横向的浪
    float ripple = sin(p.y * 6.4 + sin(p.x * 0.55 + t * 0.35) * 2.1 + t * 1.25)
                 + 0.55 * sin(p.y * 11.3 - p.x * 0.9 - t * 1.9);
    float crest = smoothstep(0.95, 1.45, ripple);

    // 一条缓慢横向漂移的反光带，模拟月光 / 天光在海面上的长条高光
    float band = smoothstep(0.88, 1.0, sin(p.y * 0.52 - uTime * 0.22 + p.x * 0.11));

    float sea = 1.0 - land;
    // 大尺度的明暗分区：让波纹一片一片地出现，而不是整块海面均匀铺满
    float swell = 0.45 + 0.55 * sin(p.x * 0.19 + p.y * 0.12 + uTime * 0.06);
    float alpha = sea * (crest * 0.09 * swell + band * 0.022);
    vec3 color = mix(uDeep, uCrest, clamp(crest * 0.85 + band * 0.35, 0.0, 1.0));

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

/** 盖在底图上的海面波纹层：只有一层透明着色器，不增加几何负担 */
export function OceanSurface({ mask }: { mask: THREE.Texture }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMask: { value: mask },
      uCrest: { value: new THREE.Color('#2f9fd0') },
      uDeep: { value: new THREE.Color('#0a2c44') },
    }),
    [mask],
  )

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.006} renderOrder={1}>
      <planeGeometry args={[GROUND_W, GROUND_D]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}
