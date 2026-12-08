# 模型目录

| 文件 | 来源 | 说明 |
|---|---|---|
| truck.glb | 用户的 Blender（Blender 5.3 导出） | 白蓝厢式货车，车侧「揽收」字样，31.6k 三角面、14 个材质、Draco 压缩后 257 KB |
| twin-engine-piston-light-f417c7.glb | Polyfork（CC BY 4.0） | 双发活塞轻型飞机，3.6k 三角面、单材质、435 KB，机头 +Z |
| river-paddle-steamer-9984d3.glb | 用户提供 | 内河明轮蒸汽船，3.8k 三角面、单材质、459 KB，自带 6 秒动画（明轮+烟），船头 +Z |
| cargo-container-fd73bc.glb | Polyfork（CC BY 4.0） | 标准集装箱，712 三角面、单材质、85 KB，长边在 Z；实例化 6 个，颜色靠克隆材质改 baseColor |
| counterbalance-forklift.glb | vinish.dev（CC BY 4.0） | 平衡重叉车，4.2k 三角面、9 个材质、1 张贴图、155 KB；货叉朝 +Z |
| warehouse-with-loading-docks.glb | vinish.dev（CC BY 4.0） | 带装卸月台的货仓，18.2k 三角面、20 个材质、8 张贴图、896 KB；月台门朝 +Z，模型自带的月台卡车已隐藏 |
| mako-shark.glb | vinish.dev（CC BY 4.0） | 尖吻鲭鲨，15k 三角面、7 个材质、带 Swim/Idle 骨骼动画、421 KB；头朝 +Z |
| spotted-eagle-ray.glb | vinish.dev（CC BY 4.0） | 纳氏鹞鲼，27k 三角面、7 个材质、带 Swim/Idle 动画、652 KB；头朝 +Z |

命名规范：`node01_cn_warehouse.glb`、`vehicle_air_cargo.glb`、`vehicle_sea_container_ship.glb`。
单位米、原点在底部中心、朝向 +Z（Blender 里朝 -Y 即可，导出时 glTF 会自动转成 +Z 朝前）。

导出要点：同材质的子网格先合并成一个 mesh，否则每个材质都会变成一次独立绘制。
导出命令参考 README「模型资产（GLB）」一节。

带 Draco 压缩的 GLB 需要在 `public/draco/` 放解码器（已放好：`draco_decoder.js`、
`draco_wasm_wrapper.js`、`draco_decoder.wasm`），并在 `src/scene/gltf.ts` 里通过
`useGLTF.setDecoderPath('/draco/')` 指到本地路径，避免走 gstatic CDN。
