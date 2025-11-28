import * as THREE from 'three';

/**
 * 透视投影相机 vs 正投影相机对比示例
 * 
 * 透视投影相机 (PerspectiveCamera):
 * - 模拟人眼视角，近大远小
 * - 参数：fov（视野角度）、aspect（宽高比）、near（近裁剪面）、far（远裁剪面）
 * - 适合：大多数3D场景、游戏、可视化
 * 
 * 正投影相机 (OrthographicCamera):
 * - 平行投影，无透视变形，远近物体大小相同
 * - 参数：left、right、top、bottom、near、far（定义视锥体边界）
 * - 适合：工程制图、2.5D游戏、UI元素、等距视图
 */
export const cameraComparison = {
  id: 'camera-comparison',
  title: '相机类型对比',
  description: '对比透视投影相机和正投影相机的视觉效果差异。',
  tags: ['基础', '相机', '概念'],
  docs: 'https://threejs.org/docs/index.html#api/zh/cameras/PerspectiveCamera',
  notes: [
    '透视相机：近大远小，符合人眼视觉',
    '正投影相机：平行投影，无透视变形',
    '按空格键切换相机类型',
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
    // 创建 WebGL 渲染器
    // WebGLRenderer 构造函数参数：
    //   - canvas: Canvas 元素，渲染器将在此元素上绘制
    //   - antialias: true - 启用抗锯齿，使边缘更平滑
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    
    // 设置像素比，匹配设备像素比以获得更清晰的渲染
    // setPixelRatio 参数：
    //   - window.devicePixelRatio ?? 1: 设备像素比，如果不存在则使用 1
    //     高 DPI 屏幕（如 Retina）的值为 2 或更高
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    
    // 启用阴影映射
    // enabled: true - 允许场景中的对象投射和接收阴影
    renderer.shadowMap.enabled = true;

    // 创建场景对象
    // Scene 是 Three.js 中所有 3D 对象的容器
    const scene = new THREE.Scene();
    
    // 设置场景背景颜色
    // Color 构造函数参数：
    //   - '#f8fafc': 十六进制颜色值（浅灰白色）
    scene.background = new THREE.Color('#f8fafc');

    // 创建透视投影相机（PerspectiveCamera）
    // PerspectiveCamera 构造函数参数：
    //   - 60: fov (field of view) - 视野角度（度），垂直方向的视野范围
    //   - 1: aspect - 宽高比，初始值设为 1，后续会根据容器尺寸更新
    //   - 0.1: near - 近裁剪面距离，相机能看到的最近距离
    //   - 100: far - 远裁剪面距离，相机能看到的最远距离
    const perspectiveCamera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    
    // 设置相机位置
    // position.set 参数：
    //   - 5: x 坐标（右侧为正）
    //   - 4: y 坐标（上方为正）
    //   - 6: z 坐标（前方为正）
    perspectiveCamera.position.set(5, 4, 6);
    
    // 设置相机朝向
    // lookAt 参数：
    //   - 0, 0, 0: 目标点的坐标（场景中心）
    perspectiveCamera.lookAt(0, 0, 0);

    // 创建正投影相机（OrthographicCamera）
    // 正投影相机使用平行投影，没有透视变形
    const size = 6; // 视锥体大小，定义相机可见区域的半宽和半高
    
    // OrthographicCamera 构造函数参数：
    //   - -size: left - 左边界（负值表示左侧）
    //   - size: right - 右边界（正值表示右侧）
    //   - size: top - 上边界（正值表示上方）
    //   - -size: bottom - 下边界（负值表示下方）
    //   - 0.1: near - 近裁剪面距离
    //   - 100: far - 远裁剪面距离
    const orthographicCamera = new THREE.OrthographicCamera(
      -size, size,  // left, right
      size, -size,  // top, bottom
      0.1, 100      // near, far
    );
    
    // 设置正投影相机位置（与透视相机相同，便于对比）
    // position.set 参数：
    //   - 5: x 坐标
    //   - 4: y 坐标
    //   - 6: z 坐标
    orthographicCamera.position.set(5, 4, 6);
    
    // 设置正投影相机朝向
    // lookAt 参数：
    //   - 0, 0, 0: 目标点坐标（场景中心）
    orthographicCamera.lookAt(0, 0, 0);

    // 当前使用的相机
    let currentCamera = perspectiveCamera;
    let isPerspective = true;

    // 创建场景内容：一排立方体，从近到远
    // 用于演示透视相机和正投影相机的视觉差异
    const cubes = []; // 存储所有立方体的数组，用于后续动画和清理
    
    // 立方体颜色数组（6 种不同颜色）
    // 颜色值使用十六进制格式：'#RRGGBB'
    const colors = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
    
    // 创建 6 个立方体
    for (let i = 0; i < 6; i++) {
      // 创建立方体几何体
      // BoxGeometry 构造函数参数：
      //   - 0.8: width - 宽度（X 轴方向）
      //   - 0.8: height - 高度（Y 轴方向）
      //   - 0.8: depth - 深度（Z 轴方向）
      const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      
      // 创建标准材质（支持物理光照）
      // MeshStandardMaterial 构造函数参数：
      //   - color: colors[i] - 材质颜色（十六进制字符串）
      //   - roughness: 0.4 - 粗糙度（0-1），值越大表面越粗糙，反射越模糊
      //   - metalness: 0.2 - 金属度（0-1），值越大越像金属，反射越强
      const material = new THREE.MeshStandardMaterial({
        color: colors[i],
        roughness: 0.4,
        metalness: 0.2,
      });
      
      // 创建网格对象（几何体 + 材质）
      const cube = new THREE.Mesh(geometry, material);
      
      // 设置立方体位置
      // position.set 参数：
      //   - i * 1.2 - 3: x 坐标，从 -3 到 4.2，水平排列
      //   - 0.4: y 坐标，稍微抬高以便观察
      //   - -i * 0.5: z 坐标，从 0 到 -2.5，沿 Z 轴逐渐远离相机
      cube.position.set(i * 1.2 - 3, 0.4, -i * 0.5);
      
      // 启用阴影投射
      // castShadow: true - 该对象会投射阴影到其他对象上
      cube.castShadow = true;
      
      // 将立方体添加到场景中
      scene.add(cube);
      
      // 将立方体添加到数组中，便于后续操作
      cubes.push(cube);
    }

    // 创建地面平面
    // PlaneGeometry 构造函数参数：
    //   - 10: width - 平面宽度（X 轴方向）
    //   - 10: height - 平面高度（Y 轴方向，在旋转后成为 Z 轴方向）
    const floorGeometry = new THREE.PlaneGeometry(10, 10);
    
    // 地面材质
    // MeshStandardMaterial 构造函数参数：
    //   - color: '#e2e8f0' - 浅灰蓝色
    //   - roughness: 0.8 - 较高的粗糙度，表面较粗糙
    //   - metalness: 0.1 - 低金属度，非金属材质
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.8,
      metalness: 0.1,
    });
    
    // 创建地面网格对象
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    
    // 旋转地面使其水平放置
    // rotation.x: -Math.PI / 2 - 绕 X 轴旋转 -90 度，使平面水平
    floor.rotation.x = -Math.PI / 2;
    
    // 设置地面位置
    // position.y: 0 - Y 坐标为 0，位于场景底部
    floor.position.y = 0;
    
    // 启用阴影接收
    // receiveShadow: true - 该对象可以接收其他对象投射的阴影
    floor.receiveShadow = true;
    
    // 将地面添加到场景
    scene.add(floor);

    // 创建网格辅助线（帮助理解空间布局）
    // GridHelper 构造函数参数：
    //   - 10: size - 网格大小（10x10 单位）
    //   - 10: divisions - 网格分割数（10x10 个格子）
    //   - '#cbd5e1': colorCenterLine - 中心线颜色（浅灰蓝色）
    //   - '#e2e8f0': colorGrid - 网格线颜色（更浅的灰蓝色）
    const gridHelper = new THREE.GridHelper(10, 10, '#cbd5e1', '#e2e8f0');
    
    // 将网格稍微抬高，避免与地面重叠
    // position.y: 0.01 - 稍微抬高 0.01 单位
    gridHelper.position.y = 0.01;
    
    // 将网格添加到场景
    scene.add(gridHelper);

    // 创建环境光（提供整体基础照明）
    // AmbientLight 构造函数参数：
    //   - '#ffffff': color - 光源颜色（白色）
    //   - 0.5: intensity - 光照强度（0-1），值越大越亮
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.5);
    scene.add(ambientLight);

    // 创建方向光（模拟太阳光，产生阴影）
    // DirectionalLight 构造函数参数：
    //   - '#ffffff': color - 光源颜色（白色）
    //   - 0.8: intensity - 光照强度（0-1）
    const directionalLight = new THREE.DirectionalLight('#ffffff', 0.8);
    
    // 设置方向光位置
    // position.set 参数：
    //   - 3: x 坐标（右侧）
    //   - 5: y 坐标（上方）
    //   - 3: z 坐标（前方）
    directionalLight.position.set(3, 5, 3);
    
    // 启用阴影投射
    // castShadow: true - 该光源会投射阴影
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // 创建相机类型信息显示标签（使用 DOM 元素叠加在 Canvas 上）
    // createElement 参数：
    //   - 'div': 元素类型
    const cameraInfo = document.createElement('div');
    
    // 设置标签样式
    // cssText: 一次性设置多个 CSS 属性
    //   - position: absolute - 绝对定位
    //   - top: 20px - 距离顶部 20 像素
    //   - left: 20px - 距离左侧 20 像素
    //   - color: #0f172a - 文字颜色（深色）
    //   - font-family: monospace - 等宽字体
    //   - background: rgba(255,255,255,0.9) - 半透明白色背景
    //   - padding: 10px 15px - 内边距（上下 10px，左右 15px）
    //   - border-radius: 5px - 圆角半径
    //   - pointer-events: none - 不响应鼠标事件，允许点击穿透
    //   - z-index: 1000 - 层级，确保显示在 Canvas 上方
    //   - border: 1px solid rgba(148, 163, 184, 0.3) - 边框（浅灰色，30% 不透明度）
    cameraInfo.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      color: #0f172a;
      font-family: monospace;
      background: rgba(255,255,255,0.9);
      padding: 10px 15px;
      border-radius: 5px;
      pointer-events: none;
      z-index: 1000;
      border: 1px solid rgba(148, 163, 184, 0.3);
    `;
    
    // 将标签添加到页面 body
    document.body.appendChild(cameraInfo);

    /**
     * 更新相机信息显示
     * 
     * 根据当前相机类型更新标签内容
     */
    const updateCameraInfo = () => {
      // 设置标签的 HTML 内容
      // innerHTML: 设置元素的 HTML 内容
      //   - 第一行：显示当前相机类型（粗体）
      //   - 第二行：显示操作提示（小字，灰色）
      cameraInfo.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 5px;">
          ${isPerspective ? '透视投影相机' : '正投影相机'}
        </div>
        <div style="font-size: 12px; color: #64748b;">
          按空格键切换 | 注意观察立方体大小的变化
        </div>
      `;
    };
    
    // 初始化显示
    updateCameraInfo();

    /**
     * 切换相机类型
     * 
     * 在透视投影相机和正投影相机之间切换
     */
    const switchCamera = () => {
      // 切换透视/正投影标志
      isPerspective = !isPerspective;
      
      // 根据标志选择对应的相机
      currentCamera = isPerspective ? perspectiveCamera : orthographicCamera;
      
      // 更新信息显示
      updateCameraInfo();
    };

    /**
     * 键盘事件处理函数
     * 
     * @param {KeyboardEvent} event - 键盘事件对象
     */
    const handleKeyPress = (event) => {
      // 检查是否按下空格键
      // event.code: 按键的物理键码，'Space' 表示空格键
      if (event.code === 'Space') {
        // 阻止默认行为（防止页面滚动）
        event.preventDefault();
        
        // 切换相机
        switchCamera();
      }
    };
    
    // 添加键盘事件监听器
    // addEventListener 参数：
    //   - 'keydown': 事件类型（按键按下时触发）
    //   - handleKeyPress: 事件处理函数
    window.addEventListener('keydown', handleKeyPress);

    /**
     * 响应式调整函数
     * 
     * 当窗口大小改变时，更新渲染器尺寸和相机参数
     */
    const resize = () => {
      // 获取容器当前尺寸
      // getSize() 返回: {width: number, height: number}
      const { width, height } = getSize();
      
      // 更新渲染器尺寸
      // setSize 参数：
      //   - width: 渲染宽度（像素）
      //   - height: 渲染高度（像素）
      //   - false: updateStyle - 不更新 Canvas 元素的 CSS 样式（只更新内部渲染尺寸）
      renderer.setSize(width, height, false);
      
      // 计算宽高比
      // aspect: 宽度除以高度，用于调整相机视野
      const aspect = width / height;
      
      // 更新透视相机的宽高比
      // aspect: 必须与渲染区域的宽高比匹配，否则图像会变形
      perspectiveCamera.aspect = aspect;
      
      // 更新透视相机的投影矩阵
      // updateProjectionMatrix: 在修改相机参数后必须调用，重新计算投影矩阵
      perspectiveCamera.updateProjectionMatrix();
      
      // 更新正投影相机的视锥体边界
      const size = 6; // 视锥体大小
      
      // 根据宽高比调整左右边界，保持视野比例
      // left: -size * aspect - 左边界（负值）
      // right: size * aspect - 右边界（正值）
      orthographicCamera.left = -size * aspect;
      orthographicCamera.right = size * aspect;
      
      // 上下边界保持不变
      // top: size - 上边界（正值）
      // bottom: -size - 下边界（负值）
      orthographicCamera.top = size;
      orthographicCamera.bottom = -size;
      
      // 更新正投影相机的投影矩阵
      orthographicCamera.updateProjectionMatrix();
    };

    // 初始化时执行一次调整
    resize();
    
    // 添加窗口大小改变事件监听器
    // addEventListener 参数：
    //   - 'resize': 事件类型（窗口大小改变时触发）
    //   - resize: 事件处理函数
    window.addEventListener('resize', resize);

    // 动画循环
    let frameId = null; // 存储动画帧 ID，用于取消动画
    
    /**
     * 动画循环函数
     * 
     * @param {number} time - 当前时间戳（毫秒），由 requestAnimationFrame 提供
     */
    const animate = (time) => {
      // 请求下一帧动画
      // requestAnimationFrame 参数：
      //   - animate: 回调函数，在下一帧时调用
      // 返回值：动画帧 ID，可用于取消动画
      frameId = requestAnimationFrame(animate);
      
      // 旋转立方体以便观察
      // forEach 遍历所有立方体
      //   - cube: 当前立方体对象
      //   - index: 立方体在数组中的索引（0-5）
      cubes.forEach((cube, index) => {
        // 设置立方体的 Y 轴旋转角度
        // rotation.y: 绕 Y 轴的旋转角度（弧度）
        // time * 0.0005: 将毫秒转换为秒，并乘以速度系数
        // (index + 1): 每个立方体旋转速度不同，产生层次感
        cube.rotation.y = time * 0.0005 * (index + 1);
      });
      
      // 渲染场景
      // render 参数：
      //   - scene: 要渲染的场景对象
      //   - currentCamera: 当前使用的相机（透视或正投影）
      renderer.render(scene, currentCamera);
    };

    // 启动动画循环
    // animate(0): 传入初始时间 0
    animate(0);

    /**
     * 清理函数
     * 
     * 在组件卸载时调用，释放所有资源
     * @returns {void}
     */
    return () => {
      // 取消动画循环
      // cancelAnimationFrame 参数：
      //   - frameId: 要取消的动画帧 ID
      cancelAnimationFrame(frameId);
      
      // 移除窗口大小改变事件监听器
      // removeEventListener 参数：
      //   - 'resize': 事件类型
      //   - resize: 事件处理函数（必须与添加时相同）
      window.removeEventListener('resize', resize);
      
      // 移除键盘事件监听器
      window.removeEventListener('keydown', handleKeyPress);
      
      // 移除相机信息标签
      document.body.removeChild(cameraInfo);
      
      // 释放所有立方体的几何体和材质
      cubes.forEach(cube => {
        // dispose: 释放几何体占用的 GPU 内存
        cube.geometry.dispose();
        // dispose: 释放材质占用的 GPU 内存
        cube.material.dispose();
      });
      
      // 释放地面几何体和材质
      floorGeometry.dispose();
      floorMaterial.dispose();
      
      // 释放渲染器资源
      renderer.dispose();
    };
  },
};

