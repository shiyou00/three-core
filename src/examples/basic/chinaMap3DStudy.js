/**
 * 3D 中国地图学习示例
 *
 * 本示例用于深入理解如何使用 GeoJSON 数据创建 3D 地图。
 * 内容包括：
 * - 加载 GeoJSON 数据
 * - 将 GeoJSON 坐标转换为 3D 模型
 * - 地图交互（点击、悬停）
 * - 省份信息显示
 * - 相机控制（适合地图浏览）
 * - 地图标记和标签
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
import { loadMap3D } from '../common/mapHelpers';

/**
 * 3D 中国地图学习示例配置对象
 */
export const chinaMap3DStudy = {
  id: 'china-map-3d-study',
  title: '3D 中国地图',
  description: '使用 GeoJSON 数据创建交互式 3D 中国地图，支持点击、悬停等交互功能。',
  tags: ['3D地图', 'GeoJSON', '中国地图', '地图交互'],
  docs: 'https://threejs.org/docs/index.html#api/zh/geometries/ExtrudeGeometry',
  notes: [
    'GeoJSON 数据包含地理坐标（经纬度）',
    '需要将经纬度坐标转换为世界坐标',
    '使用 THREE.Shape 和 THREE.ExtrudeGeometry 创建 3D 模型',
    'MultiPolygon 需要处理多个多边形',
    '地图交互需要射线拾取和事件处理',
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
    /**
     * 创建 WebGL 渲染器
     * 
     * @param {Object} createRenderer 参数说明：
     * @param {HTMLCanvasElement} canvas - Canvas DOM 元素，渲染器将在此元素上绘制
     * @param {Object} options - 渲染器选项
     * @param {boolean} options.shadowMap - 是否启用阴影贴图（true = 启用）
     * @param {THREE.ShadowMapType} options.shadowMapType - 阴影贴图类型
     *   - THREE.PCFSoftShadowMap: 软阴影（性能较好，阴影边缘柔和）
     *   - THREE.BasicShadowMap: 基础阴影（性能最好，但阴影边缘硬）
     *   - THREE.PCFShadowMap: PCF 阴影（性能中等，阴影边缘较柔和）
     */
    const renderer = createRenderer({
      canvas, // Canvas 元素
      options: {
        shadowMap: true, // 启用阴影，让地图有立体感
        shadowMapType: THREE.PCFSoftShadowMap, // 使用软阴影，阴影边缘更柔和
      },
    });

    // ==================== 场景与相机 ====================
    /**
     * 创建场景和相机
     * 
     * @param {Object} createSceneAndCamera 参数说明：
     * @param {Object} sceneOptions - 场景选项
     * @param {string} sceneOptions.background - 场景背景色（十六进制颜色字符串，如 '#1e293b'）
     *   深色背景可以让地图更突出，减少视觉干扰
     * 
     * @param {Object} cameraOptions - 相机选项
     * @param {number} cameraOptions.fov - 视野角度（Field of View），单位：度
     *   - 值越小，视野越窄，物体看起来越大（类似望远镜效果）
     *   - 值越大，视野越宽，物体看起来越小（类似广角镜头效果）
     *   - 50 度：中等视野，适合地图浏览
     * @param {number} cameraOptions.near - 近裁剪平面距离（相机能看到的最近距离）
     *   - 0.1：距离相机 0.1 单位以内的物体不会被渲染
     * @param {number} cameraOptions.far - 远裁剪平面距离（相机能看到的最远距离）
     *   - 1000：距离相机 1000 单位以外的物体不会被渲染
     *   - 增大此值确保地图在缩放时完全可见
     * @param {Object} cameraOptions.position - 相机初始位置 {x, y, z}
     *   - x: 0 - 水平居中
     *   - y: 25 - 高度 25 单位（从上方观看）
     *   - z: 35 - 距离地图 35 单位（从前方观看）
     * @param {Object} cameraOptions.lookAt - 相机看向的目标点 {x, y, z}
     *   - {0, 0, 0}: 看向原点（地图中心）
     */
    const { scene, camera } = createSceneAndCamera({
      sceneOptions: {
        background: '#1e293b', // 深色背景（slate-800），让地图更突出
      },
      cameraOptions: {
        fov: 50, // 视野角度 50 度（减小 FOV，让视野更窄，地图显示更小）
        near: 0.1, // 近裁剪平面：0.1 单位
        far: 1000, // 远裁剪平面：1000 单位（增大 far 值，确保地图在缩放时完全可见）
        position: { x: 0, y: 25, z: 35 }, // 初始位置：从斜上方正面观看
        lookAt: { x: 0, y: 0, z: 0 }, // 看向原点（地图中心）
      },
    });

    // ==================== 资源管理 ====================
    /**
     * 创建资源管理器
     * 
     * 资源管理器用于跟踪所有创建的几何体、材质和网格对象，
     * 在场景销毁时统一释放 GPU 资源，避免内存泄漏。
     * 
     * @returns {Object} 返回资源管理对象
     * @returns {Function} registerGeometry - 注册几何体函数
     *   @param {THREE.BufferGeometry} geometry - 要注册的几何体
     *   @returns {THREE.BufferGeometry} 返回传入的几何体
     * @returns {Function} registerMaterial - 注册材质函数
     *   @param {THREE.Material} material - 要注册的材质
     *   @returns {THREE.Material} 返回传入的材质
     * @returns {Function} registerMesh - 注册网格函数
     *   @param {THREE.Mesh} mesh - 要注册的网格对象
     *   @returns {THREE.Mesh} 返回传入的网格对象
     * @returns {Function} dispose - 释放所有资源的函数
     *   调用此函数会释放所有已注册的几何体、材质和网格对象的 GPU 资源
     */
    const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
      createResourceManager();

    // ==================== 光照 ====================
    /**
     * 创建标准光照系统
     * 
     * @param {Object} createStandardLights 参数说明：
     * @param {THREE.Scene} scene - 要添加光源的场景对象
     * @param {Object} options - 光照选项
     * @param {Object} options.ambient - 环境光配置
     *   @param {string} color - 环境光颜色（十六进制字符串，如 '#ffffff' 表示白色）
     *   @param {number} intensity - 环境光强度（0-1，0.5 = 50% 强度）
     *     环境光从所有方向均匀照亮场景，不会产生阴影，用于提供基础照明
     * @param {Object} options.directional - 平行光配置（模拟太阳光）
     *   @param {string} color - 平行光颜色（'#ffffff' = 白色）
     *   @param {number} intensity - 平行光强度（0.8 = 80% 强度）
     *   @param {Object} position - 光源位置 {x, y, z}
     *     - x: 10 - 光源在 X 轴正方向 10 单位
     *     - y: 20 - 光源在 Y 轴正方向 20 单位（上方）
     *     - z: 10 - 光源在 Z 轴正方向 10 单位（前方）
     *     这个位置让光线从斜上方照射，产生自然的阴影效果
     *   @param {boolean} castShadow - 是否投射阴影（true = 启用阴影）
     *   @param {number} shadowMapSize - 阴影贴图尺寸（2048 = 2048x2048 像素）
     *     值越大，阴影质量越高，但性能消耗也越大
     */
    createStandardLights({
      scene, // 场景对象
      options: {
        ambient: {
          color: '#ffffff', // 白色环境光
          intensity: 0.5, // 50% 强度，提供基础照明
        },
        directional: {
          color: '#ffffff', // 白色平行光（模拟太阳光）
          intensity: 0.8, // 80% 强度，提供主要照明
          position: { x: 10, y: 20, z: 10 }, // 从斜上方照射
          castShadow: true, // 启用阴影投射
          shadowMapSize: 2048, // 阴影贴图尺寸：2048x2048（高质量阴影）
        },
      },
    });

    // ==================== 地图参数 ====================
    /**
     * 地图可视化参数配置对象
     * 
     * 这些参数可以通过 GUI 控制面板实时调整，用于自定义地图的外观和交互效果。
     */
    const mapParams = {
      /**
       * 拉伸高度（单位：世界单位）
       * 
       * 控制地图省份的 3D 拉伸高度，值越大，地图越立体。
       * 范围：0.1 - 5.0
       * 默认：1.5（适中的立体感）
       */
      extrudeHeight: 1.5,
      
      /**
       * 默认颜色（十六进制颜色字符串）
       * 
       * 地图省份的默认显示颜色。
       * 格式：'#RRGGBB'（如 '#3b82f6' 表示蓝色）
       * 默认：'#3b82f6'（蓝色，blue-500）
       */
      color: '#3b82f6',
      
      /**
       * 悬停颜色（鼠标悬停时的颜色）
       * 
       * 当鼠标悬停在省份上时，省份会变成此颜色。
       * 默认：'#60a5fa'（浅蓝色，blue-400）
       */
      hoverColor: '#60a5fa',
      
      /**
       * 选中颜色（点击选中时的颜色）
       * 
       * 当点击选中省份时，省份会变成此颜色。
       * 默认：'#2563eb'（深蓝色，blue-600）
       */
      selectedColor: '#2563eb',
      
      /**
       * 是否显示省份边界分割线
       * 
       * true: 显示边界线，省份之间有明显的分割线
       * false: 不显示边界线，省份之间无缝连接
       * 默认：true
       */
      showBorders: true,
      
      /**
       * 边界线颜色（十六进制颜色字符串）
       * 
       * 省份边界分割线的颜色。
       * 默认：'#ffffff'（白色，边界线清晰可见）
       */
      connectionColor: '#ffffff',
      
      /**
       * 边界线透明度（0-1）
       * 
       * 0: 完全透明（不可见）
       * 1: 完全不透明（完全可见）
       * 默认：0.8（80% 不透明，边界线清晰但不会过于突出）
       */
      connectionOpacity: 0.8,
      
      /**
       * 边界线高度（单位：世界单位）
       * 
       * 边界线相对于地图表面的高度偏移。
       * 值越大，边界线越高，但过大会导致边界线悬浮在空中。
       * 范围：0 - 0.5
       * 默认：0.01（稍微抬高，确保边界线清晰显示且不遮挡地图）
       */
      connectionHeight: 0.01,
    };

    // ==================== 省份状态管理 ====================
    /**
     * 存储所有省份对象的数组
     * 
     * 每个元素是一个 THREE.Group 对象，包含该省份的所有网格对象。
     * 用于射线拾取、高亮、选中等交互操作。
     */
    const provinces = [];
    
    /**
     * 当前选中的省份对象
     * 
     * 当用户点击某个省份时，该变量会被设置为对应的省份对象。
     * null 表示没有选中任何省份。
     */
    let selectedProvince = null;
    
    /**
     * 当前悬停的省份对象
     * 
     * 当鼠标悬停在某个省份上时，该变量会被设置为对应的省份对象。
     * null 表示没有悬停在任何省份上。
     */
    let hoveredProvince = null;

    // ==================== 坐标转换 ====================
    // 存储坐标转换函数（在地图加载后初始化）
    let lngLatToWorld = null;

    // ==================== 地图数据存储 ====================
    // 注意：createProvinceMesh、createProvinceBorders、createProvinceLabel 等函数
    // 已移至 src/examples/common/mapHelpers.js 中，以便复用
    let mapGroup = new THREE.Group();
    let connectionLines = null; // 存储边界线对象
    let bounds = null;
    let geojsonData = null; // 存储 GeoJSON 数据，用于创建边界线

    const loadMap = async () => {
      try {
        // 使用通用函数加载地图
        const mapResult = await loadMap3D('/china.json', scene, {
          registerGeometry,
          registerMaterial,
          registerMesh,
          mapSize: 50,
          extrudeHeight: mapParams.extrudeHeight,
          defaultColor: mapParams.color,
          getColor: (feature) => {
            // 可以根据 feature 返回不同颜色
            return mapParams.color;
          },
          showBorders: mapParams.showBorders,
          borderOptions: {
            height: mapParams.connectionHeight,
            color: mapParams.connectionColor,
            opacity: mapParams.connectionOpacity,
          },
          showLabels: true,
          labelOptions: {
            fontSize: 48,
            fontColor: 'rgba(255, 255, 255, 0.95)',
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            padding: 10,
            scale: 0.5,
            heightOffset: 0.1,
          },
        });
        
        // 保存引用
        mapGroup = mapResult.mapGroup;
        bounds = mapResult.bounds;
        lngLatToWorld = mapResult.lngLatToWorld;
        geojsonData = mapResult.geojson;
        connectionLines = mapResult.borderLines;
        
        // 更新省份数组
        provinces.length = 0;
        mapResult.provinces.forEach(province => {
          provinces.push(province);
        });

        // 计算地图的实际边界框（3D 空间）
        const box = new THREE.Box3().setFromObject(mapGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size3D = box.getSize(new THREE.Vector3());
        const maxDimension = Math.max(size3D.x, size3D.y, size3D.z);

        // 调整相机位置以适应地图
        const fovRad = (camera.fov * Math.PI) / 180;
        const distance = maxDimension / (2 * Math.tan(fovRad / 2)) * 2.5;

        const polarAngle = Math.PI / 3;
        const azimuthAngle = 0;
        
        camera.position.set(
          center.x + distance * Math.sin(polarAngle) * Math.sin(azimuthAngle),
          center.y + distance * Math.cos(polarAngle),
          center.z + distance * Math.sin(polarAngle) * Math.cos(azimuthAngle)
        );

        controls.target.copy(center);
        controls.update();

        controls.minDistance = maxDimension * 0.2;
        controls.maxDistance = maxDimension * 6;

        console.log('地图加载完成，共', provinces.length, '个省份');
        console.log('地图边界:', { center, size: size3D, maxDimension });
      } catch (error) {
        console.error('加载地图失败:', error);
      }
    };

    loadMap();

    // ==================== 高亮和选中效果 ====================
    /**
     * 高亮省份
     */
    const highlightProvince = (province) => {
      if (!province || province === selectedProvince) return;

      province.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.color.setHex(parseInt(mapParams.hoverColor.replace('#', '0x')));
          child.material.emissive.setHex(0x222222);
          child.material.emissiveIntensity = 0.3;
        }
      });
    };

    /**
     * 取消高亮省份
     */
    const unhighlightProvince = (province) => {
      if (!province || province === selectedProvince) return;

      province.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.color.setHex(parseInt(mapParams.color.replace('#', '0x')));
          child.material.emissive.setHex(0x000000);
          child.material.emissiveIntensity = 0;
        }
      });
    };

    /**
     * 选中省份
     */
    const selectProvince = (province) => {
      // 取消之前的选中
      if (selectedProvince) {
        selectedProvince.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material.color.setHex(parseInt(mapParams.color.replace('#', '0x')));
            child.material.emissive.setHex(0x000000);
            child.material.emissiveIntensity = 0;
          }
        });
      }

      selectedProvince = province;

      if (province) {
        province.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material.color.setHex(parseInt(mapParams.selectedColor.replace('#', '0x')));
            child.material.emissive.setHex(0x444444);
            child.material.emissiveIntensity = 0.5;
          }
        });
      }
    };

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5; // 减小最小距离，允许更近的缩放
    controls.maxDistance = 500; // 增大最大距离，允许更远的缩放
    controls.maxPolarAngle = Math.PI / 2.2; // 限制相机不能转到地图下方
    controls.minPolarAngle = Math.PI / 6; // 限制相机最小角度（不能太垂直）
    controls.screenSpacePanning = false; // 禁用屏幕空间平移，使用标准平移
    controls.enablePan = true; // 启用平移
    // 注意：相机位置会在地图加载完成后自动调整，确保地图正面面向用户

    // ==================== 射线拾取 ====================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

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
      const intersects = raycaster.intersectObjects(provinces, true);
      return intersects.length > 0 ? intersects[0] : null;
    };

    // ==================== 鼠标事件 ====================
    /**
     * 鼠标移动事件：悬停高亮
     */
    const onMouseMove = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      if (hoveredProvince) {
        unhighlightProvince(hoveredProvince);
        hoveredProvince = null;
      }

      if (intersect) {
        const province = intersect.object.parent;
        if (province && provinces.includes(province)) {
          hoveredProvince = province;
          highlightProvince(province);
          // 悬停时不显示 tooltip，只在点击时显示
        }
      }
    };

    /**
     * 鼠标点击事件：选中省份
     */
    const onMouseClick = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      if (intersect) {
        const province = intersect.object.parent;
        if (province && provinces.includes(province)) {
          selectProvince(province);
        }
      } else {
        selectProvince(null);
      }
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onMouseClick);

    // 注意：createProvinceLabel 函数已移至 src/examples/common/mapHelpers.js 中，以便复用

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '3D 中国地图控制' });
    gui.close();

    gui
      .add(mapParams, 'extrudeHeight', 0.1, 5, 0.1)
      .name('拉伸高度')
      .onChange(() => {
        // 重新加载地图以应用新高度
        if (connectionLines) {
          scene.remove(connectionLines);
          connectionLines.geometry.dispose();
          connectionLines.material.dispose();
          connectionLines = null;
        }
        scene.remove(mapGroup);
        mapGroup = new THREE.Group();
        provinces.length = 0;
        loadMap();
      });

    gui.addColor(mapParams, 'color').name('默认颜色').onChange(() => {
      provinces.forEach((province) => {
        if (province !== selectedProvince && province !== hoveredProvince) {
          province.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material.color.setHex(parseInt(mapParams.color.replace('#', '0x')));
            }
          });
        }
      });
    });

    gui.addColor(mapParams, 'hoverColor').name('悬停颜色');
    gui.addColor(mapParams, 'selectedColor').name('选中颜色');

    // 边界线设置
    const borderFolder = gui.addFolder('边界线设置');
    borderFolder
      .add(mapParams, 'showBorders')
      .name('显示边界线')
      .onChange(() => {
        // 边界线由 loadMap3D 函数自动创建，这里只需要移除
        if (!mapParams.showBorders && connectionLines) {
          scene.remove(connectionLines);
          connectionLines.geometry.dispose();
          connectionLines.material.dispose();
          connectionLines = null;
        } else if (mapParams.showBorders && bounds && geojsonData) {
          // 重新加载地图以显示边界线
          scene.remove(mapGroup);
          if (connectionLines) {
            scene.remove(connectionLines);
            connectionLines.geometry.dispose();
            connectionLines.material.dispose();
            connectionLines = null;
          }
          mapGroup = new THREE.Group();
          provinces.length = 0;
          loadMap();
        }
      });
    borderFolder.addColor(mapParams, 'connectionColor').name('边界线颜色').onChange(() => {
      if (connectionLines && connectionLines.material) {
        connectionLines.material.color.setHex(parseInt(mapParams.connectionColor.replace('#', '0x')));
      }
    });
    borderFolder
      .add(mapParams, 'connectionOpacity', 0, 1, 0.1)
      .name('边界线透明度')
      .onChange(() => {
        if (connectionLines && connectionLines.material) {
          connectionLines.material.opacity = mapParams.connectionOpacity;
        }
      });
    borderFolder
      .add(mapParams, 'connectionHeight', 0, 0.5, 0.01)
      .name('边界线高度')
      .onChange(() => {
        // 边界线高度改变时，需要重新加载地图
        if (mapParams.showBorders && bounds && geojsonData) {
          scene.remove(mapGroup);
          if (connectionLines) {
            scene.remove(connectionLines);
            connectionLines.geometry.dispose();
            connectionLines.material.dispose();
            connectionLines = null;
          }
          mapGroup = new THREE.Group();
          provinces.length = 0;
          loadMap();
        }
      });

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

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
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onMouseClick);
      gui.destroy();

      // 清理资源
      disposeResources();
      renderer.dispose();
    };
  },
};

