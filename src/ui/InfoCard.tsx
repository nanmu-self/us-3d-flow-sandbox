import { FLOW_NODES, resolveNode } from '../data/flow'
import type { ResolvedNode } from '../data/flow'
import { useSandbox } from '../state/sandbox'

const LAST = FLOW_NODES.length - 1

function Fields({ content, withTime = true }: { content: ResolvedNode; withTime?: boolean }) {
  return (
    <>
      <div className="field">
        <span className="field__label">适用产品</span>
        <div className="chips">
          {content.scope.map((item) => (
            <span key={item} className="chip">
              {item}
            </span>
          ))}
        </div>
      </div>

      {withTime && (
        <div className="field">
          <span className="field__label">标准时效</span>
          <p className="field__value">{content.leadTime}</p>
        </div>
      )}

      <div className="field">
        <span className="field__label">关键单证</span>
        <div className="chips">
          {content.docs.map((item) => (
            <span key={item} className="chip chip--doc">
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="field">
        <span className="field__label">常见异常与处理</span>
        <ul className="bullet bullet--warn">
          {content.exceptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="field">
        <span className="field__label">客户需要配合</span>
        <ul className="bullet">
          {content.customer.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </>
  )
}

/** 节点信息卡：HTML 叠加层，不进 Canvas（可读、可翻译、可被抓取） */
export function InfoCard() {
  const { activeIndex, cardOpen, mode, closeCard, next, prev, requestQuote } = useSandbox()

  if (activeIndex === null || !cardOpen) return null

  const node = FLOW_NODES[activeIndex]
  const dual = Boolean(node.variants?.sea)
  const content = resolveNode(node, 'air')

  return (
    <aside className="info-card" aria-label={`${node.title} 详情`}>
      <header className="info-card__head">
        <div>
          <span className="info-card__no">{node.no}</span>
          <h2>{node.title}</h2>
          {dual && <p className="info-card__hint">同一步，两条线路分开计算</p>}
        </div>
        <button type="button" className="icon-btn" onClick={closeCard} aria-label="关闭信息卡">
          ✕
        </button>
      </header>

      <div className="info-card__body">
        {dual ? (
          (['air', 'sea'] as const).map((tone) => {
            const lane = resolveNode(node, tone)
            return (
              <section key={tone} className={`lane lane--${tone}`}>
                <header className="lane__head">
                  <i className={`dot dot--${tone}`} />
                  <strong>{tone === 'air' ? '空运' : '海运'}</strong>
                  <span className="lane__time">{lane.leadTime}</span>
                </header>
                <p className="lane__summary">{lane.summary}</p>
                <Fields content={lane} withTime={false} />
              </section>
            )
          })
        ) : (
          <>
            <p className="info-card__summary">{content.summary}</p>
            <Fields content={content} />
          </>
        )}
      </div>

      <footer className="info-card__foot">
        {mode === 'guide' && (
          <div className="info-card__nav">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={prev}
              disabled={activeIndex === 0}
            >
              上一步
            </button>
            <span className="info-card__count">
              {activeIndex + 1} / {FLOW_NODES.length}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={next}
              disabled={activeIndex === LAST}
            >
              下一步
            </button>
          </div>
        )}
        <a
          className="btn btn--primary btn--block"
          href="#contact"
          onClick={() => requestQuote(activeIndex)}
        >
          {node.cta}
        </a>
      </footer>
    </aside>
  )
}
