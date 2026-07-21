import { HouseInfo } from '../types';

// Mock 房屋数据 - 在安龙村区域内的分布（成都市郫都区团结镇）
export const houseData: HouseInfo[] = [
  {
    id: 'AL001',
    ownerName: '张建国',
    population: 4,
    annualIncome: 280000,
    address: '安龙村一组 15 号',
    coordinates: [30.7369 + 0.001, 104.0350 + 0.0005]
  },
  {
    id: 'AL002',
    ownerName: '李秀英',
    population: 3,
    annualIncome: 350000,
    address: '安龙村一组 18 号',
    coordinates: [30.7369 + 0.001, 104.0350 + 0.0008]
  },
  {
    id: 'AL003',
    ownerName: '王明华',
    population: 2,
    annualIncome: 420000,
    address: '安龙村二组 22 号',
    coordinates: [30.7369 + 0.0015, 104.0350 + 0.0005]
  },
  {
    id: 'AL004',
    ownerName: '刘淑芬',
    population: 5,
    annualIncome: 310000,
    address: '安龙村二组 25 号',
    coordinates: [30.7369 + 0.0015, 104.0350 + 0.0008]
  },
  {
    id: 'AL005',
    ownerName: '陈志强',
    population: 3,
    annualIncome: 260000,
    address: '安龙村三组 30 号',
    coordinates: [30.7369 + 0.0008, 104.0350 + 0.0010]
  },
  {
    id: 'AL006',
    ownerName: '赵小梅',
    population: 4,
    annualIncome: 480000,
    address: '安龙村三组 33 号',
    coordinates: [30.7369 + 0.0008, 104.0350 + 0.0013]
  },
  {
    id: 'AL007',
    ownerName: '杨建军',
    population: 6,
    annualIncome: 380000,
    address: '安龙村四组 40 号',
    coordinates: [30.7369 + 0.002, 104.0350 + 0.0005]
  },
  {
    id: 'AL008',
    ownerName: '吴晓燕',
    population: 2,
    annualIncome: 330000,
    address: '安龙村四组 43 号',
    coordinates: [30.7369 + 0.002, 104.0350 + 0.0008]
  },
  {
    id: 'AL009',
    ownerName: '徐建明',
    population: 5,
    annualIncome: 240000,
    address: '安龙村五组 50 号',
    coordinates: [30.7369 + 0.0025, 104.0350 + 0.0010]
  },
  {
    id: 'AL010',
    ownerName: '孙丽萍',
    population: 3,
    annualIncome: 520000,
    address: '安龙村五组 53 号',
    coordinates: [30.7369 + 0.0025, 104.0350 + 0.0013]
  },
  {
    id: 'AL011',
    ownerName: '周大华',
    population: 4,
    annualIncome: 290000,
    address: '安龙村六组 60 号',
    coordinates: [30.7369 + 0.001, 104.0350 + 0.0015]
  },
  {
    id: 'AL012',
    ownerName: '郑文峰',
    population: 2,
    annualIncome: 410000,
    address: '安龙村六组 63 号',
    coordinates: [30.7369 + 0.0015, 104.0350 + 0.0018]
  },
  {
    id: 'AL013',
    ownerName: '胡静雅',
    population: 5,
    annualIncome: 320000,
    address: '安龙村七组 70 号',
    coordinates: [30.7369 + 0.002, 104.0350 + 0.0020]
  },
  {
    id: 'AL014',
    ownerName: '郭向阳',
    population: 3,
    annualIncome: 450000,
    address: '安龙村八组 78 号',
    coordinates: [30.7369 + 0.003, 104.0350 + 0.0005]
  },
  {
    id: 'AL015',
    ownerName: '林红梅',
    population: 4,
    annualIncome: 360000,
    address: '安龙村八组 81 号',
    coordinates: [30.7369 + 0.003, 104.0350 + 0.0008]
  }
];

// Map center coordinates (成都市郫都区团结镇安龙村中心)
export const mapCenter: [number, number] = [30.7369, 104.0350];
