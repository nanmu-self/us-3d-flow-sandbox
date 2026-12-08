import { NAV, SITE } from '../data/site'

export function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#sandbox" aria-label={`${SITE.brand} 首页`}>
        <span className="brand__mark" aria-hidden="true" />
        <span className="brand__text">
          <strong>{SITE.brand}</strong>
          <em>{SITE.brandCn}</em>
        </span>
      </a>

      <nav className="site-nav" aria-label="主导航">
        {NAV.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <a className="btn btn--ghost site-header__cta" href="#contact">
        获取报价
      </a>
    </header>
  )
}
