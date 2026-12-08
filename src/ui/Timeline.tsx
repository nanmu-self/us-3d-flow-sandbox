import { FLOW_NODES } from '../data/flow'
import { useSandbox } from '../state/sandbox'

/** 底部时间轴：7 个流程节点，点击直接飞过去 */
export function Timeline() {
  const { activeIndex, focusNode, cardOpen } = useSandbox()

  return (
    <nav className="timeline" aria-label="业务流程节点">
      <ol className="timeline__track">
        {FLOW_NODES.map((node, index) => {
          const active = cardOpen && activeIndex === index
          return (
            <li key={node.id}>
              <button
                type="button"
                className={`timeline__item${active ? ' is-active' : ''}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => focusNode(index)}
              >
                <span className="timeline__no">{node.no}</span>
                <span className="timeline__label">{node.short}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
