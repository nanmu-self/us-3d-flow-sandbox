export type LabelSink = (slot: number, x: number, y: number, visible: boolean) => void

/**
 * Canvas 内外的桥：3D 侧每帧把节点锚点投影到屏幕坐标，DOM 侧直接改 transform。
 * 走模块级单例是因为 R3F 的 Canvas 是独立 reconciler，Context 不跨它传递。
 * slot 是锚点数组下标（干线节点会占两个 slot），不是业务节点序号。
 */
let sink: LabelSink | null = null

export function setLabelSink(next: LabelSink | null) {
  sink = next
}

export function publishLabel(slot: number, x: number, y: number, visible: boolean) {
  sink?.(slot, x, y, visible)
}
