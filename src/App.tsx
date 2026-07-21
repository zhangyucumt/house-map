import React from 'react';
import { MapView } from './components/MapView';
import { houseData } from './data/mockData';
import './App.css';

const App: React.FC = () => {
  // 计算统计数据
  const totalHouses = houseData.length;
  const totalPopulation = houseData.reduce((sum, h) => sum + h.population, 0);
  const avgIncome = Math.round(houseData.reduce((sum, h) => sum + h.annualIncome, 0) / totalHouses);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>🏘️ 房屋与人口信息可视化地图</h1>
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-value">{totalHouses}</span>
              <span className="stat-label">总户数</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-value">{totalPopulation}</span>
              <span className="stat-label">总人口</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-value">¥{(avgIncome / 10000).toFixed(1)}万</span>
              <span className="stat-label">户均年收入</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Map */}
      <main className="app-main">
        <MapView houses={houseData} />
      </main>
    </div>
  );
};

export default App;
