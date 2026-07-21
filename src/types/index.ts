// 房屋基本信息类型
export interface HouseInfo {
  id: string;           // 房屋 ID
  ownerName: string;    // 户主姓名
  population: number;   // 家庭人口数
  annualIncome: number; // 家庭年收入（元）
  address: string;      // 房屋地址/编号
  coordinates: [number, number]; // 经纬度坐标 [lat, lng]
}

// 地图瓦片接口
export interface TileCoordinates {
  x: number;
  y: number;
  zoom: number;
}
