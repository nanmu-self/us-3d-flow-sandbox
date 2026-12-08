/**
 * 站点级文案与联系方式。
 * 上线前把 brand / email / phone 换成公司真实信息即可，其它组件都从这里取值。
 */
export const SITE = {
  brand: 'NORTHSTAR',
  brandCn: '跨境物流',
  tagline: '美国专线 · 全链路可视化',
  headline: '一条美国专线，\n是怎么跑起来的',
  subline:
    '从国内集货仓到美国尾程签收，7 个节点、7 张信息卡。可以跟着引导走一遍，也可以自由转动沙盘自己找。',
  email: 'sales@example.com',
  phone: '+86 400-000-0000',
  address: '深圳 · 义乌 · 洛杉矶 · 新泽西',
  serviceHours: '周一至周六 09:00–20:00 (GMT+8)',
  emailSubject: '美国专线询盘',
} as const

export const NAV = [
  { label: '流程沙盘', href: '#sandbox' },
  { label: '节点详情', href: '#flow' },
  { label: '联系我们', href: '#contact' },
] as const

/**
 * 3D 资产署名。CC BY 4.0 要求署名，商用授权后可整段删掉。
 */
export const CREDITS = [
  {
    label: 'Twin-Engine Piston Light Aircraft · Polyfork',
    href: 'https://polyfork.dev/asset/twin-engine-piston-light-f417c7',
    license: 'CC BY 4.0',
  },
  {
    label: 'Cargo Container · Polyfork',
    href: 'https://polyfork.dev/asset/cargo-container-fd73bc',
    license: 'CC BY 4.0',
  },
  {
    label: 'Counterbalance Forklift · vinish.dev',
    href: 'https://vinish.dev/free-3d-models/',
    license: 'CC BY 4.0',
  },
  {
    label: 'Warehouse with Loading Docks · vinish.dev',
    href: 'https://vinish.dev/free-3d-models/',
    license: 'CC BY 4.0',
  },
  {
    label: 'Mako Shark / Spotted Eagle Ray · vinish.dev',
    href: 'https://vinish.dev/free-3d-models/',
    license: 'CC BY 4.0',
  },
] as const
