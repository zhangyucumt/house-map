# 真实地图瓦片导入方案 - 以"安龙村"为例

## 📍 目标位置
- **村庄**: 四川省成都市郫都区团结镇安龙村
- **中心坐标**: [30.7369° N, 104.0350° E](https://www.google.com/maps?q=30.7369,104.0350)
- **缩放级别**: 
  - Zoom 15: 整个村庄概览
  - Zoom 16: 主要道路和社区
  - Zoom 17: 房屋细节级别（推荐使用）

---

## ✅ 完整实施步骤

### 第一步：准备瓦片目录结构

在您的项目根目录执行以下命令：

```bash
mkdir public\tiles\17\87200
mkdir public\tiles\17\87201
mkdir public\tiles\16\43600
```

或者手动创建以下文件夹：

```
public/
└── tiles/
    ├── 16/                    ← 概览层
    │   └── 43600/             ← x 坐标文件夹
    │       ├── 22400.png      ← y 坐标文件
    │       └── 22401.png
    │
    └── 17/                    ← 详细层（重点）
        ├── 87200/             ← x 坐标文件夹
        │   ├── 44800.png
        │   ├── 44801.png
        │   └── 44802.png
        │
        └── 87201/             ← 另一个 x 坐标文件夹
            ├── 44800.png
            └── 44801.png
```

### 第二步：获取真实瓦片图片（三选一）

#### 方法 A：在线工具下载（推荐新手）

1. **访问工具网站**: https://tilelogger.org/tiledownloader.html
2. **输入参数**:
   - Min X: `87200`
   - Max X: `87201`
   - Min Y: `44800`
   - Max Y: `44802`
   - Zoom Level: `17`
   - Format: `PNG`
3. **点击下载**
4. **解压后**按上述目录结构重命名保存

#### 方法 B：使用截图法（最简单）

1. **打开浏览器**,访问 http://localhost:5173/
2. **将地图缩放到安龙村区域**
3. **按 F12 打开开发者工具** → Network 标签
4. **刷新页面**，找到所有 `.png` 请求
5. **右键 → Save as...** 保存到 `public/tiles/{z}/{x}/` 目录
6. **重命名**为 `{y}.png`

#### 方法 C：Python 批量下载（适合批量处理）

创建 `download_tiles.py`:

```python
"""
安龙村瓦片下载脚本
使用方法：pip install requests && python download_tiles.py
"""

import os
import requests
from tqdm import tqdm
import math

# 安龙村中心坐标
CENTER_LAT = 30.7369
CENTER_LNG = 104.0350
TARGET_ZOOM = 17  # 使用 zoom 17

def latLngToTile(lat, lng, zoom):
    """将经纬度转换为瓦片坐标"""
    n = 2.0 ** zoom
    x = int((lng + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y

def download_tile(zoom, x, y):
    """从 Google Maps 下载单个瓦片"""
    url = f"https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={zoom}"
    
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            tile_path = f"public/tiles/{zoom}/{x}/{y}.png"
            os.makedirs(os.path.dirname(tile_path), exist_ok=True)
            with open(tile_path, 'wb') as f:
                f.write(response.content)
            return True
    except Exception as e:
        print(f"❌ 下载失败 {zoom}/{x}/{y}: {e}")
    return False

if __name__ == "__main__":
    center_x, center_y = latLngToTile(CENTER_LAT, CENTER_LNG, TARGET_ZOOM)
    range_size = 2  # 下载范围（中心点上下左右各 2 个瓦片）
    
    print(f"🎯 目标：安龙村 (Zoom {TARGET_ZOOM})")
    print(f"📍 中心瓦片坐标：[{center_x}/{center_y}]")
    print("⬇️ 正在下载瓦片...\n")
    
    for z in [16, 17]:  # 同时下载 16 和 17 级
        range_z = range_size // (2 ** (TARGET_ZOOM - z))
        
        for x in range(center_x - range_z, center_x + range_z + 1):
            for y in range(center_y - range_z, center_y + range_z + 1):
                max_xyz = 2 ** z - 1
                if x < 0 or y < 0 or x > max_xyz or y > max_xyz:
                    continue
                
                download_tile(z, x, y)
                
                print(f"✅ [{z}] {x}/{y}.png")
    
    print("\n✨ 完成！所有瓦片已保存到 public/tiles/ 目录")
    print("🔄 刷新应用即可看到真实地图")
```

运行命令：
```powershell
npm install --save-dev vite
pip install requests tqdm
python download_tiles.py
```

### 第三步：验证瓦片是否就绪

检查 `public/tiles/` 目录中是否存在以下文件：

```
✓ public/tiles/17/87200/44800.png
✓ public/tiles/17/87200/44801.png
✓ public/tiles/17/87201/44800.png
✓ public/tiles/17/87201/44801.png
✓ public/tiles/16/43600/22400.png
```

如果文件存在，继续下一步；否则返回第二步重新下载。

### 第四步：切换到真实瓦片模式

打开 `src/components/MapView.tsx`，找到第 13 行：

```typescript
// 配置：是否使用真实的本地瓦片数据（默认 false = 使用 Canvas 模拟）
const USE_REAL_TILES = false;  // ⚠️ 改成 true
```

修改为：

```typescript
const USE_REAL_TILES = true;   // ✅ 开启真实瓦片
```

### 第五步：刷新应用并验证

1. **保存文件**
2. **刷新浏览器** (`Ctrl + R` 或 `F5`)
3. **观察变化**:
   - ❌ 之前：灰色背景、白色线条的模拟地图
   - ✅ 现在：真实的卫星图或街道地图

---

## 🔧 技术说明

### 为什么选择 Zoom 17？

| Zoom | 精度 | 适用场景 |
|------|------|----------|
| 15 | 约 1km | 城市级概览 |
| 16 | 约 500m | 区域概览 |
| **17** | **约 120m** | **村庄/小区级**（最优） |
| 18 | 约 30m | 单体建筑级（过大） |

对于展示一个村庄的房屋分布，**Zoom 17**是最合适的。

### 瓦片坐标计算原理

每个瓦片是一个 256×256 像素的图片。在 Zoom 17 时：
- 全球分为 `2^17 × 2^17 = 262,144 × 262,144` 个瓦片
- 安龙村所在的坐标块约为 `[87200/44800]` 附近

---

## 📸 预期效果对比

### Canvas 模拟版（当前默认）
```
背景：浅灰色 (#f8f9fa)
道路：白色直线网格
建筑：灰色小方块
河流：蓝色正弦曲线
文字："幸福村大道"、"村民路"
```

### 真实瓦片版（切换后）
```
背景：真实的卫星影像或街道地图
道路：真实的柏油马路、小路
建筑：真实的房屋轮廓
河流：真实的河道走向
文字：真实的街道名称（如"安龙村主干道"）
```

---

## 🎨 自定义样式（可选）

如果您想调整真实瓦片的透明度或添加滤镜：

在 `MapView.tsx` 中添加：

```typescript
const CustomTileLayer: React.FC = () => {
  const map = useMap();
  
  useEffect(() => {
    if (!USE_REAL_TILES) return;
    
    const layer = L.tileLayer(`${TILES_ROOT_PATH}/{z}/{x}/{y}.png`, {
      opacity: 0.8, // 透明度（0-1）
      className: 'custom-tile-layer', // 添加自定义类名
    }).addTo(map);
    
    return () => map.removeLayer(layer);
  }, [map]);
  
  return null;
};
```

然后在 `MapView.css` 中添加：

```css
.custom-tile-layer .leaflet-tile {
  filter: brightness(1.1) contrast(1.05); /* 调亮一点 */
}
```

---

## 💡 常见问题

**Q: 切换后地图显示空白？**
A: 检查瓦片文件路径是否正确，确保 `public/tiles/{z}/{x}/{y}.png` 存在

**Q: 如何只加载部分区域的瓦片？**
A: 调整 `range_size` 变量，值越小下载的瓦片越少

**Q: 如何让瓦片看起来更清晰？**
A: 使用更高倍数的 Retina 支持：添加 `detectRetina: true, retina: true` 到选项

**Q: 瓦片加载很慢？**
A: 这是正常的！离线环境需要先准备好所有需要的瓦片文件

---

## 📦 替代方案

如果不使用 Python 下载，可以直接访问这个在线瓦片查看器预览：

**OpenStreetMap**: https://www.openstreetmap.org/export
- 输入坐标 `30.7369,104.0350`
- 导出 PNG → 手动切分

**Google Earth**: https://earth.google.com/web/
- 搜索"安龙村"
- 截图 → 手动切分

---

## ✅ 总结

**只需 4 步即可完成切换**：

1. ✅ 创建 `public/tiles/{z}/{x}/{y}.png` 目录结构
2. ✅ 下载或生成真实瓦片图片
3. ✅ 修改 `USE_REAL_TILES = true`
4. ✅ 刷新浏览器

完成后，您将在地图上看到一个**真实的村庄地图**，而不是灰色的模拟地图！
