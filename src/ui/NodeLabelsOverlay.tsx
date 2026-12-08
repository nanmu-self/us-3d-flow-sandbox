import { useEffect, useRef } from 'react'
import { useSandbox } from '../state/sandbox'
import { setLabelSink } from '../scene/labelBus'
import { labelAnchors } from '../scene/geometry'

/**
 * 3D 节点标签的 DOM 层：位置由 Canvas 内的 LabelProjector 每帧写入，
 * 这里只负责渲染按钮和样式。干线节点会同时出现「03 空运」「03 海运」两个。
 */
export function NodeLabelsOverlay() {
  const { activeIndex, cardOpen, focusNode } = useSandbox()
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    setLabelSink((anchor, x, y, visible) => {
      const el = refs.current[anchor]
      if (!el) return
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      el.style.opacity = visible ? '1' : '0'
      el.style.visibility = visible ? 'visible' : 'hidden'
    })
    return () => setLabelSink(null)
  }, [])

  const anchors = labelAnchors()

  return (
    <div className="node-labels">
      {anchors.map((anchor, i) => (
        <button
          key={`${anchor.index}-${anchor.tone}-${i}`}
          type="button"
          ref={(el) => {
            refs.current[i] = el
          }}
          className={`marker-label marker-label--${anchor.tone}${
            cardOpen && activeIndex === anchor.index ? ' is-active' : ''
          }`}
          onClick={() => focusNode(anchor.index)}
        >
          <span className="marker-label__no">{anchor.no}</span>
          <span>{anchor.text}</span>
        </button>
      ))}
    </div>
  )
}
