import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TONE_COLOR } from './geometry'
import type { Tone } from './geometry'

const PARTICLE_COUNT = 90

/** 一张柔边圆点贴图，让粒子是「光斑」而不是硬邦邦的方块 */
function useSpriteTexture() {
  return useMemo(() => {
    const size = 64
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.22, 'rgba(255,255,255,0.9)')
    grad.addColorStop(0.55, 'rgba(255,255,255,0.22)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
}

/** 沿航线流动的货物光点：两层点云叠出「亮核 + 光晕」，跟着运输工具一起往前跑 */
function FlowParticles({
  curve,
  color,
  speed,
}: {
  curve: THREE.CatmullRomCurve3
  color: string
  speed: number
}) {
  const haloRef = useRef<THREE.Points>(null)
  const coreRef = useRef<THREE.Points>(null)
  const sprite = useSpriteTexture()
  const scratch = useMemo(() => new THREE.Vector3(), [])

  // 亮核和光晕共用一份顶点数据，只往 GPU 传一次
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3))
    return geo
  }, [])

  useFrame((state) => {
    if (!coreRef.current || !haloRef.current) return
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute
    const offset = (state.clock.elapsedTime * speed) % 1

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const t = (i / PARTICLE_COUNT + offset) % 1
      curve.getPointAt(t, scratch)
      attr.setXYZ(i, scratch.x, scratch.y, scratch.z)
    }
    attr.needsUpdate = true
  })

  return (
    <group>
      <points ref={haloRef} geometry={geometry} frustumCulled={false} renderOrder={3}>
        <pointsMaterial
          size={0.36}
          map={sprite}
          color={color}
          transparent
          opacity={0.35}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <points ref={coreRef} geometry={geometry} frustumCulled={false} renderOrder={4}>
        <pointsMaterial
          size={0.12}
          map={sprite}
          color={color}
          transparent
          opacity={0.95}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  )
}

const dashVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * 沿管道滚动的虚线：vUv.x 就是管道的走向参数（0 在中国，1 在美国），
 * 所以只要让 fract() 的相位随时间变小，光段就会稳定地从中国流向美国。
 */
const dashFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uRepeat;
  uniform float uSpeed;
  uniform float uBase;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float s = fract(vUv.x * uRepeat - uTime * uSpeed);
    // 头亮尾淡的一小段拖尾，看起来像一队货在跑
    float dash = smoothstep(0.0, 0.02, s) * (1.0 - smoothstep(0.06, 0.34, s));
    float alpha = uBase + dash * 0.95;
    vec3 color = mix(uColor, vec3(1.0), dash * 0.65);
    gl_FragColor = vec4(color, alpha);
  }
`

/** 一条航线：外发光 + 滚动的流动虚线 + 沿线奔跑的货物光点 */
export function RouteLine({
  curve,
  tone,
  speed = 0.05,
}: {
  curve: THREE.CatmullRomCurve3
  tone: Tone
  /** 沿整条航线每秒推进的比例，和运输工具同速 */
  speed?: number
}) {
  const color = TONE_COLOR[tone]
  const repeat = tone === 'sea' ? 22 : 30

  const dashMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRepeat: { value: repeat },
        uSpeed: { value: repeat * speed },
        uBase: { value: 0.16 },
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader: dashVertexShader,
      fragmentShader: dashFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  }, [color, repeat, speed])

  useFrame((state) => {
    dashMaterial.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <group>
      {/* 航线外圈的一层柔光 */}
      <mesh renderOrder={2}>
        <tubeGeometry args={[curve, 220, tone === 'sea' ? 0.05 : 0.055, 8, false]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* 管道本体：常亮底光 + 滚动虚线 */}
      <mesh renderOrder={2}>
        <tubeGeometry args={[curve, 220, tone === 'sea' ? 0.022 : 0.026, 8, false]} />
        <primitive object={dashMaterial} attach="material" />
      </mesh>

      <FlowParticles curve={curve} color={color} speed={speed} />
    </group>
  )
}
