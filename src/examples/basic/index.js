/**
 * 立体机柜示例
 * 
 * 使用基本几何体（Box、Plane、Cylinder 等）搭建一个数据中心机柜模型。
 * 演示了：
 * - 复合几何体组合创建复杂模型
 * - 多种材质的使用（金属、玻璃、发光等）
 * - 多光源照明系统
 * - 自定义动画效果
 * - 资源管理和清理
 */
import * as THREE from 'three';

/**
 * 立体机柜示例配置对象
 */
export const index = {
  id: 'rack-cabinet', // 示例唯一标识符
  title: '立体机柜', // 示例标题
  description: '使用基本几何体搭建一台数据中心机柜，包含机架、设备与指示灯。', // 示例描述
  tags: ['模型', '材质', '灯光'], // 示例标签
  docs: 'https://threejs.org/docs/index.html#manual/zh/introduction/Creating-a-scene', // 文档链接
  notes: [ // 学习要点
    '演示复合几何体搭建复杂物体',
    '包含自定义动画与响应式渲染'
  ],
  /**
   * 场景初始化函数
   * 
   * @param {Object} params - 初始化参数对象
   * @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素
   * @param {Function} params.getSize - 获取容器尺寸的函数
   *   @returns {{width: number, height: number}} 返回容器的宽度和高度（像素）
   * @returns {Function} 返回清理函数，用于释放资源
   */
  setup: ({ canvas, getSize }) => {
    // 创建 WebGL 渲染器
    // WebGLRenderer 构造函数参数：
    //   - canvas: Canvas 元素
    //   - antialias: true - 启用抗锯齿
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    
    // 设置输出颜色空间为 sRGB
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    // 设置像素比
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    
    // 启用阴影映射
    renderer.shadowMap.enabled = true;

    // 创建场景对象
    const scene = new THREE.Scene();
    
    // 设置场景背景颜色
    scene.background = new THREE.Color('#f8fafc');

    // 创建透视投影相机
    // PerspectiveCamera 构造函数参数：
    //   - 55: fov - 视野角度（度）
    //   - 1: aspect - 宽高比（初始值）
    //   - 0.1: near - 近裁剪面距离
    //   - 100: far - 远裁剪面距离
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    
    // 设置相机位置（从斜上方观察机柜）
    // position.set 参数：
    //   - 4.5: x 坐标（右侧）
    //   - 3.2: y 坐标（上方）
    //   - 6.5: z 坐标（前方）
    camera.position.set(4.5, 3.2, 6.5);
    
    // 设置相机朝向（机柜中心）
    // lookAt 参数：
    //   - 0: x 坐标
    //   - 1.2: y 坐标（机柜中心高度）
    //   - 0: z 坐标
    camera.lookAt(0, 1.2, 0);

    // 资源管理数组：用于在清理时释放所有几何体和材质
    const geometries = []; // 存储所有几何体
    const materials = [];  // 存储所有材质
    
    /**
     * 注册几何体函数
     * 
     * 将几何体添加到管理数组中，便于后续统一清理
     * 
     * @param {THREE.BufferGeometry} geometry - 要注册的几何体对象
     * @returns {THREE.BufferGeometry} 返回传入的几何体对象（便于链式调用）
     */
    const registerGeometry = (geometry) => {
      geometries.push(geometry);
      return geometry;
    };
    
    /**
     * 注册材质函数
     * 
     * 将材质添加到管理数组中，便于后续统一清理
     * 
     * @param {THREE.Material} material - 要注册的材质对象
     * @returns {THREE.Material} 返回传入的材质对象（便于链式调用）
     */
    const registerMaterial = (material) => {
      materials.push(material);
      return material;
    };

    /**
     * 添加地面函数
     * 
     * 创建地面平面和网格辅助线
     */
    const addFloor = () => {
      // 创建地面平面
      // PlaneGeometry 构造函数参数：
      //   - 20: width - 宽度
      //   - 20: height - 高度
      const floor = new THREE.Mesh(
        registerGeometry(new THREE.PlaneGeometry(20, 20)),
        registerMaterial(
          // MeshStandardMaterial 构造函数参数：
          //   - color: '#e2e8f0' - 浅灰蓝色
          //   - roughness: 0.75 - 较高的粗糙度
          //   - metalness: 0.15 - 低金属度
          new THREE.MeshStandardMaterial({
            color: '#e2e8f0',
            roughness: 0.75,
            metalness: 0.15,
          })
        )
      );
      
      // 旋转地面使其水平
      // rotation.x: -Math.PI / 2 - 绕 X 轴旋转 -90 度
      floor.rotation.x = -Math.PI / 2;
      
      // 启用阴影接收
      floor.receiveShadow = true;
      scene.add(floor);

      // 创建网格辅助线
      // GridHelper 构造函数参数：
      //   - 20: size - 网格大小
      //   - 20: divisions - 分割数
      //   - '#cbd5e1': colorCenterLine - 中心线颜色
      //   - '#e2e8f0': colorGrid - 网格线颜色
      const grid = new THREE.GridHelper(20, 20, '#cbd5e1', '#e2e8f0');
      
      // 稍微抬高网格，避免与地面重叠
      grid.position.y = 0.001;
      scene.add(grid);
    };

    /**
     * 创建机柜函数
     * 
     * 使用基本几何体组合创建一个完整的机柜模型
     * 
     * @returns {THREE.Group} 返回包含所有机柜部件的组对象
     */
    const createRack = () => {
      // 创建机柜组对象（用于统一管理所有部件）
      const rack = new THREE.Group();
      
      // 设置机柜位置（Y 轴向上偏移）
      // position.y: 1.2 - 机柜底部距离地面 1.2 单位
      rack.position.y = 1.2;

      // 创建立柱几何体（机柜四角的垂直支撑）
      // BoxGeometry 构造函数参数：
      //   - 0.12: width - 宽度（X 轴）
      //   - 2.4: height - 高度（Y 轴）
      //   - 0.12: depth - 深度（Z 轴）
      const postGeometry = registerGeometry(new THREE.BoxGeometry(0.12, 2.4, 0.12));
      
      // 创建横梁几何体（机柜前后的水平支撑）
      // BoxGeometry 构造函数参数：
      //   - 1.3: width - 宽度
      //   - 0.08: height - 高度（较薄）
      //   - 0.12: depth - 深度
      const beamGeometry = registerGeometry(new THREE.BoxGeometry(1.3, 0.08, 0.12));
      
      // 创建框架材质（金属材质）
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#cbd5e1' - 浅灰蓝色
      //   - metalness: 0.85 - 高金属度，金属材质
      //   - roughness: 0.18 - 低粗糙度，表面光滑
      const frameMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#cbd5e1',
          metalness: 0.85,
          roughness: 0.18,
        })
      );

      // 定义四个立柱的位置（机柜四角）
      // 每个数组元素为 [x, y, z] 坐标
      const postPositions = [
        [-0.65, 0, -0.45], // 左前角
        [0.65, 0, -0.45],  // 右前角
        [-0.65, 0, 0.45],  // 左后角
        [0.65, 0, 0.45],   // 右后角
      ];
      
      // 创建四个立柱
      postPositions.forEach(([x, y, z]) => {
        const post = new THREE.Mesh(postGeometry, frameMaterial);
        // 设置立柱位置
        post.position.set(x, y, z);
        // 启用阴影投射
        post.castShadow = true;
        rack.add(post);
      });

      // 定义横梁的高度位置（三个水平层）
      const beamHeights = [-1.1, 0, 1.1]; // 底部、中部、顶部
      
      // 创建横梁（前后各一根）
      beamHeights.forEach((h) => {
        // 前横梁
        const frontBeam = new THREE.Mesh(beamGeometry, frameMaterial);
        // position.set 参数：
        //   - 0: x 坐标（中心）
        //   - h: y 坐标（高度）
        //   - -0.45: z 坐标（前侧）
        frontBeam.position.set(0, h, -0.45);
        frontBeam.castShadow = true;
        rack.add(frontBeam);

        // 后横梁（克隆前横梁，只改变 Z 坐标）
        const backBeam = frontBeam.clone();
        backBeam.position.z = 0.45; // 后侧位置
        rack.add(backBeam);
      });

      // 创建层板几何体（设备放置的架子）
      // BoxGeometry 构造函数参数：
      //   - 1.3: width - 宽度
      //   - 0.05: height - 高度（很薄）
      //   - 0.9: depth - 深度
      const shelfGeometry = registerGeometry(new THREE.BoxGeometry(1.3, 0.05, 0.9));
      
      // 层板材质
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#f1f5f9' - 浅灰白色
      //   - metalness: 0.25 - 中等金属度
      //   - roughness: 0.4 - 中等粗糙度
      const shelfMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#f1f5f9',
          metalness: 0.25,
          roughness: 0.4,
        })
      );

      // 创建 5 层层板
      for (let i = 0; i < 5; i += 1) {
        const shelf = new THREE.Mesh(shelfGeometry, shelfMaterial);
        // 设置层板高度（从下往上排列）
        // position.y: -1 + i * 0.5 - 从 -1 开始，每层间隔 0.5
        shelf.position.y = -1 + i * 0.5;
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        rack.add(shelf);
      }

      // 创建设备单元几何体（机柜中的设备）
      // BoxGeometry 构造函数参数：
      //   - 1.15: width - 宽度（略小于层板）
      //   - 0.28: height - 高度（一个标准机架单元的高度）
      //   - 0.8: depth - 深度
      const unitGeometry = registerGeometry(new THREE.BoxGeometry(1.15, 0.28, 0.8));
      
      // 设备单元材质
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#f8fafc' - 浅灰白色
      //   - metalness: 0.35 - 中等金属度
      //   - roughness: 0.35 - 中等粗糙度
      const unitMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#f8fafc',
          metalness: 0.35,
          roughness: 0.35,
        })
      );

      // 创建指示灯材质（发光材质，不受光照影响）
      // MeshBasicMaterial 构造函数参数：
      //   - color: '#0ea5e9' - 天蓝色（发光颜色）
      const indicatorMaterial = registerMaterial(
        new THREE.MeshBasicMaterial({ color: '#0ea5e9' })
      );
      
      // 创建指示灯几何体（小圆柱体）
      // CylinderGeometry 构造函数参数：
      //   - 0.02: radiusTop - 顶部半径
      //   - 0.02: radiusBottom - 底部半径（相同，形成圆柱）
      //   - 0.01: height - 高度（很薄）
      //   - 16: radialSegments - 径向分段数（圆形平滑度）
      const indicatorGeometry = registerGeometry(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 16));

      /**
       * 添加设备函数
       * 
       * 在指定层添加一个设备单元和指示灯
       * 
       * @param {number} level - 设备所在的层数（0-3）
       * @param {string} color - 设备颜色（十六进制字符串）
       */
      const addEquipment = (level, color) => {
        // 创建设备单元
        // unitMaterial.clone(): 克隆基础材质
        // setValues: 设置材质属性
        //   - color: 设备颜色
        const unit = new THREE.Mesh(
          unitGeometry,
          registerMaterial(
            unitMaterial.clone().setValues({
              color,
            })
          )
        );
        
        // 设置设备位置
        // position.y: -0.95 + level * 0.5 - 根据层数计算 Y 坐标
        // position.z: 0 - Z 坐标（机柜中心）
        unit.position.y = -0.95 + level * 0.5;
        unit.position.z = 0;
        unit.castShadow = true;
        rack.add(unit);

        // 创建指示灯组（包含 4 个指示灯）
        const indicators = new THREE.Group();
        
        // 创建 4 个指示灯（水平排列）
        for (let i = 0; i < 4; i += 1) {
          const dot = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
          
          // 旋转指示灯使其水平（圆柱体原本是垂直的）
          // rotation.x: Math.PI / 2 - 绕 X 轴旋转 90 度
          dot.rotation.x = Math.PI / 2;
          
          // 设置指示灯位置
          // position.set 参数：
          //   - -0.5 + i * 0.3: x 坐标（从 -0.5 开始，间隔 0.3）
          //   - unit.position.y + 0.08: y 坐标（设备上方）
          //   - 0.41: z 坐标（设备前表面）
          dot.position.set(-0.5 + i * 0.3, unit.position.y + 0.08, 0.41);
          indicators.add(dot);
        }
        rack.add(indicators);
      };

      // 添加 4 个不同颜色的设备（从下往上）
      // addEquipment 参数：
      //   - 第一个参数: level - 层数（0-3）
      //   - 第二个参数: color - 设备颜色（十六进制）
      addEquipment(0, '#1d4ed8'); // 第 0 层，蓝色
      addEquipment(1, '#0ea5e9'); // 第 1 层，天蓝色
      addEquipment(2, '#22d3ee'); // 第 2 层，青色
      addEquipment(3, '#a855f7'); // 第 3 层，紫色

      // 创建机柜门几何体（透明玻璃门）
      // PlaneGeometry 构造函数参数：
      //   - 1.35: width - 宽度（略大于机柜）
      //   - 2.2: height - 高度（机柜高度）
      const doorGeometry = registerGeometry(new THREE.PlaneGeometry(1.35, 2.2));
      
      // 创建玻璃门材质（物理材质，支持透射）
      // MeshPhysicalMaterial 构造函数参数：
      //   - color: '#e0f2fe' - 浅蓝色
      //   - transparent: true - 启用透明度
      //   - opacity: 0.3 - 不透明度（30%，70% 透明）
      //   - roughness: 0 - 完全光滑（镜面反射）
      //   - thickness: 0.2 - 材质厚度（影响透射效果）
      //   - transmission: 0.95 - 透射率（95%，几乎完全透明）
      const doorMaterial = registerMaterial(
        new THREE.MeshPhysicalMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.3,
          roughness: 0,
          thickness: 0.2,
          transmission: 0.95,
        })
      );
      
      // 创建门网格对象
      const door = new THREE.Mesh(doorGeometry, doorMaterial);
      
      // 设置门位置（机柜前侧）
      // position.set 参数：
      //   - 0: x 坐标（中心）
      //   - 0.2: y 坐标（稍微上移）
      //   - 0.55: z 坐标（前侧表面）
      door.position.set(0, 0.2, 0.55);
      rack.add(door);

      // 创建门边框线（使用边缘几何体）
      // EdgesGeometry 构造函数参数：
      //   - doorGeometry: 源几何体，提取其边缘
      // LineSegments 构造函数参数：
      //   - geometry: 边缘几何体
      //   - material: 线材质
      //     LineBasicMaterial 构造函数参数：
      //       - color: '#0ea5e9' - 天蓝色
      const doorEdges = new THREE.LineSegments(
        registerGeometry(new THREE.EdgesGeometry(doorGeometry)),
        registerMaterial(new THREE.LineBasicMaterial({ color: '#0ea5e9' }))
      );
      
      // 边框位置与门相同
      // position.copy: 复制门的位置
      doorEdges.position.copy(door.position);
      rack.add(doorEdges);

      return rack; // 返回完整的机柜组
    };

    // 添加地面
    addFloor();

    // 创建机柜集群组（包含所有机柜）
    const rackCluster = new THREE.Group();
    scene.add(rackCluster);

    // 定义机柜在 Z 轴上的位置（4 个位置，形成一行）
    const rowZPositions = [-4.5, -1.5, 1.5, 4.5];
    
    /**
     * 创建一行机柜函数
     * 
     * 在指定 X 坐标创建一行机柜（4 个）
     * 
     * @param {number} x - 机柜行的 X 坐标
     * @returns {Array<THREE.Group>} 返回创建的机柜数组
     */
    const createRow = (x) => {
      const racks = []; // 存储该行的所有机柜
      
      // 在 Z 轴的 4 个位置创建机柜
      rowZPositions.forEach((z, index) => {
        // 创建机柜
        const rack = createRack();
        
        // 设置机柜位置
        // position.set 参数：
        //   - x: X 坐标（行的位置）
        //   - 0: Y 坐标（地面）
        //   - z: Z 坐标（行内的位置）
        rack.position.set(x, 0, z);
        rackCluster.add(rack);
        racks.push(rack);

        // 给每个机柜添加淡淡的地面高光来增强纵深感
        // CylinderGeometry 构造函数参数：
        //   - 0.6: radiusTop - 顶部半径
        //   - 0.6: radiusBottom - 底部半径（相同，形成圆柱）
        //   - 0.02: height - 高度（很薄）
        //   - 32: radialSegments - 径向分段数
        const glow = new THREE.Mesh(
          registerGeometry(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 32)),
          registerMaterial(
            // MeshStandardMaterial 构造函数参数：
            //   - color: '#0ea5e9' - 天蓝色
            //   - opacity: 0.25 - 不透明度（25%，75% 透明）
            //   - transparent: true - 启用透明度
            //   - metalness: 0 - 非金属
            //   - roughness: 0.8 - 高粗糙度
            new THREE.MeshStandardMaterial({
            color: '#0ea5e9',
            opacity: 0.25,
              transparent: true,
              metalness: 0,
              roughness: 0.8,
            })
          )
        );
        
        // 旋转高光使其水平（圆柱体原本是垂直的）
        glow.rotation.x = Math.PI / 2;
        
        // 设置高光位置（机柜底部，稍微抬高）
        glow.position.set(x, 0.01, z);
        
        // 禁用阴影接收（高光不需要接收阴影）
        glow.receiveShadow = false;
        rackCluster.add(glow);
      });
      return racks;
    };

    // 创建两行机柜（左右各一行）
    // createRow 参数：
    //   - -1.8: 左侧行的 X 坐标
    //   - 1.8: 右侧行的 X 坐标
    createRow(-1.8);
    createRow(1.8);

    // 创建环境光（提供整体基础照明）
    // AmbientLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.8: intensity - 光照强度（较高）
    const ambient = new THREE.AmbientLight('#ffffff', 0.8);
    scene.add(ambient);

    // 创建主光源（聚光灯，模拟顶部照明）
    // SpotLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 1.6: intensity - 光照强度
    //   - 18: distance - 光照距离
    //   - Math.PI / 6: angle - 光照角度（约 30 度）
    //   - 0.4: penumbra - 半影（边缘柔和度）
    //   - 1: decay - 衰减系数
    const keyLight = new THREE.SpotLight('#ffffff', 1.6, 18, Math.PI / 6, 0.4, 1);
    
    // 设置主光源位置
    keyLight.position.set(4, 6, 4);
    
    // 创建主光源目标对象（聚光灯需要目标点）
    const keyTarget = new THREE.Object3D();
    keyTarget.position.set(0, 1.2, 0); // 目标点位于机柜中心
    scene.add(keyTarget);
    
    // 将目标对象分配给聚光灯
    keyLight.target = keyTarget;
    
    // 启用阴影投射
    keyLight.castShadow = true;
    scene.add(keyLight);

    // 创建补光灯（点光源，从上方补充照明）
    // PointLight 构造函数参数：
    //   - '#0ea5e9': color - 天蓝色
    //   - 1.5: intensity - 光照强度
    //   - 24: distance - 光照距离
    const fillLight = new THREE.PointLight('#0ea5e9', 1.5, 24);
    
    // 设置补光灯位置
    fillLight.position.set(0, 2.8, 2);
    scene.add(fillLight);

    // 创建过道灯（每行机柜之间一个点光源）
    // map 函数：为每个 Z 位置创建一个点光源
    const aisleLights = rowZPositions.map((z) => {
      // PointLight 构造函数参数：
      //   - '#38bdf8': color - 浅蓝色
      //   - 1.1: intensity - 光照强度
      //   - 8: distance - 光照距离（较短）
      const light = new THREE.PointLight('#38bdf8', 1.1, 8);
      
      // 设置过道灯位置（机柜之间的过道）
      light.position.set(0, 1.6, z);
      scene.add(light);
      return light;
    });

    // 创建边缘光（点光源，从后方照射，增强轮廓）
    // PointLight 构造函数参数：
    //   - '#a855f7': color - 紫色
    //   - 1.4: intensity - 光照强度
    //   - 9: distance - 光照距离
    const rimLight = new THREE.PointLight('#a855f7', 1.4, 9);
    
    // 设置边缘光位置（后方上方）
    rimLight.position.set(0, 3, -3);
    scene.add(rimLight);

    // 动画循环
    let frameId = null;
    
    /**
     * 动画循环函数
     * 
     * @param {number} time - 当前时间戳（毫秒）
     */
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);
      
      // 计算时间因子（将毫秒转换为合适的值）
      const t = time * 0.0004;
      
      // 机柜集群缓慢旋转（左右摆动）
      // Math.sin(t) * 0.15: 正弦波动画，幅度为 0.15 弧度（约 8.6 度）
      rackCluster.rotation.y = Math.sin(t) * 0.15;
      
      // 补光灯强度波动（呼吸灯效果）
      // Math.sin(time * 0.004): 正弦波动画，频率为 0.004
      // 结果：强度在 1.1 附近波动，幅度为 0.45
      fillLight.intensity = 1.1 + Math.sin(time * 0.004) * 0.45;
      
      // 过道灯强度波动（每个灯有不同的相位）
      aisleLights.forEach((light, idx) => {
        // Math.sin(time * 0.002 + idx): 每个灯有不同的相位偏移
        // 结果：强度在 0.9 附近波动，幅度为 0.4
        light.intensity = 0.9 + Math.sin(time * 0.002 + idx) * 0.4;
      });
      
      // 渲染场景
      renderer.render(scene, camera);
    };

    /**
     * 响应式调整函数
     */
    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();
    window.addEventListener('resize', resize);
    animate(0);

    /**
     * 清理函数
     * 
     * 释放所有资源
     * @returns {void}
     */
    return () => {
      // 取消动画循环
      cancelAnimationFrame(frameId);
      
      // 移除事件监听器
      window.removeEventListener('resize', resize);
      
      // 释放所有几何体资源
      // forEach 遍历数组，调用每个几何体的 dispose 方法
      // geometry?.dispose(): 使用可选链，安全调用 dispose
      geometries.forEach((geometry) => geometry?.dispose());
      
      // 释放所有材质资源
      materials.forEach((material) => material?.dispose());
      
      // 释放渲染器资源
      renderer?.dispose();
    };
  },
};