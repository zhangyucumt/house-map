"""
安龙村地图瓦片自动下载器
目标村庄：四川省成都市郫都区团结镇安龙村
中心坐标：30.7369° N, 104.0350° E
缩放级别：17 (约 120m 精度)
"""

import os
import sys
import math
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import URLError, HTTPError

# ===== 配置参数 =====
TARGET_LAT = 30.7369      # 目标纬度（安龙村中心）
TARGET_LNG = 104.0350     # 目标经度
ZOOM_LEVEL = 17           # 缩放级别
RANGE_SIZE = 3            # 下载范围（中心点上下左右各 3 个瓦片）
OUTPUT_DIR = "public/tiles"  # 输出目录

# Google Maps Tile Server URL
TILE_URL_TEMPLATE = "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"

def latLngToTile(lat: float, lng: float, zoom: int) -> tuple[int, int]:
    """
    将经纬度转换为瓦片坐标
    
    Args:
        lat: 纬度 (-90 到 90)
        lng: 经度 (-180 到 180)
        zoom: 缩放级别 (0-19)
    
    Returns:
        (x, y) 瓦片坐标
    """
    n = 2.0 ** zoom
    x = int((lng + 180) / 360 * n)
    
    # 将纬度限制在 -85 到 85 之间（Mercator 投影范围）
    lat_rad = math.radians(max(-85, min(85, lat)))
    y = int((1 - math.log(math.tan(lat_rad) + 1 / math.cos(lat_rad)) / math.pi) / 2 * n)
    
    return x, y

def download_tile(zoom: int, x: int, y: int, output_dir: str) -> bool:
    """
    从 Google Maps 下载单个瓦片
    
    Args:
        zoom: 缩放级别
        x: 瓦片 X 坐标
        y: 瓦片 Y 坐标
        output_dir: 输出目录基础路径
    
    Returns:
        True 表示成功，False 表示失败
    """
    try:
        url = TILE_URL_TEMPLATE.format(x=x, y=y, z=zoom)
        
        # 添加 User-Agent 头以模拟浏览器请求
        req = Request(url)
        req.add_header('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
        req.add_header('Referer', 'https://www.google.com/maps')
        
        with urlopen(req, timeout=10) as response:
            if response.status == 200:
                tile_data = response.read()
                
                # 创建目录结构 {output_dir}/{z}/{x}/
                tile_path = Path(output_dir) / str(zoom) / str(x)
                tile_path.mkdir(parents=True, exist_ok=True)
                
                # 保存文件
                tile_file = tile_path / f"{y}.png"
                with open(tile_file, 'wb') as f:
                    f.write(tile_data)
                
                return True
                
    except (URLError, HTTPError, Exception) as e:
        print(f"[错误] 下载失败 {zoom}/{x}/{y}: {type(e).__name__}")
        return False

def calculate_valid_range(center_x: int, center_y: int, zoom: int, range_size: int) -> tuple:
    """
    计算有效下载范围（考虑世界边界）
    
    Returns:
        (min_x, max_x, min_y, max_y)
    """
    max_xyz = 2 ** zoom - 1  # 最大瓦片索引
    return (
        max(0, center_x - range_size),
        min(max_xyz, center_x + range_size),
        max(0, center_y - range_size),
        min(max_xyz, center_y + range_size)
    )

def main():
    """主程序入口"""
    print("="*60)
    print("🏘️  安龙村地图瓦片自动下载器")
    print("="*60)
    print(f"📍 目标位置：{TARGET_LAT}°, {TARGET_LNG}°")
    print(f"🔍 缩放级别：Zoom {ZOOM_LEVEL}")
    print(f"📦 输出目录：{OUTPUT_DIR}")
    print(f"🌐 范围大小：±{RANGE_SIZE} 个瓦片")
    print("="*60)
    
    # 计算中心瓦片坐标
    center_x, center_y = latLngToTile(TARGET_LAT, TARGET_LNG, ZOOM_LEVEL)
    print(f"\n🎯 中心瓦片坐标：X={center_x}, Y={center_y}\n")
    
    # 检查输出目录
    output_base = Path(OUTPUT_DIR)
    if not output_base.exists():
        output_base.mkdir(parents=True, exist_ok=True)
        print(f"✅ 已创建输出目录：{output_base}")
    
    # 开始下载
    total_tiles = 0
    success_count = 0
    failed_count = 0
    
    print("⬇️  开始下载瓦片...\n")
    
    for x in range(center_x - RANGE_SIZE, center_x + RANGE_SIZE + 1):
        for y in range(center_y - RANGE_SIZE, center_y + RANGE_SIZE + 1):
            # 边界检查
            max_xyz = 2 ** ZOOM_LEVEL - 1
            if x < 0 or y < 0 or x > max_xyz or y > max_xyz:
                continue
            
            total_tiles += 1
            success = download_tile(ZOOM_LEVEL, x, y, OUTPUT_DIR)
            
            if success:
                success_count += 1
                print(f"✅ [{ZOOM_LEVEL}] {x}/{y}.png")
            else:
                failed_count += 1
                print(f"❌ [{ZOWN_LEVEL}] {x}/{y}.png")
            
            # 每下载 10 个瓦片暂停一下，避免请求过快
            if total_tiles % 10 == 0:
                import time
                time.sleep(0.1)
    
    # 统计结果
    print("\n" + "="*60)
    print("📊 下载完成！")
    print(f"   总数：{total_tiles}")
    print(f"   成功：{success_count}")
    print(f"   失败：{failed_count}")
    print("="*60)
    
    if failed_count > 0:
        print(f"\n⚠️  {failed_count} 个瓦片下载失败，请检查网络连接后重新运行")
    
    print(f"\n💡 下一步操作：")
    print("   1. 打开 src/components/MapView.tsx")
    print("   2. 修改第 13 行：const USE_REAL_TILES = true;")
    print("   3. 刷新浏览器即可看到真实地图")

if __name__ == "__main__":
    main()
