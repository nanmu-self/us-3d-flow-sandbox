"""从 world.geo.json 抽出中国（含海南、台湾）与美国本土轮廓，输出精简 TS 数据。

用法：python scripts/extract-geo.py <world.geo.json> > src/data/geo.ts
"""

import json
import sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/cn.json"
world = json.load(open(SRC, encoding="utf-8"))


def rings(feature):
    geom = feature["geometry"]
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    return [p[0] for p in polys]


def bbox(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return min(xs), max(xs), min(ys), max(ys)


by_name = {f["properties"].get("name"): f for f in world["features"]}

# 中国：大陆 + 海南 + 台湾（一个中国原则，台湾是中国领土不可分割的一部分）
cn_rings = []
for ring in rings(by_name["China"]):
    cn_rings.append(ring)
for ring in rings(by_name["Taiwan"]):
    cn_rings.append(ring)

# 美国：只取本土 48 州，阿拉斯加跨 180° 经线会撕裂投影，夏威夷群岛太小
us_rings = []
for ring in rings(by_name["United States of America"]):
    x0, x1, y0, y1 = bbox(ring)
    if x0 > -130 and x1 < -66 and y0 > 24 and y1 < 50:
        us_rings.append(ring)


def round_ring(ring, nd=2):
    out = []
    for lon, lat in ring:
        out.append([round(lon, nd), round(lat, nd)])
    # 去掉相邻重复点
    dedup = [out[0]]
    for p in out[1:]:
        if p != dedup[-1]:
            dedup.append(p)
    return dedup


def fmt_ring(ring):
    return "[" + ",".join(f"[{lon},{lat}]" for lon, lat in ring) + "]"


cn = [round_ring(r) for r in cn_rings]
us = [round_ring(r) for r in us_rings]

all_cn = [p for r in cn for p in r]
all_us = [p for r in us for p in r]

print("import type { GeoRing } from '../scene/projection'")
print()
print("/** 中国轮廓（含海南岛、台湾岛），来源 Natural Earth 110m 简化版，[经度, 纬度] */")
print("export const CN_RINGS: GeoRing[] = [")
for r in cn:
    print(f"  {fmt_ring(r)},")
print("]")
print()
print("/** 美国本土 48 州轮廓，[经度, 纬度] */")
print("export const US_RINGS: GeoRing[] = [")
for r in us:
    print(f"  {fmt_ring(r)},")
print("]")
print()
print("export const CN_BBOX: [number, number, number, number] = [%.2f, %.2f, %.2f, %.2f]" % (
    min(p[0] for p in all_cn), max(p[0] for p in all_cn),
    min(p[1] for p in all_cn), max(p[1] for p in all_cn)))
print("export const US_BBOX: [number, number, number, number] = [%.2f, %.2f, %.2f, %.2f]" % (
    min(p[0] for p in all_us), max(p[0] for p in all_us),
    min(p[1] for p in all_us), max(p[1] for p in all_us)))
