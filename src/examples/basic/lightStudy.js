/**
 * Three.js 光源全面学习示例
 * 
 * 这是一个专门用于学习 Three.js 所有光源类型的示例。
 * 演示了：
 * - 所有光源类型及其特性
 * - 光源参数的含义和影响
 * - 光源可视化辅助对象
 * - 光源的交互控制
 * - 不同光源组合的效果
 * - 阴影系统与光源的关系
 */
import * as THREE from 'three';
// RectAreaLightHelper 不在 three 核心包中，需要从 examples 中单独导入
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper.js';

/**
 * 光源学习示例配置对象
 */
export const lightStudy = {
  id: 'light-study', // 示例唯一标识符
  title: '光源全面学习', // 示例标题
  description: '深入学习 Three.js 的所有光源类型，包括参数说明、可视化展示和交互控制。', // 示例描述
  tags: ['光照', '学习', '基础'], // 示例标签
  docs: 'https://threejs.org/docs/index.html#api/zh/lights/Light', // 文档链接
  notes: [ // 学习要点
    '了解所有光源类型及其适用场景',
    '理解光源参数对渲染效果的影响',
    '掌握光源可视化辅助对象的使用',
    '学习光源组合和阴影系统'
  ],
  /**
   * 场景初始化函数
   * 
   * @param {Object} params - 初始化参数对象
   * @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素，用于 WebGL 渲染
   * @param {Function} params.getSize - 获取容器尺寸的函数
   *   @returns {{width: number, height: number}} 返回容器的宽度和高度（像素）
   * @returns {Function} 返回清理函数，用于释放资源
   */
  setup: ({ canvas, getSize }) => {
    // ==================== 渲染器设置 ====================
    
    // 创建 WebGL 渲染器
    // WebGLRenderer 构造函数参数：
    //   - canvas: Canvas 元素，渲染器将在此元素上绘制
    //   - antialias: true - 启用抗锯齿，使边缘更平滑
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    
    // 设置像素比，匹配设备像素比以获得更清晰的渲染
    // setPixelRatio 参数：
    //   - window.devicePixelRatio ?? 1: 设备像素比
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    
    // 设置输出颜色空间为 sRGB
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    // 启用阴影映射
    renderer.shadowMap.enabled = true;
    
    // 设置阴影映射类型为软阴影
    // PCFSoftShadowMap: 软 PCF 阴影，边缘最柔和
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // ==================== 场景设置 ====================
    
    // 创建场景对象
    const scene = new THREE.Scene();
    
    // 设置场景背景颜色（深色，便于观察光源效果）
    // Color 构造函数参数：
    //   - '#1a1a2e': 深蓝灰色，突出光源效果
    scene.background = new THREE.Color('#1a1a2e');

    // ==================== 相机设置 ====================
    
    // 创建透视投影相机
    // PerspectiveCamera 构造函数参数：
    //   - 50: fov - 视野角度（度），稍小的视野角度，便于观察细节
    //   - 1: aspect - 宽高比（初始值）
    //   - 0.1: near - 近裁剪面距离
    //   - 100: far - 远裁剪面距离
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    
    // 设置相机位置（从斜上方观察场景）
    // position.set 参数：
    //   - 8: x 坐标（右侧）
    //   - 6: y 坐标（上方）
    //   - 8: z 坐标（前方）
    camera.position.set(8, 6, 8);
    
    // 设置相机朝向（看向场景中心）
    camera.lookAt(0, 0, 0);

    // ==================== 资源管理 ====================
    
    // 资源管理数组
    const geometries = []; // 存储所有几何体
    const materials = [];  // 存储所有材质
    const meshes = [];     // 存储所有网格对象
    const lights = [];     // 存储所有光源对象
    const helpers = [];    // 存储所有辅助对象
    
    /**
     * 注册几何体函数
     * 
     * @param {THREE.BufferGeometry} geometry - 要注册的几何体对象
     * @returns {THREE.BufferGeometry} 返回传入的几何体对象
     */
    const registerGeometry = (geometry) => {
      geometries.push(geometry);
      return geometry;
    };
    
    /**
     * 注册材质函数
     * 
     * @param {THREE.Material} material - 要注册的材质对象
     * @returns {THREE.Material} 返回传入的材质对象
     */
    const registerMaterial = (material) => {
      materials.push(material);
      return material;
    };
    
    /**
     * 注册网格函数
     * 
     * @param {THREE.Mesh} mesh - 要注册的网格对象
     * @returns {THREE.Mesh} 返回传入的网格对象
     */
    const registerMesh = (mesh) => {
      meshes.push(mesh);
      return mesh;
    };

    // ==================== 测试对象创建 ====================
    
    /**
     * 创建测试球体函数
     * 
     * 创建多个球体用于测试不同光源的效果
     * 
     * @param {number} x - 球体的 X 坐标
     * @param {number} y - 球体的 Y 坐标
     * @param {number} z - 球体的 Z 坐标
     * @param {string} color - 球体颜色（十六进制字符串）
     * @param {string} name - 球体名称（用于标识）
     * @returns {THREE.Mesh} 返回创建的球体网格对象
     */
    const createTestSphere = (x, y, z, color, name) => {
      // 创建球体几何体
      // SphereGeometry 构造函数参数：
      //   - 0.5: radius - 半径
      //   - 32: widthSegments - 水平分段数（经线数）
      //   - 32: heightSegments - 垂直分段数（纬线数）
      const geometry = registerGeometry(new THREE.SphereGeometry(0.5, 32, 32));
      
      // 创建标准材质（支持物理光照）
      // MeshStandardMaterial 构造函数参数：
      //   - color: 材质颜色（十六进制字符串）
      //   - roughness: 0.4 - 中等粗糙度，表面较光滑
      //   - metalness: 0.2 - 低金属度，非金属材质
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.4,
          metalness: 0.2,
        })
      );
      
      const sphere = registerMesh(new THREE.Mesh(geometry, material));
      sphere.position.set(x, y, z);
      sphere.castShadow = true;  // 启用阴影投射
      sphere.receiveShadow = true; // 启用阴影接收
      sphere.userData.name = name; // 存储名称，便于调试
      scene.add(sphere);
      return sphere;
    };

    // 创建多个测试球体（不同位置和颜色）
    createTestSphere(-3, 1, 0, '#ff6b6b', 'Red Sphere');
    createTestSphere(0, 1, 0, '#4ecdc4', 'Cyan Sphere');
    createTestSphere(3, 1, 0, '#ffe66d', 'Yellow Sphere');
    createTestSphere(-1.5, 1, -2, '#95e1d3', 'Mint Sphere');
    createTestSphere(1.5, 1, -2, '#f38181', 'Pink Sphere');

    // 创建地面平面
    // PlaneGeometry 构造函数参数：
    //   - 20: width - 宽度
    //   - 20: height - 深度
    const groundGeometry = registerGeometry(new THREE.PlaneGeometry(20, 20));
    
    // 地面材质（深色，便于观察光源效果）
    // MeshStandardMaterial 构造函数参数：
    //   - color: '#2c3e50' - 深蓝灰色
    //   - roughness: 0.8 - 高粗糙度
    //   - metalness: 0.1 - 低金属度
    const groundMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: '#2c3e50',
        roughness: 0.8,
        metalness: 0.1,
      })
    );
    
    const ground = registerMesh(new THREE.Mesh(groundGeometry, groundMaterial));
    
    // 旋转地面使其水平
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true; // 地面接收阴影
    scene.add(ground);

    // 创建网格辅助线（帮助理解空间布局）
    // GridHelper 构造函数参数：
    //   - 20: size - 网格大小
    //   - 20: divisions - 分割数
    //   - '#34495e': colorCenterLine - 中心线颜色
    //   - '#2c3e50': colorGrid - 网格线颜色
    const gridHelper = new THREE.GridHelper(20, 20, '#34495e', '#2c3e50');
    gridHelper.position.y = 0.01; // 稍微抬高，避免与地面重叠
    scene.add(gridHelper);

    // ==================== 光源创建 ====================
    
    /**
     * 1. 环境光 (AmbientLight)
     * 
     * 环境光是最简单的光源类型，它从所有方向均匀地照亮场景中的所有对象。
     * 特点：
     * - 没有方向性，所有表面接收相同的光照
     * - 不会产生阴影
     * - 通常用于提供基础照明，避免完全黑暗的区域
     * 
     * AmbientLight 构造函数参数：
     *   - color: '#ffffff' - 光源颜色（白色）
     *   - intensity: 0.3 - 光照强度（0-1），值越大越亮
     * 
     * 适用场景：
     * - 作为基础照明，与其他光源配合使用
     * - 模拟天空的漫反射光
     * - 避免场景中出现完全黑色的区域
     */
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.3);
    scene.add(ambientLight);
    lights.push({ light: ambientLight, name: '环境光 (AmbientLight)', type: 'ambient' });

    /**
     * 2. 方向光 (DirectionalLight)
     * 
     * 方向光模拟来自无限远处的平行光，如太阳光。
     * 特点：
     * - 所有光线都是平行的，方向相同
     * - 可以产生阴影
     * - 位置不重要，只有方向重要
     * - 适合模拟太阳光、月光等远距离光源
     * 
     * DirectionalLight 构造函数参数：
     *   - color: '#ffffff' - 光源颜色（白色）
     *   - intensity: 1.0 - 光照强度
     * 
     * 常用属性：
     *   - position: 光源位置（虽然位置不重要，但用于计算方向）
     *   - target: 目标对象（光源照射的目标点）
     *   - castShadow: 是否投射阴影
     *   - shadow.camera: 阴影相机（控制阴影渲染范围）
     *   - shadow.mapSize: 阴影贴图大小（影响阴影质量）
     */
    const directionalLight = new THREE.DirectionalLight('#ffffff', 1.0);
    
    // 设置方向光位置（从右上方照射）
    // position.set 参数：
    //   - 5: x 坐标（右侧）
    //   - 8: y 坐标（上方）
    //   - 5: z 坐标（前方）
    directionalLight.position.set(5, 8, 5);
    
    // 启用阴影投射
    directionalLight.castShadow = true;
    
    // 设置阴影相机参数（控制阴影渲染范围）
    // shadow.camera 是用于渲染阴影的相机
    directionalLight.shadow.camera.left = -10;   // 阴影相机左边界
    directionalLight.shadow.camera.right = 10;   // 阴影相机右边界
    directionalLight.shadow.camera.top = 10;      // 阴影相机上边界
    directionalLight.shadow.camera.bottom = -10;  // 阴影相机下边界
    directionalLight.shadow.camera.near = 0.1;    // 阴影相机近裁剪面
    directionalLight.shadow.camera.far = 50;     // 阴影相机远裁剪面
    
    // 设置阴影贴图大小（越大越清晰，但性能越差）
    // shadow.mapSize: 阴影贴图的宽度和高度（像素）
    directionalLight.shadow.mapSize.width = 2048;  // 阴影贴图宽度
    directionalLight.shadow.mapSize.height = 2048; // 阴影贴图高度
    
    scene.add(directionalLight);
    
    // 创建方向光辅助对象（可视化光源位置和方向）
    // DirectionalLightHelper 构造函数参数：
    //   - directionalLight: 要可视化的方向光对象
    //   - 2: size - 辅助对象的大小
    //   - '#ffffff': color - 辅助对象的颜色（白色）
    const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight, 2, '#ffffff');
    scene.add(directionalLightHelper);
    helpers.push(directionalLightHelper);
    
    lights.push({ 
      light: directionalLight, 
      name: '方向光 (DirectionalLight)', 
      type: 'directional',
      helper: directionalLightHelper
    });

    /**
     * 3. 半球光 (HemisphereLight)
     * 
     * 半球光模拟来自天空和地面的环境光，常用于室外场景。
     * 特点：
     * - 有两个颜色：天空颜色和地面颜色
     * - 从上方和下方分别提供光照
     * - 不会产生阴影
     * - 适合模拟室外环境光
     * 
     * HemisphereLight 构造函数参数：
     *   - skyColor: '#87ceeb' - 天空颜色（天蓝色）
     *   - groundColor: '#8b7355' - 地面颜色（棕色，模拟地面反射）
     *   - intensity: 0.5 - 光照强度
     * 
     * 适用场景：
     * - 室外场景的基础照明
     * - 模拟天空和地面的环境光
     * - 与方向光配合使用，增强真实感
     */
    const hemisphereLight = new THREE.HemisphereLight('#87ceeb', '#8b7355', 0.5);
    
    // 设置半球光位置（虽然位置不影响光照，但用于可视化）
    hemisphereLight.position.set(0, 10, 0);
    
    scene.add(hemisphereLight);
    
    // 创建半球光辅助对象
    // HemisphereLightHelper 构造函数参数：
    //   - hemisphereLight: 要可视化的半球光对象
    //   - 2: size - 辅助对象的大小
    //   - '#87ceeb': skyColor - 天空颜色
    //   - '#8b7355': groundColor - 地面颜色
    const hemisphereLightHelper = new THREE.HemisphereLightHelper(hemisphereLight, 2, '#87ceeb', '#8b7355');
    scene.add(hemisphereLightHelper);
    helpers.push(hemisphereLightHelper);
    
    lights.push({ 
      light: hemisphereLight, 
      name: '半球光 (HemisphereLight)', 
      type: 'hemisphere',
      helper: hemisphereLightHelper
    });

    /**
     * 4. 点光源 (PointLight)
     * 
     * 点光源从一个点向所有方向发射光线，如灯泡、蜡烛等。
     * 特点：
     * - 从单个点向所有方向发射光线
     * - 可以产生阴影
     * - 光照强度随距离衰减
     * - 适合模拟灯泡、蜡烛、火把等光源
     * 
     * PointLight 构造函数参数：
     *   - color: '#ff6b6b' - 光源颜色（红色）
     *   - intensity: 1.5 - 光照强度
     *   - distance: 10 - 光照距离（超过此距离无光照）
     *   - decay: 2 - 衰减系数（距离衰减的强度，值越大衰减越快）
     * 
     * 常用属性：
     *   - position: 光源位置（3D 坐标）
     *   - distance: 光照距离（0 表示无衰减）
     *   - decay: 衰减系数（物理上正确的值为 2）
     *   - castShadow: 是否投射阴影
     *   - shadow.mapSize: 阴影贴图大小
     */
    const pointLight1 = new THREE.PointLight('#ff6b6b', 1.5, 10, 2);
    
    // 设置点光源位置（左侧上方）
    pointLight1.position.set(-4, 3, 2);
    
    // 启用阴影投射
    pointLight1.castShadow = true;
    
    // 设置阴影贴图大小
    pointLight1.shadow.mapSize.width = 1024;
    pointLight1.shadow.mapSize.height = 1024;
    
    scene.add(pointLight1);
    
    // 创建点光源辅助对象（显示光源位置和范围）
    // PointLightHelper 构造函数参数：
    //   - pointLight1: 要可视化的点光源对象
    //   - 0.5: sphereSize - 辅助球体的大小
    //   - '#ff6b6b': color - 辅助对象的颜色（与光源颜色相同）
    const pointLightHelper1 = new THREE.PointLightHelper(pointLight1, 0.5, '#ff6b6b');
    scene.add(pointLightHelper1);
    helpers.push(pointLightHelper1);
    
    lights.push({ 
      light: pointLight1, 
      name: '点光源1 (PointLight - 红色)', 
      type: 'point',
      helper: pointLightHelper1
    });

    // 创建第二个点光源（不同颜色和位置）
    const pointLight2 = new THREE.PointLight('#4ecdc4', 1.2, 8, 2);
    pointLight2.position.set(4, 2, -2);
    pointLight2.castShadow = true;
    pointLight2.shadow.mapSize.width = 1024;
    pointLight2.shadow.mapSize.height = 1024;
    scene.add(pointLight2);
    
    const pointLightHelper2 = new THREE.PointLightHelper(pointLight2, 0.5, '#4ecdc4');
    scene.add(pointLightHelper2);
    helpers.push(pointLightHelper2);
    
    lights.push({ 
      light: pointLight2, 
      name: '点光源2 (PointLight - 青色)', 
      type: 'point',
      helper: pointLightHelper2
    });

    /**
     * 5. 聚光灯 (SpotLight)
     * 
     * 聚光灯从一个点向特定方向发射锥形光束，如手电筒、舞台灯等。
     * 特点：
     * - 从单个点向特定方向发射锥形光束
     * - 可以产生阴影
     * - 有内锥和外锥，形成渐变边缘
     * - 光照强度随距离衰减
     * - 适合模拟手电筒、舞台灯、车灯等光源
     * 
     * SpotLight 构造函数参数：
     *   - color: '#ffe66d' - 光源颜色（黄色）
     *   - intensity: 2.0 - 光照强度
     *   - distance: 15 - 光照距离（超过此距离无光照）
     *   - angle: Math.PI / 6 - 光照角度（弧度），约 30 度，定义外锥的角度
     *   - penumbra: 0.3 - 半影（0-1），值越大边缘越柔和
     *   - decay: 1 - 衰减系数
     * 
     * 常用属性：
     *   - position: 光源位置
     *   - target: 目标对象（光源照射的目标点）
     *   - angle: 光照角度（外锥角度）
     *   - penumbra: 半影（0-1），控制内锥和外锥之间的渐变
     *   - distance: 光照距离
     *   - decay: 衰减系数
     *   - castShadow: 是否投射阴影
     */
    const spotLight = new THREE.SpotLight('#ffe66d', 2.0, 15, Math.PI / 6, 0.3, 1);
    
    // 设置聚光灯位置（从上方斜射）
    spotLight.position.set(0, 6, 3);
    
    // 创建目标对象（聚光灯照射的目标点）
    const spotLightTarget = new THREE.Object3D();
    spotLightTarget.position.set(0, 0, 0); // 目标点在场景中心
    scene.add(spotLightTarget);
    
    // 将目标对象分配给聚光灯
    spotLight.target = spotLightTarget;
    
    // 启用阴影投射
    spotLight.castShadow = true;
    
    // 设置阴影贴图大小
    spotLight.shadow.mapSize.width = 2048;
    spotLight.shadow.mapSize.height = 2048;
    
    scene.add(spotLight);
    
    // 创建聚光灯辅助对象（显示光源位置、方向和锥形范围）
    // SpotLightHelper 构造函数参数：
    //   - spotLight: 要可视化的聚光灯对象
    //   - '#ffe66d': color - 辅助对象的颜色（与光源颜色相同）
    const spotLightHelper = new THREE.SpotLightHelper(spotLight, '#ffe66d');
    scene.add(spotLightHelper);
    helpers.push(spotLightHelper);
    
    lights.push({ 
      light: spotLight, 
      name: '聚光灯 (SpotLight)', 
      type: 'spot',
      helper: spotLightHelper
    });

    /**
     * 6. 矩形区域光 (RectAreaLight)
     * 
     * 矩形区域光从一个矩形区域发射光线，如窗户、LED 面板等。
     * 注意：RectAreaLight 需要特殊的材质才能正确渲染（MeshStandardMaterial 或 MeshPhysicalMaterial）
     * 
     * 特点：
     * - 从矩形区域发射光线
     * - 不会产生阴影（Three.js 限制）
     * - 适合模拟窗户光、LED 面板、广告牌等
     * - 需要配合 MeshStandardMaterial 或 MeshPhysicalMaterial 使用
     * 
     * RectAreaLight 构造函数参数：
     *   - color: '#95e1d3' - 光源颜色（薄荷绿）
     *   - intensity: 2.0 - 光照强度（单位：流明/平方米）
     *   - width: 3 - 矩形宽度
     *   - height: 2 - 矩形高度
     * 
     * 常用属性：
     *   - position: 光源位置（矩形中心）
     *   - rotation: 光源旋转（控制矩形方向）
     *   - width: 矩形宽度
     *   - height: 矩形高度
     *   - intensity: 光照强度
     */
    const rectAreaLight = new THREE.RectAreaLight('#95e1d3', 2.0, 3, 2);
    
    // 设置矩形区域光位置（上方，模拟天窗）
    rectAreaLight.position.set(0, 4, 0);
    
    // 旋转矩形区域光使其向下照射
    // rotation.x: -Math.PI / 2 - 绕 X 轴旋转 -90 度
    rectAreaLight.rotation.x = -Math.PI / 2;
    
    scene.add(rectAreaLight);
    
    // 创建矩形区域光辅助对象
    // RectAreaLightHelper 构造函数参数：
    //   - rectAreaLight: 要可视化的矩形区域光对象
    //   - '#95e1d3': color - 辅助对象的颜色（与光源颜色相同）
    // 注意：RectAreaLightHelper 需要从 three/examples/jsm/helpers 单独导入
    const rectAreaLightHelper = new RectAreaLightHelper(rectAreaLight, '#95e1d3');
    scene.add(rectAreaLightHelper);
    helpers.push(rectAreaLightHelper);
    
    lights.push({ 
      light: rectAreaLight, 
      name: '矩形区域光 (RectAreaLight)', 
      type: 'rectarea',
      helper: rectAreaLightHelper
    });

    // ==================== 光源信息显示 ====================
    
    // 创建光源信息显示面板（使用 DOM 元素）
    const lightInfoPanel = document.createElement('div');
    lightInfoPanel.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: #ffffff;
      padding: 15px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 12px;
      line-height: 1.6;
      max-width: 300px;
      pointer-events: none;
      z-index: 1000;
    `;
    document.body.appendChild(lightInfoPanel);

    /**
     * 更新光源信息显示函数
     * 
     * 显示所有光源的详细信息，包括类型、颜色、强度等
     */
    const updateLightInfo = () => {
      let infoHTML = '<div style="font-weight: bold; margin-bottom: 10px; font-size: 14px;">光源信息</div>';
      
      lights.forEach((lightData, index) => {
        const { light, name, type } = lightData;
        infoHTML += `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #444;">`;
        infoHTML += `<div style="color: #4ecdc4; font-weight: bold;">${name}</div>`;
        
        // 根据光源类型显示不同信息
        if (type === 'ambient') {
          // 环境光信息
          infoHTML += `<div>颜色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
        } else if (type === 'directional') {
          // 方向光信息
          infoHTML += `<div>颜色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
          infoHTML += `<div>位置: (${light.position.x.toFixed(1)}, ${light.position.y.toFixed(1)}, ${light.position.z.toFixed(1)})</div>`;
          infoHTML += `<div>阴影: ${light.castShadow ? '启用' : '禁用'}</div>`;
        } else if (type === 'hemisphere') {
          // 半球光信息
          infoHTML += `<div>天空色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>地面色: ${light.groundColor.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
        } else if (type === 'point') {
          // 点光源信息
          infoHTML += `<div>颜色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
          infoHTML += `<div>位置: (${light.position.x.toFixed(1)}, ${light.position.y.toFixed(1)}, ${light.position.z.toFixed(1)})</div>`;
          infoHTML += `<div>距离: ${light.distance}</div>`;
          infoHTML += `<div>衰减: ${light.decay}</div>`;
          infoHTML += `<div>阴影: ${light.castShadow ? '启用' : '禁用'}</div>`;
        } else if (type === 'spot') {
          // 聚光灯信息
          infoHTML += `<div>颜色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
          infoHTML += `<div>位置: (${light.position.x.toFixed(1)}, ${light.position.y.toFixed(1)}, ${light.position.z.toFixed(1)})</div>`;
          infoHTML += `<div>角度: ${(light.angle * 180 / Math.PI).toFixed(1)}°</div>`;
          infoHTML += `<div>半影: ${light.penumbra.toFixed(2)}</div>`;
          infoHTML += `<div>距离: ${light.distance}</div>`;
          infoHTML += `<div>阴影: ${light.castShadow ? '启用' : '禁用'}</div>`;
        } else if (type === 'rectarea') {
          // 矩形区域光信息
          infoHTML += `<div>颜色: ${light.color.getHexString()}</div>`;
          infoHTML += `<div>强度: ${light.intensity.toFixed(2)}</div>`;
          infoHTML += `<div>位置: (${light.position.x.toFixed(1)}, ${light.position.y.toFixed(1)}, ${light.position.z.toFixed(1)})</div>`;
          infoHTML += `<div>尺寸: ${light.width} × ${light.height}</div>`;
        }
        
        infoHTML += `</div>`;
      });
      
      infoHTML += '<div style="margin-top: 10px; font-size: 11px; color: #888;">提示：按数字键 1-6 切换光源开关</div>';
      
      lightInfoPanel.innerHTML = infoHTML;
    };

    // 初始化信息显示
    updateLightInfo();

    // ==================== 键盘控制 ====================
    
    // 光源开关状态（默认全部开启）
    const lightStates = {
      1: true, // 环境光
      2: true, // 方向光
      3: true, // 半球光
      4: true, // 点光源1
      5: true, // 点光源2
      6: true, // 聚光灯
      7: true, // 矩形区域光
    };

    /**
     * 键盘事件处理函数
     * 
     * 按数字键 1-7 切换不同光源的开关
     * 
     * @param {KeyboardEvent} event - 键盘事件对象
     */
    const handleKeyPress = (event) => {
      const key = event.key;
      const lightIndex = parseInt(key);
      
      // 检查是否按下了数字键 1-7
      if (lightIndex >= 1 && lightIndex <= 7) {
        // 切换光源状态
        lightStates[lightIndex] = !lightStates[lightIndex];
        
        // 根据按键切换对应的光源
        if (lightIndex === 1) {
          // 环境光
          lights[0].light.visible = lightStates[1];
        } else if (lightIndex === 2) {
          // 方向光
          lights[1].light.visible = lightStates[2];
          if (lights[1].helper) lights[1].helper.visible = lightStates[2];
        } else if (lightIndex === 3) {
          // 半球光
          lights[2].light.visible = lightStates[3];
          if (lights[2].helper) lights[2].helper.visible = lightStates[3];
        } else if (lightIndex === 4) {
          // 点光源1
          lights[3].light.visible = lightStates[4];
          if (lights[3].helper) lights[3].helper.visible = lightStates[4];
        } else if (lightIndex === 5) {
          // 点光源2
          lights[4].light.visible = lightStates[5];
          if (lights[4].helper) lights[4].helper.visible = lightStates[5];
        } else if (lightIndex === 6) {
          // 聚光灯
          lights[5].light.visible = lightStates[6];
          if (lights[5].helper) lights[5].helper.visible = lightStates[6];
        } else if (lightIndex === 7) {
          // 矩形区域光
          lights[6].light.visible = lightStates[7];
          if (lights[6].helper) lights[6].helper.visible = lightStates[7];
        }
        
        // 更新信息显示
        updateLightInfo();
      }
    };

    // 添加键盘事件监听器
    window.addEventListener('keydown', handleKeyPress);

    // ==================== 响应式调整 ====================
    
    /**
     * 响应式调整函数
     * 
     * 当窗口大小改变时，更新渲染器尺寸和相机参数
     */
    const resize = () => {
      // 获取容器当前尺寸
      const { width, height } = getSize();
      
      // 更新渲染器尺寸
      renderer.setSize(width, height, false);
      
      // 计算宽高比
      const aspect = width / height;
      
      // 更新相机的宽高比
      camera.aspect = aspect;
      
      // 更新相机的投影矩阵
      camera.updateProjectionMatrix();
    };

    // 初始化时执行一次调整
    resize();
    
    // 添加窗口大小改变事件监听器
    window.addEventListener('resize', resize);

    // ==================== 动画循环 ====================
    
    // 动画循环
    let frameId = null;
    
    /**
     * 动画循环函数
     * 
     * 每一帧都会调用此函数，用于更新场景和渲染
     * 
     * @param {number} time - 当前时间戳（毫秒）
     */
    const animate = (time) => {
      // 请求下一帧动画
      frameId = requestAnimationFrame(animate);
      
      // 更新辅助对象（某些辅助对象需要手动更新）
      helpers.forEach(helper => {
        if (helper && typeof helper.update === 'function') {
          helper.update();
        }
      });
      
      // 可选：让点光源轻微移动（演示动态光源效果）
      // 使用正弦函数创建平滑的上下移动
      const timeSeconds = time * 0.001; // 将毫秒转换为秒
      
      // 点光源1上下移动
      if (lights[3] && lights[3].light.visible) {
        lights[3].light.position.y = 3 + Math.sin(timeSeconds) * 0.5;
      }
      
      // 点光源2左右移动
      if (lights[4] && lights[4].light.visible) {
        lights[4].light.position.x = 4 + Math.cos(timeSeconds * 0.8) * 1;
      }
      
      // 渲染场景
      renderer.render(scene, camera);
    };

    // 启动动画循环
    animate(0);

    // ==================== 清理函数 ====================
    
    /**
     * 清理函数
     * 
     * 在组件卸载时调用，释放所有资源
     * @returns {void}
     */
    return () => {
      // 取消动画循环
      cancelAnimationFrame(frameId);
      
      // 移除事件监听器
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyPress);
      
      // 移除信息面板
      if (lightInfoPanel && lightInfoPanel.parentNode) {
        document.body.removeChild(lightInfoPanel);
      }
      
      // 释放所有几何体资源
      geometries.forEach((geometry) => geometry?.dispose());
      
      // 释放所有材质资源
      materials.forEach((material) => material?.dispose());
      
      // 释放渲染器资源
      renderer?.dispose();
    };
  },
};

