import * as THREE from 'three'
import { CN_RINGS, US_RINGS } from '../data/geo'
import { CN_PLATE, US_PLATE, createProjection } from './projection'
import type { GeoRing, Plate, Projection } from './projection'

/** 海面底板的尺寸，和 WorldMap 里的 planeGeometry 保持一致 */
export const GROUND_W = 54
export const GROUND_D = 36

const TEX_W = 2048
const TEX_H = 1366
const MASK_W = 1024
const MASK_H = 683

type Pt = [number, number]

/** 沙盘坐标 → 贴图像素（贴图 v 轴朝北，和 plane 绕 X 轴 -90° 后的朝向对齐） */
function px(x: number, z: number, w = TEX_W, h = TEX_H): Pt {
  return [((x + GROUND_W / 2) / GROUND_W) * w, ((z + GROUND_D / 2) / GROUND_D) * h]
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas
}

/** 把一圈经纬度画进 Path2D */
function ringPath(proj: Projection, ring: GeoRing, w = TEX_W, h = TEX_H) {
  const path = new Path2D()
  ring.forEach(([lon, lat], i) => {
    const [x, z] = proj.project(lon, lat)
    const [cx, cy] = px(x, z, w, h)
    if (i === 0) path.moveTo(cx, cy)
    else path.lineTo(cx, cy)
  })
  path.closePath()
  return path
}

function buildPaths(proj: Projection, rings: GeoRing[], w = TEX_W, h = TEX_H) {
  return rings.map((ring) => ringPath(proj, ring, w, h))
}

/** 一层很淡的噪点，避免大面积渐变出现色带 */
function noisePattern(ctx: CanvasRenderingContext2D) {
  const size = 128
  const tile = makeCanvas(size, size)
  const tctx = tile.getContext('2d')!
  const data = tctx.createImageData(size, size)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 120 + Math.random() * 135
    data.data[i] = v
    data.data[i + 1] = v
    data.data[i + 2] = v
    data.data[i + 3] = 26
  }
  tctx.putImageData(data, 0, 0)
  return ctx.createPattern(tile, 'repeat')!
}

function drawOcean(ctx: CanvasRenderingContext2D) {
  // 由远及近的深蓝渐变：远端压暗，中景略亮，近景再收一点，形成「深海—浅海」的层次
  const base = ctx.createLinearGradient(0, 0, 0, TEX_H)
  base.addColorStop(0, '#02080f')
  base.addColorStop(0.34, '#04131f')
  base.addColorStop(0.62, '#061b28')
  base.addColorStop(1, '#030d17')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, TEX_W, TEX_H)

  // 太平洋中部一团柔光，让中间不像一块死黑
  const [gx, gy] = px(-0.6, 0.6)
  const glow = ctx.createRadialGradient(gx, gy, 40, gx, gy, TEX_W * 0.42)
  glow.addColorStop(0, 'rgba(38, 122, 172, 0.17)')
  glow.addColorStop(0.45, 'rgba(24, 80, 124, 0.08)')
  glow.addColorStop(1, 'rgba(4, 16, 28, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, TEX_W, TEX_H)

  // 四角压暗，把视线收到沙盘中间
  const vignette = ctx.createRadialGradient(
    TEX_W / 2,
    TEX_H * 0.52,
    TEX_H * 0.2,
    TEX_W / 2,
    TEX_H * 0.52,
    TEX_W * 0.72,
  )
  vignette.addColorStop(0, 'rgba(2, 8, 14, 0)')
  vignette.addColorStop(1, 'rgba(2, 8, 14, 0.72)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, TEX_W, TEX_H)
}

function drawGraticule(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.lineWidth = 1
  for (let x = -GROUND_W / 2; x <= GROUND_W / 2; x += 2) {
    const major = Math.abs(x % 6) < 0.001
    const [cx] = px(x, 0)
    ctx.strokeStyle = major ? 'rgba(88, 186, 228, 0.16)' : 'rgba(74, 158, 200, 0.08)'
    ctx.beginPath()
    ctx.moveTo(cx, 0)
    ctx.lineTo(cx, TEX_H)
    ctx.stroke()
  }
  for (let z = -GROUND_D / 2; z <= GROUND_D / 2; z += 2) {
    const major = Math.abs(z % 6) < 0.001
    const [, cy] = px(0, z)
    ctx.strokeStyle = major ? 'rgba(88, 186, 228, 0.16)' : 'rgba(74, 158, 200, 0.08)'
    ctx.beginPath()
    ctx.moveTo(0, cy)
    ctx.lineTo(TEX_W, cy)
    ctx.stroke()
  }
  ctx.restore()
}

interface LandStyle {
  /** 陆地填充的南北渐变 */
  fillFrom: string
  fillMid: string
  fillTo: string
  /** 海岸线颜色 */
  coast: string
  /** 海岸外发光 */
  glow: string
}

const CN_STYLE: LandStyle = {
  fillFrom: '#3589ad',
  fillMid: '#215e7e',
  fillTo: '#0e3850',
  coast: 'rgba(198, 248, 255, 0.5)',
  glow: 'rgba(80, 210, 255, 0.36)',
}

const US_STYLE: LandStyle = {
  fillFrom: '#3383a7',
  fillMid: '#205a79',
  fillTo: '#0d354c',
  coast: 'rgba(198, 248, 255, 0.48)',
  glow: 'rgba(80, 210, 255, 0.34)',
}

function drawLand(ctx: CanvasRenderingContext2D, paths: Path2D[], style: LandStyle, plate: Plate) {
  const [, top] = px(0, plate.z0)
  const [, bottom] = px(0, plate.z1)

  // 1) 投影：往南偏一点画一层模糊暗影，让大陆看起来是「浮起来的一块板」
  ctx.save()
  ctx.translate(0, 10)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)'
  ctx.shadowBlur = 34
  ctx.fillStyle = 'rgba(1, 6, 12, 0.95)'
  for (const path of paths) ctx.fill(path)
  ctx.restore()

  // 2) 陆地本体：由北向南的渐变，北侧亮、南侧沉，避免变成一块死板的纯色
  const fill = ctx.createLinearGradient(0, top - 40, 0, bottom + 40)
  fill.addColorStop(0, style.fillFrom)
  fill.addColorStop(0.52, style.fillMid)
  fill.addColorStop(1, style.fillTo)
  ctx.save()
  ctx.shadowColor = style.glow
  ctx.shadowBlur = 22
  ctx.fillStyle = fill
  for (const path of paths) ctx.fill(path)
  ctx.restore()

  // 2.5) 陆地内部的微弱起伏：soft-light 叠一层噪点，避免整块陆地像一块塑料板
  const grain = noisePattern(ctx)
  for (const path of paths) {
    ctx.save()
    ctx.clip(path)
    ctx.globalCompositeOperation = 'soft-light'
    ctx.globalAlpha = 0.5
    ctx.fillStyle = grain
    ctx.fillRect(0, 0, TEX_W, TEX_H)
    ctx.restore()
  }

  // 3) 贴着海岸的内侧一圈极淡的暗边，只有一点点，用来收住陆地边缘
  for (const path of paths) {
    ctx.save()
    ctx.clip(path)
    ctx.lineJoin = 'round'
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(4, 18, 30, 0.22)'
    ctx.stroke(path)
    ctx.restore()
  }

  // 3.5) 陆地上的经纬网：和海里那层接上，整块沙盘像同一张图纸
  for (const path of paths) {
    ctx.save()
    ctx.clip(path)
    ctx.lineWidth = 1
    for (let x = -GROUND_W / 2; x <= GROUND_W / 2; x += 2) {
      const [cx] = px(x, 0)
      ctx.strokeStyle = 'rgba(210, 245, 255, 0.07)'
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, TEX_H)
      ctx.stroke()
    }
    for (let z = -GROUND_D / 2; z <= GROUND_D / 2; z += 2) {
      const [, cy] = px(0, z)
      ctx.strokeStyle = 'rgba(210, 245, 255, 0.07)'
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(TEX_W, cy)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 4) 海岸线：细亮线 + 外发光
  ctx.save()
  ctx.lineJoin = 'round'
  ctx.shadowColor = style.glow
  ctx.shadowBlur = 10
  ctx.lineWidth = 1.2
  ctx.strokeStyle = style.coast
  for (const path of paths) ctx.stroke(path)
  ctx.restore()
}

/**
 * 南海诸岛：在海南岛东南的海面上画九段线和几处岛礁点，不套边框，
 * 避免在 3D 视角下变成一块看不懂的小方块。
 */
function drawSouthSeaInset(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.strokeStyle = 'rgba(150, 236, 255, 0.34)'
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'

  // 九段线沿一个 U 形铺开（世界坐标）
  const points: [number, number][] = [
    [-8.2, 4.1],
    [-7.3, 4.5],
    [-6.6, 5.2],
    [-6.2, 6.1],
    [-6.4, 7.0],
    [-7.0, 7.6],
    [-7.9, 7.9],
    [-8.8, 7.7],
    [-9.4, 7.0],
  ]
  for (const [x, z] of points) {
    const [cx, cy] = px(x, z)
    ctx.beginPath()
    ctx.arc(cx, cy, 3.4, Math.PI * 1.1, Math.PI * 1.9)
    ctx.stroke()
  }

  // 岛礁点
  ctx.fillStyle = 'rgba(150, 236, 255, 0.45)'
  const reefs: [number, number, number][] = [
    [-7.6, 4.9, 1.8],
    [-7.1, 5.8, 1.4],
    [-7.8, 6.6, 1.7],
    [-6.9, 7.2, 1.2],
    [-8.5, 6.2, 1.1],
  ]
  for (const [x, z, r] of reefs) {
    const [cx, cy] = px(x, z)
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function buildMask(paths: Path2D[]) {
  const canvas = makeCanvas(MASK_W, MASK_H)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, MASK_W, MASK_H)
  ctx.fillStyle = '#fff'
  for (const path of paths) ctx.fill(path)
  return canvas
}

export interface WorldTexture {
  /** 铺在底板上的整张地图（海面渐变 + 经纬网 + 两块大陆） */
  map: THREE.CanvasTexture
  /** 陆地遮罩：白色是陆地，给海面波纹着色器用 */
  mask: THREE.Texture
}

/**
 * 用 Canvas 画一张 2048×1366 的沙盘底图：
 * 深海渐变 + 经纬网 + 中国 / 美国轮廓贴图（含海岸发光），运行时生成，不额外请求图片。
 */
export function buildWorldTexture(): WorldTexture {
  const canvas = makeCanvas(TEX_W, TEX_H)
  const ctx = canvas.getContext('2d')!

  drawOcean(ctx)
  drawGraticule(ctx)

  const cnProj = createProjection(CN_RINGS, CN_PLATE)
  const usProj = createProjection(US_RINGS, US_PLATE)
  const cnPaths = buildPaths(cnProj, CN_RINGS)
  const usPaths = buildPaths(usProj, US_RINGS)

  drawLand(ctx, cnPaths, CN_STYLE, CN_PLATE)
  drawLand(ctx, usPaths, US_STYLE, US_PLATE)
  drawSouthSeaInset(ctx)

  // 全局噪点，压一压渐变色带
  ctx.save()
  ctx.globalAlpha = 0.55
  ctx.fillStyle = noisePattern(ctx)
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  ctx.restore()

  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  map.needsUpdate = true

  const maskPaths = [
    ...buildPaths(cnProj, CN_RINGS, MASK_W, MASK_H),
    ...buildPaths(usProj, US_RINGS, MASK_W, MASK_H),
  ]
  const mask = new THREE.CanvasTexture(buildMask(maskPaths))
  mask.colorSpace = THREE.NoColorSpace
  mask.needsUpdate = true

  return { map, mask }
}
