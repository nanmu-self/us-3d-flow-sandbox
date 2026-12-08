import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GROUND_D, GROUND_W } from './worldTexture'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  #include <fog_pars_vertex>

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

/**
 * 海面：不是「贴一张波纹图」，而是真的按水面来算光。
 *
 * 1. 五层不同方向 / 频率 / 速度的行波叠出波高场，同时拿到坡度和高度；
 * 2. 高度决定波峰波谷的明暗（俯视时最直观），坡度决定法线，再跟太阳方向做漫反射；
 * 3. 再用半角向量算高光——波峰恰好把太阳反到眼睛里时才会亮，所以海面会「闪」；
 * 4. 菲涅耳：越接近平视，海面越像镜子，远处泛出天光色；
 * 底图（深海渐变 + 经纬网）仍然作为海水的底色被采样进来，所以网格不会丢。
 */
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uMap;
  uniform sampler2D uMask;
  uniform vec3 uSun;
  uniform vec3 uSky;
  varying vec2 vUv;
  varying vec3 vWorld;
  #include <fog_pars_fragment>

  void main() {
    float land = texture2D(uMask, vUv).r;
    vec3 base = texture2D(uMap, vUv).rgb;

    vec2 p = vWorld.xz;
    float t = uTime;

    // 先用一层极慢的「流场」把采样坐标扭一下。这是海面看起来「活」的关键：
    // 不加这层，四层行波叠出来依然是笔直的平行条纹，像一块会平移的布。
    // 低频大浪扭得狠（掰成弧段），高频细纹只轻微扭（否则会被搅成噪点）。
    vec2 warp = vec2(
      sin(p.y * 0.31 + t * 0.17) + sin(p.y * 0.19 - t * 0.11),
      cos(p.x * 0.27 - t * 0.15) + cos(p.x * 0.23 + t * 0.09)
    ) * 1.25;
    vec2 q = p + warp;
    vec2 qFine = p + warp * 0.35;

    // 四层不同方向、不同波长的行波。方向取无理数比例，叠起来不会看出周期。
    vec2 d1 = normalize(vec2( 1.00,  0.30));
    vec2 d2 = normalize(vec2(-0.60,  1.00));
    vec2 d3 = normalize(vec2( 0.35, -1.00));
    vec2 d4 = normalize(vec2( 1.00, -0.80));

    float ph1 = dot(q, d1) * 1.60 + t * 1.10;
    float ph2 = dot(q, d2) * 3.40 + t * 1.75;
    float ph3 = dot(qFine, d3) * 6.80 - t * 2.45;
    float ph4 = dot(qFine, d4) * 12.0 + t * 3.40;

    // 波高场：幅度归一化到 ±1，只用来算明暗（真实水面没这么陡，纯视觉取舍）
    // 最低频那层权重压得很低，否则会在画面上拉出一道贯穿全屏的长条纹，像划痕
    float h = sin(ph1) * 0.15 + sin(ph2) * 0.27 + sin(ph3) * 0.28 + sin(ph4) * 0.30;

    // 坡度：同样的相位，但按真实水面的平缓程度取小系数，供法线使用
    vec2 slope = d1 * (cos(ph1) * 0.062)
               + d2 * (cos(ph2) * 0.070)
               + d3 * (cos(ph3) * 0.050)
               + d4 * (cos(ph4) * 0.048);

    float relief = clamp(h * 0.5 + 0.5, 0.0, 1.0);

    vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 L = normalize(uSun);
    vec3 H = normalize(L + V);

    // 朝向太阳的坡面再亮一点（水面的法线几乎都朝上，所以斜率小也得把系数放大才看得出立体）
    float diffuse = 0.64 + 0.36 * max(dot(N, L), 0.0);
    // 高光分两层：宽的柔光让海面「湿润」，紧的碎光让波峰闪
    float ndh = max(dot(N, H), 0.0);
    float sheen = pow(ndh, 12.0);
    float spec = pow(ndh, 320.0);
    // 菲涅耳：掠射角越大越像镜面，远处泛出天光色
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);

    // 海水本身很暗，只靠乘法调明暗看不出来；波峰处补一点天光散射，起伏才立得住
    float swell = relief * relief;

    // 浪尖的一线亮光：光打在高处才会亮，这是海面最抓眼的细节
    float crestLine = smoothstep(0.62, 0.96, relief);

    vec3 color = base * (0.78 + 0.40 * relief) * diffuse;
    color += vec3(0.06, 0.20, 0.32) * swell * 0.070;
    color += vec3(0.26, 0.50, 0.70) * crestLine * 0.045;
    color += uSky * fresnel * 0.16;
    color += vec3(0.80, 0.92, 1.0) * sheen * 0.008;
    color += vec3(0.92, 0.97, 1.0) * spec * 0.075;

    gl_FragColor = vec4(color, 1.0 - land);
    #include <fog_fragment>
    #include <colorspace_fragment>
  }
`

/** 盖在底图上的海面：一层透明着色器，不增加几何负担，也不需要任何贴图资源 */
export function OceanSurface({ map, mask }: { map: THREE.Texture; mask: THREE.Texture }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  // ShaderMaterial 开了 fog 之后，渲染器每帧会去写 fogColor / fogNear / fogFar，
  // 所以这几个 uniform 必须自己声明（直接从 UniformsLib.fog 合进来）
  const uniforms = useMemo(() => {
    const merged = THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uMap: { value: null },
        uMask: { value: null },
        // 和场景里那盏主平行光同方向（8, 14, 6）
        uSun: { value: new THREE.Vector3(0.32, 0.82, -0.47).normalize() },
        uSky: { value: new THREE.Color('#1d4f70') },
      },
    ])
    merged.uMap.value = map
    merged.uMask.value = mask
    return merged
  }, [map, mask])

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
        fog
        toneMapped={false}
      />
    </mesh>
  )
}
