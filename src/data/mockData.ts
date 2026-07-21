import { HouseInfo } from '../types';

// 重新导出 HouseInfo 类型供其他模块使用
export type { HouseInfo };

// 地图边界配置（根据瓦片下载脚本中的范围）
export const MAP_BOUNDS: [[number, number], [number, number]] = [
  [34.37082787636802, 117.20428584738826], // SW: 西南角
  [34.406499756828424, 117.2226585307165]  // NE: 东北角
];

// 地图中心点计算（取边界的中心）
export const mapCenter: [number, number] = [
  (MAP_BOUNDS[0][0] + MAP_BOUNDS[1][0]) / 2,
  (MAP_BOUNDS[0][1] + MAP_BOUNDS[1][1]) / 2
];

// Mock 房屋数据 - 在新定义的地理范围内的分布
export const houseData: HouseInfo[] = [
  {
    id: 'AL001',
    ownerName: '张建国',
    population: 4,
    annualIncome: 280000,
    address: '幸福村大道 15 号',
    coordinates: [mapCenter[0] + 0.003, mapCenter[1] + 0.002]
  },
  {
    id: 'AL002',
    ownerName: '李秀英',
    population: 3,
    annualIncome: 350000,
    address: '幸福村大道 18 号',
    coordinates: [mapCenter[0] + 0.003, mapCenter[1] + 0.0035]
  },
  {
    id: 'AL003',
    ownerName: '王明华',
    population: 2,
    annualIncome: 420000,
    address: '幸福村大道 22 号',
    coordinates: [mapCenter[0] + 0.004, mapCenter[1] + 0.002]
  },
  {
    id: 'AL004',
    ownerName: '刘淑芬',
    population: 5,
    annualIncome: 310000,
    address: '幸福村大道 25 号',
    coordinates: [mapCenter[0] + 0.004, mapCenter[1] + 0.0035]
  },
  {
    id: 'AL005',
    ownerName: '陈志强',
    population: 3,
    annualIncome: 260000,
    address: '村民路 30 号',
    coordinates: [mapCenter[0] + 0.0025, mapCenter[1] + 0.0045]
  },
  {
    id: 'AL006',
    ownerName: '赵小梅',
    population: 4,
    annualIncome: 480000,
    address: '村民路 33 号',
    coordinates: [mapCenter[0] + 0.0025, mapCenter[1] + 0.0055]
  },
  {
    id: 'AL007',
    ownerName: '杨建军',
    population: 6,
    annualIncome: 380000,
    address: '幸福路 40 号',
    coordinates: [mapCenter[0] + 0.005, mapCenter[1] + 0.002]
  },
  {
    id: 'AL008',
    ownerName: '吴晓燕',
    population: 2,
    annualIncome: 330000,
    address: '幸福路 43 号',
    coordinates: [mapCenter[0] + 0.005, mapCenter[1] + 0.0035]
  },
  {
    id: 'AL009',
    ownerName: '徐建明',
    population: 5,
    annualIncome: 240000,
    address: '和平路 50 号',
    coordinates: [mapCenter[0] + 0.006, mapCenter[1] + 0.0045]
  },
  {
    id: 'AL010',
    ownerName: '孙丽萍',
    population: 3,
    annualIncome: 520000,
    address: '和平路 53 号',
    coordinates: [mapCenter[0] + 0.006, mapCenter[1] + 0.0055]
  },
  {
    id: 'AL011',
    ownerName: '周大华',
    population: 4,
    annualIncome: 290000,
    address: '建设路 60 号',
    coordinates: [mapCenter[0] + 0.0035, mapCenter[1] + 0.0065]
  },
  {
    id: 'AL012',
    ownerName: '郑文峰',
    population: 2,
    annualIncome: 410000,
    address: '建设路 63 号',
    coordinates: [mapCenter[0] + 0.004, mapCenter[1] + 0.0075]
  },
  {
    id: 'AL013',
    ownerName: '胡静雅',
    population: 5,
    annualIncome: 320000,
    address: '人民路 70 号',
    coordinates: [mapCenter[0] + 0.005, mapCenter[1] + 0.0085]
  },
  {
    id: 'AL014',
    ownerName: '郭向阳',
    population: 3,
    annualIncome: 450000,
    address: '解放路 78 号',
    coordinates: [mapCenter[0] + 0.007, mapCenter[1] + 0.002]
  },
  {
    id: 'AL015',
    ownerName: '林红梅',
    population: 4,
    annualIncome: 360000,
    address: '胜利路 81 号',
    coordinates: [mapCenter[0] + 0.007, mapCenter[1] + 0.0035]
  }
];
