/**
 * 3D 地图学习示例
 *
 * 本示例用于深入理解如何使用 Three.js 实现 3D 地图功能。
 * 内容包括：
 * - 使用高度图（Heightmap）创建地形
 * - 使用噪声函数生成随机地形
 * - 地图标记和标签
 * - 相机控制（适合地图浏览）
 * - 地图交互（点击、悬停）
 * - 使用 GeoJSON 数据创建地图（概念演示）
 * - 地形纹理和颜色映射
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * 3D 地图学习示例配置对象
 */
export const threeDMapStudy = {
  id: '3d-map-study',
  title: '3D 地图 3D Map',
  description: '深入理解如何使用 Three.js 实现 3D 地图功能，包括地形生成、标记和交互。',
  tags: ['3D地图', '地形', 'Heightmap', 'GeoJSON', '地图交互'],
  docs: 'https://threejs.org/docs/index.html#api/zh/geometries/PlaneGeometry',
  notes: [
    '3D 地图可以通过高度图、噪声函数或 GeoJSON 数据创建',
    '使用 PlaneGeometry 配合高度数据可以创建地形',
    '高度图（Heightmap）是灰度图像，白色表示高，黑色表示低',
    '可以使用 Perlin Noise 或 Simplex Noise 生成随机地形',
    'GeoJSON 数据可以转换为 3D 形状并拉伸成 3D 模型',
    '地图标记可以使用 Sprite 或 CSS3D 对象实现',
    '相机控制需要适合地图浏览的角度和限制',
  ],
  /**
   * 场景初始化函数
   *
   * @param {Object} params - 初始化参数对象
   * @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素
   * @param {Function} params.getSize - 获取容器尺寸的函数
   * @returns {Function} 返回清理函数，用于释放资源
   */
  setup: ({ canvas, getSize }) => {
    // ==================== 渲染器 ====================
    const renderer = createRenderer({
      canvas,
      options: {
        shadowMap: true,
        shadowMapType: THREE.PCFSoftShadowMap,
      },
    });

    // ==================== 场景与相机 ====================
    const { scene, camera } = createSceneAndCamera({
      sceneOptions: {
        background: '#87ceeb', // 天空蓝背景
      },
      cameraOptions: {
        fov: 60,
        position: { x: 0, y: 15, z: 20 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    });

    // ==================== 资源管理 ====================
    const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
      createResourceManager();

    // ==================== 光照 ====================
    createStandardLights({
      scene,
      options: {
        ambient: {
          color: '#ffffff',
          intensity: 0.6,
        },
        directional: {
          color: '#ffffff',
          intensity: 0.8,
          position: { x: 10, y: 20, z: 10 },
          castShadow: true,
          shadowMapSize: 2048,
        },
      },
    });

    // ==================== 地形生成函数 ====================
    /**
     * 简单的噪声函数（简化版 Perlin Noise）
     * 用于生成随机地形高度
     */
    const noise = (x, z) => {
      return (
        Math.sin(x * 0.1) * Math.cos(z * 0.1) +
        Math.sin(x * 0.2) * Math.cos(z * 0.2) * 0.5 +
        Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.25
      );
    };

    // 高度图数据存储
    let heightmapData = null;
    let heightmapWidth = 0;
    let heightmapHeight = 0;

    /**
     * 从图像加载高度图数据
     * 
     * @param {string} imageUrl - 高度图图像 URL
     * @returns {Promise<{data: Uint8Array, width: number, height: number}>}
     */
    const loadHeightmap = (imageUrl) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous'; // 允许跨域加载

        img.onload = () => {
          // 创建 canvas 来读取像素数据
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);

          // 获取图像像素数据
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          // 提取灰度值（高度图通常是灰度图像）
          // 使用红色通道的值作为高度（灰度图像 R=G=B）
          const heightData = new Uint8Array(canvas.width * canvas.height);
          for (let i = 0; i < heightData.length; i++) {
            // 获取红色通道的值（0-255）
            heightData[i] = data[i * 4];
          }

          heightmapWidth = canvas.width;
          heightmapHeight = canvas.height;
          heightmapData = heightData;

          console.log('高度图加载成功:', {
            width: heightmapWidth,
            height: heightmapHeight,
            dataLength: heightData.length,
          });

          resolve({
            data: heightData,
            width: heightmapWidth,
            height: heightmapHeight,
          });
        };

        img.onerror = (error) => {
          console.error('高度图加载失败:', error);
          reject(error);
        };

        img.src = imageUrl;
      });
    };

    /**
     * 从高度图获取高度值
     * 
     * @param {number} x - X 坐标（归一化到 0-1）
     * @param {number} z - Z 坐标（归一化到 0-1）
     * @returns {number} 高度值（0-255）
     */
    const getHeightFromHeightmap = (x, z) => {
      if (!heightmapData) {
        return 0;
      }

      // 将归一化坐标转换为像素坐标
      const pixelX = Math.floor(x * (heightmapWidth - 1));
      const pixelY = Math.floor(z * (heightmapHeight - 1));

      // 确保坐标在有效范围内
      const clampedX = Math.max(0, Math.min(pixelX, heightmapWidth - 1));
      const clampedY = Math.max(0, Math.min(pixelY, heightmapHeight - 1));

      // 获取像素索引
      const index = clampedY * heightmapWidth + clampedX;

      // 返回高度值（0-255）
      return heightmapData[index];
    };

    /**
     * 创建地形几何体
     * 
     * @param {number} width - 地形宽度
     * @param {number} height - 地形高度
     * @param {number} segments - 细分段数（越高越平滑）
     * @param {number} heightScale - 高度缩放因子
     * @param {boolean} useHeightmap - 是否使用高度图（否则使用噪声函数）
     * @returns {THREE.PlaneGeometry} 地形几何体
     */
    const createTerrainGeometry = (width, height, segments, heightScale, useHeightmap = false) => {
      const geometry = new THREE.PlaneGeometry(width, height, segments, segments);
      const positions = geometry.attributes.position;

      // 修改每个顶点的高度（Y 坐标）
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = positions.getZ(i);

        let y = 0;

        if (useHeightmap && heightmapData) {
          // 使用高度图数据
          // 将世界坐标转换为归一化坐标（0-1）
          const normalizedX = (x / width + 0.5);
          const normalizedZ = (z / height + 0.5);

          // 从高度图获取高度值（0-255）
          const heightValue = getHeightFromHeightmap(normalizedX, normalizedZ);

          // 将高度值（0-255）转换为世界坐标高度
          // 归一化到 0-1，然后乘以高度缩放
          y = (heightValue / 255) * heightScale;
        } else {
          // 使用噪声函数计算高度
          y = noise(x, z) * heightScale;
        }

        positions.setY(i, y);
      }

      // 更新法线，确保光照正确
      geometry.computeVertexNormals();

      return geometry;
    };

    /**
     * 根据高度创建地形颜色
     * 
     * @param {number} height - 高度值
     * @param {number} minHeight - 最小高度
     * @param {number} maxHeight - 最大高度
     * @returns {THREE.Color} 颜色
     */
    const getTerrainColor = (height, minHeight, maxHeight) => {
      const normalizedHeight = (height - minHeight) / (maxHeight - minHeight);

      // 根据高度映射颜色：低处是绿色（草地），高处是棕色（土地），最高处是白色（雪）
      if (normalizedHeight < 0.3) {
        // 低处：深绿色（海洋/湖泊）
        return new THREE.Color(0x1e3a8a); // 深蓝色
      } else if (normalizedHeight < 0.4) {
        // 低地：绿色（草地）
        return new THREE.Color(0x22c55e); // 绿色
      } else if (normalizedHeight < 0.6) {
        // 中地：浅绿色（森林）
        return new THREE.Color(0x16a34a); // 深绿色
      } else if (normalizedHeight < 0.8) {
        // 高地：棕色（土地）
        return new THREE.Color(0xa16207); // 棕色
      } else {
        // 最高处：白色（雪）
        return new THREE.Color(0xf8fafc); // 白色
      }
    };

    // ==================== 创建地形 ====================
    const terrainParams = {
      width: 30,
      height: 30,
      segments: 50,
      heightScale: 3,
      useHeightmap: false,
      heightmapUrl: '',
    };

    let terrain = null;
    let terrainGeometry = null;

    /**
     * 创建或更新地形
     */
    const createTerrain = () => {
      // 如果地形已存在，先移除
      if (terrain) {
        scene.remove(terrain);
        if (terrainGeometry) {
          terrainGeometry.dispose();
        }
      }

      terrainGeometry = registerGeometry(
        createTerrainGeometry(
          terrainParams.width,
          terrainParams.height,
          terrainParams.segments,
          terrainParams.heightScale,
          terrainParams.useHeightmap
        )
      );

      // 创建顶点颜色属性，根据高度着色
      const colors = [];
      const positions = terrainGeometry.attributes.position;
      let minHeight = Infinity;
      let maxHeight = -Infinity;

      // 先找到最小和最大高度
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        minHeight = Math.min(minHeight, y);
        maxHeight = Math.max(maxHeight, y);
      }

      // 根据高度设置颜色
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        const color = getTerrainColor(y, minHeight, maxHeight);
        colors.push(color.r, color.g, color.b);
      }

      terrainGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

      const terrainMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          vertexColors: true, // 使用顶点颜色
          roughness: 0.8,
          metalness: 0.1,
        })
      );

      terrain = registerMesh(new THREE.Mesh(terrainGeometry, terrainMaterial));
      terrain.rotation.x = -Math.PI / 2; // 旋转 90 度，使平面水平
      terrain.receiveShadow = true;
      scene.add(terrain);
    };

    // 初始创建地形（使用噪声函数）
    createTerrain();

    // ==================== 创建地图标记 ====================
    const markers = [];

    /**
     * 创建地图标记
     * 
     * @param {number} x - X 坐标
     * @param {number} z - Z 坐标
     * @param {string} name - 标记名称
     * @param {string} color - 标记颜色
     * @returns {THREE.Group} 标记组
     */
    const createMarker = (x, z, name, color = '#ef4444') => {
      const markerGroup = new THREE.Group();

      // 计算地形高度（简化版，实际应该使用射线检测）
      const terrainHeight = noise(x, z) * terrainParams.heightScale;

      // 标记柱
      const poleGeometry = registerGeometry(new THREE.CylinderGeometry(0.1, 0.1, 2, 8));
      const poleMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: color, metalness: 0.7, roughness: 0.3 })
      );
      const pole = registerMesh(new THREE.Mesh(poleGeometry, poleMaterial));
      pole.position.set(x, terrainHeight + 1, z);
      pole.castShadow = true;
      markerGroup.add(pole);

      // 标记球
      const sphereGeometry = registerGeometry(new THREE.SphereGeometry(0.3, 16, 16));
      const sphereMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.5 })
      );
      const sphere = registerMesh(new THREE.Mesh(sphereGeometry, sphereMaterial));
      sphere.position.set(x, terrainHeight + 2.3, z);
      sphere.castShadow = true;
      markerGroup.add(sphere);

      // 标记标签（使用 Sprite）
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 256;
      canvas.height = 64;
      context.fillStyle = 'rgba(0, 0, 0, 0.8)';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#ffffff';
      context.font = 'bold 24px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(name, canvas.width / 2, canvas.height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = registerMaterial(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
      );
      const sprite = registerMesh(new THREE.Sprite(spriteMaterial));
      sprite.position.set(x, terrainHeight + 3.5, z);
      sprite.scale.set(2, 0.5, 1);
      markerGroup.add(sprite);

      markerGroup.userData.name = name;
      markerGroup.userData.position = { x, z };
      markerGroup.userData.height = terrainHeight;

      return markerGroup;
    };

    // 创建几个示例标记
    const marker1 = createMarker(-8, -8, '城市A', '#3b82f6');
    scene.add(marker1);
    markers.push(marker1);

    const marker2 = createMarker(8, -5, '城市B', '#10b981');
    scene.add(marker2);
    markers.push(marker2);

    const marker3 = createMarker(-5, 8, '城市C', '#f59e0b');
    scene.add(marker3);
    markers.push(marker3);

    const marker4 = createMarker(5, 8, '城市D', '#ef4444');
    scene.add(marker4);
    markers.push(marker4);

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2.2; // 限制相机不能转到地图下方
    controls.minPolarAngle = Math.PI / 6; // 限制相机最小角度（不能太垂直）

    // ==================== 射线拾取 ====================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredMarker = null;

    /**
     * 更新鼠标位置
     */
    const updateMousePosition = (event) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    /**
     * 执行射线拾取
     */
    const performRaycast = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(markers, true);
      return intersects.length > 0 ? intersects[0] : null;
    };

    /**
     * 高亮标记
     */
    const highlightMarker = (marker) => {
      if (!marker) return;

      marker.traverse((child) => {
        if (child.isMesh && child.material) {
          if (!child.userData.originalScale) {
            child.userData.originalScale = child.scale.clone();
          }
          child.scale.multiplyScalar(1.2);
          if (child.material.emissive) {
            child.material.emissiveIntensity = 1;
          }
        }
      });
    };

    /**
     * 取消高亮标记
     */
    const unhighlightMarker = (marker) => {
      if (!marker) return;

      marker.traverse((child) => {
        if (child.isMesh && child.userData.originalScale) {
          child.scale.copy(child.userData.originalScale);
          if (child.material.emissive) {
            child.material.emissiveIntensity = 0.5;
          }
        }
      });
    };

    // ==================== 鼠标事件 ====================
    /**
     * 鼠标移动事件：悬停高亮
     */
    const onMouseMove = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      if (hoveredMarker) {
        unhighlightMarker(hoveredMarker);
        hoveredMarker = null;
      }

      if (intersect) {
        const marker = intersect.object.parent;
        if (marker && markers.includes(marker)) {
          hoveredMarker = marker;
          highlightMarker(marker);
        }
      }
    };

    /**
     * 鼠标点击事件：聚焦到标记
     */
    const onMouseClick = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      if (intersect) {
        const marker = intersect.object.parent;
        if (marker && markers.includes(marker)) {
          // 相机移动到标记上方
          const position = marker.userData.position;
          const height = marker.userData.height;
          camera.position.set(position.x + 5, height + 10, position.z + 5);
          controls.target.set(position.x, height + 1, position.z);
          controls.update();
        }
      }
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onMouseClick);

    // ==================== 信息显示面板 ====================
    const infoPanel = document.createElement('div');
    infoPanel.id = 'map-info-panel';
    infoPanel.style.cssText = `
      position: fixed;
      top: 20px;
      left: 20px;
      width: 300px;
      padding: 16px;
      background: rgba(0, 0, 0, 0.9);
      color: #ffffff;
      border: 2px solid #3b82f6;
      border-radius: 8px;
      font-size: 14px;
      line-height: 1.6;
      pointer-events: auto;
      z-index: 1000;
      display: none;
    `;
    document.body.appendChild(infoPanel);

    /**
     * 更新信息显示
     */
    const updateInfo = (marker) => {
      if (marker) {
        const info = marker.userData;
        infoPanel.innerHTML = `
          <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #3b82f6;">
            ${info.name}
          </div>
          <div style="margin-bottom: 8px; color: #94a3b8;">
            位置: (${info.position.x.toFixed(1)}, ${info.position.z.toFixed(1)})
          </div>
          <div style="font-size: 12px; color: #64748b;">
            高度: ${info.height.toFixed(2)} 单位
          </div>
          <div style="margin-top: 8px; font-size: 12px; color: #64748b;">
            点击标记可聚焦查看
          </div>
        `;
        infoPanel.style.display = 'block';
      } else {
        infoPanel.style.display = 'none';
      }
    };

    // 更新鼠标移动事件，添加信息显示
    const originalOnMouseMove = onMouseMove;
    canvas.removeEventListener('mousemove', onMouseMove);
    const onMouseMoveWithInfo = (event) => {
      originalOnMouseMove(event);
      updateInfo(hoveredMarker);
    };
    canvas.addEventListener('mousemove', onMouseMoveWithInfo);

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '3D 地图控制' });

    const mapParams = {
      // 地形参数
      terrainWidth: terrainParams.width,
      terrainHeight: terrainParams.height,
      terrainSegments: terrainParams.segments,
      terrainHeightScale: terrainParams.heightScale,
      useHeightmap: terrainParams.useHeightmap,
      heightmapUrl: terrainParams.heightmapUrl,
      // 重新生成地形
      regenerateTerrain: () => {
        terrainParams.width = mapParams.terrainWidth;
        terrainParams.height = mapParams.terrainHeight;
        terrainParams.segments = mapParams.terrainSegments;
        terrainParams.heightScale = mapParams.terrainHeightScale;
        terrainParams.useHeightmap = mapParams.useHeightmap;
        createTerrain();

        // 更新标记位置
        markers.forEach((marker) => {
          const pos = marker.userData.position;
          let newHeight = 0;
          if (mapParams.useHeightmap && heightmapData) {
            const normalizedX = (pos.x / mapParams.terrainWidth + 0.5);
            const normalizedZ = (pos.z / mapParams.terrainHeight + 0.5);
            const heightValue = getHeightFromHeightmap(normalizedX, normalizedZ);
            newHeight = (heightValue / 255) * mapParams.terrainHeightScale;
          } else {
            newHeight = noise(pos.x, pos.z) * mapParams.terrainHeightScale;
          }
          marker.position.y = newHeight + 1;
          marker.userData.height = newHeight;
        });
      },
      // 加载高度图
      loadHeightmap: async () => {
        if (!mapParams.heightmapUrl) {
          alert('请输入高度图 URL');
          return;
        }

        try {
          console.log('开始加载高度图:', mapParams.heightmapUrl);
          await loadHeightmap(mapParams.heightmapUrl);
          mapParams.useHeightmap = true;
          terrainParams.useHeightmap = true;
          mapParams.regenerateTerrain();
          console.log('高度图加载完成，地形已更新');
        } catch (error) {
          console.error('加载高度图失败:', error);
          alert('加载高度图失败，请检查 URL 是否正确');
        }
      },
      // 生成示例高度图
      generateSampleHeightmap: () => {
        // 使用 Canvas 生成一个示例高度图
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // 使用噪声函数生成高度图
        const imageData = ctx.createImageData(canvas.width, canvas.height);
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            const nx = (x / canvas.width) * 30 - 15;
            const ny = (y / canvas.height) * 30 - 15;
            const height = noise(nx, ny);
            // 归一化到 0-255
            const gray = Math.floor(((height + 1) / 2) * 255);
            const index = (y * canvas.width + x) * 4;
            imageData.data[index] = gray; // R
            imageData.data[index + 1] = gray; // G
            imageData.data[index + 2] = gray; // B
            imageData.data[index + 3] = 255; // A
          }
        }
        ctx.putImageData(imageData, 0, 0);

        // 将 canvas 转换为 Data URL
        const dataUrl = canvas.toDataURL('image/png');

        // 直接使用这个数据作为高度图
        const img = new Image();
        img.onload = async () => {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = img.width;
          tempCanvas.height = img.height;
          const tempCtx = tempCanvas.getContext('2d');
          tempCtx.drawImage(img, 0, 0);

          const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
          const data = imageData.data;
          const heightData = new Uint8Array(tempCanvas.width * tempCanvas.height);
          for (let i = 0; i < heightData.length; i++) {
            heightData[i] = data[i * 4];
          }

          heightmapWidth = tempCanvas.width;
          heightmapHeight = tempCanvas.height;
          heightmapData = heightData;

          mapParams.useHeightmap = true;
          terrainParams.useHeightmap = true;
          mapParams.regenerateTerrain();
          console.log('示例高度图生成完成');
        };
        img.src = dataUrl;
      },
    };

    const terrainFolder = gui.addFolder('地形设置');
    terrainFolder
      .add(mapParams, 'terrainWidth', 10, 50, 1)
      .name('地形宽度')
      .onChange(() => {
        terrainParams.width = mapParams.terrainWidth;
        mapParams.regenerateTerrain();
      });
    terrainFolder
      .add(mapParams, 'terrainHeight', 10, 50, 1)
      .name('地形高度')
      .onChange(() => {
        terrainParams.height = mapParams.terrainHeight;
        mapParams.regenerateTerrain();
      });
    terrainFolder
      .add(mapParams, 'terrainSegments', 20, 100, 5)
      .name('细分段数')
      .onChange(() => {
        terrainParams.segments = mapParams.terrainSegments;
        mapParams.regenerateTerrain();
      });
    terrainFolder
      .add(mapParams, 'terrainHeightScale', 1, 10, 0.5)
      .name('高度缩放')
      .onChange(() => {
        terrainParams.heightScale = mapParams.terrainHeightScale;
        mapParams.regenerateTerrain();
      });

    // 高度图设置
    const heightmapFolder = gui.addFolder('高度图设置');
    heightmapFolder
      .add(mapParams, 'useHeightmap')
      .name('使用高度图')
      .onChange((value) => {
        terrainParams.useHeightmap = value;
        mapParams.regenerateTerrain();
      });

    // 创建 URL 输入控件
    const urlInput = document.createElement('input');
    urlInput.type = 'text';
    urlInput.placeholder = '输入高度图 URL';
    urlInput.style.width = '100%';
    urlInput.style.padding = '4px';
    urlInput.value = mapParams.heightmapUrl;
    urlInput.addEventListener('change', (e) => {
      mapParams.heightmapUrl = e.target.value;
      terrainParams.heightmapUrl = e.target.value;
    });

    heightmapFolder.add({ loadHeightmap: mapParams.loadHeightmap }, 'loadHeightmap').name('加载高度图');
    heightmapFolder.add({ generateSample: mapParams.generateSampleHeightmap }, 'generateSample').name('生成示例高度图');
    heightmapFolder.add(mapParams, 'regenerateTerrain').name('重新生成地形');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

      // 让标记轻微旋转，增加动态感
      markers.forEach((marker) => {
        marker.rotation.y += 0.005;
      });

      // 在渲染前更新场景中所有对象的世界矩阵
      scene.updateMatrixWorld();

      renderer.render(scene, camera);
    };

    // ==================== 响应式调整 ====================
    const resize = () => {
      const { width: w, height: h } = getSize();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    resize();
    window.addEventListener('resize', resize);

    animate(0);

    // ==================== 清理函数 ====================
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMoveWithInfo);
      canvas.removeEventListener('click', onMouseClick);
      gui.destroy();

      // 清理信息面板
      if (infoPanel.parentNode) {
        infoPanel.parentNode.removeChild(infoPanel);
      }

      // 清理资源
      disposeResources();
      renderer.dispose();
    };
  },
};

