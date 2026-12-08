import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { FLOW_NODES } from '../data/flow'

export type Mode = 'guide' | 'explore'

interface SandboxState {
  mode: Mode
  /** 当前聚焦节点，null 表示总览视角 */
  activeIndex: number | null
  cardOpen: boolean
  /** 引导模式自动播放中 */
  playing: boolean
  /** 用户点了某个节点的 CTA，联系表单里带上这条线路 */
  quoteIndex: number | null
  /** 低端机 / 移动端手动开启 3D */
  force3D: boolean
}

interface SandboxApi extends SandboxState {
  setMode: (mode: Mode) => void
  focusNode: (index: number) => void
  next: () => void
  prev: () => void
  closeCard: () => void
  resetView: () => void
  requestQuote: (index: number) => void
  enable3D: () => void
  /** 自动播放下推进到下一个节点 */
  advanceTour: () => void
  /** 暂停自动播放，停在当前节点 */
  pauseTour: () => void
  /** 走完全部节点，交还自由探索 */
  finishTour: () => void
}

const SandboxContext = createContext<SandboxApi | null>(null)

const LAST = FLOW_NODES.length - 1

export function SandboxProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>('explore')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [cardOpen, setCardOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [quoteIndex, setQuoteIndex] = useState<number | null>(null)
  const [force3D, setForce3D] = useState(false)

  /** 只改状态，不打断自动播放（供 TourDriver 调用） */
  const showNode = useCallback((index: number) => {
    setActiveIndex(Math.min(Math.max(index, 0), LAST))
    setCardOpen(true)
  }, [])

  /** 用户手动点节点：接管控制权，停掉自动播放 */
  const focusNode = useCallback(
    (index: number) => {
      setPlaying(false)
      showNode(index)
    },
    [showNode],
  )

  const startTour = useCallback(() => {
    setModeState('guide')
    setPlaying(true)
    setActiveIndex(0)
    setCardOpen(true)
  }, [])

  const setMode = useCallback(
    (next: Mode) => {
      if (next === 'guide') {
        startTour()
        return
      }
      setPlaying(false)
      setModeState('explore')
      setCardOpen(false)
    },
    [startTour],
  )

  const advanceTour = useCallback(() => {
    setActiveIndex((current) => Math.min((current ?? -1) + 1, LAST))
    setCardOpen(true)
  }, [])

  const pauseTour = useCallback(() => setPlaying(false), [])

  const finishTour = useCallback(() => {
    setPlaying(false)
    setModeState('explore')
    setCardOpen(false)
  }, [])

  const next = useCallback(() => {
    setPlaying(false)
    showNode((activeIndex ?? -1) + 1)
  }, [activeIndex, showNode])

  const prev = useCallback(() => {
    setPlaying(false)
    showNode((activeIndex ?? 0) - 1)
  }, [activeIndex, showNode])

  const closeCard = useCallback(() => {
    setPlaying(false)
    setCardOpen(false)
  }, [])

  const resetView = useCallback(() => {
    setPlaying(false)
    setActiveIndex(null)
    setCardOpen(false)
  }, [])

  const requestQuote = useCallback((index: number) => {
    setQuoteIndex(index)
  }, [])

  const enable3D = useCallback(() => setForce3D(true), [])

  const value = useMemo<SandboxApi>(
    () => ({
      mode,
      activeIndex,
      cardOpen,
      playing,
      quoteIndex,
      force3D,
      setMode,
      focusNode,
      next,
      prev,
      closeCard,
      resetView,
      requestQuote,
      enable3D,
      advanceTour,
      pauseTour,
      finishTour,
    }),
    [
      mode,
      activeIndex,
      cardOpen,
      playing,
      quoteIndex,
      force3D,
      setMode,
      focusNode,
      next,
      prev,
      closeCard,
      resetView,
      requestQuote,
      enable3D,
      advanceTour,
      pauseTour,
      finishTour,
    ],
  )

  return <SandboxContext.Provider value={value}>{children}</SandboxContext.Provider>
}

export function useSandbox(): SandboxApi {
  const ctx = useContext(SandboxContext)
  if (!ctx) throw new Error('useSandbox must be used inside <SandboxProvider>')
  return ctx
}

export { LAST as LAST_NODE_INDEX }
