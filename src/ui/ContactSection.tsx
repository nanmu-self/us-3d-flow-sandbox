import { FLOW_NODES } from '../data/flow'
import { SITE } from '../data/site'
import { useSandbox } from '../state/sandbox'

/** 询盘区：CTA 会带上用户当前停留的节点，减少来回确认 */
export function ContactSection() {
  const { quoteIndex } = useSandbox()
  const node = quoteIndex !== null ? FLOW_NODES[quoteIndex] : null

  const subject = node ? `${SITE.emailSubject} · ${node.title}` : SITE.emailSubject
  const body = [
    '您好，我想咨询美国专线：',
    node ? `关注节点：${node.title}` : '',
    '货物类型：',
    '重量 / 体积 / 箱数：',
    '目的地址（州 / 邮编）：',
    '期望时效：',
  ]
    .filter(Boolean)
    .join('\n')

  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  return (
    <section id="contact" className="contact">
      <div className="contact__copy">
        <span className="section-head__eyebrow">GET A QUOTE</span>
        <h2>想跑一条货试试？</h2>
        <p>
          告诉我们货物品类、重量体积和目的邮编，我们会按空运 / 海运分别给出时效与全包价。
          复杂品类（带电、液体、大件）也可以先做准入评估。
        </p>
        <ul className="contact__list">
          <li>
            <span>邮箱</span>
            <a href={mailto}>{SITE.email}</a>
          </li>
          <li>
            <span>电话</span>
            <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>
          </li>
          <li>
            <span>仓库</span>
            <em>{SITE.address}</em>
          </li>
          <li>
            <span>服务时间</span>
            <em>{SITE.serviceHours}</em>
          </li>
        </ul>
      </div>

      <div className="contact__panel">
        <span className="field__label">当前关注</span>
        <p className="contact__node">{node ? `${node.no} ${node.title}` : '整条美国专线'}</p>
        <p className="contact__tip">
          点击下方按钮会打开邮件，主题和正文已按当前节点预填，直接补充货物信息即可发送。
        </p>
        <a className="btn btn--primary btn--block" href={mailto}>
          发送询盘邮件
        </a>
        <a className="btn btn--ghost btn--block" href={`tel:${SITE.phone.replace(/\s/g, '')}`}>
          直接电话沟通
        </a>
      </div>
    </section>
  )
}
