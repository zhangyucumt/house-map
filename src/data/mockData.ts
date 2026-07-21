import { HouseInfo } from '../types';

// Mock 房屋数据 - 在地图上随机分布的 15 个房屋点位
export const houseData: HouseInfo[] = [
  {
    id: 'H001',
    ownerName: '张伟',
    population: 3,
    annualIncome: 280000,
    address: '幸福路 88 号 1-101',
    coordinates: [30.5728 + 0.005, 104.0668 + 0.003]
  },
  {
    id: 'H002',
    ownerName: '李娜',
    population: 4,
    annualIncome: 350000,
    address: '幸福路 88 号 1-102',
    coordinates: [30.5728 + 0.005, 104.0668 + 0.005]
  },
  {
    id: 'H003',
    ownerName: '王强',
    population: 2,
    annualIncome: 420000,
    address: '幸福路 90 号 2-101',
    coordinates: [30.5728 + 0.007, 104.0668 + 0.003]
  },
  {
    id: 'H004',
    ownerName: '赵敏',
    population: 3,
    annualIncome: 310000,
    address: '幸福路 90 号 2-102',
    coordinates: [30.5728 + 0.007, 104.0668 + 0.005]
  },
  {
    id: 'H005',
    ownerName: '刘洋',
    population: 5,
    annualIncome: 260000,
    address: '幸福路 92 号 3-101',
    coordinates: [30.5728 + 0.005, 104.0668 + 0.007]
  },
  {
    id: 'H006',
    ownerName: '陈杰',
    population: 2,
    annualIncome: 480000,
    address: '和平大道 100 号 4-101',
    coordinates: [30.5726 + 0.003, 104.0666 + 0.003]
  },
  {
    id: 'H007',
    ownerName: '杨丽',
    population: 4,
    annualIncome: 380000,
    address: '和平大道 102 号 4-102',
    coordinates: [30.5726 + 0.003, 104.0666 + 0.005]
  },
  {
    id: 'H008',
    ownerName: '吴刚',
    population: 3,
    annualIncome: 330000,
    address: '和平大道 104 号 5-101',
    coordinates: [30.5726 + 0.005, 104.0666 + 0.003]
  },
  {
    id: 'H009',
    ownerName: '徐婷',
    population: 6,
    annualIncome: 240000,
    address: '光明巷 20 号 6-101',
    coordinates: [30.5726 + 0.005, 104.0666 + 0.007]
  },
  {
    id: 'H010',
    ownerName: '孙磊',
    population: 2,
    annualIncome: 520000,
    address: '光明巷 22 号 6-102',
    coordinates: [30.5726 + 0.007, 104.0666 + 0.005]
  },
  {
    id: 'H011',
    ownerName: '周芳',
    population: 4,
    annualIncome: 290000,
    address: '建设路 50 号 7-101',
    coordinates: [30.5730 + 0.003, 104.0670 + 0.003]
  },
  {
    id: 'H012',
    ownerName: '郑浩',
    population: 3,
    annualIncome: 410000,
    address: '建设路 52 号 7-102',
    coordinates: [30.5730 + 0.003, 104.0670 + 0.005]
  },
  {
    id: 'H013',
    ownerName: '胡雪',
    population: 5,
    annualIncome: 320000,
    address: '建设路 54 号 8-101',
    coordinates: [30.5730 + 0.005, 104.0670 + 0.003]
  },
  {
    id: 'H014',
    ownerName: '郭明',
    population: 2,
    annualIncome: 450000,
    address: '创新街 88 号 9-101',
    coordinates: [30.5724 + 0.003, 104.0664 + 0.003]
  },
  {
    id: 'H015',
    ownerName: '林涛',
    population: 4,
    annualIncome: 360000,
    address: '创新街 90 号 9-102',
    coordinates: [30.5724 + 0.003, 104.0664 + 0.005]
  }
];

// Map center coordinates (成都市附近)
export const mapCenter: [number, number] = [30.5728, 104.0668];
