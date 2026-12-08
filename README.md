# 美国专线 3D 业务流程沙盘

跨境物流（美国线）官网用的 3D 流程沙盘 MVP：空运、海运两条航线同屏并行（空运走高空弧线、海运贴海面），
共用「国内揽收 → 出口报关 → 头程干线 → 美国清关 → 提货 → 海外仓 → 尾程派送」7 个节点，
支持引导模式、自由探索、双线路同屏对照、HTML 信息卡与 CTA；3D 只是视觉层，完整流程文案同时以语义化 HTML 输出，
移动端 / 低端机自动降级为 2D 流程视图。

## 技术栈

| 层 | 选型 | 版本 |
|---|---|---|
| 框架 | React + TypeScript | 19.3.1 / 6.0.3 |
| 构建 | Vite | 8.4.1 |
| 3D | three.js + React Three Fiber + drei | 0.187.0 / 9.8.2 / 10.7.9 |
| 质量 | ESLint 10（flat config）+ Prettier | — |

依赖都锁了精确版本（没有 `^`），`package-lock.json` 一并提交。

> TypeScript 用的是 6.0.3 而不是最新的 7.x：`typescript-eslint` 目前只声明支持 `>=4.8.4 <6.1.0`，
> 升到 7.x 会让 lint 直接失效。等 typescript-eslint 放开对 7.x 的支持再升。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:5173（端口被占用时 Vite 会自动往后顺延）
npm run build    # tsc --noEmit + vite build
npm run preview
npm run lint
npm run typecheck
npm run format
```

## 目录结构

```
src/
├─ scene/                 3D 场景（全部程序化几何体，白模）
│  ├─ SandboxScene.tsx    Canvas、灯光、雾、OrbitControls
│  ├─ geometry.ts         节点坐标、中美航线曲线、海运可航行区间、镜头预设
│  ├─ projection.ts       经纬度 → 沙盘坐标的等距圆柱投影，中美各自的「底板」矩形
│  ├─ worldTexture.ts     用 Canvas 画底图：深海渐变 + 经纬网 + 中美轮廓 + 海岸光效
│  ├─ OceanSurface.tsx    海面波纹着色器（按陆地遮罩裁掉，只在海上流动）
│  ├─ CameraRig.tsx       运镜：引导推进 / 点节点时飞一次
│  ├─ WorldMap.tsx        底图贴图 + 海面波纹 + 仓储体块
│  ├─ RouteLine.tsx       航线管道 + 滚动虚线 + 沿线流动的货物光点
│  ├─ Vehicles.tsx        货机 / 明轮船沿各自航线巡航
│  ├─ AirplaneModel.tsx   空运飞机 GLB（Polyfork，CC BY 4.0）
│  ├─ ShipModel.tsx       海运明轮蒸汽船 GLB（自带明轮/冒烟动画）
│  ├─ Truck.tsx           Blender 导出的揽收卡车（GLB，自动归一化尺寸并落地）
│  ├─ Containers.tsx      集装箱堆场（6 个实例，按材质改色区分）
│  ├─ Forklift.tsx        平衡重叉车 GLB，国内仓 / 海外仓各一辆
│  ├─ Warehouse.tsx       带装卸月台的货仓 GLB（月台门朝 +Z，自带月台卡车已隐藏）
│  ├─ SeaLife.tsx         海面生物：鲨鱼 / 鳐鱼绕圈巡游（带各自的骨骼游动动画）
│  ├─ gltf.ts             统一的 useGLTF 入口，把 Draco 解码器指向 public/draco/
│  ├─ StudioEnv.tsx       程序化环境贴图（PMREM + RoomEnvironment），给 GLB 的金属/玻璃材质做反射
│  ├─ NodeMarker.tsx      节点光柱、光环、点击热区
│  ├─ LabelProjector.tsx  把 3D 节点投影成屏幕坐标
│  └─ labelBus.ts         Canvas ↔ DOM 的标签坐标通道
├─ ui/                    全部 HTML/CSS 层（可读、可翻译、可被抓取）
│  ├─ InfoCard.tsx        节点信息卡（时效 / 单证 / 异常 / 配合 / CTA）
│  ├─ Timeline.tsx        底部 7 步时间轴
│  ├─ TourDriver.tsx      引导模式自动播放驱动（停留计时 + 收尾交还自由探索）
│  ├─ Hud.tsx             模式切换、双线路图例、回到总览
│  ├─ NodeLabelsOverlay.tsx  3D 节点标签的 DOM 层
│  ├─ FlowPlan.tsx        首屏之下的流程详情 + 2D 降级长图
│  ├─ ContactSection.tsx  询盘（CTA 会带上当前节点）
│  └─ Header / Footer
├─ data/geo.ts            中国（含海南、台湾）/ 美国本土轮廓，Natural Earth 110m 简化版
├─ data/flow.ts           7 个节点的业务内容（唯一数据源，含海运变体）
├─ data/site.ts           品牌、联系方式、首屏文案（上线前替换这里）
├─ state/sandbox.tsx      模式 / 运输方式 / 当前节点 / 信息卡状态
└─ hooks/useDeviceProfile.ts  窄屏、低端机、WebGL 探测

scripts/
└─ extract-geo.py         从 world.geo.json 抽出中美轮廓，生成 src/data/geo.ts
```

## 已实现

- **真实轮廓底图**：不再用两块色块代表国家。`data/geo.ts` 里存的是 Natural Earth 110m 简化轮廓
  （中国含海南岛、台湾岛，美国取本土 48 州），运行时用 Canvas 画成一张 2048×1366 的贴图铺在底板上：
  深海渐变 + 经纬网 + 陆地渐变填充 + 海岸线光效 + 陆地投影，一眼能认出「中国 → 美国」。
  中国、美国各自按 `projection.ts` 里的底板矩形等比投影（经度乘 cos 中纬度），形状不会被拉歪。
- **海面分层**：底图里是深蓝渐变，上面再叠一层 `OceanSurface` 波纹着色器——几组正弦波叠加成缓慢起伏的浪，
  用陆地遮罩裁掉陆地区域，只在海上流动，把「陆地」和「海洋」分开。
- **货物流动感**：航线管道用自定义 shader 画滚动虚线（沿管道 UV 相位推进，方向固定为中国 → 美国），
  再叠两层点云（亮核 + 光晕）做流动的货物光点，速度与飞机 / 船一致。
  海运工具只在「离开中国海岸 → 抵达美国海岸」这一段循环，出港到港时淡入淡出，不会开上岸。
- **引导模式（全自动）**：点「开始引导」后镜头按 01→07 自动飞行（每段 1.3s 缓动插值），每个节点停留 3.8s，
  同步高亮放大该节点并弹出信息卡；HUD 显示「自动播放 n/7」+ 进度条，可随时暂停；走到最后一个节点自动切回自由探索。
  任何手动操作（点节点 / 时间轴 / 关闭卡片）都会立刻接管控制权、停掉自动播放。
- **自由探索**：OrbitControls（限旋转 + 缩放，禁用平移），点节点或标签聚焦。
- **双线路并行**：空运（青）与海运（琥珀）两条航线、两种运输工具同时在场景里跑；干线节点在两条线上各有一个标记。
- **双线路对照**：点第 3 步的信息卡分「空运 / 海运」两块；详情区顶部还有一张空运/海运对照表（时效、单证、适用、异常）。
- **真实卡车模型**：`public/models/truck.glb` 由 Blender 导出（白蓝厢式货车，车侧带「揽收」字样），停在 01 揽收节点旁；
  代码里按包围盒把 5.8m 的车长归一化到 1.55 个世界单位并自动贴地，换模型不用改坐标。
- **真实飞机模型**：`public/models/twin-engine-piston-light-f417c7.glb`（Polyfork，CC BY 4.0）沿空运弧线巡航，
  同样按包围盒归一化到 2.0 个世界单位、居中后由 `lookAt` 沿切线定向；页脚保留了 CC BY 要求的署名。
- **真实船舶模型**：`public/models/river-paddle-steamer-9984d3.glb` 沿海运弧线航行，按船长归一化到 2.4 个世界单位，
  船底贴水面（`yOffset` 让吃水线切进海面），并用 `AnimationMixer` 循环播放模型自带的明轮转动 + 冒烟动画。
- **真实集装箱模型**：`public/models/cargo-container-fd73bc.glb`（Polyfork，CC BY 4.0）在国内集货仓、美国海外仓旁各摆一组，
  共 6 个实例、2~3 层叠放，靠克隆材质改 baseColor 出橙 / 蓝 / 灰 / 绿四种颜色。
- **真实叉车模型**：`public/models/counterbalance-forklift.glb`（vinish.dev，CC BY 4.0）在国内仓、海外仓旁各一辆，
  按车身长归一化到 0.9 个世界单位，货叉朝集装箱堆（模型本地货叉朝 +Z，靠 `rotationY` 调整）。
- **真实仓库模型**：`public/models/warehouse-with-loading-docks.glb`（vinish.dev，CC BY 4.0）替换了原来的方块体块，
  国内集货仓、美国海外仓各一栋；按场地宽归一化到 3.2 个世界单位、底部贴地、月台门朝 +Z，
  模型自带的月台卡车（Trailer/Cab 材质）在加载时移除，避免和场景里的揽收卡车打架。
- **海面生物**：`mako-shark` / `spotted-eagle-ray` 两个 GLB 在中美之间的开阔海域绕圈巡游，
  各自播放模型自带的 `Swim` 骨骼动画（`AnimationMixer`），按“头部 +Z”对齐圆周切线；
  鲨鱼背部露出水面，鳐鱼平浮在水面上。
- **信息卡**：每个节点固定字段（适用产品 / 标准时效 / 关键单证 / 常见异常 / 客户配合 / CTA），HTML 渲染。
- **2D 降级**：窄屏（≤860px）、低端机（内存/核心数 ≤4）或无 WebGL 时自动切 2D 流程长图，并提供「仍然加载 3D」入口。
- **SEO 兜底**：首屏下的 `#flow` 区域用 `<article>` + `<dl>` 输出全部节点文案，`<noscript>` 里也有摘要。
- **性能预算**：`dpr` 上限 1.8、只用 Lambert/Basic 材质（无 PBR）、单场景 <100 draw call、无后处理、无外部贴图
  （底图和粒子贴图都是运行时 Canvas 生成）。

## 模型资产（GLB）

`truck.glb` 就是一条完整的接入范例，新增模型照这个流程走：

1. 在 Blender 里按「一个业务物件 = 一个父级 → 多个子网格」组织，材质数尽量少；
2. 导出前把同材质的子网格合并（导出的 primitive 数 ≈ 材质数，直接决定 draw call）；
   命令行/脚本方式：`bpy.ops.export_scene.gltf(filepath=..., export_format='GLB', use_selection=True, export_apply=True)`
3. 文件放到 `public/models/`，按 `node01_truck.glb`、`vehicle_air_cargo.glb` 这样命名；
4. 组件里用 drei 的 `useGLTF('/models/xxx.glb')` 读取，`scene.clone(true)` 支持一处模型多处摆放；
5. **不要手写缩放比例**：`Truck.tsx` 用包围盒把最长边归一化到 `TARGET_LENGTH`，并整体下移让底部贴地，
   换一个不同尺寸的模型也不用调坐标；
6. 大文件（> 5MB）建议放对象存储 + CDN，并加 Draco 压缩（需要把解码器放 `public/draco/` 后 `useGLTF.setDecoderPath`）。

当前 `truck.glb`：31.6k 三角面、14 个材质，Draco 压缩后 257 KB（原始 2.2 MB），摆一次约 14 个 draw call。
Draco 解码器放在 `public/draco/`，由 `src/scene/gltf.ts` 统一调用 `useGLTF.setDecoderPath('/draco/')`，
不走 gstatic CDN。

## 上线前要改

- `src/data/site.ts`：品牌名、邮箱、电话、地址、首屏文案。
- `src/data/flow.ts`：7 个节点的真实时效、单证、异常 SOP（现在是行业通用表述，需业务侧核对）。
- 询盘目前是 `mailto:`，要接表单/线索接口的话改 `ContactSection.tsx`。
- 页脚 ICP 备案号占位。

## 地图数据

- 轮廓来源：`world.geo.json`（Natural Earth 110m 简化版），用 `python scripts/extract-geo.py <world.geo.json> > src/data/geo.ts` 重新生成。
- 中国轮廓包含海南岛与台湾岛（一个中国原则），南海诸岛以九段线 + 岛礁点的形式画在海南岛东南海面上，不套边框。
- 美国只取本土 48 州：阿拉斯加跨 180° 经线会在投影里撕裂，夏威夷群岛太小。
- 节点是业务流程示意位置，不是真实城市坐标，但都落在对应的国土范围内（`projection.ts` 的底板矩形决定投影，改坐标前先确认节点没跑到海里）。

## 已知事项

- `THREE.Clock is deprecated` 是 R3F 内部调用产生的控制台提示，不影响运行。
- 移动端强制进 3D 时，信息卡是底部抽屉，时间轴隐藏。
