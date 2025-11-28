/**
 * 场景辅助工具
 *
 * 提供创建渲染器、地面 / 网格 / 坐标轴的通用方法，方便在多个示例中复用。
 * 默认会使用 MeshStandardMaterial 构建一个可接收阴影的地面。
 */
import * as THREE from 'three';

/**
 * 创建 WebGL 渲染器
 *
 * 提供统一的渲染器初始化配置，包括抗锯齿、像素比、颜色空间和阴影设置。
 *
 * @param {Object} params - 配置项
 * @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素
 * @param {Object} [params.options] - 自定义选项
 * @param {boolean} [params.options.antialias=true] - 是否启用抗锯齿
 * @param {number} [params.options.pixelRatio] - 像素比，默认使用 window.devicePixelRatio
 * @param {string} [params.options.outputColorSpace='srgb'] - 输出颜色空间，默认 'srgb'
 * @param {boolean} [params.options.shadowMap=true] - 是否启用阴影映射
 * @param {string} [params.options.shadowMapType='PCFSoftShadowMap'] - 阴影映射类型
 * @returns {THREE.WebGLRenderer} 配置好的渲染器实例
 *
 * @example
 * const renderer = createRenderer({
 *   canvas,
 *   options: {
 *     shadowMap: true,
 *     shadowMapType: 'PCFSoftShadowMap',
 *   },
 * });
 */
export function createRenderer({ canvas, options = {} }) {
  if (!canvas) {
    throw new Error('createRenderer 需要传入 canvas');
  }

  const {
    antialias = true,
    pixelRatio = window.devicePixelRatio ?? 1,
    outputColorSpace = THREE.SRGBColorSpace,
    shadowMap = true,
    shadowMapType = THREE.PCFSoftShadowMap,
  } = options;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = outputColorSpace;
  renderer.shadowMap.enabled = shadowMap;
  if (shadowMap) {
    renderer.shadowMap.type = shadowMapType;
  }

  return renderer;
}

/**
 * 创建场景和透视相机
 *
 * 提供统一的场景和相机初始化配置，包括背景颜色、相机参数、位置和朝向。
 *
 * @param {Object} [params] - 配置项
 * @param {Object} [params.sceneOptions] - 场景选项
 * @param {string|THREE.Color} [params.sceneOptions.background='#0f172a'] - 场景背景颜色
 * @param {Object} [params.cameraOptions] - 相机选项
 * @param {number} [params.cameraOptions.fov=50] - 视野角度（度）
 * @param {number} [params.cameraOptions.aspect=1] - 宽高比（初始值，通常会在 resize 时更新）
 * @param {number} [params.cameraOptions.near=0.1] - 近裁剪面距离
 * @param {number} [params.cameraOptions.far=100] - 远裁剪面距离
 * @param {Object} [params.cameraOptions.position] - 相机位置 {x, y, z}
 * @param {Object} [params.cameraOptions.lookAt] - 相机朝向 {x, y, z}
 * @returns {{scene: THREE.Scene, camera: THREE.PerspectiveCamera}} 场景和相机对象
 *
 * @example
 * const { scene, camera } = createSceneAndCamera({
 *   sceneOptions: {
 *     background: '#0f172a',
 *   },
 *   cameraOptions: {
 *     fov: 50,
 *     position: { x: 8, y: 6, z: 8 },
 *     lookAt: { x: 0, y: 0, z: 0 },
 *   },
 * });
 */
export function createSceneAndCamera({ sceneOptions = {}, cameraOptions = {} } = {}) {
  // 创建场景
  const scene = new THREE.Scene();

  const {
    background = '#0f172a',
  } = sceneOptions;

  if (background) {
    scene.background = typeof background === 'string'
      ? new THREE.Color(background)
      : background;
  }

  // 创建透视相机
  const {
    fov = 50,
    aspect = 1,
    near = 0.1,
    far = 100,
    position = { x: 4, y: 3, z: 6 },
    lookAt = { x: 0, y: 0, z: 0 },
  } = cameraOptions;

  const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
  camera.position.set(position.x, position.y, position.z);
  camera.lookAt(lookAt.x, lookAt.y, lookAt.z);

  return { scene, camera };
}

/**
 * 创建资源管理器
 *
 * 提供统一的资源管理功能，用于跟踪和清理 Three.js 资源（几何体、材质、网格）。
 * 返回注册函数用于记录资源，以及清理函数用于释放所有资源。
 *
 * @returns {Object} 资源管理器对象
 * @returns {Function} returns.registerGeometry - 注册几何体的函数
 * @returns {Function} returns.registerMaterial - 注册材质的函数
 * @returns {Function} returns.registerMesh - 注册网格的函数
 * @returns {Function} returns.dispose - 清理所有资源的函数
 *
 * @example
 * const { registerGeometry, registerMaterial, registerMesh, dispose } = createResourceManager();
 *
 * // 使用注册函数
 * const geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
 * const material = registerMaterial(new THREE.MeshStandardMaterial({ color: '#ff0000' }));
 * const mesh = registerMesh(new THREE.Mesh(geometry, material));
 *
 * // 在清理函数中释放所有资源
 * return () => {
 *   dispose();
 * };
 */
export function createResourceManager() {
  const geometries = [];
  const materials = [];
  const meshes = [];

  const registerGeometry = (geometry) => {
    geometries.push(geometry);
    return geometry;
  };

  const registerMaterial = (material) => {
    materials.push(material);
    return material;
  };

  const registerMesh = (mesh) => {
    meshes.push(mesh);
    return mesh;
  };

  const dispose = () => {
    geometries.forEach((geometry) => geometry?.dispose());
    materials.forEach((material) => material?.dispose());
    // 注意：meshes 通常不需要手动 dispose，因为它们会随着几何体和材质的释放而自动清理
    // 但如果有特殊需求，可以在这里添加清理逻辑
  };

  return {
    registerGeometry,
    registerMaterial,
    registerMesh,
    dispose,
  };
}

/**
 * 创建基础参考元素（地面 + 网格 + 坐标轴）
 *
 * @param {Object} params - 配置项
 * @param {THREE.Scene} params.scene - 要添加到的场景
 * @param {Function} [params.registerGeometry] - 可选，记录几何体以便清理
 * @param {Function} [params.registerMaterial] - 可选，记录材质以便清理
 * @param {Function} [params.registerMesh] - 可选，记录网格以便清理
 * @param {Object} [params.options] - 自定义选项
 * @param {number} [params.options.groundSize=20] - 地面宽/深
 * @param {number} [params.options.groundPositionY=0] - 地面 Y 位置
 * @param {number} [params.options.gridOffset=0.01] - 网格相对地面的偏移量
 * @param {boolean} [params.options.includeAxes=true] - 是否创建坐标轴
 * @param {boolean} [params.options.includeGrid=true] - 是否创建网格
 * @param {boolean} [params.options.includeGround=true] - 是否创建地面
 * @param {number} [params.options.axesSize=5] - 坐标轴大小
 * @param {number} [params.options.gridDivisions=20] - 网格分割数
 * @param {string} [params.options.gridColorCenter='#334155'] - 网格中心线颜色
 * @param {string} [params.options.gridColor='#1f2937'] - 网格颜色
 * @param {Object} [params.options.groundMaterialProps] - 覆盖默认地面材质参数
 * @param {Function} [params.options.createGroundMaterial] - 自定义材质工厂函数
 * @returns {{ground?: THREE.Mesh, grid?: THREE.GridHelper, axes?: THREE.AxesHelper}}
 */
export function createGroundGridAxes({
  scene,
  registerGeometry = (geometry) => geometry,
  registerMaterial = (material) => material,
  registerMesh = (mesh) => mesh,
  options = {},
}) {
  if (!scene) {
    throw new Error('createGroundGridAxes 需要传入 scene');
  }

  const {
    groundSize = 20,
    groundPositionY = 0,
    groundRotationX = -Math.PI / 2,
    gridOffset = 0.01,
    includeAxes = true,
    includeGrid = true,
    includeGround = true,
    axesSize = 5,
    gridDivisions = groundSize,
    gridColorCenter = '#334155',
    gridColor = '#1f2937',
    groundReceiveShadow = true,
    groundMaterialProps = {},
    createGroundMaterial,
    gridSize = groundSize,
  } = options;

  let groundMesh;
  if (includeGround) {
    const planeGeometry = registerGeometry(new THREE.PlaneGeometry(groundSize, groundSize));

    const material =
      typeof createGroundMaterial === 'function'
        ? registerMaterial(createGroundMaterial())
        : registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#1f2937',
              roughness: 1,
              metalness: 0,
              ...groundMaterialProps,
            })
          );

    groundMesh = registerMesh(new THREE.Mesh(planeGeometry, material));
    groundMesh.rotation.x = groundRotationX;
    groundMesh.position.y = groundPositionY;
    groundMesh.receiveShadow = groundReceiveShadow;
    scene.add(groundMesh);
  }

  let gridHelper;
  if (includeGrid) {
    gridHelper = new THREE.GridHelper(gridSize, gridDivisions, gridColorCenter, gridColor);
    gridHelper.position.y = groundPositionY + gridOffset;
    scene.add(gridHelper);
  }

  let axesHelper;
  if (includeAxes) {
    axesHelper = new THREE.AxesHelper(axesSize);
    scene.add(axesHelper);
  }

  return { ground: groundMesh, grid: gridHelper, axes: axesHelper };
}

/**
 * 创建标准三点光源系统
 *
 * 提供统一的光源初始化配置，创建常用的三点光源系统：
 * - 环境光（AmbientLight）：提供整体基础照明
 * - 主方向光（DirectionalLight）：模拟太阳光，产生阴影
 * - 补光点光源（PointLight）：从侧面补充照明，增强立体感
 *
 * @param {Object} params - 配置项
 * @param {THREE.Scene} params.scene - 要添加光源的场景
 * @param {Object} [params.options] - 自定义选项
 * @param {Object} [params.options.ambient] - 环境光配置
 * @param {string|THREE.Color} [params.options.ambient.color='#ffffff'] - 环境光颜色
 * @param {number} [params.options.ambient.intensity=0.6] - 环境光强度
 * @param {boolean} [params.options.ambient.enabled=true] - 是否启用环境光
 * @param {Object} [params.options.directional] - 方向光配置
 * @param {string|THREE.Color} [params.options.directional.color='#ffffff'] - 方向光颜色
 * @param {number} [params.options.directional.intensity=0.8] - 方向光强度
 * @param {Object} [params.options.directional.position] - 方向光位置 {x, y, z}
 * @param {boolean} [params.options.directional.castShadow=true] - 是否启用阴影
 * @param {number} [params.options.directional.shadowMapSize=2048] - 阴影贴图大小
 * @param {boolean} [params.options.directional.enabled=true] - 是否启用方向光
 * @param {Object} [params.options.point] - 点光源配置
 * @param {string|THREE.Color} [params.options.point.color='#60a5fa'] - 点光源颜色
 * @param {number} [params.options.point.intensity=0.5] - 点光源强度
 * @param {number} [params.options.point.distance=20] - 点光源照射距离
 * @param {Object} [params.options.point.position] - 点光源位置 {x, y, z}
 * @param {boolean} [params.options.point.enabled=true] - 是否启用点光源
 * @returns {{ambient?: THREE.AmbientLight, directional?: THREE.DirectionalLight, point?: THREE.PointLight}} 创建的光源对象
 *
 * @example
 * const { ambient, directional, point } = createStandardLights({
 *   scene,
 *   options: {
 *     ambient: { intensity: 0.6 },
 *     directional: {
 *       position: { x: 5, y: 10, z: 5 },
 *       castShadow: true,
 *     },
 *     point: {
 *       color: '#60a5fa',
 *       position: { x: -5, y: 5, z: 5 },
 *     },
 *   },
 * });
 */
export function createStandardLights({ scene, options = {} }) {
  if (!scene) {
    throw new Error('createStandardLights 需要传入 scene');
  }

  const {
    ambient: ambientOptions = {},
    directional: directionalOptions = {},
    point: pointOptions = {},
  } = options;

  const lights = {};

  // 创建环境光
  if (ambientOptions.enabled !== false) {
    const {
      color = '#ffffff',
      intensity = 0.6,
    } = ambientOptions;

    const ambientLight = new THREE.AmbientLight(color, intensity);
    scene.add(ambientLight);
    lights.ambient = ambientLight;
  }

  // 创建方向光（主光源）
  if (directionalOptions.enabled !== false) {
    const {
      color = '#ffffff',
      intensity = 0.8,
      position = { x: 5, y: 10, z: 5 },
      castShadow = true,
      shadowMapSize = 2048,
    } = directionalOptions;

    const directionalLight = new THREE.DirectionalLight(color, intensity);
    directionalLight.position.set(position.x, position.y, position.z);
    directionalLight.castShadow = castShadow;
    if (castShadow) {
      directionalLight.shadow.mapSize.width = shadowMapSize;
      directionalLight.shadow.mapSize.height = shadowMapSize;
    }
    scene.add(directionalLight);
    lights.directional = directionalLight;
  }

  // 创建点光源（补光）
  if (pointOptions.enabled !== false) {
    const {
      color = '#60a5fa',
      intensity = 0.5,
      distance = 20,
      position = { x: -5, y: 5, z: 5 },
    } = pointOptions;

    const pointLight = new THREE.PointLight(color, intensity, distance);
    pointLight.position.set(position.x, position.y, position.z);
    scene.add(pointLight);
    lights.point = pointLight;
  }

  return lights;
}

