# 3D 地图数据资源指南

本文档列出了获取 3D 地图数据的常用网站和资源，按数据类型分类。

## 📊 高度图（Heightmap）数据

高度图是灰度图像，用于生成 3D 地形。以下网站提供免费的高度图数据：

### 1. **Terrain.party** ⭐ 推荐
- **网址**: https://terrain.party/
- **描述**: 专门为游戏和 3D 应用提供高度图数据
- **特点**:
  - 基于 OpenStreetMap 数据
  - 可以选择任意区域下载
  - 支持多种分辨率（256x256 到 2048x2048）
  - 直接下载 PNG 格式的高度图
- **使用方法**: 
  1. 在地图上选择区域
  2. 设置分辨率
  3. 点击下载

### 2. **Tangram Heightmapper**
- **网址**: https://tangram-heightmapper.glitch.me/
- **描述**: 交互式高度图生成工具
- **特点**: 可视化选择区域，实时预览高度图

### 3. **OpenTopography**
- **网址**: https://opentopography.org/
- **描述**: 提供全球高分辨率地形数据
- **特点**:
  - 多种 DEM（数字高程模型）数据源
  - 支持多种格式下载
  - 学术研究友好

### 4. **USGS EarthExplorer** (美国地质调查局)
- **网址**: https://earthexplorer.usgs.gov/
- **描述**: 美国官方地理数据平台
- **特点**:
  - 免费注册使用
  - 全球范围数据
  - 多种分辨率选择
  - 数据质量高

### 5. **SRTM Data** (航天飞机雷达地形任务)
- **网址**: https://dwtkns.com/srtm30m/
- **描述**: 30 米分辨率的全球地形数据
- **特点**: 
  - 覆盖全球（除极地）
  - 免费下载
  - 适合大范围地形

## 🗺️ GeoJSON 地图数据

GeoJSON 格式的地理数据，可以转换为 3D 模型：

### 1. **OpenStreetMap (OSM)** ⭐ 推荐
- **网址**: https://www.openstreetmap.org/
- **数据导出**: https://www.openstreetmap.org/export
- **描述**: 开源地图数据库
- **特点**:
  - 完全免费
  - 全球覆盖
  - 可编辑和贡献
  - 支持多种格式导出

### 2. **Natural Earth**
- **网址**: https://www.naturalearthdata.com/
- **描述**: 提供公共领域的地图数据
- **特点**:
  - 多种分辨率（1:10m, 1:50m, 1:110m）
  - 包含国家边界、海岸线、河流等
  - 适合制作世界地图

### 3. **GeoJSON Maps**
- **网址**: https://geojson-maps.ash.ms/
- **描述**: 预制的 GeoJSON 地图数据
- **特点**: 
  - 按国家/地区分类
  - 直接下载使用
  - 格式规范

### 4. **Mapshaper**
- **网址**: https://mapshaper.org/
- **描述**: 在线地图数据编辑和简化工具
- **特点**: 
  - 可以简化 GeoJSON 数据
  - 转换格式
  - 可视化编辑

## 🏙️ 3D 城市模型数据

### 1. **OpenCityModel**
- **网址**: https://opencitymodel.org/
- **描述**: 开源城市 3D 模型数据
- **特点**: 多个城市的数据集

### 2. **Cesium Ion**
- **网址**: https://cesium.com/ion/
- **描述**: Cesium 提供的 3D Tiles 数据
- **特点**:
  - 高质量 3D 城市模型
  - 部分免费，部分付费
  - 支持多种格式

### 3. **Google 3D Tiles**
- **网址**: https://developers.google.com/maps/documentation/tile
- **描述**: Google Maps 的 3D 瓦片数据
- **特点**: 
  - 需要 API Key
  - 高质量数据
  - 覆盖主要城市

### 4. **香港地政总署 3D 地图**
- **网址**: https://data.gov.hk/sc-data/dataset/hk-landsd-openmap-3d-visualisation-map-tile-based-models
- **描述**: 香港全境 3D 模型数据
- **特点**: 免费下载，高精度

## 🌍 卫星影像和纹理数据

### 1. **NASA Worldview**
- **网址**: https://worldview.earthdata.nasa.gov/
- **描述**: NASA 卫星影像数据
- **特点**: 
  - 免费使用
  - 高分辨率
  - 多种影像类型

### 2. **Sentinel Hub**
- **网址**: https://www.sentinel-hub.com/
- **描述**: 欧洲航天局的卫星数据
- **特点**: 
  - 免费注册
  - 高分辨率影像
  - API 访问

### 3. **Mapbox Satellite**
- **网址**: https://www.mapbox.com/
- **描述**: 商业地图服务
- **特点**: 
  - 免费额度可用
  - 高质量卫星图
  - 易于集成

## 🛠️ 工具和转换器

### 1. **QGIS** (开源 GIS 软件)
- **网址**: https://qgis.org/
- **描述**: 强大的地理信息系统软件
- **用途**: 
  - 处理地理数据
  - 转换格式
  - 生成高度图
  - 导出 GeoJSON

### 2. **Blender GIS** (Blender 插件)
- **网址**: https://github.com/domlysz/BlenderGIS
- **描述**: Blender 的地理数据插件
- **用途**: 
  - 导入 OSM 数据
  - 生成 3D 地形
  - 导出模型

### 3. **GDAL** (地理数据抽象库)
- **网址**: https://gdal.org/
- **描述**: 地理数据转换工具
- **用途**: 
  - 格式转换
  - 数据处理
  - 命令行工具

## 📚 数据格式说明

### 高度图格式
- **PNG/JPG**: 灰度图像，白色=高，黑色=低
- **DEM**: 数字高程模型，原始高程数据
- **GeoTIFF**: 带地理信息的 TIFF 图像

### 3D 模型格式
- **OBJ**: 通用 3D 模型格式
- **GLTF/GLB**: Three.js 推荐格式
- **3D Tiles**: Cesium 的 3D 瓦片格式
- **GeoJSON**: 地理数据 JSON 格式

## 🚀 快速开始建议

### 对于初学者：
1. **高度图**: 使用 [Terrain.party](https://terrain.party/) 快速获取高度图
2. **地图数据**: 使用 [OpenStreetMap](https://www.openstreetmap.org/) 导出 GeoJSON
3. **工具**: 使用 [Mapshaper](https://mapshaper.org/) 简化数据

### 对于专业开发：
1. **地形数据**: 使用 [USGS EarthExplorer](https://earthexplorer.usgs.gov/) 获取高质量 DEM
2. **城市模型**: 使用 [Cesium Ion](https://cesium.com/ion/) 或 [OpenCityModel](https://opencitymodel.org/)
3. **处理工具**: 使用 QGIS 进行数据处理和转换

## ⚠️ 注意事项

1. **许可证**: 注意检查数据的使用许可证，确保合规使用
2. **数据大小**: 高分辨率数据文件可能很大，注意性能优化
3. **坐标系**: 不同数据源可能使用不同的坐标系，需要转换
4. **更新频率**: 某些数据可能不是最新的，注意时效性

## 📖 相关文档

- [Three.js 官方文档](https://threejs.org/docs/)
- [GeoJSON 规范](https://geojson.org/)
- [OpenStreetMap Wiki](https://wiki.openstreetmap.org/)

## 💡 示例代码

在你的项目中，可以参考 `src/examples/basic/threeDMapStudy.js` 示例，了解如何：
- 加载高度图数据
- 从高度图生成 3D 地形
- 处理 GeoJSON 数据（未来扩展）

---

**最后更新**: 2024年

**贡献**: 欢迎补充更多资源！

