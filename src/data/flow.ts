export type Transport = 'air' | 'sea'

export interface FlowNodeContent {
  /** 一句话服务说明 */
  summary: string
  /** 适用产品 / 线路 */
  scope: string[]
  /** 标准时效与参考范围 */
  leadTime: string
  /** 关键单证 */
  docs: string[]
  /** 常见异常与处理 */
  exceptions: string[]
  /** 客户需要配合什么 */
  customer: string[]
}

type NodeOverride = Partial<FlowNodeContent> & { cta?: string }

export interface FlowNode extends FlowNodeContent {
  id: string
  /** 序号，如 01 */
  no: string
  title: string
  /** 时间轴 / 3D 标签上的短名 */
  short: string
  cta: string
  /** 按运输方式覆盖的内容，目前只有“头程干线”节点使用 */
  variants?: Partial<Record<Transport, NodeOverride>>
}

export const FLOW_NODES: FlowNode[] = [
  {
    id: 'origin',
    no: '01',
    title: '国内揽收 · 集货仓',
    short: '揽收',
    summary: '深圳 / 义乌 / 广州三仓集货，上门揽收或客户自送，按 SKU 与目的地分拨打板、称重量方。',
    scope: ['美国空派', '美国海派', '海外仓一件代发'],
    leadTime: '同城 1 天、跨省 2–3 天入仓',
    docs: ['商业发票', '装箱单', '订舱委托书', '箱唛 / 标签'],
    exceptions: ['唛头与箱单不符，需现场改唛', '带电、液体、粉末等敏感货拦截', '外箱破损，拍照留证并换箱'],
    customer: ['提前 1 天预报入仓计划', '贴好箱唛，单箱不混装', '提供准确的品名、材质、用途'],
    cta: '咨询揽收范围',
  },
  {
    id: 'export',
    no: '02',
    title: '出口报关（中国）',
    short: '报关',
    summary: '报关行预录入、单一窗口申报、口岸直放或转关，报关单与退税联同步归档。',
    scope: ['一般贸易', '跨境电商 9610 / 9710', '市场采购 1039'],
    leadTime: '1–2 个工作日（遇查验另计）',
    docs: ['报关单', '报关委托书', '合同 / 发票 / 箱单', '商检或 3C（按品类）'],
    exceptions: ['海关查验，需补资料或到场说明', 'HS 编码归类争议', '退税资料缺失影响退税'],
    customer: ['确认 HS 编码与申报要素', '及时提供退税所需资料', '如实申报货值与数量'],
    cta: '咨询报关要求',
  },
  {
    id: 'trunk',
    no: '03',
    title: '头程干线',
    short: '干线',
    summary: '深圳 / 香港起飞，直飞或经停洛杉矶、纽约，落地后转机场货站等待清关。',
    scope: ['美国空派', '美西 / 美东双口岸'],
    leadTime: '起飞后 3–5 天落地',
    docs: ['空运主单 AWB', '分单 HAWB', '舱单', '随机文件'],
    exceptions: ['航班取消或延误', '旺季舱位紧张、临时涨价', '货物超重超大需重新配载'],
    customer: ['提前锁舱，确认截单时间', '重量尺寸以实际入仓为准', '旺季预留 2–3 天缓冲'],
    cta: '咨询干线舱位',
    variants: {
      sea: {
        summary: '盐田 / 宁波开船，美西 14–18 天、美东 25–30 天到港，整柜与拼箱均可出。',
        scope: ['海运整柜 FCL', '海运拼箱 LCL', '美西 / 美东双港口'],
        leadTime: '开船后 14–30 天到港',
        docs: ['海运提单 MBL / HBL', 'AMS 申报', 'ISF 10+2', '装箱单'],
        exceptions: ['船公司甩柜、跳港', '旺季舱位与箱源紧张', '超期用箱产生滞箱费'],
        customer: ['开船前 5 天截单', '确认柜型与装柜方式', '目的港免用箱期内提柜'],
        cta: '咨询海运舱位',
      },
    },
  },
  {
    id: 'import',
    no: '04',
    title: '美国进口清关',
    short: '清关',
    summary: '美国持牌报关行申报，ISF 10+2 与 Entry 7501 同步提交，配合 CBP 查验与放行。',
    scope: ['DDP 双清包税', 'DDU / 自税自清', 'Bond 代购'],
    leadTime: '1–3 个工作日（查验另加 3–7 天）',
    docs: ['ISF 10+2', 'Entry Summary 7501', 'Bond（连续或单次）', 'EIN 或收货人税号'],
    exceptions: ['CBP 查验（X-ray / VACIS）', 'HTS 归类争议', '低申报被质疑、Bond 额度不足'],
    customer: ['提供准确的申报货值与品名', '确认收货人税号与 Bond 类型', '查验时配合提供补充资料'],
    cta: '咨询清关资质',
  },
  {
    id: 'pickup',
    no: '05',
    title: '美国港口 / 机场提货',
    short: '提货',
    summary: '换单、结清港杂费、预约码头提柜或机场货站提货，转入海外仓或直送收货人。',
    scope: ['码头提柜', '机场货站提货', '直送亚马逊 FBA'],
    leadTime: '放行后 1–2 天完成提货',
    docs: ['DO 提货单', '放行通知', '码头预约号', '司机与车辆信息'],
    exceptions: ['滞港、滞箱产生额外费用', '码头预约拥堵、插队', '柜损柜差需要当场取证'],
    customer: ['确认送货地址与月台条件', 'FBA 需提前预约入库时段', '及时确认提货指令'],
    cta: '咨询提货安排',
  },
  {
    id: 'warehouse',
    no: '06',
    title: '美国海外仓 · 分拨',
    short: '海外仓',
    summary: '洛杉矶 / 新泽西仓入库上架，WMS 库存实时同步，按订单拣货、打包、贴面单出库。',
    scope: ['一件代发', 'FBA 中转', '退货换标'],
    leadTime: '入仓 24 小时内上架，订单当日或次日发出',
    docs: ['入库单', 'WMS 库存报表', '出库面单', '装箱清单'],
    exceptions: ['少货多货、SKU 混装', '库容不足需临时周转', '标签无法识别需重新贴标'],
    customer: ['按规范提供 SKU 条码', '提前预约送仓时间', '库存与订单数据保持一致'],
    cta: '咨询海外仓',
  },
  {
    id: 'lastmile',
    no: '07',
    title: '尾程派送',
    short: '派送',
    summary: 'UPS / FedEx / USPS / 卡车派送，末端轨迹回传，异常件转客服跟进处理。',
    scope: ['快递派送', '卡车派送 LTL / FTL', '住宅与商业地址'],
    leadTime: '快递 1–5 天、USPS 2–7 天、卡派按区域 2–6 天',
    docs: ['追踪号', 'POD 签收凭证', '派送回单'],
    exceptions: ['地址错误导致退回', '无人签收、二次派送', '破损或短少需要理赔取证'],
    customer: ['核对收货地址与联系人电话', '偏远地区预留额外时效', '签收异常 24 小时内反馈'],
    cta: '咨询派送时效',
  },
]

export interface ResolvedNode extends FlowNodeContent {
  cta: string
}

export function resolveNode(node: FlowNode, transport: Transport): ResolvedNode {
  const override = node.variants?.[transport]
  return {
    summary: override?.summary ?? node.summary,
    scope: override?.scope ?? node.scope,
    leadTime: override?.leadTime ?? node.leadTime,
    docs: override?.docs ?? node.docs,
    exceptions: override?.exceptions ?? node.exceptions,
    customer: override?.customer ?? node.customer,
    cta: override?.cta ?? node.cta,
  }
}
