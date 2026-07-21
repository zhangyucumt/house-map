import React, { useEffect } from 'react';
import { MapContainer, Marker, Popup as LeafletPopup, useMap } from 'react-leaflet';
import { HouseInfo, mapCenter } from '../data/mockData';
import { createHouseIcon } from '../layers/OfflineTileLayer';
import './MapView.css';

// 配置：是否使用真实的本地瓦片数据（默认 false = 使用 Canvas 模拟）
const USE_REAL_TILES = false;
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
 * 自定 Canvas 瓦片图层组件 - 生成灰色风格的模拟地图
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
        minZoom: 10,
        maxZoom: 20,
        attribution: '&copy; 房屋与人口信息可视化地图',
        noWrap: true,
        detectRetina: false,
      });
    } else {
      // ===== 方案 B：使用 Canvas 程序化生成的模拟地图（当前默认）=====
      tileLayer = L.tileLayer('', {
        tileSize: 256,
        minZoom: 10,
        maxZoom: 20,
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
 * 主地图视图组件
 */
export const MapView: React.FC<{ houses: HouseInfo[] }> = ({ houses }) => {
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
        zoom={17}
        minZoom={10}
        maxZoom={20}
        className="map-container"
        scrollWheelZoom={true}
        zoomControl={false}
      >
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
