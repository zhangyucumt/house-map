import { TileLayer, DivIcon } from 'leaflet';
import type { TileCoordinates } from '../types';

// 简化的 L.tileLayer 类型声明
declare module 'leaflet' {
  interface TileLayerStatic {
    new (options?: any): TileLayer;
  }
}

/**
 * 自定义离散散瓦片层 - 使用 Canvas 程序化生成地图瓦片
 * 模拟现代地图的视觉效果：浅色背景、白道路、绿色公园、蓝色水域等
 */
export class OfflineTileLayer extends TileLayer {
  constructor() {
    super('', {
      tileSize: 256,
      minZoom: 0,
      maxZoom: 19,
      attribution: '&copy; 房屋与人口信息可视化地图',
      noWrap: true,
    });
  }

  // Hash 函数：用于生成确定性随机数
  private hash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // 获取确定性随机数（基于种子）
  private seededRandom(seed: number): number {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  // 绘制单个瓦片
  protected createTile(
    coords: TileCoordinates,
    done: (error?: boolean) => void
  ): HTMLCanvasElement {
    const tile = document.createElement('canvas');
    tile.width = 256;
    tile.height = 256;
    const ctx = tile.getContext('2d')!;

    // 生成瓦片唯一标识符
    const tileKey = `${coords.x}-${coords.y}`;
    
    // 计算世界坐标范围（每个瓦片 256px）
    const worldX1 = coords.x * 256;
    const worldY1 = coords.y * 256;
    const worldX2 = worldX1 + 256;
    const worldY2 = worldY1 + 256;

    // 1. 绘制背景
    ctx.fillStyle = '#f8f9fa'; // 浅色背景
    
    // 2. 根据世界坐标生成区块样式（确保跨瓦片一致性）
    const blockWidth = 320; // 大区块宽度
    const blockCols = Math.ceil(worldX2 / blockWidth);
    const blockRows = Math.ceil(worldY2 / blockWidth);
    const startCol = Math.floor(worldX1 / blockWidth);
    const startRow = Math.floor(worldY1 / blockWidth);

    for (let col = startCol; col <= startCol + 4; col++) {
      for (let row = startRow; row <= startRow + 4; row++) {
        const seed = this.hash(`${col}-${row}`);
        const r = this.seededRandom(seed);
        
        // 使用非常淡的颜色，保持整体浅色调
        if (r > 0.7) {
          ctx.fillStyle = 'rgba(241, 245, 249, 0.5)'; // 灰色区块
        } else if (r > 0.4) {
          ctx.fillStyle = 'rgba(254, 251, 237, 0.5)'; // 黄色调区块
        }
        // 否则保持白色背景

        const blockLeft = Math.max(worldX1, col * blockWidth);
        const blockTop = Math.max(worldY1, row * blockWidth);
        const blockRight = Math.min(worldX2, (col + 1) * blockWidth);
        const blockBottom = Math.min(worldY2, (row + 1) * blockWidth);
        
        ctx.fillRect(blockLeft, blockTop, blockRight - blockLeft, blockBottom - blockTop);
      }
    }

    // 3. 绘制河流（如果经过该区域）
    const riverBaseY = 1400; // 河流水道中心线基准 Y
    const hasRiver = Math.abs((worldX1 + worldX2) / 2 - riverBaseY) < 300;
    if (hasRiver) {
      ctx.beginPath();
      ctx.strokeStyle = '#a8dadc'; // 浅蓝色
      ctx.lineWidth = 18;
      ctx.lineJoin = 'round';
      
      // 绘制蜿蜒的河流
      for (let x = worldX1; x <= worldX2; x += 8) {
        const normalizedX = (x - worldX1) / 256;
        const riverCenterY = riverBaseY + 
          Math.sin(normalizedX * 0.05) * 30 + 
          Math.sin(normalizedX * 0.02) * 20;
        
        const localY = riverCenterY - worldY1;
        
        if (x === worldX1) {
          ctx.moveTo(x - worldX1, localY);
        } else {
          ctx.lineTo(x - worldX1, localY);
        }
      }
      ctx.stroke();
    }

    // 4. 绘制主要道路（水平方向）
    const majorSpacing = 320; // 主干道间距
    const numMajorHorz = Math.floor(worldY2 / majorSpacing);
    const numMinorHorz = Math.floor(worldY2 / 100); // 次要道路间隔
    
    // 主路 Y 位置
    for (let yWorld = (numMajorHorz * majorSpacing); yWorld >= worldY1 && yWorld <= worldY2; yWorld -= majorSpacing) {
      const localY = yWorld - worldY1;
      
      ctx.beginPath();
      ctx.strokeStyle = '#ffffff'; // 道路主体为白色
      ctx.lineWidth = 10;
      ctx.strokeRect(worldX1 - worldX1, localY - 5, 256, 10);
      
      ctx.beginPath();
      ctx.strokeStyle = '#cddccc'; // 道路边缘为灰色
      ctx.lineWidth = 2;
      ctx.moveTo(worldX1 - worldX1, localY - 8);
      ctx.lineTo(worldX2 - worldX1, localY - 8);
      ctx.moveTo(worldX1 - worldX1, localY + 5);
      ctx.lineTo(worldX2 - worldX1, localY + 5);
      ctx.stroke();
    }

    // 5. 绘制垂直主干道
    for (let xWorld = (Math.floor(worldX1 / majorSpacing) + 1) * majorSpacing; 
         xWorld <= worldX2; 
         xWorld += majorSpacing) {
      const localX = xWorld - worldX1;
      
      ctx.beginPath();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.strokeRect(localX - 5, worldY1 - worldY1, 10, 256);
      
      ctx.beginPath();
      ctx.strokeStyle = '#cddccc';
      ctx.lineWidth = 2;
      ctx.moveTo(localX - 6, worldY1 - worldY1);
      ctx.lineTo(localX - 6, worldY2 - worldY1);
      ctx.moveTo(localX + 5, worldY1 - worldY1);
      ctx.lineTo(localX + 5, worldY2 - worldY1);
      ctx.stroke();
    }

    // 6. 绘制次要道路
    for (let i = 0; i <= numMinorHorz; i++) {
      const yPos = i * 100;
      if (yPos >= worldY1 && yPos <= worldY2) {
        const localY = yPos - worldY1;
        
        ctx.beginPath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.moveTo(0, localY);
        ctx.lineTo(256, localY);
        ctx.stroke();
      }
    }

    for (let colStart = 0; colStart <= 256; colStart += 100) {
      const xPos = colStart;
      if (xPos >= worldX1 && xPos <= worldX2) {
        const localX = xPos - worldX1;
        
        ctx.beginPath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.moveTo(localX, 0);
        ctx.lineTo(localX, 256);
        ctx.stroke();
      }
    }

    // 7. 绘制街区网格和建筑
    const buildingSize = 8;
    for (let x = worldX1 % 100; x < worldX2; x += 100) {
      for (let y = worldY1 % 100; y < worldY2; y += 100) {
        const seed = this.hash(`${Math.floor(x/100)}-${Math.floor(y/100)}`);
        const r = this.seededRandom(seed);
        
        if (r > 0.3) { // 70% 概率绘制建筑
          ctx.fillStyle = '#e0e0e0';
          
          // 在街区中创建多个小建筑块
          for (let bx = 0; bx < 4; bx++) {
            for (let by = 0; by < 4; by++) {
              const brickSeed = this.hash(`${Math.floor(x/100)}-${Math.floor(y/100)}-${bx}-${by}`);
              const brickR = this.seededRandom(brickSeed);
              
              if (brickR > 0.2) {
                const bxLocal = ((x - worldX1) + 15 + bx * 18) % 256;
                const byLocal = ((y - worldY1) + 15 + by * 18) % 256;
                
                if (bxLocal > 0 && bxLocal < 256 && byLocal > 0 && byLocal < 256) {
                  ctx.fillRect(bxLocal, byLocal, buildingSize, buildingSize);
                }
              }
            }
          }
        }
      }
    }

    // 8. 绘制街道名称标签（仅主干路）
    ctx.font = 'bold 10px Arial, "Microsoft YaHei"';
    ctx.fillStyle = '#666666';
    
    const chineseStreetNames = [
      '人民路', '解放大道', '建设路', '和平路', 
      '光明巷', '幸福路', '创新街', '文明路'
    ];
    
    for (let yWorld = (numMajorHorz * majorSpacing); yWorld >= worldY1 && yWorld <= worldY2; yWorld -= majorSpacing) {
      const localY = yWorld - worldY1 + 3;
      if (localY > 0 && localY < 256) {
        // 每段放置 1-2 个名称
        const numLabels = Math.floor(this.seededRandom(this.hash(`${coords.x}-${yWorld}`)) * 2) + 1;
        for (let i = 0; i < numLabels; i++) {
          const nameIdx = this.hash(`${coords.x}-${yWorld}-${i}`) % chineseStreetNames.length;
          const labelOffset = (this.hash(`${coords.x}-${yWorld}-${i}-offset`) / 10000) * 200;
          ctx.fillText(chineseStreetNames[nameIdx], labelOffset, localY);
        }
      }
    }

    // 9. 绘制垂直街道名称
    for (let xWorld = (Math.floor(worldX1 / majorSpacing) + 1) * majorSpacing; 
         xWorld <= worldX2; 
         xWorld += majorSpacing) {
      const localX = xWorld - worldX1;
      const verticalTextRotation = 0.3; // 轻微旋转
      
      const nameIdx = this.hash(`${xWorld}-vname`) % chineseStreetNames.length;
      const labelStr = chineseStreetNames[nameIdx];
      ctx.save();
      ctx.translate(localX + 15, 128);
      ctx.rotate(-verticalTextRotation);
      ctx.fillText(labelStr, 0, 0);
      ctx.restore();
    }

    done();
    return tile;
  }
}

// 简易图标组件工厂（可选）
export const createHouseIcon = () => {
  return new DivIcon({
    className: 'house-marker',
    html: `
      <svg width="32" height="40" viewBox="0 0 32 40">
        <defs>
          <linearGradient id="pinGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:#4A90E2"/>
            <stop offset="100%" style="stop-color:#2C5F8D"/>
          </linearGradient>
        </defs>
        <!-- Pin body -->
        <path d="M16 0 C7 0 0 7 0 16 C0 28 16 40 16 40 C16 40 32 28 32 16 C32 7 25 0 16 0 Z" 
              fill="url(#pinGradient)" stroke="#ffffff" stroke-width="2"/>
        <!-- House symbol -->
        <g fill="#ffffff" opacity="0.9">
          <path d="M12 10 L16 6 L20 10 V12 H12 V10 Z"/>
          <rect x="14" y="14" width="4" height="6"/>
        </g>
      </svg>
    `,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -42]
  });
};
