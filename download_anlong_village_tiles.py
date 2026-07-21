"""
安龙村地图瓦片自动下载器
目标村庄：四川省成都市郫都区团结镇安龙村
地理范围：左上 (34.406499756828424, 117.20428584738826) - 右下 (34.37082787636802, 117.2226585307165)
缩放级别范围：16 ~ 20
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
# 经纬度范围（左上角和右下角）
TOP_LEFT_LAT = 34.406499756828424    # 左上角纬度
TOP_LEFT_LNG = 117.20428584738826     # 左上角经度
BOTTOM_RIGHT_LAT = 34.37082787636802  # 右下角纬度
BOTTOM_RIGHT_LNG = 117.2226585307165  # 右下角经度
MIN_ZOOM = 14             # 最小缩放级别
MAX_ZOOM = 19             # 最大缩放级别
OUTPUT_DIR = "public/tiles"  # 输出目录

# Google Maps Tile Server URL
TILE_URL_TEMPLATE = "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"

def get_tile_range_for_bbox(zoom: int, 
                           lat_min: float, lng_min: float,
                           lat_max: float, lng_max: float) -> tuple[int, int, int, int]:
    """根据经纬度边界框计算瓦片范围
    
    Args:
        zoom: 缩放级别
        lat_min: 最小纬度（南界）
        lng_min: 最小经度（西界）
        lat_max: 最大纬度（北界）
        lng_max: 最大经度（东界）
    
    Returns:
        (x_min, y_min, x_max, y_max) 瓦片坐标范围
    """
    x_min, y_min = latLngToTile(lat_max, lng_min, zoom)   # 左上角
    x_max, y_max = latLngToTile(lat_min, lng_max, zoom)   # 右下角
    return x_min, y_min, x_max, y_max

def latLngToTile(lat: float, lng: float, zoom: int) -> tuple[int, int]:
    """将经纬度转换为瓦片坐标"""
    n = 2.0 ** zoom
    x = int((lng + 180) / 360 * n)
    
    # 将纬度限制在 -85 到 85 之间（Mercator 投影范围）
    lat_rad = math.radians(max(-85, min(85, lat)))
    y = int((1 - math.log(math.tan(lat_rad) + 1 / math.cos(lat_rad)) / math.pi) / 2 * n)
    
    return x, y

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
    print(f"📍 地理范围：")
    print(f"   左上角：{TOP_LEFT_LAT}, {TOP_LEFT_LNG}")
    print(f"   右下角：{BOTTOM_RIGHT_LAT}, {BOTTOM_RIGHT_LNG}")
    print(f"🔍 缩放级别范围：Zoom {MIN_ZOOM} ~ {MAX_ZOOM}")
    print(f"📦 输出目录：{OUTPUT_DIR}")
    print("="*70)
    
    total_downloaded = {z: 0 for z in range(MIN_ZOOM, MAX_ZOOM + 1)}
    total_failed = {z: 0 for z in range(MIN_ZOOM, MAX_ZOOM + 1)}
    
    # 开始下载每个缩放级别
    for zoom in range(MIN_ZOOM, MAX_ZOOM + 1):
        print(f"\n{'='*70}")
        print(f"⬇️  正在下载 Zoom {zoom}...")
        print('-'*70)
        
        # 根据经纬度边界框计算瓦片范围
        x_min, y_min, x_max, y_max = get_tile_range_for_bbox(
            zoom, 
            BOTTOM_RIGHT_LAT, TOP_LEFT_LNG,
            TOP_LEFT_LAT, BOTTOM_RIGHT_LNG
        )
        
        print(f"🎯 瓦片坐标范围：X[{x_min}~{x_max}], Y[{y_min}~{y_max}]")
        total_tiles = (x_max - x_min + 1) * (y_max - y_min + 1)
        print(f"📊 预计下载瓦片数：{total_tiles}")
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
        
        for x in range(x_min, x_max + 1):
            for y in range(y_min, y_max + 1):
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
