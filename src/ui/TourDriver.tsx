import { useEffect } from 'react'
import { FLOW_NODES } from '../data/flow'
import { useSandbox } from '../state/sandbox'

/** 每个节点的停留时长：够镜头飞过去，也留出读卡片的时间 */
export const DWELL_MS = 3800

const LAST = FLOW_NODES.length - 1

/**
 * 引导模式的自动播放驱动：
 * 进入节点 → 停留 DWELL_MS → 推进下一个；走到最后一个节点后自动交还自由探索。
 * 任何手动操作（点节点、点时间轴、关闭卡片）都会把 playing 置 false，这里自然停下。
 */
export function TourDriver() {
  const { playing, activeIndex, advanceTour, finishTour } = useSandbox()

  useEffect(() => {
    if (!playing) return

    const atEnd = activeIndex !== null && activeIndex >= LAST
    const timer = window.setTimeout(() => {
      if (atEnd) finishTour()
      else advanceTour()
    }, DWELL_MS)

    return () => window.clearTimeout(timer)
  }, [playing, activeIndex, advanceTour, finishTour])

  return null
}
