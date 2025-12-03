/**
 * 3D 地图辅助工具
 *
 * 提供通用的 3D 地图加载和渲染功能，支持任何 GeoJSON 数据。
 * 包括：坐标转换、边界计算、地图网格创建、边界线绘制、标签创建等。
 */
import * as THREE from 'three';
import { geoMercator } from 'd3-geo';

/**
 * 计算 GeoJSON 数据的边界框
 *
 * @param {Object} geojson - GeoJSON 数据对象
 * @returns {Object} 边界框对象 {minLng, maxLng, minLat, maxLat}
 */
export function calculateBounds(geojson) {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  const processCoordinates = (coordinates) => {
    if (Array.isArray(coordinates[0])) {
      // 递归处理嵌套数组
      coordinates.forEach(processCoordinates);
    } else {
      // 到达坐标点 [lng, lat]
      const [lng, lat] = coordinates;
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  };

  geojson.features.forEach((feature) => {
    const geometry = feature.geometry;
    if (geometry.type === 'MultiPolygon') {
      geometry.coordinates.forEach((polygon) => {
        polygon.forEach((ring) => {
          processCoordinates(ring);
        });
      });
    } else if (geometry.type === 'Polygon') {
      geometry.coordinates.forEach((ring) => {
        processCoordinates(ring);
      });
    }
  });

  return { minLng, maxLng, minLat, maxLat };
}

/**
 * 创建经纬度到世界坐标的转换函数（使用墨卡托投影）
 *
 * @param {Object} bounds - 边界框对象 {minLng, maxLng, minLat, maxLat}
 * @param {number} size - 地图大小（世界单位）
 * @returns {Function} 坐标转换函数 (lng, lat) => {x, z}
 */
export function createLngLatToWorld(bounds, size) {
  const centerLng = (bounds.minLng + bounds.maxLng) / 2;
  const centerLat = (bounds.minLat + bounds.maxLat) / 2;

  const projection = geoMercator()
    .center([centerLng, centerLat])
    .scale(size * 180 / Math.PI / (bounds.maxLng - bounds.minLng))
    .translate([0, 0]);

  return (lng, lat) => {
    const projected = projection([lng, lat]);
    // 注意：d3.geoMercator 返回的 y 值在屏幕坐标系中是从上到下的
    // 而 Three.js 的 Z 轴在旋转后需要取反，以匹配地图的旋转方向
    return {
      x: projected[0],
      z: -projected[1], // 取反以匹配旋转后的坐标系统
    };
  };
}

/**
 * 创建省份/区域网格
 *
 * @param {Object} feature - GeoJSON Feature 对象
 * @param {Function} lngLatToWorld - 坐标转换函数
 * @param {Object} options - 配置选项
 * @param {Function} options.registerGeometry - 注册几何体的函数
 * @param {Function} options.registerMaterial - 注册材质的函数
 * @param {Function} options.registerMesh - 注册网格的函数
 * @param {number} [options.extrudeHeight=1.5] - 拉伸高度
 * @param {string} [options.defaultColor='#3b82f6'] - 默认颜色
 * @param {Function} [options.getColor] - 获取颜色的函数 (feature) => color
 * @returns {THREE.Group} 省份组对象
 */
export function createProvinceMesh(feature, lngLatToWorld, options = {}) {
  const {
    registerGeometry,
    registerMaterial,
    registerMesh,
    extrudeHeight = 1.5,
    defaultColor = '#3b82f6',
    getColor,
  } = options;

  const group = new THREE.Group();
  const properties = feature.properties;
  const geometry = feature.geometry;

  // 存储省份信息
  group.userData.name = properties.name || '未知';
  group.userData.adcode = properties.adcode;
  group.userData.center = properties.center || [0, 0];
  group.userData.properties = properties;

  // 获取颜色
  const color = getColor ? getColor(feature) : defaultColor;

  if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach((polygon) => {
      polygon.forEach((ring, ringIndex) => {
        const isHole = ringIndex > 0;
        const shape = new THREE.Shape();

        ring.forEach((coord, index) => {
          const [lng, lat] = coord;
          const { x, z } = lngLatToWorld(lng, lat);

          if (index === 0) {
            shape.moveTo(x, z);
          } else {
            shape.lineTo(x, z);
          }
        });

        if (isHole) {
          const hole = new THREE.Path();
          ring.forEach((coord, index) => {
            const [lng, lat] = coord;
            const { x, z } = lngLatToWorld(lng, lat);

            if (index === 0) {
              hole.moveTo(x, z);
            } else {
              hole.lineTo(x, z);
            }
          });
          shape.holes.push(hole);
        }

        // 创建拉伸几何体
        const extrudeGeometry = registerGeometry(
          new THREE.ExtrudeGeometry(shape, {
            depth: extrudeHeight,
            bevelEnabled: false,
          })
        );

        // 创建材质
        const material = registerMaterial(
          new THREE.MeshStandardMaterial({
            color,
            roughness: 0.7,
            metalness: 0.1,
          })
        );

        // 创建网格
        const mesh = registerMesh(new THREE.Mesh(extrudeGeometry, material));
        mesh.rotation.x = -Math.PI / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.provinceName = properties.name;

        group.add(mesh);
      });
    });
  }

  return group;
}

/**
 * 创建省份边界线
 *
 * @param {Object} geojson - GeoJSON 数据
 * @param {Function} lngLatToWorld - 坐标转换函数
 * @param {Object} options - 配置选项
 * @param {Function} options.registerGeometry - 注册几何体的函数
 * @param {Function} options.registerMaterial - 注册材质的函数
 * @param {Function} options.registerMesh - 注册网格的函数
 * @param {number} [options.extrudeHeight=1.5] - 地图拉伸高度
 * @param {number} [options.borderHeight=0.01] - 边界线高度偏移
 * @param {string} [options.borderColor='#ffffff'] - 边界线颜色
 * @param {number} [options.borderOpacity=0.8] - 边界线透明度
 * @returns {THREE.LineSegments} 边界线对象
 */
export function createProvinceBorders(geojson, lngLatToWorld, options = {}) {
  const {
    registerGeometry,
    registerMaterial,
    registerMesh,
    extrudeHeight = 1.5,
    borderHeight = 0.01,
    borderColor = '#ffffff',
    borderOpacity = 0.8,
  } = options;

  const vertices = [];
  const height = extrudeHeight + borderHeight;

  geojson.features.forEach((feature) => {
    const geometry = feature.geometry;

    if (geometry.type === 'MultiPolygon') {
      geometry.coordinates.forEach((polygon) => {
        const outerRing = polygon[0];

        if (outerRing && outerRing.length > 0) {
          for (let i = 0; i < outerRing.length; i++) {
            const coord = outerRing[i];
            const nextCoord = outerRing[(i + 1) % outerRing.length];

            const [lng, lat] = coord;
            const { x, z } = lngLatToWorld(lng, lat);

            const [nextLng, nextLat] = nextCoord;
            const nextPos = lngLatToWorld(nextLng, nextLat);

            vertices.push(x, z, height);
            vertices.push(nextPos.x, nextPos.z, height);
          }
        }
      });
    }
  });

  if (vertices.length === 0) return null;

  const borderGeometry = registerGeometry(new THREE.BufferGeometry());
  borderGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

  const borderMaterial = registerMaterial(
    new THREE.LineBasicMaterial({
      color: borderColor,
      transparent: true,
      opacity: borderOpacity,
      linewidth: 2,
    })
  );

  const borderLines = registerMesh(new THREE.LineSegments(borderGeometry, borderMaterial));
  borderLines.renderOrder = 2;
  borderLines.rotation.x = -Math.PI / 2;

  return borderLines;
}

/**
 * 创建省份标签
 *
 * @param {string} text - 标签文本
 * @param {THREE.Vector3} position - 标签位置
 * @param {Object} options - 配置选项
 * @param {Function} options.registerGeometry - 注册几何体的函数
 * @param {Function} options.registerMaterial - 注册材质的函数
 * @param {Function} options.registerMesh - 注册网格的函数
 * @param {number} [options.fontSize=48] - 字体大小
 * @param {string} [options.fontColor='rgba(255, 255, 255, 0.95)'] - 字体颜色
 * @param {string} [options.backgroundColor] - 背景颜色
 * @param {number} [options.padding=10] - 内边距
 * @param {number} [options.scale=0.5] - 标签缩放
 * @returns {THREE.Mesh} 标签网格对象
 */
export function createProvinceLabel(text, position, options = {}) {
  const {
    registerGeometry,
    registerMaterial,
    registerMesh,
    fontSize = 48,
    fontColor = 'rgba(255, 255, 255, 0.95)',
    backgroundColor,
    padding = 10,
    scale = 0.5,
  } = options;

  // 创建 Canvas 绘制文本
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  context.font = `Bold ${fontSize}px Arial`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  const metrics = context.measureText(text);
  const textWidth = metrics.width;
  const textHeight = fontSize;

  canvas.width = textWidth + padding * 2;
  canvas.height = textHeight + padding * 2;

  context.font = `Bold ${fontSize}px Arial`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  // 绘制背景
  if (backgroundColor) {
    context.fillStyle = backgroundColor;
    const radius = 6;
    context.beginPath();
    context.moveTo(radius, 0);
    context.lineTo(canvas.width - radius, 0);
    context.quadraticCurveTo(canvas.width, 0, canvas.width, radius);
    context.lineTo(canvas.width, canvas.height - radius);
    context.quadraticCurveTo(canvas.width, canvas.height, canvas.width - radius, canvas.height);
    context.lineTo(radius, canvas.height);
    context.quadraticCurveTo(0, canvas.height, 0, canvas.height - radius);
    context.lineTo(0, radius);
    context.quadraticCurveTo(0, 0, radius, 0);
    context.closePath();
    context.fill();
  }

  // 绘制文字
  context.fillStyle = fontColor;
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  // 创建纹理
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  // 创建平面几何体
  const aspectRatio = canvas.width / canvas.height;
  const planeWidth = scale;
  const planeHeight = scale / aspectRatio;

  const planeGeometry = registerGeometry(
    new THREE.PlaneGeometry(planeWidth, planeHeight)
  );

  const material = registerMaterial(
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
    })
  );

  const plane = registerMesh(new THREE.Mesh(planeGeometry, material));
  plane.position.copy(position);
  plane.rotation.x = -Math.PI / 2;

  return plane;
}

/**
 * 加载并创建 3D 地图
 *
 * @param {string|Object} geojsonUrlOrData - GeoJSON 文件 URL 或数据对象
 * @param {THREE.Scene} scene - Three.js 场景对象
 * @param {Object} options - 配置选项
 * @param {Function} options.registerGeometry - 注册几何体的函数
 * @param {Function} options.registerMaterial - 注册材质的函数
 * @param {Function} options.registerMesh - 注册网格的函数
 * @param {number} [options.mapSize=50] - 地图大小
 * @param {number} [options.extrudeHeight=1.5] - 拉伸高度
 * @param {string} [options.defaultColor='#3b82f6'] - 默认颜色
 * @param {Function} [options.getColor] - 获取颜色的函数 (feature) => color
 * @param {boolean} [options.showBorders=true] - 是否显示边界线
 * @param {Object} [options.borderOptions] - 边界线选项
 * @param {boolean} [options.showLabels=true] - 是否显示标签
 * @param {Object} [options.labelOptions] - 标签选项
 * @param {Function} [options.onMapLoaded] - 地图加载完成回调 (mapGroup, bounds, lngLatToWorld) => void
 * @returns {Promise<Object>} 返回地图对象 {mapGroup, labelGroup, borderLines, bounds, lngLatToWorld}
 */
export async function loadMap3D(geojsonUrlOrData, scene, options = {}) {
  const {
    registerGeometry,
    registerMaterial,
    registerMesh,
    mapSize = 50,
    extrudeHeight = 1.5,
    defaultColor = '#3b82f6',
    getColor,
    showBorders = true,
    borderOptions = {},
    showLabels = true,
    labelOptions = {},
    onMapLoaded,
  } = options;

  // 加载 GeoJSON 数据
  let geojson;
  if (typeof geojsonUrlOrData === 'string') {
    const response = await fetch(geojsonUrlOrData);
    geojson = await response.json();
  } else {
    geojson = geojsonUrlOrData;
  }

  // 计算边界框
  const bounds = calculateBounds(geojson);

  // 创建坐标转换函数
  const lngLatToWorld = createLngLatToWorld(bounds, mapSize);

  // 创建地图组和标签组
  const mapGroup = new THREE.Group();
  const labelGroup = new THREE.Group();
  const provinces = [];

  // 创建所有省份网格
  geojson.features.forEach((feature) => {
    const provinceMesh = createProvinceMesh(feature, lngLatToWorld, {
      registerGeometry,
      registerMaterial,
      registerMesh,
      extrudeHeight,
      defaultColor,
      getColor,
    });
    provinces.push(provinceMesh);
    mapGroup.add(provinceMesh);

    // 创建标签
    if (showLabels) {
      const provinceInfo = provinceMesh.userData;
      if (provinceInfo.center) {
        const [lng, lat] = provinceInfo.center;
        const { x, z } = lngLatToWorld(lng, lat);

        const labelPosition = new THREE.Vector3(
          x,
          extrudeHeight + (labelOptions.heightOffset || 0.1),
          -z // 标签的 z 坐标需要再次取反，以匹配地图的旋转方向
        );

        const label = createProvinceLabel(provinceInfo.name, labelPosition, {
          registerGeometry,
          registerMaterial,
          registerMesh,
          fontSize: labelOptions.fontSize || 48,
          fontColor: labelOptions.fontColor || 'rgba(255, 255, 255, 0.95)',
          backgroundColor: labelOptions.backgroundColor || 'rgba(59, 130, 246, 0.8)',
          padding: labelOptions.padding || 10,
          scale: labelOptions.scale || 0.5,
        });

        labelGroup.add(label);
      }
    }
  });

  // 创建边界线
  let borderLines = null;
  if (showBorders) {
    borderLines = createProvinceBorders(geojson, lngLatToWorld, {
      registerGeometry,
      registerMaterial,
      registerMesh,
      extrudeHeight,
      borderHeight: borderOptions.height || 0.01,
      borderColor: borderOptions.color || '#ffffff',
      borderOpacity: borderOptions.opacity || 0.8,
    });

    if (borderLines) {
      scene.add(borderLines);
    }
  }

  // 添加到场景
  scene.add(mapGroup);
  scene.add(labelGroup);

  // 调用回调
  if (onMapLoaded) {
    onMapLoaded(mapGroup, bounds, lngLatToWorld);
  }

  return {
    mapGroup,
    labelGroup,
    borderLines,
    bounds,
    lngLatToWorld,
    provinces,
    geojson,
  };
}

