/**
 * 3D 看房示例（类似贝壳找房）
 * 
 * 模拟房产平台的 3D 看房功能，展示一个完整的房间场景。
 * 演示了：
 * - 房间结构建模（墙壁、地板、天花板、门窗）
 * - 家具模型创建（床、桌子、椅子、柜子等）
 * - 室内光照系统（环境光、方向光、点光源）
 * - 相机控制（可调整视角观察房间）
 * - 材质和纹理的使用
 * - 场景优化和性能考虑
 */
import * as THREE from 'three';

/**
 * 3D 看房示例配置对象
 */
export const houseViewing = {
  id: 'house-viewing', // 示例唯一标识符
  title: '3D 看房', // 示例标题
  description: '模拟房产平台的 3D 看房功能，展示完整的房间场景和家具布置。', // 示例描述
  tags: ['模型', '场景', '光照', '应用'], // 示例标签
  docs: 'https://threejs.org/docs/index.html#manual/zh/introduction/Creating-a-scene', // 文档链接
  notes: [ // 学习要点
    '演示如何构建完整的室内场景',
    '展示家具模型的组合和布局',
    '室内光照的合理配置',
    '场景优化和资源管理'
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
    //   - window.devicePixelRatio ?? 1: 设备像素比，高 DPI 屏幕（如 Retina）的值为 2 或更高
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    
    // 设置输出颜色空间为 sRGB，更符合显示器显示
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    // 启用阴影映射，允许场景中的对象投射和接收阴影
    renderer.shadowMap.enabled = true;
    
    // 设置阴影映射类型为 PCFSoft（软阴影，边缘更柔和）
    // ShadowMapType 可选值：
    //   - THREE.BasicShadowMap: 基本阴影（性能最好，但边缘较硬）
    //   - THREE.PCFShadowMap: PCF 阴影（边缘较柔和）
    //   - THREE.PCFSoftShadowMap: 软 PCF 阴影（边缘最柔和，性能稍差）
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // ==================== 场景设置 ====================
    
    // 创建场景对象
    // Scene 是 Three.js 中所有 3D 对象的容器
    const scene = new THREE.Scene();
    
    // 设置场景背景颜色（浅色，模拟室内环境）
    // Color 构造函数参数：
    //   - '#f0f4f8': 浅灰蓝色，模拟室内光线
    scene.background = new THREE.Color('#f0f4f8');

    // ==================== 相机设置 ====================
    
    // 创建透视投影相机
    // PerspectiveCamera 构造函数参数：
    //   - 60: fov (field of view) - 视野角度（度），垂直方向的视野范围
    //   - 1: aspect - 宽高比，初始值设为 1，后续会根据容器尺寸更新
    //   - 0.1: near - 近裁剪面距离，相机能看到的最近距离
    //   - 100: far - 远裁剪面距离，相机能看到的最远距离
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    
    // 设置相机初始位置（房间内部，从门口看向房间）
    // position.set 参数：
    //   - 0: x 坐标（房间中心）
    //   - 1.6: y 坐标（人眼高度，约 1.6 米）
    //   - 5: z 坐标（房间后方，从门口看向房间）
    camera.position.set(0, 1.6, 5);
    
    // 设置相机朝向（看向房间中心）
    // lookAt 参数：
    //   - 0: x 坐标（房间中心）
    //   - 1.2: y 坐标（视线高度，略低于相机）
    //   - 0: z 坐标（房间中心）
    camera.lookAt(0, 1.2, 0);

    // ==================== 资源管理 ====================
    
    // 资源管理数组：用于在清理时释放所有几何体和材质
    const geometries = []; // 存储所有几何体
    const materials = [];  // 存储所有材质
    const meshes = [];     // 存储所有网格对象
    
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
     * 注册网格函数
     * 
     * 将网格对象添加到管理数组中，便于后续统一清理
     * 
     * @param {THREE.Mesh} mesh - 要注册的网格对象
     * @returns {THREE.Mesh} 返回传入的网格对象（便于链式调用）
     */
    const registerMesh = (mesh) => {
      meshes.push(mesh);
      return mesh;
    };

    // ==================== 房间结构 ====================
    
    /**
     * 创建房间结构函数
     * 
     * 创建房间的基本结构：地板、天花板和四面墙壁
     */
    const createRoomStructure = () => {
      // 房间尺寸常量
      const roomWidth = 6;   // 房间宽度（米）
      const roomHeight = 3;  // 房间高度（米）
      const roomDepth = 5;   // 房间深度（米）
      const wallThickness = 0.2; // 墙壁厚度（米）

      // --- 创建地板 ---
      // PlaneGeometry 构造函数参数：
      //   - roomWidth: width - 宽度（X 轴方向）
      //   - roomDepth: height - 深度（Z 轴方向，注意 PlaneGeometry 的 height 对应 Z 轴）
      const floorGeometry = registerGeometry(new THREE.PlaneGeometry(roomWidth, roomDepth));
      
      // 地板材质（木地板效果）
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#d4a574' - 木色（浅棕色）
      //   - roughness: 0.7 - 较高的粗糙度，模拟木地板的质感
      //   - metalness: 0.1 - 低金属度，非金属材质
      const floorMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#d4a574',
          roughness: 0.7,
          metalness: 0.1,
        })
      );
      
      const floor = registerMesh(new THREE.Mesh(floorGeometry, floorMaterial));
      
      // 旋转地板使其水平放置
      // rotation.x: -Math.PI / 2 - 绕 X 轴旋转 -90 度
      floor.rotation.x = -Math.PI / 2;
      
      // 设置地板位置（房间底部）
      floor.position.y = 0;
      
      // 启用阴影接收
      floor.receiveShadow = true;
      scene.add(floor);

      // --- 创建天花板 ---
      const ceilingGeometry = registerGeometry(new THREE.PlaneGeometry(roomWidth, roomDepth));
      
      // 天花板材质（白色）
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#ffffff' - 白色
      //   - roughness: 0.9 - 高粗糙度，完全漫反射
      //   - metalness: 0 - 非金属
      const ceilingMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.9,
          metalness: 0,
        })
      );
      
      const ceiling = registerMesh(new THREE.Mesh(ceilingGeometry, ceilingMaterial));
      
      // 旋转天花板使其水平放置（与地板相对）
      ceiling.rotation.x = Math.PI / 2; // 绕 X 轴旋转 90 度
      
      // 设置天花板位置（房间顶部）
      ceiling.position.y = roomHeight;
      ceiling.receiveShadow = true;
      scene.add(ceiling);

      // --- 创建墙壁 ---
      // 墙壁材质（白色墙面）
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#f5f5f5' - 浅灰白色
      //   - roughness: 0.8 - 高粗糙度
      //   - metalness: 0 - 非金属
      const wallMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#f5f5f5',
          roughness: 0.8,
          metalness: 0,
        })
      );

      // 后墙（房间最里面）
      // BoxGeometry 构造函数参数：
      //   - roomWidth: width - 宽度
      //   - roomHeight: height - 高度
      //   - wallThickness: depth - 厚度
      const backWallGeometry = registerGeometry(
        new THREE.BoxGeometry(roomWidth, roomHeight, wallThickness)
      );
      const backWall = registerMesh(new THREE.Mesh(backWallGeometry, wallMaterial));
      // 设置后墙位置（房间后方）
      backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      scene.add(backWall);

      // 左墙
      const leftWallGeometry = registerGeometry(
        new THREE.BoxGeometry(wallThickness, roomHeight, roomDepth)
      );
      const leftWall = registerMesh(new THREE.Mesh(leftWallGeometry, wallMaterial));
      // 设置左墙位置（房间左侧）
      leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
      leftWall.castShadow = true;
      leftWall.receiveShadow = true;
      scene.add(leftWall);

      // 右墙
      const rightWallGeometry = registerGeometry(
        new THREE.BoxGeometry(wallThickness, roomHeight, roomDepth)
      );
      const rightWall = registerMesh(new THREE.Mesh(rightWallGeometry, wallMaterial));
      // 设置右墙位置（房间右侧）
      rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
      rightWall.castShadow = true;
      rightWall.receiveShadow = true;
      scene.add(rightWall);

      // 前墙（有门洞，不完全封闭）
      // 创建前墙的两部分（门两侧）
      const doorWidth = 1.2; // 门宽（米）
      const doorHeight = 2.2; // 门高（米）
      const wallSegmentWidth = (roomWidth - doorWidth) / 2; // 门两侧墙的宽度

      // 左前墙段
      if (wallSegmentWidth > 0) {
        const leftFrontWallGeometry = registerGeometry(
          new THREE.BoxGeometry(wallSegmentWidth, roomHeight, wallThickness)
        );
        const leftFrontWall = registerMesh(new THREE.Mesh(leftFrontWallGeometry, wallMaterial));
        // 设置左前墙段位置（门左侧）
        leftFrontWall.position.set(
          -(roomWidth - wallSegmentWidth) / 2,
          roomHeight / 2,
          roomDepth / 2
        );
        leftFrontWall.castShadow = true;
        leftFrontWall.receiveShadow = true;
        scene.add(leftFrontWall);
      }

      // 右前墙段
      if (wallSegmentWidth > 0) {
        const rightFrontWallGeometry = registerGeometry(
          new THREE.BoxGeometry(wallSegmentWidth, roomHeight, wallThickness)
        );
        const rightFrontWall = registerMesh(new THREE.Mesh(rightFrontWallGeometry, wallMaterial));
        // 设置右前墙段位置（门右侧）
        rightFrontWall.position.set(
          (roomWidth - wallSegmentWidth) / 2,
          roomHeight / 2,
          roomDepth / 2
        );
        rightFrontWall.castShadow = true;
        rightFrontWall.receiveShadow = true;
        scene.add(rightFrontWall);
      }

      // 门框上方
      const doorTopGeometry = registerGeometry(
        new THREE.BoxGeometry(doorWidth, roomHeight - doorHeight, wallThickness)
      );
      const doorTop = registerMesh(new THREE.Mesh(doorTopGeometry, wallMaterial));
      // 设置门框上方位置
      doorTop.position.set(0, (roomHeight + doorHeight) / 2, roomDepth / 2);
      doorTop.castShadow = true;
      doorTop.receiveShadow = true;
      scene.add(doorTop);

      // 创建门（可选，这里创建一个简单的门）
      const doorGeometry = registerGeometry(
        new THREE.BoxGeometry(doorWidth * 0.95, doorHeight * 0.95, wallThickness * 0.5)
      );
      
      // 门材质（木门）
      // MeshStandardMaterial 构造函数参数：
      //   - color: '#8b6f47' - 深木色
      //   - roughness: 0.6 - 中等粗糙度
      //   - metalness: 0.1 - 低金属度
      const doorMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#8b6f47',
          roughness: 0.6,
          metalness: 0.1,
        })
      );
      
      const door = registerMesh(new THREE.Mesh(doorGeometry, doorMaterial));
      // 设置门位置（稍微向前突出）
      door.position.set(0, doorHeight / 2, roomDepth / 2 + wallThickness * 0.25);
      door.castShadow = true;
      door.receiveShadow = true;
      scene.add(door);
    };

    // ==================== 家具创建 ====================
    
    /**
     * 创建床函数
     * 
     * 创建一个双人床模型，包括床架、床垫和枕头
     * 
     * @param {number} x - 床的 X 坐标
     * @param {number} z - 床的 Z 坐标
     * @returns {THREE.Group} 返回包含所有床部件的组对象
     */
    const createBed = (x, z) => {
      const bedGroup = new THREE.Group();
      
      // 床架尺寸
      const bedWidth = 1.8;   // 床宽（米）
      const bedLength = 2.0;  // 床长（米）
      const bedHeight = 0.5;  // 床高（米）
      const frameThickness = 0.05; // 床架厚度

      // 床架材质（深色木材）
      const bedFrameMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#654321',
          roughness: 0.7,
          metalness: 0.1,
        })
      );

      // 床架底部（床板）
      const bedBaseGeometry = registerGeometry(
        new THREE.BoxGeometry(bedWidth, frameThickness, bedLength)
      );
      const bedBase = registerMesh(new THREE.Mesh(bedBaseGeometry, bedFrameMaterial));
      bedBase.position.set(0, bedHeight - frameThickness / 2, 0);
      bedBase.castShadow = true;
      bedBase.receiveShadow = true;
      bedGroup.add(bedBase);

      // 床架四边
      const frameHeight = bedHeight - frameThickness;
      
      // 前边
      const frontFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(bedWidth, frameHeight, frameThickness)
      );
      const frontFrame = registerMesh(new THREE.Mesh(frontFrameGeometry, bedFrameMaterial));
      frontFrame.position.set(0, frameHeight / 2, bedLength / 2 - frameThickness / 2);
      frontFrame.castShadow = true;
      bedGroup.add(frontFrame);

      // 后边
      const backFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(bedWidth, frameHeight, frameThickness)
      );
      const backFrame = registerMesh(new THREE.Mesh(backFrameGeometry, bedFrameMaterial));
      backFrame.position.set(0, frameHeight / 2, -bedLength / 2 + frameThickness / 2);
      backFrame.castShadow = true;
      bedGroup.add(backFrame);

      // 左边
      const leftFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(frameThickness, frameHeight, bedLength)
      );
      const leftFrame = registerMesh(new THREE.Mesh(leftFrameGeometry, bedFrameMaterial));
      leftFrame.position.set(-bedWidth / 2 + frameThickness / 2, frameHeight / 2, 0);
      leftFrame.castShadow = true;
      bedGroup.add(leftFrame);

      // 右边
      const rightFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(frameThickness, frameHeight, bedLength)
      );
      const rightFrame = registerMesh(new THREE.Mesh(rightFrameGeometry, bedFrameMaterial));
      rightFrame.position.set(bedWidth / 2 - frameThickness / 2, frameHeight / 2, 0);
      rightFrame.castShadow = true;
      bedGroup.add(rightFrame);

      // 床垫
      const mattressHeight = 0.2;
      const mattressGeometry = registerGeometry(
        new THREE.BoxGeometry(bedWidth * 0.95, mattressHeight, bedLength * 0.95)
      );
      
      // 床垫材质（白色床单）
      const mattressMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.9,
          metalness: 0,
        })
      );
      
      const mattress = registerMesh(new THREE.Mesh(mattressGeometry, mattressMaterial));
      mattress.position.set(0, bedHeight + mattressHeight / 2, 0);
      mattress.castShadow = true;
      mattress.receiveShadow = true;
      bedGroup.add(mattress);

      // 枕头（两个）
      const pillowWidth = 0.6;
      const pillowLength = 0.4;
      const pillowHeight = 0.15;
      const pillowGeometry = registerGeometry(
        new THREE.BoxGeometry(pillowWidth, pillowHeight, pillowLength)
      );
      
      // 枕头材质（浅色）
      const pillowMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#f0f0f0',
          roughness: 0.8,
          metalness: 0,
        })
      );

      // 左枕头
      const leftPillow = registerMesh(new THREE.Mesh(pillowGeometry, pillowMaterial));
      leftPillow.position.set(
        -pillowWidth / 2,
        bedHeight + mattressHeight + pillowHeight / 2,
        bedLength / 2 - 0.3
      );
      leftPillow.castShadow = true;
      bedGroup.add(leftPillow);

      // 右枕头
      const rightPillow = registerMesh(new THREE.Mesh(pillowGeometry, pillowMaterial));
      rightPillow.position.set(
        pillowWidth / 2,
        bedHeight + mattressHeight + pillowHeight / 2,
        bedLength / 2 - 0.3
      );
      rightPillow.castShadow = true;
      bedGroup.add(rightPillow);

      // 设置床的整体位置
      bedGroup.position.set(x, 0, z);
      scene.add(bedGroup);

      return bedGroup;
    };

    /**
     * 创建桌子函数
     * 
     * 创建一个书桌模型，包括桌面和桌腿
     * 
     * @param {number} x - 桌子的 X 坐标
     * @param {number} z - 桌子的 Z 坐标
     * @returns {THREE.Group} 返回包含所有桌子部件的组对象
     */
    const createDesk = (x, z) => {
      const deskGroup = new THREE.Group();
      
      // 桌子尺寸
      const deskWidth = 1.2;   // 桌面宽度
      const deskDepth = 0.6;   // 桌面深度
      const deskHeight = 0.75;  // 桌子高度（标准书桌高度）
      const topThickness = 0.05; // 桌面厚度
      const legThickness = 0.04; // 桌腿厚度

      // 桌面
      const topGeometry = registerGeometry(
        new THREE.BoxGeometry(deskWidth, topThickness, deskDepth)
      );
      
      // 桌面材质（浅色木材）
      const topMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#deb887',
          roughness: 0.6,
          metalness: 0.1,
        })
      );
      
      const top = registerMesh(new THREE.Mesh(topGeometry, topMaterial));
      top.position.set(0, deskHeight, 0);
      top.castShadow = true;
      top.receiveShadow = true;
      deskGroup.add(top);

      // 桌腿材质（深色）
      const legMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#2c2c2c',
          roughness: 0.5,
          metalness: 0.3,
        })
      );

      // 四条桌腿
      const legPositions = [
        [-deskWidth / 2 + legThickness / 2, deskHeight / 2, -deskDepth / 2 + legThickness / 2],
        [deskWidth / 2 - legThickness / 2, deskHeight / 2, -deskDepth / 2 + legThickness / 2],
        [-deskWidth / 2 + legThickness / 2, deskHeight / 2, deskDepth / 2 - legThickness / 2],
        [deskWidth / 2 - legThickness / 2, deskHeight / 2, deskDepth / 2 - legThickness / 2],
      ];

      legPositions.forEach(([x, y, z]) => {
        const legGeometry = registerGeometry(
          new THREE.BoxGeometry(legThickness, deskHeight, legThickness)
        );
        const leg = registerMesh(new THREE.Mesh(legGeometry, legMaterial));
        leg.position.set(x, y, z);
        leg.castShadow = true;
        leg.receiveShadow = true;
        deskGroup.add(leg);
      });

      // 设置桌子的整体位置
      deskGroup.position.set(x, 0, z);
      scene.add(deskGroup);

      return deskGroup;
    };

    /**
     * 创建椅子函数
     * 
     * 创建一个简单的椅子模型
     * 
     * @param {number} x - 椅子的 X 坐标
     * @param {number} z - 椅子的 Z 坐标
     * @returns {THREE.Group} 返回包含所有椅子部件的组对象
     */
    const createChair = (x, z) => {
      const chairGroup = new THREE.Group();
      
      // 椅子尺寸
      const seatWidth = 0.45;
      const seatDepth = 0.45;
      const seatHeight = 0.45; // 座位高度
      const backHeight = 0.4;   // 靠背高度
      const legThickness = 0.03;

      // 座位
      const seatGeometry = registerGeometry(
        new THREE.BoxGeometry(seatWidth, 0.05, seatDepth)
      );
      
      // 座位材质（深色）
      const seatMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#4a4a4a',
          roughness: 0.7,
          metalness: 0.2,
        })
      );
      
      const seat = registerMesh(new THREE.Mesh(seatGeometry, seatMaterial));
      seat.position.set(0, seatHeight, 0);
      seat.castShadow = true;
      seat.receiveShadow = true;
      chairGroup.add(seat);

      // 靠背
      const backGeometry = registerGeometry(
        new THREE.BoxGeometry(seatWidth, backHeight, 0.05)
      );
      const back = registerMesh(new THREE.Mesh(backGeometry, seatMaterial));
      back.position.set(0, seatHeight + backHeight / 2, -seatDepth / 2);
      back.castShadow = true;
      chairGroup.add(back);

      // 四条椅腿
      const legPositions = [
        [-seatWidth / 2 + legThickness / 2, seatHeight / 2, -seatDepth / 2 + legThickness / 2],
        [seatWidth / 2 - legThickness / 2, seatHeight / 2, -seatDepth / 2 + legThickness / 2],
        [-seatWidth / 2 + legThickness / 2, seatHeight / 2, seatDepth / 2 - legThickness / 2],
        [seatWidth / 2 - legThickness / 2, seatHeight / 2, seatDepth / 2 - legThickness / 2],
      ];

      legPositions.forEach(([x, y, z]) => {
        const legGeometry = registerGeometry(
          new THREE.BoxGeometry(legThickness, seatHeight, legThickness)
        );
        const leg = registerMesh(new THREE.Mesh(legGeometry, seatMaterial));
        leg.position.set(x, y, z);
        leg.castShadow = true;
        leg.receiveShadow = true;
        chairGroup.add(leg);
      });

      // 设置椅子的整体位置
      chairGroup.position.set(x, 0, z);
      scene.add(chairGroup);

      return chairGroup;
    };

    /**
     * 创建柜子函数
     * 
     * 创建一个衣柜或储物柜模型
     * 
     * @param {number} x - 柜子的 X 坐标
     * @param {number} z - 柜子的 Z 坐标
     * @param {number} width - 柜子宽度
     * @param {number} height - 柜子高度
     * @param {number} depth - 柜子深度
     * @returns {THREE.Group} 返回包含所有柜子部件的组对象
     */
    const createCabinet = (x, z, width, height, depth) => {
      const cabinetGroup = new THREE.Group();
      
      // 柜子材质（浅色木材）
      const cabinetMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#e8dcc0',
          roughness: 0.6,
          metalness: 0.1,
        })
      );

      // 柜体
      const bodyGeometry = registerGeometry(
        new THREE.BoxGeometry(width, height, depth)
      );
      const body = registerMesh(new THREE.Mesh(bodyGeometry, cabinetMaterial));
      body.position.set(0, height / 2, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      cabinetGroup.add(body);

      // 柜门（两个）
      const doorWidth = (width - 0.1) / 2; // 减去中间缝隙
      const doorHeight = height - 0.1;     // 减去上下缝隙
      const doorThickness = 0.02;
      
      // 左门
      const leftDoorGeometry = registerGeometry(
        new THREE.BoxGeometry(doorWidth, doorHeight, doorThickness)
      );
      const leftDoor = registerMesh(new THREE.Mesh(leftDoorGeometry, cabinetMaterial));
      leftDoor.position.set(
        -width / 4,
        height / 2,
        depth / 2 + doorThickness / 2
      );
      leftDoor.castShadow = true;
      cabinetGroup.add(leftDoor);

      // 右门
      const rightDoorGeometry = registerGeometry(
        new THREE.BoxGeometry(doorWidth, doorHeight, doorThickness)
      );
      const rightDoor = registerMesh(new THREE.Mesh(rightDoorGeometry, cabinetMaterial));
      rightDoor.position.set(
        width / 4,
        height / 2,
        depth / 2 + doorThickness / 2
      );
      rightDoor.castShadow = true;
      cabinetGroup.add(rightDoor);

      // 设置柜子的整体位置
      cabinetGroup.position.set(x, 0, z);
      scene.add(cabinetGroup);

      return cabinetGroup;
    };

    /**
     * 创建窗户函数
     * 
     * 在墙上创建一个窗户
     * 
     * @param {number} x - 窗户的 X 坐标（墙的位置）
     * @param {number} y - 窗户的 Y 坐标（高度）
     * @param {number} z - 窗户的 Z 坐标（墙的位置）
     * @param {number} width - 窗户宽度
     * @param {number} height - 窗户高度
     */
    const createWindow = (x, y, z, width, height) => {
      const windowGroup = new THREE.Group();
      
      // 窗框材质（白色）
      const frameMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.5,
          metalness: 0.2,
        })
      );

      const frameThickness = 0.05;
      const frameWidth = 0.08;

      // 上框
      const topFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(width, frameWidth, frameThickness)
      );
      const topFrame = registerMesh(new THREE.Mesh(topFrameGeometry, frameMaterial));
      topFrame.position.set(0, height / 2 - frameWidth / 2, 0);
      topFrame.castShadow = true;
      windowGroup.add(topFrame);

      // 下框
      const bottomFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(width, frameWidth, frameThickness)
      );
      const bottomFrame = registerMesh(new THREE.Mesh(bottomFrameGeometry, frameMaterial));
      bottomFrame.position.set(0, -height / 2 + frameWidth / 2, 0);
      bottomFrame.castShadow = true;
      windowGroup.add(bottomFrame);

      // 左框
      const leftFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(frameWidth, height, frameThickness)
      );
      const leftFrame = registerMesh(new THREE.Mesh(leftFrameGeometry, frameMaterial));
      leftFrame.position.set(-width / 2 + frameWidth / 2, 0, 0);
      leftFrame.castShadow = true;
      windowGroup.add(leftFrame);

      // 右框
      const rightFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(frameWidth, height, frameThickness)
      );
      const rightFrame = registerMesh(new THREE.Mesh(rightFrameGeometry, frameMaterial));
      rightFrame.position.set(width / 2 - frameWidth / 2, 0, 0);
      rightFrame.castShadow = true;
      windowGroup.add(rightFrame);

      // 中间竖框
      const middleFrameGeometry = registerGeometry(
        new THREE.BoxGeometry(frameWidth, height, frameThickness)
      );
      const middleFrame = registerMesh(new THREE.Mesh(middleFrameGeometry, frameMaterial));
      middleFrame.position.set(0, 0, 0);
      middleFrame.castShadow = true;
      windowGroup.add(middleFrame);

      // 玻璃（透明）
      const glassGeometry = registerGeometry(
        new THREE.PlaneGeometry(width - frameWidth * 2, height - frameWidth * 2)
      );
      
      // 玻璃材质（透明，带轻微蓝色）
      const glassMaterial = registerMaterial(
        new THREE.MeshPhysicalMaterial({
          color: '#e0f2ff',
          transparent: true,
          opacity: 0.3,
          roughness: 0,
          metalness: 0,
          transmission: 0.9,
          thickness: 0.01,
        })
      );
      
      const glass = registerMesh(new THREE.Mesh(glassGeometry, glassMaterial));
      glass.position.set(0, 0, frameThickness / 2);
      windowGroup.add(glass);

      // 设置窗户的整体位置
      windowGroup.position.set(x, y, z);
      scene.add(windowGroup);

      return windowGroup;
    };

    // ==================== 场景构建 ====================
    
    // 创建房间结构
    createRoomStructure();

    // 创建窗户（在右墙上）
    createWindow(3, 1.5, 0, 1.5, 1.2);

    // 创建家具
    // 床（房间左侧）
    createBed(-2, -1.5);
    
    // 桌子（房间右侧）
    createDesk(2, -1);
    
    // 椅子（桌子前）
    createChair(2, 0.3);
    
    // 柜子（房间后方右侧）
    createCabinet(2.5, -2, 1, 2, 0.5);

    // ==================== 光照设置 ====================
    
    // 环境光（提供整体基础照明）
    // AmbientLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.4: intensity - 光照强度（较低，避免过亮）
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.4);
    scene.add(ambientLight);

    // 主方向光（模拟从窗户射入的阳光）
    // DirectionalLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.8: intensity - 光照强度
    const mainLight = new THREE.DirectionalLight('#ffffff', 0.8);
    
    // 设置主光源位置（从窗户方向照射）
    // position.set 参数：
    //   - 4: x 坐标（右侧，窗户方向）
    //   - 3: y 坐标（上方）
    //   - 2: z 坐标（前方）
    mainLight.position.set(4, 3, 2);
    
    // 启用阴影投射
    mainLight.castShadow = true;
    
    // 设置阴影相机参数（控制阴影质量和范围）
    // shadow.camera 是用于渲染阴影的相机
    mainLight.shadow.camera.left = -5;   // 阴影相机左边界
    mainLight.shadow.camera.right = 5;  // 阴影相机右边界
    mainLight.shadow.camera.top = 5;    // 阴影相机上边界
    mainLight.shadow.camera.bottom = -5;// 阴影相机下边界
    mainLight.shadow.camera.near = 0.1; // 阴影相机近裁剪面
    mainLight.shadow.camera.far = 20;   // 阴影相机远裁剪面
    
    // 设置阴影贴图大小（越大越清晰，但性能越差）
    // shadow.mapSize: 阴影贴图的宽度和高度（像素）
    mainLight.shadow.mapSize.width = 2048;  // 阴影贴图宽度
    mainLight.shadow.mapSize.height = 2048; // 阴影贴图高度
    
    scene.add(mainLight);

    // 补光灯（从左侧补充照明，避免右侧过暗）
    // DirectionalLight 构造函数参数：
    //   - '#f0f0f0': color - 浅灰色（较柔和）
    //   - 0.3: intensity - 较低的光照强度
    const fillLight = new THREE.DirectionalLight('#f0f0f0', 0.3);
    
    // 设置补光灯位置（从左侧照射）
    fillLight.position.set(-3, 2, 1);
    scene.add(fillLight);

    // 顶部点光源（模拟室内灯光）
    // PointLight 构造函数参数：
    //   - '#ffffff': color - 白色
    //   - 0.5: intensity - 光照强度
    //   - 10: distance - 光照距离（超过此距离无光照）
    const roomLight = new THREE.PointLight('#ffffff', 0.5, 10);
    
    // 设置室内灯光位置（房间顶部中央）
    roomLight.position.set(0, 2.8, 0);
    scene.add(roomLight);

    // ==================== 相机控制 ====================
    
    // 相机控制变量
    let isMouseDown = false;        // 鼠标是否按下
    let lastMouseX = 0;             // 上次鼠标 X 坐标
    let lastMouseY = 0;             // 上次鼠标 Y 坐标
    let cameraRotationX = 0;        // 相机 X 轴旋转角度
    let cameraRotationY = 0;        // 相机 Y 轴旋转角度
    const cameraDistance = 5;       // 相机距离场景中心的距离

    /**
     * 更新相机位置函数
     * 
     * 根据旋转角度更新相机位置，实现围绕场景中心旋转的效果
     */
    const updateCameraPosition = () => {
      // 计算相机在球坐标系中的位置
      // 使用球坐标系：根据角度和距离计算 3D 坐标
      const x = Math.sin(cameraRotationY) * Math.cos(cameraRotationX) * cameraDistance;
      const y = Math.sin(cameraRotationX) * cameraDistance + 1.6; // 保持人眼高度
      const z = Math.cos(cameraRotationY) * Math.cos(cameraRotationX) * cameraDistance;
      
      // 更新相机位置
      camera.position.set(x, y, z);
      
      // 相机始终看向场景中心
      camera.lookAt(0, 1.2, 0);
    };

    /**
     * 鼠标按下事件处理函数
     * 
     * @param {MouseEvent} event - 鼠标事件对象
     */
    const handleMouseDown = (event) => {
      isMouseDown = true;
      lastMouseX = event.clientX;
      lastMouseY = event.clientY;
    };

    /**
     * 鼠标移动事件处理函数
     * 
     * @param {MouseEvent} event - 鼠标事件对象
     */
    const handleMouseMove = (event) => {
      if (!isMouseDown) return;

      // 计算鼠标移动距离
      const deltaX = event.clientX - lastMouseX;
      const deltaY = event.clientY - lastMouseY;

      // 更新旋转角度
      // 水平移动控制 Y 轴旋转（左右旋转）
      cameraRotationY += deltaX * 0.01;
      
      // 垂直移动控制 X 轴旋转（上下旋转）
      // 限制上下旋转角度，避免翻转
      cameraRotationX = Math.max(
        -Math.PI / 3, // 最小角度（向上看）
        Math.min(
          Math.PI / 3, // 最大角度（向下看）
          cameraRotationX - deltaY * 0.01
        )
      );

      // 更新相机位置
      updateCameraPosition();

      // 更新上次鼠标位置
      lastMouseX = event.clientX;
      lastMouseY = event.clientY;
    };

    /**
     * 鼠标释放事件处理函数
     */
    const handleMouseUp = () => {
      isMouseDown = false;
    };

    // 添加鼠标事件监听器
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // 初始化相机位置
    updateCameraPosition();

    // ==================== 响应式调整 ====================
    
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
      
      // 更新相机的宽高比
      // aspect: 必须与渲染区域的宽高比匹配，否则图像会变形
      camera.aspect = aspect;
      
      // 更新相机的投影矩阵
      // updateProjectionMatrix: 在修改相机参数后必须调用，重新计算投影矩阵
      camera.updateProjectionMatrix();
    };

    // 初始化时执行一次调整
    resize();
    
    // 添加窗口大小改变事件监听器
    // addEventListener 参数：
    //   - 'resize': 事件类型（窗口大小改变时触发）
    //   - resize: 事件处理函数
    window.addEventListener('resize', resize);

    // ==================== 动画循环 ====================
    
    // 动画循环
    let frameId = null; // 存储动画帧 ID，用于取消动画
    
    /**
     * 动画循环函数
     * 
     * 每一帧都会调用此函数，用于更新场景和渲染
     */
    const animate = () => {
      // 请求下一帧动画
      // requestAnimationFrame 参数：
      //   - animate: 回调函数，在下一帧时调用
      // 返回值：动画帧 ID，可用于取消动画
      frameId = requestAnimationFrame(animate);
      
      // 渲染场景
      // render 参数：
      //   - scene: 要渲染的场景对象
      //   - camera: 当前使用的相机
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
      // cancelAnimationFrame 参数：
      //   - frameId: 要取消的动画帧 ID
      cancelAnimationFrame(frameId);
      
      // 移除事件监听器
      // removeEventListener 参数：
      //   - 'resize': 事件类型
      //   - resize: 事件处理函数（必须与添加时相同）
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      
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

