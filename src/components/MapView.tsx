import React, { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup as LeafletPopup, useMap, useMapEvents } from 'react-leaflet';
import { HouseInfo, mapCenter, MAP_BOUNDS } from '../data/mockData';
import { createHouseIcon } from '../layers/OfflineTileLayer';
import './MapView.css';

// 配置：是否使用真实的本地瓦片数据（默认 false = 使用 Canvas 模拟）
const USE_REAL_TILES = true;
const TILES_ROOT_PATH = '/tiles';

// 房屋标注组件
interface HouseMarkerProps {
  house: HouseInfo;
}

const HouseMarker: React.FC<HouseMarkerProps> = ({ house }) => {
  return (
    <Marker 
      position={house.coordinates} 
      icon={createHouseIcon()}
      eventHandlers={{
        click: () => console.log('Clicked house:', house.id)
      }}
    >
      <LeafletPopup className="house-popup" closeButton={true}>
        <div className="house-info-card">
          {/* Header */}
          <div className="card-header">
            <div className="header-content">
              <h3>{house.ownerName}</h3>
              <span className="house-id">{house.id}</span>
            </div>
          </div>

          {/* Info Grid */}
          <div className="info-grid">
            {/* Household Size */}
            <div className="info-item">
              <div className="info-icon">👥</div>
              <div className="info-labels">
                <div className="info-label">家庭人口</div>
                <div className="info-value">{house.population}人</div>
              </div>
            </div>

            {/* Annual Income */}
            <div className="info-item">
              <div className="info-icon">💰</div>
              <div className="info-labels">
                <div className="info-label">家庭年收入</div>
                <div className="info-value">¥{(house.annualIncome / 10000).toFixed(1)}万</div>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="address-section">
            <div className="address-icon">📍</div>
            <div className="address-text">{house.address}</div>
          </div>
        </div>
      </LeafletPopup>
    </Marker>
  );
};

/**
 * 自定义 Canvas 瓦片图层组件 - 生成灰色风格的模拟地图
 */
const CanvasTileLayer: React.FC = () => {
  const map = useMap();

  useEffect(() => {
    // 创建瓦片图层
    let tileLayer: any;
    
    if (USE_REAL_TILES) {
      // ===== 方案 A：使用真实的本地瓦片图片 =====
      // 假设您已经将瓦片放在 public/tiles/{z}/{x}/{y}.png
      tileLayer = L.tileLayer(`${TILES_ROOT_PATH}/{z}/{x}/{y}.png`, {
        tileSize: 256,
        minZoom: 14,
        maxZoom: 19,
        attribution: '&copy; 房屋与人口信息可视化地图',
        noWrap: true,
        detectRetina: false,
      });
    } else {
      // ===== 方案 B：使用 Canvas 程序化生成的模拟地图（当前默认）=====
      tileLayer = L.tileLayer('', {
        tileSize: 256,
        minZoom: 14,
        maxZoom: 19,
        attribution: '&copy; 房屋与人口信息可视化地图',
        noWrap: true,
        detectRetina: false,
      });

      // 重写 tile 函数，用 Canvas 绘制模拟地图
      tileLayer.createTile = (coords: any, done: (error?: boolean) => void) => {
        const tile = document.createElement('canvas');
        tile.width = 256;
        tile.height = 256;
        const ctx = tile.getContext('2d')!;

        const worldX1 = coords.x * 256;
        const worldY1 = coords.y * 256;

        // 1. 背景色 - 浅灰色
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, 256, 256);

        // 2. 主要道路 - 白色线条
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 12;
        
        for (let i = 0; i <= 256; i += 400) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 256);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(256, i);
          ctx.stroke();
        }

        // 3. 次要道路 - 更细的白色线条
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        for (let i = 0; i <= 256; i += 100) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 256);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(256, i);
          ctx.stroke();
        }

        // 4. 建筑区块 - 灰色小方块
        ctx.fillStyle = '#e0e0e0';
        for (let bx = 10; bx < 246; bx += 15) {
          for (let by = 10; by < 246; by += 15) {
            if ((bx + by + coords.x + coords.y) % 3 !== 0) {
              ctx.fillRect(bx, by, 8, 8);
            }
          }
        }

        // 5. 河流 - 蓝色曲线
        ctx.strokeStyle = '#a8dadc';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(0, 128);
        for (let x = 0; x <= 256; x += 10) {
          const y = 128 + Math.sin(x * 0.05) * 20 + Math.sin(x * 0.02) * 10;
          ctx.lineTo(x, y);
        }
        ctx.stroke();

        // 6. 街道名称
        ctx.font = 'bold 10px Arial, "Microsoft YaHei"';
        ctx.fillStyle = '#999999';
        ctx.fillText('幸福村大道', 10, 35);
        
        ctx.save();
        ctx.translate(140, 138);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('村民路', 0, 0);
        ctx.restore();

        done && done();
        return tile;
      };
    }

    tileLayer.addTo(map);

    return () => {
      map.removeLayer(tileLayer);
    };
  }, [map]);

  return null;
};

/**
 * 地图边界约束组件 - 确保地图不会拖出指定范围
 */
const MapBoundaryConstrain: React.FC<{ bounds: [[number, number], [number, number]] }> = ({ bounds }) => {
  const map = useMap();
  const isMovingRef = React.useRef(false);
  
  useEffect(() => {
    // 设置最大边界，防止地图拖出去
    const latLngBounds = L.latLngBounds(bounds[0], bounds[1]);
    map.setMaxBounds(latLngBounds);
    
    // 在地图初始化后立即检查位置
    map.invalidateSize();
    
    // 监听拖拽事件，强制将超出边界的地图拉回来
    const handleDrag = () => {
      // 防止递归调用
      if (isMovingRef.current) return;
      
      const currentBounds = map.getBounds();
      
      // 检查是否超出了边界
      if (
        currentBounds.getSouth() < latLngBounds.getSouth() ||
        currentBounds.getNorth() > latLngBounds.getNorth() ||
        currentBounds.getWest() < latLngBounds.getWest() ||
        currentBounds.getEast() > latLngBounds.getEast()
      ) {
        isMovingRef.current = true;
        
        const center = map.getCenter();
        const newCenter = L.latLng(
          Math.max(latLngBounds.getSouth(), Math.min(center.lat, latLngBounds.getNorth())),
          Math.max(latLngBounds.getWest(), Math.min(center.lng, latLngBounds.getEast()))
        );
        
        // 平滑移动回有效区域
        const panPromise = map.panTo(newCenter, { animate: true, duration: 0.2 });
        
        // 使用 setTimeout 延迟解锁，避免递归调用
        setTimeout(() => {
          isMovingRef.current = false;
        }, 250);
        
        return panPromise;
      }
    };
    
    // 使用多个事件来确保万无一失
    map.on('drag', handleDrag);
    map.on('move', handleDrag);
    
    return () => {
      map.off('drag', handleDrag);
      map.off('move', handleDrag);
    };
  }, [map, bounds]);
  
  return null;
};

/**
 * 主地图视图组件
 * @param houses - 房屋数据列表
 */
export const MapView: React.FC<{ houses: HouseInfo[] }> = ({ houses }) => {
  // 从接口获取地图边界配置（这里用 mock 值）
  // TODO: 替换为实际接口调用
  // const [mapBounds, setMapBounds] = useState<[[number, number], [number, number]]>(MAP_BOUNDS);
  
  // 模拟接口返回值，使用新坐标范围
  const [mapBounds] = useState<[[number, number], [number, number]]>(MAP_BOUNDS);
  
  // Leaflet 样式注入
  useEffect(() => {
    const styleId = 'leaflet-fix-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `.leaflet-container { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important; }`;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={mapCenter}
        zoom={16}  // 默认 Zoom 16
        minZoom={14}
        maxZoom={19}
        maxBounds={mapBounds}  // 使用接口配置的边界
        maxBoundsViscosity={1.0}  // 设置为 1.0 表示完全不能拖出边界（最严格）
        boundsOptions={{ 
          pinchToZoom: false, 
          constrainZoom: true,
          minRange: 0,
          maxRange: Infinity
        }}
        className="map-container"
        scrollWheelZoom={true}
        zoomControl={false}
      >
        {/* 边界约束组件 - 双重保险，防止拖出范围 */}
        <MapBoundaryConstrain bounds={mapBounds} />
        
        <CanvasTileLayer />
        
        {houses.map(house => (
          <HouseMarker key={house.id} house={house} />
        ))}

        <div className="zoom-controls">
          <button className="zoom-btn" onClick={() => window.alert('放大')}>+</button>
          <button className="zoom-btn" onClick={() => window.alert('缩放')}>−</button>
        </div>
      </MapContainer>
    </div>
  );
};
