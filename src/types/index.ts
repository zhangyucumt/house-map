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

// 地图边界配置类型
export type MapBounds = [[number, number], [number, number]]; // [[西南角纬度，西南角经度], [东北角纬度，东北角经度]]
