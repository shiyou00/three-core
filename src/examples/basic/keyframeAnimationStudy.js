/**
 * 关键帧动画学习示例
 *
 * 本示例用于深入理解 Three.js 中的关键帧动画系统。
 * 内容包括：
 * - AnimationClip 的基本概念和使用方法
 * - AnimationMixer 和 AnimationAction 的使用
 * - 如何创建位置、旋转、缩放的关键帧动画
 * - 关键帧轨道（KeyframeTrack）的使用
 * - 多个动画的混合和同步
 * - 动画的播放、暂停、循环控制
 * - 通过 GUI 控制动画参数
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * 关键帧动画学习示例配置对象
 */
export const keyframeAnimationStudy = {
  id: 'keyframe-animation-study',
  title: '关键帧动画 Keyframe Animation',
  description: '深入理解 Three.js 中的关键帧动画系统，掌握 AnimationClip、AnimationMixer 和 AnimationAction 的使用。',
  tags: ['关键帧动画', 'AnimationClip', 'AnimationMixer', 'AnimationAction', 'KeyframeTrack'],
  docs: 'https://threejs.org/docs/index.html#api/zh/animation/AnimationClip',
  notes: [
    'AnimationClip 定义动画片段，包含关键帧数据',
    'AnimationMixer 用于管理动画，更新动画状态',
    'AnimationAction 控制动画的播放、暂停、循环等',
    '关键帧轨道（KeyframeTrack）定义属性如何随时间变化',
    '可以创建位置、旋转、缩放、材质属性等多种动画',
    '多个动画可以同时播放并混合',
    '动画时间以秒为单位，关键帧定义在特定时间点的属性值',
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
        background: '#0f172a', // 深色背景
      },
      cameraOptions: {
        fov: 50,
        position: { x: 10, y: 8, z: 10 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    });

    // ==================== 资源管理 ====================
    const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
      createResourceManager();

    // ==================== 地面与辅助线 ====================
    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 20,
        groundPositionY: 0,
        gridOffset: 0.001,
        gridColorCenter: '#475569',
        gridColor: '#334155',
        includeAxes: true,
      },
    });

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
          position: { x: 5, y: 10, z: 5 },
          castShadow: true,
          shadowMapSize: 2048,
        },
        point: {
          color: '#60a5fa',
          intensity: 0.5,
          distance: 20,
          position: { x: -5, y: 5, z: 5 },
        },
      },
    });

    // ==================== 创建动画对象 ====================
    // 立方体 1：位置动画
    const cube1Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube1Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.7, roughness: 0.3 })
    );
    const cube1 = registerMesh(new THREE.Mesh(cube1Geometry, cube1Material));
    cube1.position.set(-4, 0.5, 0);
    cube1.castShadow = true;
    cube1.receiveShadow = true;
    cube1.name = 'cube1'; // 动画路径需要使用这个名称
    scene.add(cube1);

    // 立方体 2：旋转动画
    const cube2Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube2Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.7, roughness: 0.3 })
    );
    const cube2 = registerMesh(new THREE.Mesh(cube2Geometry, cube2Material));
    cube2.position.set(0, 0.5, 0);
    cube2.castShadow = true;
    cube2.receiveShadow = true;
    cube2.name = 'cube2'; // 动画路径需要使用这个名称
    scene.add(cube2);

    // 立方体 3：缩放动画
    const cube3Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube3Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.7, roughness: 0.3 })
    );
    const cube3 = registerMesh(new THREE.Mesh(cube3Geometry, cube3Material));
    cube3.position.set(4, 0.5, 0);
    cube3.castShadow = true;
    cube3.receiveShadow = true;
    cube3.name = 'cube3'; // 动画路径需要使用这个名称
    scene.add(cube3);

    // 球体：组合动画（位置 + 旋转 + 缩放）
    const sphereGeometry = registerGeometry(new THREE.SphereGeometry(0.8, 32, 32));
    const sphereMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.7, roughness: 0.3 })
    );
    const sphere = registerMesh(new THREE.Mesh(sphereGeometry, sphereMaterial));
    sphere.position.set(-2, 0.8, -3);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    sphere.name = 'sphere'; // 动画路径需要使用这个名称
    scene.add(sphere);

    // 圆柱体：材质属性动画
    const cylinderGeometry = registerGeometry(new THREE.CylinderGeometry(0.6, 0.6, 1.5, 32));
    const cylinderMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#8b5cf6', metalness: 0.7, roughness: 0.3 })
    );
    const cylinder = registerMesh(new THREE.Mesh(cylinderGeometry, cylinderMaterial));
    cylinder.position.set(2, 0.75, -3);
    cylinder.castShadow = true;
    cylinder.receiveShadow = true;
    cylinder.name = 'cylinder'; // 动画路径需要使用这个名称
    scene.add(cylinder);

    // ==================== 创建关键帧动画 ====================
    /**
     * 创建位置动画
     * 
     * 关键帧轨道格式：[时间, x, y, z, 时间, x, y, z, ...]
     * 时间以秒为单位
     */
    const positionTrack = new THREE.VectorKeyframeTrack(
      'cube1.position', // 对象路径和属性名
      [0, 2, 4, 6], // 时间点（秒）
      [
        -4, 0.5, 0, // t=0 时的位置
        -4, 3, 0, // t=2 时的位置
        -4, 0.5, 0, // t=4 时的位置
        -4, 0.5, 0, // t=6 时的位置（回到起始位置）
      ]
    );

    /**
     * 创建旋转动画
     * 
     * 使用四元数轨道（QuaternionKeyframeTrack）可以避免万向锁问题
     * 格式：[时间, x, y, z, w, 时间, x, y, z, w, ...]
     */
    const rotationTrack = new THREE.QuaternionKeyframeTrack(
      'cube2.quaternion', // 使用四元数而不是 rotation
      [0, 2, 4], // 时间点
      [
        0, 0, 0, 1, // t=0: 无旋转（单位四元数）
        0, 0.707, 0, 0.707, // t=2: 绕 Y 轴旋转 90 度
        0, 0, 0, 1, // t=4: 回到起始旋转
      ]
    );

    /**
     * 创建缩放动画
     * 
     * 格式：[时间, x, y, z, 时间, x, y, z, ...]
     */
    const scaleTrack = new THREE.VectorKeyframeTrack(
      'cube3.scale',
      [0, 1, 2, 3], // 时间点
      [
        1, 1, 1, // t=0: 原始大小
        1.5, 1.5, 1.5, // t=1: 放大 1.5 倍
        0.5, 0.5, 0.5, // t=2: 缩小到 0.5 倍
        1, 1, 1, // t=3: 回到原始大小
      ]
    );

    /**
     * 创建组合动画（位置 + 旋转 + 缩放）
     */
    const spherePositionTrack = new THREE.VectorKeyframeTrack(
      'sphere.position',
      [0, 2, 4],
      [
        -2, 0.8, -3, // t=0
        -2, 3, -3, // t=2: 向上移动
        -2, 0.8, -3, // t=4: 回到起始位置
      ]
    );

    const sphereRotationTrack = new THREE.QuaternionKeyframeTrack(
      'sphere.quaternion',
      [0, 2, 4],
      [
        0, 0, 0, 1, // t=0
        0, 1, 0, 0, // t=2: 绕 Y 轴旋转 180 度
        0, 0, 0, 1, // t=4: 回到起始旋转
      ]
    );

    const sphereScaleTrack = new THREE.VectorKeyframeTrack(
      'sphere.scale',
      [0, 2, 4],
      [
        1, 1, 1, // t=0
        1.2, 1.2, 1.2, // t=2: 放大
        1, 1, 1, // t=4: 回到原始大小
      ]
    );

    /**
     * 创建材质颜色动画
     * 
     * 格式：[时间, r, g, b, 时间, r, g, b, ...]
     * 颜色值范围是 0-1
     */
    const colorTrack = new THREE.ColorKeyframeTrack(
      'cylinder.material.color',
      [0, 2, 4],
      [
        0.545, 0.365, 0.965, // t=0: 紫色 (#8b5cf6)
        1, 0.2, 0.2, // t=2: 红色
        0.545, 0.365, 0.965, // t=4: 回到紫色
      ]
    );

    /**
     * 创建材质透明度动画
     * 
     * 格式：[时间, 值, 时间, 值, ...]
     */
    const opacityTrack = new THREE.NumberKeyframeTrack(
      'cylinder.material.opacity',
      [0, 2, 4],
      [1, 0.3, 1] // 透明度从 1 -> 0.3 -> 1
    );

    // 启用材质的透明度
    cylinderMaterial.transparent = true;

    // ==================== 创建动画片段 ====================
    /**
     * AnimationClip 构造函数参数：
     *   - name: 动画名称
     *   - duration: 动画持续时间（秒）
     *   - tracks: 关键帧轨道数组
     */
    const positionClip = new THREE.AnimationClip('PositionAnimation', 6, [positionTrack]);
    const rotationClip = new THREE.AnimationClip('RotationAnimation', 4, [rotationTrack]);
    const scaleClip = new THREE.AnimationClip('ScaleAnimation', 3, [scaleTrack]);
    const combinedClip = new THREE.AnimationClip('CombinedAnimation', 4, [
      spherePositionTrack,
      sphereRotationTrack,
      sphereScaleTrack,
    ]);
    const materialClip = new THREE.AnimationClip('MaterialAnimation', 4, [colorTrack, opacityTrack]);

    // ==================== 创建动画混合器 ====================
    /**
     * AnimationMixer 用于管理动画
     * 可以传入单个对象或整个场景
     */
    const mixer = new THREE.AnimationMixer(scene);

    // ==================== 创建动画动作 ====================
    /**
     * AnimationAction 控制动画的播放
     * mixer.clipAction(clip) 创建动作
     */
    const positionAction = mixer.clipAction(positionClip);
    const rotationAction = mixer.clipAction(rotationClip);
    const scaleAction = mixer.clipAction(scaleClip);
    const combinedAction = mixer.clipAction(combinedClip);
    const materialAction = mixer.clipAction(materialClip);

    // 设置动画循环模式
    positionAction.setLoop(THREE.LoopRepeat); // 重复循环
    rotationAction.setLoop(THREE.LoopRepeat);
    scaleAction.setLoop(THREE.LoopRepeat);
    combinedAction.setLoop(THREE.LoopRepeat);
    materialAction.setLoop(THREE.LoopRepeat);

    // 默认播放所有动画
    positionAction.play();
    rotationAction.play();
    scaleAction.play();
    combinedAction.play();
    materialAction.play();

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI / 2;

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '关键帧动画控制' });

    const animationParams = {
      // 位置动画
      positionEnabled: true,
      positionSpeed: 1.0,
      // 旋转动画
      rotationEnabled: true,
      rotationSpeed: 1.0,
      // 缩放动画
      scaleEnabled: true,
      scaleSpeed: 1.0,
      // 组合动画
      combinedEnabled: true,
      combinedSpeed: 1.0,
      // 材质动画
      materialEnabled: true,
      materialSpeed: 1.0,
      // 全局控制
      globalTimeScale: 1.0,
      resetAll: () => {
        mixer.setTime(0);
      },
    };

    // 位置动画控制
    const positionFolder = gui.addFolder('位置动画');
    positionFolder
      .add(animationParams, 'positionEnabled')
      .name('启用')
      .onChange((value) => {
        if (value) {
          positionAction.play();
        } else {
          positionAction.stop();
        }
      });
    positionFolder
      .add(animationParams, 'positionSpeed', 0, 2, 0.1)
      .name('速度')
      .onChange((value) => {
        positionAction.setEffectiveTimeScale(value);
      });

    // 旋转动画控制
    const rotationFolder = gui.addFolder('旋转动画');
    rotationFolder
      .add(animationParams, 'rotationEnabled')
      .name('启用')
      .onChange((value) => {
        if (value) {
          rotationAction.play();
        } else {
          rotationAction.stop();
        }
      });
    rotationFolder
      .add(animationParams, 'rotationSpeed', 0, 2, 0.1)
      .name('速度')
      .onChange((value) => {
        rotationAction.setEffectiveTimeScale(value);
      });

    // 缩放动画控制
    const scaleFolder = gui.addFolder('缩放动画');
    scaleFolder
      .add(animationParams, 'scaleEnabled')
      .name('启用')
      .onChange((value) => {
        if (value) {
          scaleAction.play();
        } else {
          scaleAction.stop();
        }
      });
    scaleFolder
      .add(animationParams, 'scaleSpeed', 0, 2, 0.1)
      .name('速度')
      .onChange((value) => {
        scaleAction.setEffectiveTimeScale(value);
      });

    // 组合动画控制
    const combinedFolder = gui.addFolder('组合动画');
    combinedFolder
      .add(animationParams, 'combinedEnabled')
      .name('启用')
      .onChange((value) => {
        if (value) {
          combinedAction.play();
        } else {
          combinedAction.stop();
        }
      });
    combinedFolder
      .add(animationParams, 'combinedSpeed', 0, 2, 0.1)
      .name('速度')
      .onChange((value) => {
        combinedAction.setEffectiveTimeScale(value);
      });

    // 材质动画控制
    const materialFolder = gui.addFolder('材质动画');
    materialFolder
      .add(animationParams, 'materialEnabled')
      .name('启用')
      .onChange((value) => {
        if (value) {
          materialAction.play();
        } else {
          materialAction.stop();
        }
      });
    materialFolder
      .add(animationParams, 'materialSpeed', 0, 2, 0.1)
      .name('速度')
      .onChange((value) => {
        materialAction.setEffectiveTimeScale(value);
      });

    // 全局控制
    const globalFolder = gui.addFolder('全局控制');
    globalFolder
      .add(animationParams, 'globalTimeScale', 0, 2, 0.1)
      .name('全局时间缩放')
      .onChange((value) => {
        mixer.timeScale = value;
      });
    globalFolder.add(animationParams, 'resetAll').name('重置所有动画');

    // ==================== 动画循环 ====================
    let frameId = null;
    const clock = new THREE.Clock(); // 使用 Clock 来获取时间增量

    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

      // 更新动画混合器
      // 使用 Clock 获取时间增量（秒），更准确可靠
      const delta = clock.getDelta();
      mixer.update(delta);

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
      gui.destroy();

      // 停止所有动画
      positionAction.stop();
      rotationAction.stop();
      scaleAction.stop();
      combinedAction.stop();
      materialAction.stop();

      // 清理资源
      disposeResources();
      renderer.dispose();
    };
  },
};

