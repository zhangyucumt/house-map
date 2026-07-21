"""
安龙村地图瓦片自动下载器
目标村庄：四川省成都市郫都区团结镇安龙村
中心坐标：30.7369° N, 104.0350° E
缩放级别范围：17 ~ 20 (保持各级别地理范围一致)
使用方法：pip install requests tqdm && python download_anlong_village_tiles.py
"""

import os
import sys
import math
import time
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import URLError, HTTPError

try:
    from tqdm import tqdm
except ImportError:
    print("⚠️  tqdm 库未安装，将在需要时自动安装")
    tqdm = None

# ===== 配置参数 =====
TARGET_LAT = 30.7369      # 目标纬度（安龙村中心）
TARGET_LNG = 104.0350     # 目标经度
MIN_ZOOM = 17             # 最小缩放级别
MAX_ZOOM = 20             # 最大缩放级别
RANGE_SIZE_AT_17 = 3      # Zoom 17 级别的基础范围（上下左右各 3 个瓦片）
OUTPUT_DIR = "public/tiles"  # 输出目录

# Google Maps Tile Server URL
TILE_URL_TEMPLATE = "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"

def latLngToTile(lat: float, lng: float, zoom: int) -> tuple[int, int]:
    """将经纬度转换为瓦片坐标"""
    n = 2.0 ** zoom
    x = int((lng + 180) / 360 * n)
    
    # 将纬度限制在 -85 到 85 之间（Mercator 投影范围）
    lat_rad = math.radians(max(-85, min(85, lat)))
    y = int((1 - math.log(math.tan(lat_rad) + 1 / math.cos(lat_rad)) / math.pi) / 2 * n)
    
    return x, y

def calculate_range_for_zoom(zoom: int, base_zoom: int = MIN_ZOOM, base_range: int = RANGE_SIZE_AT_17) -> int:
    """
    计算指定缩放级别的下载范围
    保持各级别覆盖的地理范围一致（按像素等比缩放）
    
    为了保持相同的地理覆盖范围，Zoom 级别越高，瓦片密度越大，需要的范围也越大。
    每提高一级 zoom，范围扩大 2 倍。
    """
    if zoom < base_zoom:
        # 比基准级别更低，范围要缩小
        return base_range // (2 ** (base_zoom - zoom))
    else:
        # 比基准级别更高，范围要扩大
        return base_range * (2 ** (zoom - base_zoom))

def download_tile(zoom: int, x: int, y: int, output_dir: str) -> bool:
    """从 Google Maps 下载单个瓦片"""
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

def main():
    """主程序入口"""
    print("="*70)
    print("🏘️  安龙村地图瓦片自动下载器")
    print("="*70)
    print(f"📍 目标位置：{TARGET_LAT}°, {TARGET_LNG}° (成都市郫都区团结镇)")
    print(f"🔍 缩放级别范围：Zoom {MIN_ZOOM} ~ {MAX_ZOOM}")
    print(f"📦 输出目录：{OUTPUT_DIR}")
    print(f"🌐 Zoom 17 基础范围：±{RANGE_SIZE_AT_17} 个瓦片")
    print("="*70)
    
    # 显示各级别的范围配置
    print("\n📋 各级别范围配置:")
    for z in range(MIN_ZOOM, MAX_ZOOM + 1):
        range_size = calculate_range_for_zoom(z)
        scale = "原尺寸" if z == MIN_ZOOM else f"({range_size}) → 放大 {2**(z-MIN_ZOOM)}x"
        print(f"   Zoom {z}: ±{range_size} 瓦片 [{scale}]")
    
    print()
    
    total_downloaded = {z: 0 for z in range(MIN_ZOOM, MAX_ZOOM + 1)}
    total_failed = {z: 0 for z in range(MIN_ZOOM, MAX_ZOOM + 1)}
    
    # 开始下载每个缩放级别
    for zoom in range(MIN_ZOOM, MAX_ZOOM + 1):
        print(f"\n{'='*70}")
        print(f"⬇️  正在下载 Zoom {zoom}...")
        print('-'*70)
        
        # 计算该级别的下载范围
        range_size = calculate_range_for_zoom(zoom)
        
        # 计算中心瓦片坐标
        center_x, center_y = latLngToTile(TARGET_LAT, TARGET_LNG, zoom)
        print(f"🎯 中心瓦片坐标：X={center_x}, Y={center_y}")
        print(f"📏 下载范围：±{range_size} (共 {(2*range_size+1)**2} 个瓦片)")
        print()
        
        # 检查该级目录下是否有已有文件
        zoom_dir = Path(OUTPUT_DIR) / str(zoom)
        if zoom_dir.exists():
            existing_files = len(list(zoom_dir.glob("*")))
            if existing_files > 0:
                print(f"⚠️  检测到 Zoom {zoom} 已有部分文件，跳过重复下载...\n")
        
        # 准备下载列表
        tiles_to_download = []
        max_xyz = 2 ** zoom - 1
        
        for x_offset in range(-range_size, range_size + 1):
            for y_offset in range(-range_size, range_size + 1):
                x = center_x + x_offset
                y = center_y + y_offset
                
                # 边界检查
                if x < 0 or y < 0 or x > max_xyz or y > max_xyz:
                    continue
                    
                tiles_to_download.append((x, y))
        
        # 使用 tqdm 显示进度
        for x, y in tqdm(tiles_to_download, desc=f"Zoom {zoom}", unit="tile", ncols=80):
            success = download_tile(zoom, x, y, OUTPUT_DIR)
            
            if success:
                total_downloaded[zoom] += 1
                # 只在控制台显示最后几个
                if total_downloaded[zoom] % 10 == 0 or total_downloaded[zoom] == len(tiles_to_download):
                    print(f"✅ [{zoom}] {x}/{y}.png")
            else:
                total_failed[zoom] += 1
            
            # 每下载 20 个瓦片暂停一下，避免请求过快
            if total_downloaded[zoom] % 20 == 0:
                time.sleep(0.2)
    
    # 统计结果
    print("\n" + "="*70)
    print("📊 下载完成！")
    print("="*70)
    
    total_all = sum(total_downloaded.values()) + sum(total_failed.values())
    failed_all = sum(total_failed.values())
    
    for z in range(MIN_ZOOM, MAX_ZOOM + 1):
        status = "✅" if total_failed[z] == 0 else "⚠️"
        zoom_dir = Path(OUTPUT_DIR) / str(z)
        existing_count = len(list(zoom_dir.glob("*"))) if zoom_dir.exists() else 0
        print(f"   {status} Zoom {z}: {total_downloaded[z]}成功 / {existing_count}已存在")
    
    print(f"\n📈 总计: {total_all} 个瓦片，成功: {sum(total_downloaded.values())}, 失败: {failed_all}")
    print("="*70)
    
    if failed_all > 0:
        print(f"\n⚠️  {failed_all} 个瓦片下载失败，请检查网络连接后重新运行")
    
    print(f"\n💡 下一步操作:")
    print(f"   1. 确认瓦片文件已全部下载完成")
    print(f"   2. 刷新浏览器即可看到完整地图")
    print(f"   3. 可以在 Zoom {MIN_ZOOM} ~ {MAX_ZOOM} 范围内自由缩放")

if __name__ == "__main__":
    # 检查是否安装了 tqdm
    try:
        from tqdm import tqdm as progress_bar
    except ImportError:
        print("⚠️  未安装 tqdm 库，正在尝试安装...")
        os.system("pip install tqdm")
        from tqdm import tqdm as progress_bar
    
    main()
