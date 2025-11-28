/**
 * OrbitControls 相机控件学习示例
 * 
 * OrbitControls 是 Three.js 中最常用的相机控件，提供了直观的交互方式。
 * 演示了：
 * - OrbitControls 的基本使用和配置
 * - 各种交互功能（旋转、缩放、平移）
 * - 参数配置和限制设置
 * - 事件监听和回调
 * - 与其他相机控制方式的对比
 * - 实际应用场景
 */
import * as THREE from 'three';
// OrbitControls 不在 three 核心包中，需要从 examples 中单独导入
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createGroundGridAxes } from '../common/sceneHelpers';

/**
 * OrbitControls 学习示例配置对象
 */
export const orbitControlsStudy = {
  id: 'orbit-controls-study', // 示例唯一标识符
  title: 'OrbitControls 相机控件', // 示例标题
  description: '深入学习 OrbitControls 相机控件，包括交互方式、参数配置和实际应用。', // 示例描述
  tags: ['相机', '控件', '交互', '学习'], // 示例标签
  docs: 'https://threejs.org/docs/index.html#examples/zh/controls/OrbitControls', // 文档链接
  notes: [ // 学习要点
    'OrbitControls 提供直观的相机控制方式',
    '支持鼠标拖拽旋转、滚轮缩放、右键平移',
    '可以设置各种限制和约束',
    '适合大多数 3D 场景的相机控制需求'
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
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // ==================== 场景设置 ====================
    
    // 创建场景对象
    const scene = new THREE.Scene();
    
    // 设置场景背景颜色（深色，便于观察）
    scene.background = new THREE.Color('#1a1a2e');

    // ==================== 相机设置 ====================
    
    // 创建透视投影相机
    // PerspectiveCamera 构造函数参数：
    //   - 50: fov - 视野角度（度），适中的视野角度
    //   - 1: aspect - 宽高比（初始值，后续会更新）
    //   - 0.1: near - 近裁剪面距离
    //   - 100: far - 远裁剪面距离
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    
    // 设置相机初始位置（从斜上方观察场景）
    // position.set 参数：
    //   - 5: x 坐标（右侧）
    //   - 5: y 坐标（上方）
    //   - 5: z 坐标（前方）
    camera.position.set(5, 5, 5);
    
    // 设置相机初始朝向（看向场景中心）
    camera.lookAt(0, 0, 0);

    // ==================== 资源管理 ====================
    
    // 资源管理数组
    const geometries = []; // 存储所有几何体
    const materials = [];  // 存储所有材质
    const meshes = [];     // 存储所有网格对象
    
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

    // ==================== 场景对象创建 ====================
    
    // 创建多个测试对象，用于观察 OrbitControls 的效果
    
    // 创建中心立方体（作为观察焦点）
    // BoxGeometry 构造函数参数：
    //   - 1: width - 宽度
    //   - 1: height - 高度
    //   - 1: depth - 深度
    const centerCubeGeometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    
    // 中心立方体材质（亮色，便于观察）
    // MeshStandardMaterial 构造函数参数：
    //   - color: '#4ecdc4' - 青色
    //   - roughness: 0.4 - 中等粗糙度
    //   - metalness: 0.2 - 低金属度
    const centerCubeMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: '#4ecdc4',
        roughness: 0.4,
        metalness: 0.2,
      })
    );
    
    const centerCube = registerMesh(new THREE.Mesh(centerCubeGeometry, centerCubeMaterial));
    centerCube.position.set(0, 1, 0);
    centerCube.castShadow = true;
    centerCube.receiveShadow = true;
    scene.add(centerCube);

    // 创建周围的球体（不同位置和颜色）
    const spherePositions = [
      { pos: [-3, 1, 0], color: '#ff6b6b' }, // 左侧，红色
      { pos: [3, 1, 0], color: '#4ecdc4' },   // 右侧，青色
      { pos: [0, 1, -3], color: '#ffe66d' }, // 前方，黄色
      { pos: [0, 1, 3], color: '#95e1d3' },   // 后方，薄荷绿
      { pos: [0, 3, 0], color: '#a855f7' },  // 上方，紫色
    ];

    spherePositions.forEach(({ pos, color }) => {
      // SphereGeometry 构造函数参数：
      //   - 0.5: radius - 半径
      //   - 32: widthSegments - 水平分段数
      //   - 32: heightSegments - 垂直分段数
      const sphereGeometry = registerGeometry(new THREE.SphereGeometry(0.5, 32, 32));
      
      // 球体材质
      const sphereMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.4,
          metalness: 0.2,
        })
      );
      
      const sphere = registerMesh(new THREE.Mesh(sphereGeometry, sphereMaterial));
      sphere.position.set(pos[0], pos[1], pos[2]);
      sphere.castShadow = true;
      sphere.receiveShadow = true;
      scene.add(sphere);
    });

    // 地面 + 网格 + 坐标轴（复用公用方法）
    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 20,
        groundPositionY: 0,
        gridOffset: 0.01,
        gridColorCenter: '#34495e',
        gridColor: '#2c3e50',
        axesSize: 5,
      },
    });

    // ==================== 光照设置 ====================
    
    // 环境光（提供整体基础照明）
    // AmbientLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.4: intensity - 光照强度
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    scene.add(ambientLight);

    // 方向光（主光源，产生阴影）
    // DirectionalLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.8: intensity - 光照强度
    const directionalLight = new THREE.DirectionalLight('#ffffff', 0.8);
    
    // 设置方向光位置（从右上方照射）
    directionalLight.position.set(5, 8, 5);
    
    // 启用阴影投射
    directionalLight.castShadow = true;
    
    // 设置阴影相机参数
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    
    // 设置阴影贴图大小
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    
    scene.add(directionalLight);

    // ==================== OrbitControls 创建和配置 ====================
    
    /**
     * 创建 OrbitControls
     * 
     * OrbitControls 构造函数参数：
     *   - camera: 要控制的相机对象（PerspectiveCamera 或 OrthographicCamera）
     *   - canvas: DOM 元素，用于监听鼠标和触摸事件
     * 
     * OrbitControls 的工作原理：
     * - 相机围绕一个目标点（target）旋转
     * - 默认目标点是场景原点 (0, 0, 0)
     * - 通过鼠标/触摸操作控制相机的旋转、缩放和平移
     */
    const controls = new OrbitControls(camera, canvas);
    
    /**
     * OrbitControls 主要配置选项
     */
    
    // 1. 启用阻尼效果（使相机移动更平滑）
    // enableDamping: true - 启用阻尼，相机会逐渐减速，而不是立即停止
    // dampingFactor: 0.05 - 阻尼系数（0-1），值越大阻尼越强，移动越平滑
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    // 2. 旋转限制
    // enableRotate: true - 启用旋转功能（默认启用）
    // 鼠标左键拖拽或单指触摸移动可以旋转相机
    
    // 3. 缩放限制
    // enableZoom: true - 启用缩放功能（默认启用）
    // 鼠标滚轮或双指捏合可以缩放相机
    // minDistance: 2 - 最小缩放距离（相机与目标点的最小距离）
    // maxDistance: 20 - 最大缩放距离（相机与目标点的最大距离）
    controls.minDistance = 2;
    controls.maxDistance = 20;
    
    // 4. 平移限制
    // enablePan: true - 启用平移功能（默认启用）
    // 鼠标右键拖拽或双指平移可以移动目标点
    // panSpeed: 1.0 - 平移速度（默认 1.0）
    controls.panSpeed = 1.0;
    
    // 5. 垂直旋转限制（防止相机翻转）
    // minPolarAngle: 0 - 最小极角（弧度），0 表示可以从上方观察
    // maxPolarAngle: Math.PI - 最大极角（弧度），Math.PI 表示可以从下方观察
    // 设置为 Math.PI / 2 可以限制只能从上方观察
    controls.minPolarAngle = 0; // 允许从上方观察
    controls.maxPolarAngle = Math.PI; // 允许从下方观察
    
    // 6. 水平旋转限制
    // minAzimuthAngle: -Infinity - 最小方位角（弧度），-Infinity 表示无限制
    // maxAzimuthAngle: Infinity - 最大方位角（弧度），Infinity 表示无限制
    // 可以设置为特定角度来限制水平旋转范围
    controls.minAzimuthAngle = -Infinity; // 无限制
    controls.maxAzimuthAngle = Infinity; // 无限制
    
    // 7. 缩放速度
    // zoomSpeed: 1.0 - 缩放速度（默认 1.0），值越大缩放越快
    controls.zoomSpeed = 1.0;
    
    // 8. 旋转速度
    // rotateSpeed: 1.0 - 旋转速度（默认 1.0），值越大旋转越快
    controls.rotateSpeed = 1.0;
    
    // 9. 自动旋转（可选功能）
    // autoRotate: false - 是否自动旋转（默认 false）
    // autoRotateSpeed: 2.0 - 自动旋转速度（弧度/秒）
    // 启用后，相机会自动围绕目标点旋转
    controls.autoRotate = false;
    controls.autoRotateSpeed = 2.0;
    
    // 10. 目标点设置
    // target: Vector3 - 相机围绕旋转的目标点（默认 (0, 0, 0)）
    // 可以设置为场景中的任意点
    controls.target.set(0, 1, 0); // 设置目标点为场景中心（Y 轴上移 1 单位）
    
    // 11. 屏幕空间平移
    // screenSpacePanning: true - 屏幕空间平移（默认 true）
    // true: 平移方向与屏幕平行（更直观）
    // false: 平移方向与相机方向垂直（保持在同一平面上）
    controls.screenSpacePanning = true;
    
    // 12. 键盘控制
    // enableKeys: true - 启用键盘控制（默认启用）
    // 方向键可以平移相机
    controls.enableKeys = true;
    controls.keys = {
      LEFT: 'ArrowLeft',   // 左箭头键
      UP: 'ArrowUp',       // 上箭头键
      RIGHT: 'ArrowRight', // 右箭头键
      BOTTOM: 'ArrowDown'  // 下箭头键
    };
    
    // 13. 鼠标按钮配置
    // mouseButtons: 配置鼠标按钮的功能
    //   - LEFT: 旋转（默认）
    //   - MIDDLE: 缩放（默认）
    //   - RIGHT: 平移（默认）
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,    // 左键：旋转
      MIDDLE: THREE.MOUSE.DOLLY,   // 中键：缩放
      RIGHT: THREE.MOUSE.PAN       // 右键：平移
    };
    
    // 14. 触摸手势配置
    // touches: 配置触摸手势的功能
    //   - ONE: 旋转（默认）
    //   - TWO: 缩放和平移（默认）
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,  // 单指：旋转
      TWO: THREE.TOUCH.DOLLY_PAN // 双指：缩放和平移
    };

    // ==================== OrbitControls 事件监听 ====================
    
    /**
     * 监听 OrbitControls 的各种事件
     * 
     * OrbitControls 提供以下事件：
     * - change: 相机或目标点发生变化时触发（每帧都可能触发）
     * - start: 用户开始交互时触发（鼠标按下或触摸开始）
     * - end: 用户结束交互时触发（鼠标释放或触摸结束）
     */
    
    // change 事件：相机或目标点发生变化时触发
    // 这个事件在每帧更新时都会触发（如果相机位置或目标点发生变化）
    // 适合用于更新其他依赖于相机位置的逻辑
    controls.addEventListener('change', () => {
      // 可以在这里添加相机变化时的回调逻辑
      // 例如：更新 UI、记录相机状态等
    });
    
    // start 事件：用户开始交互时触发
    // 鼠标按下或触摸开始时触发
    controls.addEventListener('start', () => {
      // 可以在这里添加交互开始时的回调逻辑
      // 例如：显示提示信息、暂停自动旋转等
    });
    
    // end 事件：用户结束交互时触发
    // 鼠标释放或触摸结束时触发
    controls.addEventListener('end', () => {
      // 可以在这里添加交互结束时的回调逻辑
      // 例如：恢复自动旋转、保存相机状态等
    });

    // ==================== 信息显示面板 ====================
    
    // 创建控制信息显示面板
    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: #ffffff;
      padding: 15px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 12px;
      line-height: 1.8;
      max-width: 350px;
      pointer-events: none;
      z-index: 1000;
    `;
    document.body.appendChild(infoPanel);

    /**
     * 更新信息显示函数
     * 
     * 显示 OrbitControls 的当前状态和操作说明
     */
    const updateInfo = () => {
      // 获取相机位置
      const pos = camera.position;
      
      // 获取目标点位置
      const target = controls.target;
      
      // 计算相机与目标点的距离
      const distance = camera.position.distanceTo(controls.target);
      
      let infoHTML = '<div style="font-weight: bold; margin-bottom: 10px; font-size: 14px; color: #4ecdc4;">OrbitControls 控制说明</div>';
      
      infoHTML += '<div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #444;">';
      infoHTML += '<div style="color: #ffe66d; font-weight: bold;">交互操作：</div>';
      infoHTML += '<div>• 左键拖拽：旋转相机</div>';
      infoHTML += '<div>• 滚轮：缩放相机</div>';
      infoHTML += '<div>• 右键拖拽：平移目标点</div>';
      infoHTML += '<div>• 方向键：平移相机</div>';
      infoHTML += '</div>';
      
      infoHTML += '<div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #444;">';
      infoHTML += '<div style="color: #ffe66d; font-weight: bold;">当前状态：</div>';
      infoHTML += `<div>相机位置: (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})</div>`;
      infoHTML += `<div>目标点: (${target.x.toFixed(2)}, ${target.y.toFixed(2)}, ${target.z.toFixed(2)})</div>`;
      infoHTML += `<div>距离: ${distance.toFixed(2)}</div>`;
      infoHTML += '</div>';
      
      infoHTML += '<div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #444;">';
      infoHTML += '<div style="color: #ffe66d; font-weight: bold;">配置参数：</div>';
      infoHTML += `<div>阻尼: ${controls.enableDamping ? '启用' : '禁用'}</div>`;
      infoHTML += `<div>缩放范围: ${controls.minDistance} - ${controls.maxDistance}</div>`;
      infoHTML += `<div>旋转速度: ${controls.rotateSpeed}</div>`;
      infoHTML += `<div>缩放速度: ${controls.zoomSpeed}</div>`;
      infoHTML += `<div>自动旋转: ${controls.autoRotate ? '启用' : '禁用'}</div>`;
      infoHTML += '</div>';
      
      infoHTML += '<div style="font-size: 11px; color: #888;">提示：按 R 键重置相机位置</div>';
      
      infoPanel.innerHTML = infoHTML;
    };

    // 初始化信息显示
    updateInfo();

    // ==================== 键盘控制 ====================
    
    /**
     * 键盘事件处理函数
     * 
     * 添加额外的键盘控制功能
     * 
     * @param {KeyboardEvent} event - 键盘事件对象
     */
    const handleKeyPress = (event) => {
      const key = event.key.toLowerCase();
      
      if (key === 'r') {
        // 按 R 键重置相机位置和目标点
        // 恢复到初始状态
        camera.position.set(5, 5, 5);
        controls.target.set(0, 1, 0);
        controls.update(); // 立即更新控件状态
        updateInfo();
      } else if (key === 'a') {
        // 按 A 键切换自动旋转
        controls.autoRotate = !controls.autoRotate;
        updateInfo();
      } else if (key === 'd') {
        // 按 D 键切换阻尼效果
        controls.enableDamping = !controls.enableDamping;
        updateInfo();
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
      
      // 重要：如果启用了阻尼效果，必须在每帧调用 update()
      // update() 方法会更新相机的旋转和平移，应用阻尼效果
      // 如果不调用，阻尼效果不会生效
      if (controls.enableDamping) {
        controls.update();
      }
      
      // 可选：定期更新信息显示（每 10 帧更新一次，避免过于频繁）
      if (time % 100 < 16) { // 大约每 100ms 更新一次
        updateInfo();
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
      
      // 移除 OrbitControls 的事件监听器
      controls.removeEventListener('change', () => {});
      controls.removeEventListener('start', () => {});
      controls.removeEventListener('end', () => {});
      
      // 销毁 OrbitControls（释放内部事件监听器）
      controls.dispose();
      
      // 移除信息面板
      if (infoPanel && infoPanel.parentNode) {
        document.body.removeChild(infoPanel);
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

