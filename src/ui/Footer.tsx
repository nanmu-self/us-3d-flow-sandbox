import { CREDITS, SITE } from '../data/site'

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong>{SITE.brand}</strong>
        <span>
          {SITE.brandCn} · {SITE.tagline}
        </span>
      </div>
      <div className="site-footer__meta">
        <span>
          © {new Date().getFullYear()} {SITE.brand}. All rights reserved.
        </span>
        <span>ICP 备案号占位</span>
        <span className="site-footer__credit">
          3D 资产：
          {CREDITS.map((item, index) => (
            <span key={item.label}>
              {index > 0 && ' · '}
              <a href={item.href} target="_blank" rel="noreferrer noopener">
                {item.label}（{item.license}）
              </a>
            </span>
          ))}
        </span>
      </div>
    </footer>
  )
}
