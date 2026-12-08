/** 经纬度轮廓点：[经度, 纬度] */
export type GeoRing = [number, number][]

/**
 * 沙盘上的一块「大陆底板」：x0..x1 是左右范围，z0 是北边缘（远），z1 是南边缘（近）。
 * 轮廓按等距圆柱投影等比缩放到这块矩形里，所以每块大陆的比例不会被拉歪。
 */
export interface Plate {
  x0: number
  x1: number
  z0: number
  z1: number
}

/** 左侧：中国（西边到帕米尔，东边到黑龙江，南边到曾母暗沙以北） */
export const CN_PLATE: Plate = { x0: -14.8, x1: -4.9, z0: -3.3, z1: 3.9 }

/** 右侧：美国本土 48 州 */
export const US_PLATE: Plate = { x0: 3.4, x1: 14.6, z0: -3.1, z1: 3.1 }

export interface Projection {
  /** 经纬度 → 沙盘 (x, z) */
  project: (lon: number, lat: number) => [number, number]
  /** 沙盘 (x, z) → 经纬度，用来反查某个节点落在哪个国家 */
  unproject: (x: number, z: number) => [number, number]
  /** 每纬度对应多少沙盘单位 */
  scale: number
  bbox: [number, number, number, number]
}

/**
 * 把一组经纬度轮廓等比塞进 plate。
 * 经度方向乘 cos(中纬度)，抵消高纬度地区「经度圈变小」的横向拉伸，
 * 这样中国、美国看起来都还是印象里的形状，不会变成压扁的披萨。
 */
export function createProjection(rings: GeoRing[], plate: Plate): Projection {
  let lon0 = Infinity
  let lon1 = -Infinity
  let lat0 = Infinity
  let lat1 = -Infinity
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      if (lon < lon0) lon0 = lon
      if (lon > lon1) lon1 = lon
      if (lat < lat0) lat0 = lat
      if (lat > lat1) lat1 = lat
    }
  }

  const k = Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180)
  const geoW = (lon1 - lon0) * k
  const geoH = lat1 - lat0
  const scale = Math.min((plate.x1 - plate.x0) / geoW, (plate.z1 - plate.z0) / geoH)

  const ox = plate.x0 + ((plate.x1 - plate.x0) - geoW * scale) / 2
  const oz = plate.z0 + ((plate.z1 - plate.z0) - geoH * scale) / 2

  return {
    project: (lon, lat) => [ox + (lon - lon0) * k * scale, oz + (lat1 - lat) * scale],
    unproject: (x, z) => [lon0 + (x - ox) / (k * scale), lat1 - (z - oz) / scale],
    scale,
    bbox: [lon0, lon1, lat0, lat1],
  }
}
