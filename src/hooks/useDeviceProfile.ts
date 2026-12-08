import { useEffect, useState } from 'react'

export interface DeviceProfile {
  /** 窄屏（手机 / 竖屏平板） */
  narrow: boolean
  /** 低端设备：内存或核心数偏低 */
  lowEnd: boolean
  /** WebGL 是否可用 */
  webgl: boolean
}

function checkWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      canvas.getContext('webgl2') ??
        canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl'),
    )
  } catch {
    return false
  }
}

function detect(): DeviceProfile {
  if (typeof window === 'undefined') {
    return { narrow: false, lowEnd: false, webgl: false }
  }
  const nav = navigator as Navigator & { deviceMemory?: number }
  return {
    narrow: window.matchMedia('(max-width: 860px)').matches,
    lowEnd: (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4,
    webgl: checkWebGL(),
  }
}

/** 设备探测：窄屏 / 低端机 / WebGL 支持，用于决定是否加载 3D 场景 */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(detect)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 860px)')
    const update = () => setProfile(detect())
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return profile
}
