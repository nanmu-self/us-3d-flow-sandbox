import { FLOW_NODES, resolveNode } from '../data/flow'
import { SITE } from '../data/site'
import { useSandbox } from '../state/sandbox'

interface FallbackProps {
  canEnable3D: boolean
  onEnable3D: () => void
}

/** 2D 降级版流程长图：移动端 / 低端机 / 无 WebGL 时替代 3D 场景 */
export function FallbackFlow({ canEnable3D, onEnable3D }: FallbackProps) {
  return (
    <div className="fallback">
      <p className="fallback__hint">
        当前设备已切换为 2D 流程视图（窄屏、低配设备或不支持 WebGL），信息与 3D 沙盘完全一致。
      </p>

      <ol className="fallback__list">
        {FLOW_NODES.map((node) => (
          <li key={node.id}>
            <a className="fallback__item" href={`#node-${node.id}`}>
              <span className="fallback__no">{node.no}</span>
              <span className="fallback__main">
                <strong>{node.title}</strong>
                <em>{node.variants?.sea ? '空运 / 海运 分别计算' : node.leadTime}</em>
              </span>
            </a>
          </li>
        ))}
      </ol>

      {canEnable3D && (
        <button type="button" className="btn btn--ghost btn--block" onClick={onEnable3D}>
          仍然加载 3D 场景（可能卡顿）
        </button>
      )}
    </div>
  )
}

/** 空运 / 海运对照表 */
function LaneComparison() {
  const trunk = FLOW_NODES[2]
  const air = resolveNode(trunk, 'air')
  const sea = resolveNode(trunk, 'sea')

  const rows: { label: string; air: string; sea: string }[] = [
    { label: '标准时效', air: air.leadTime, sea: sea.leadTime },
    { label: '关键单证', air: air.docs.join('、'), sea: sea.docs.join('、') },
    { label: '适用产品', air: air.scope.join('、'), sea: sea.scope.join('、') },
    { label: '常见异常', air: air.exceptions.join('；'), sea: sea.exceptions.join('；') },
  ]

  return (
    <div className="compare-wrap">
      <table className="compare">
        <caption>头程干线：空运 / 海运 对照</caption>
        <thead>
          <tr>
            <th scope="col">对比项</th>
            <th scope="col">
              <i className="dot dot--air" /> 空运
            </th>
            <th scope="col">
              <i className="dot dot--sea" /> 海运
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.air}</td>
              <td>{row.sea}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 首屏之下的语义化流程详情：3D 是视觉层，这里才是可搜索、可朗读的内容层 */
export function FlowPlan() {
  const { requestQuote } = useSandbox()

  return (
    <section id="flow" className="flow-plan">
      <div className="section-head">
        <span className="section-head__eyebrow">END-TO-END</span>
        <h2>七个节点，空运海运各跑一遍</h2>
        <p>
          两条线共用揽收、报关、清关、提货、海外仓和尾程六个节点，只有头程干线的时效、单证和异常处理不同。
          下面是完整内容，3D 沙盘只是同一份数据的空间化视图。
        </p>
      </div>

      <LaneComparison />

      <div className="flow-plan__grid">
        {FLOW_NODES.map((node, index) => {
          const dual = Boolean(node.variants?.sea)
          const content = resolveNode(node, 'air')

          return (
            <article key={node.id} id={`node-${node.id}`} className="node-card">
              <header>
                <span className="node-card__no">{node.no}</span>
                <h3>{node.title}</h3>
              </header>

              {dual ? (
                <div className="node-card__lanes">
                  {(['air', 'sea'] as const).map((tone) => {
                    const lane = resolveNode(node, tone)
                    return (
                      <div key={tone} className={`lane lane--${tone}`}>
                        <header className="lane__head">
                          <i className={`dot dot--${tone}`} />
                          <strong>{tone === 'air' ? '空运' : '海运'}</strong>
                          <span className="lane__time">{lane.leadTime}</span>
                        </header>
                        <p className="lane__summary">{lane.summary}</p>
                        <dl className="node-card__table">
                          <div>
                            <dt>关键单证</dt>
                            <dd>{lane.docs.join('、')}</dd>
                          </div>
                          <div>
                            <dt>常见异常</dt>
                            <dd>{lane.exceptions.join('；')}</dd>
                          </div>
                        </dl>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <>
                  <p className="node-card__summary">{content.summary}</p>
                  <dl className="node-card__table">
                    <div>
                      <dt>标准时效</dt>
                      <dd>{content.leadTime}</dd>
                    </div>
                    <div>
                      <dt>关键单证</dt>
                      <dd>{content.docs.join('、')}</dd>
                    </div>
                    <div>
                      <dt>常见异常</dt>
                      <dd>{content.exceptions.join('；')}</dd>
                    </div>
                    <div>
                      <dt>客户配合</dt>
                      <dd>{content.customer.join('；')}</dd>
                    </div>
                  </dl>
                </>
              )}

              <a className="link-btn" href="#contact" onClick={() => requestQuote(index)}>
                {node.cta} →
              </a>
            </article>
          )
        })}
      </div>

      <p className="flow-plan__note">
        {SITE.brandCn} · 美国线 MVP 版本，节点与时效以实际订舱、船期与清关结果为准。
      </p>
    </section>
  )
}
