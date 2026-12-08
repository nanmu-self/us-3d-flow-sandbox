import { FLOW_NODES } from '../data/flow'
import { useSandbox } from '../state/sandbox'
import type { Mode } from '../state/sandbox'
import { DWELL_MS } from './TourDriver'

const MODES: { key: Mode; label: string }[] = [
  { key: 'guide', label: '引导模式' },
  { key: 'explore', label: '自由探索' },
]

/** 右上角 HUD：模式切换 + 自动播放进度 + 双线路图例 + 回到总览 */
export function Hud() {
  const { mode, setMode, resetView, playing, activeIndex, pauseTour } = useSandbox()

  return (
    <div className="hud">
      <div className="hud__controls">
        <div className="segmented" role="group" aria-label="浏览模式">
          {MODES.map((item) => (
            <button
              key={item.key}
              type="button"
              className={mode === item.key ? 'is-active' : ''}
              aria-pressed={mode === item.key}
              onClick={() => setMode(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {playing && (
          <div className="tour" role="status" aria-live="polite">
            <span className="tour__pulse" aria-hidden="true" />
            <span className="tour__text">
              自动播放 {(activeIndex ?? 0) + 1} / {FLOW_NODES.length}
            </span>
            <span className="tour__bar" key={activeIndex}>
              <i style={{ animationDuration: `${DWELL_MS}ms` }} />
            </span>
            <button type="button" className="link-btn" onClick={pauseTour}>
              暂停
            </button>
          </div>
        )}
      </div>

      <div className="hud__meta">
        <span className="legend">
          <span className="legend__item">
            <i className="legend__dot legend__dot--air" />
            空运 · 起飞后 3–5 天
          </span>
          <span className="legend__item">
            <i className="legend__dot legend__dot--sea" />
            海运 · 开船后 14–30 天
          </span>
        </span>
        <button type="button" className="link-btn" onClick={resetView}>
          回到总览
        </button>
      </div>
    </div>
  )
}
