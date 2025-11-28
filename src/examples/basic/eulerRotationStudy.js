/**
 * 欧拉角（Euler）与 rotation 属性学习示例
 *
 * 本示例用于深入理解 Three.js 中的欧拉角和 rotation 属性。
 * 内容包括：
 * - 欧拉角的基本概念（x, y, z 三个轴的旋转）
 * - rotation 属性的使用方法
 * - 不同的旋转顺序（Euler order）对结果的影响
 * - 通过 GUI 实时调整旋转角度
 * - 坐标轴辅助线帮助理解旋转方向
 * - 动画演示旋转效果
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * 欧拉角学习示例配置对象
 */
export const eulerRotationStudy = {
  id: 'euler-rotation-study',
  title: '欧拉角与旋转',
  description: '深入理解 Three.js 中的欧拉角（Euler）和 rotation 属性，掌握物体旋转的原理与应用。',
  tags: ['旋转', '欧拉角', '基础', '数学'],
  docs: 'https://threejs.org/docs/index.html#api/zh/core/Object3D.rotation',
  notes: [
    '欧拉角通过 x、y、z 三个轴的旋转角度来描述物体的朝向',
    '旋转顺序（order）会影响最终结果，常用 XYZ、YXZ、ZXY 等',
    'rotation 属性使用弧度制，Math.PI 等于 180 度',
    '可以通过 rotation.set() 或直接赋值来设置旋转角度',
    '注意万向锁（Gimbal Lock）问题，复杂旋转建议使用四元数',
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
        aspect: 1,
        near: 0.1,
        far: 100,
        position: { x: 8, y: 6, z: 8 },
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
        groundPositionY: -0.5,
        gridOffset: 0.001,
        gridColorCenter: '#475569',
        gridColor: '#334155',
        includeAxes: true,
        groundMaterialProps: {
          color: '#1e293b',
          roughness: 0.9,
          metalness: 0.1,
        },
      },
    });

    // ==================== 创建演示物体 ====================
    
    /**
     * 创建一个带坐标轴辅助线的立方体
     * 
     * @param {string} name - 物体名称
     * @param {THREE.Vector3} position - 位置
     * @param {THREE.Color} color - 颜色
     * @returns {THREE.Group} 返回包含立方体和坐标轴的组
     */
    const createCubeWithAxes = (name, position, color) => {
      const group = new THREE.Group();
      group.name = name;

      // 创建立方体
      const cubeGeometry = registerGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.5));
      const cubeMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const cube = registerMesh(new THREE.Mesh(cubeGeometry, cubeMaterial));
      cube.castShadow = true;
      cube.receiveShadow = true;
      group.add(cube);

      // 添加坐标轴辅助线（帮助理解旋转方向）
      // 使用简单的线条和圆锥体创建箭头
      const createAxisArrow = (direction, color, length = 1.2) => {
        const axisGroup = new THREE.Group();
        
        // 创建箭头杆（圆柱体）
        const shaftGeometry = registerGeometry(
          new THREE.CylinderGeometry(0.02, 0.02, length, 8)
        );
        const shaftMaterial = registerMaterial(
          new THREE.MeshBasicMaterial({ color })
        );
        const shaft = registerMesh(new THREE.Mesh(shaftGeometry, shaftMaterial));
        
        // 根据方向旋转和定位
        if (direction.x !== 0) {
          // X 轴
          shaft.rotation.z = Math.PI / 2;
          shaft.position.x = length / 2;
        } else if (direction.y !== 0) {
          // Y 轴（不需要旋转，默认就是垂直的）
          shaft.position.y = length / 2;
        } else if (direction.z !== 0) {
          // Z 轴
          shaft.rotation.x = Math.PI / 2;
          shaft.position.z = length / 2;
        }
        
        axisGroup.add(shaft);
        
        // 创建箭头头部（圆锥体）
        const headGeometry = registerGeometry(
          new THREE.ConeGeometry(0.08, 0.2, 8)
        );
        const headMaterial = registerMaterial(
          new THREE.MeshBasicMaterial({ color })
        );
        const head = registerMesh(new THREE.Mesh(headGeometry, headMaterial));
        
        // 根据方向旋转和定位箭头头部
        if (direction.x !== 0) {
          head.rotation.z = Math.PI / 2;
          head.position.x = length;
        } else if (direction.y !== 0) {
          head.position.y = length;
        } else if (direction.z !== 0) {
          head.rotation.x = -Math.PI / 2;
          head.position.z = length;
        }
        
        axisGroup.add(head);
        return axisGroup;
      };

      // X 轴 - 红色
      const xAxis = createAxisArrow(new THREE.Vector3(1, 0, 0), 0xff0000);
      group.add(xAxis);

      // Y 轴 - 绿色
      const yAxis = createAxisArrow(new THREE.Vector3(0, 1, 0), 0x00ff00);
      group.add(yAxis);

      // Z 轴 - 蓝色
      const zAxis = createAxisArrow(new THREE.Vector3(0, 0, 1), 0x0000ff);
      group.add(zAxis);

      // 添加文字标签（使用 Sprite）
      const createLabel = (text, position) => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = 'rgba(255, 255, 255, 0.9)';
        context.font = 'Bold 32px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 128, 32);
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = registerMaterial(
          new THREE.SpriteMaterial({ map: texture, transparent: true })
        );
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(position);
        sprite.scale.set(0.5, 0.125, 1);
        group.add(sprite);
      };

      createLabel(name, new THREE.Vector3(0, 1.2, 0));

      group.position.copy(position);
      scene.add(group);

      return group;
    };

    // 创建三个演示立方体，展示不同的旋转效果
    const cube1 = createCubeWithAxes('X轴旋转', new THREE.Vector3(-3, 0, 0), '#3b82f6');
    const cube2 = createCubeWithAxes('Y轴旋转', new THREE.Vector3(0, 0, 0), '#10b981');
    const cube3 = createCubeWithAxes('Z轴旋转', new THREE.Vector3(3, 0, 0), '#f59e0b');

    // 创建一个展示旋转顺序的立方体
    const cube4 = createCubeWithAxes('组合旋转', new THREE.Vector3(0, 0, -3), '#8b5cf6');

    // ==================== 光源 ====================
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

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '欧拉角控制面板' });
    gui.close(); // 默认折叠

    // 旋转角度控制（弧度制）
    const rotationParams = {
      // 单个轴旋转
      xRotation: 0,
      yRotation: 0,
      zRotation: 0,
      // 组合旋转
      combinedX: 0,
      combinedY: 0,
      combinedZ: 0,
      // 旋转顺序
      order: 'XYZ',
      // 动画开关
      animateX: false,
      animateY: false,
      animateZ: false,
      animateCombined: false,
      // 动画速度
      animationSpeed: 1,
    };

    // 单个轴旋转控制
    const singleAxisFolder = gui.addFolder('单个轴旋转');
    const xRotationController = singleAxisFolder
      .add(rotationParams, 'xRotation', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('X 轴 (弧度)')
      .onChange((value) => {
        cube1.rotation.x = value;
        degreeDisplay.xDegrees = (value * 180) / Math.PI;
        xDegreesController.updateDisplay();
      });
    const yRotationController = singleAxisFolder
      .add(rotationParams, 'yRotation', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('Y 轴 (弧度)')
      .onChange((value) => {
        cube2.rotation.y = value;
        degreeDisplay.yDegrees = (value * 180) / Math.PI;
        yDegreesController.updateDisplay();
      });
    const zRotationController = singleAxisFolder
      .add(rotationParams, 'zRotation', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('Z 轴 (弧度)')
      .onChange((value) => {
        cube3.rotation.z = value;
        degreeDisplay.zDegrees = (value * 180) / Math.PI;
        zDegreesController.updateDisplay();
      });

    // 添加角度显示（度）
    const degreeDisplay = {
      xDegrees: 0,
      yDegrees: 0,
      zDegrees: 0,
    };
    const xDegreesController = singleAxisFolder
      .add(degreeDisplay, 'xDegrees', -360, 360, 1)
      .name('X 轴 (度)')
      .onChange((value) => {
        rotationParams.xRotation = (value * Math.PI) / 180;
        cube1.rotation.x = rotationParams.xRotation;
        xRotationController.updateDisplay();
      });
    const yDegreesController = singleAxisFolder
      .add(degreeDisplay, 'yDegrees', -360, 360, 1)
      .name('Y 轴 (度)')
      .onChange((value) => {
        rotationParams.yRotation = (value * Math.PI) / 180;
        cube2.rotation.y = rotationParams.yRotation;
        yRotationController.updateDisplay();
      });
    const zDegreesController = singleAxisFolder
      .add(degreeDisplay, 'zDegrees', -360, 360, 1)
      .name('Z 轴 (度)')
      .onChange((value) => {
        rotationParams.zRotation = (value * Math.PI) / 180;
        cube3.rotation.z = rotationParams.zRotation;
        zRotationController.updateDisplay();
      });

    // 组合旋转控制
    const combinedFolder = gui.addFolder('组合旋转');
    const combinedXController = combinedFolder
      .add(rotationParams, 'combinedX', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('X 轴 (弧度)')
      .onChange((value) => {
        cube4.rotation.x = value;
      });
    const combinedYController = combinedFolder
      .add(rotationParams, 'combinedY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('Y 轴 (弧度)')
      .onChange((value) => {
        cube4.rotation.y = value;
      });
    const combinedZController = combinedFolder
      .add(rotationParams, 'combinedZ', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('Z 轴 (弧度)')
      .onChange((value) => {
        cube4.rotation.z = value;
      });

    // 旋转顺序控制
    const orderOptions = ['XYZ', 'YXZ', 'ZXY', 'ZYX', 'YZX', 'XZY'];
    combinedFolder
      .add(rotationParams, 'order', orderOptions)
      .name('旋转顺序')
      .onChange((value) => {
        cube4.rotation.order = value;
      });

    // 动画控制
    const animationFolder = gui.addFolder('动画控制');
    animationFolder
      .add(rotationParams, 'animateX')
      .name('X 轴动画')
      .onChange((value) => {
        if (!value) {
          rotationParams.xRotation = cube1.rotation.x;
        }
      });
    animationFolder
      .add(rotationParams, 'animateY')
      .name('Y 轴动画')
      .onChange((value) => {
        if (!value) {
          rotationParams.yRotation = cube2.rotation.y;
        }
      });
    animationFolder
      .add(rotationParams, 'animateZ')
      .name('Z 轴动画')
      .onChange((value) => {
        if (!value) {
          rotationParams.zRotation = cube3.rotation.z;
        }
      });
    animationFolder
      .add(rotationParams, 'animateCombined')
      .name('组合旋转动画')
      .onChange((value) => {
        if (!value) {
          rotationParams.combinedX = cube4.rotation.x;
          rotationParams.combinedY = cube4.rotation.y;
          rotationParams.combinedZ = cube4.rotation.z;
        }
      });
    animationFolder
      .add(rotationParams, 'animationSpeed', 0.1, 3, 0.1)
      .name('动画速度');

    // 预设按钮
    const presetsFolder = gui.addFolder('预设');
    presetsFolder.add({
      resetAll: () => {
        rotationParams.xRotation = 0;
        rotationParams.yRotation = 0;
        rotationParams.zRotation = 0;
        rotationParams.combinedX = 0;
        rotationParams.combinedY = 0;
        rotationParams.combinedZ = 0;
        cube1.rotation.set(0, 0, 0);
        cube2.rotation.set(0, 0, 0);
        cube3.rotation.set(0, 0, 0);
        cube4.rotation.set(0, 0, 0);
        degreeDisplay.xDegrees = 0;
        degreeDisplay.yDegrees = 0;
        degreeDisplay.zDegrees = 0;
        // 更新所有控制器显示
        xRotationController.updateDisplay();
        yRotationController.updateDisplay();
        zRotationController.updateDisplay();
        combinedXController.updateDisplay();
        combinedYController.updateDisplay();
        combinedZController.updateDisplay();
        xDegreesController.updateDisplay();
        yDegreesController.updateDisplay();
        zDegreesController.updateDisplay();
      },
    }, 'resetAll').name('重置所有');
    presetsFolder.add({
      set45Degrees: () => {
        const rad45 = Math.PI / 4;
        rotationParams.xRotation = rad45;
        rotationParams.yRotation = rad45;
        rotationParams.zRotation = rad45;
        cube1.rotation.x = rad45;
        cube2.rotation.y = rad45;
        cube3.rotation.z = rad45;
        degreeDisplay.xDegrees = 45;
        degreeDisplay.yDegrees = 45;
        degreeDisplay.zDegrees = 45;
        // 更新相关控制器显示
        xRotationController.updateDisplay();
        yRotationController.updateDisplay();
        zRotationController.updateDisplay();
        xDegreesController.updateDisplay();
        yDegreesController.updateDisplay();
        zDegreesController.updateDisplay();
      },
    }, 'set45Degrees').name('设置 45°');
    presetsFolder.add({
      set90Degrees: () => {
        const rad90 = Math.PI / 2;
        rotationParams.xRotation = rad90;
        rotationParams.yRotation = rad90;
        rotationParams.zRotation = rad90;
        cube1.rotation.x = rad90;
        cube2.rotation.y = rad90;
        cube3.rotation.z = rad90;
        degreeDisplay.xDegrees = 90;
        degreeDisplay.yDegrees = 90;
        degreeDisplay.zDegrees = 90;
        // 更新相关控制器显示
        xRotationController.updateDisplay();
        yRotationController.updateDisplay();
        zRotationController.updateDisplay();
        xDegreesController.updateDisplay();
        yDegreesController.updateDisplay();
        zDegreesController.updateDisplay();
      },
    }, 'set90Degrees').name('设置 90°');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      const delta = time * 0.001 * rotationParams.animationSpeed;

      // X 轴旋转动画
      if (rotationParams.animateX) {
        rotationParams.xRotation = delta;
        cube1.rotation.x = rotationParams.xRotation;
        degreeDisplay.xDegrees = (rotationParams.xRotation * 180) / Math.PI;
      }

      // Y 轴旋转动画
      if (rotationParams.animateY) {
        rotationParams.yRotation = delta;
        cube2.rotation.y = rotationParams.yRotation;
        degreeDisplay.yDegrees = (rotationParams.yRotation * 180) / Math.PI;
      }

      // Z 轴旋转动画
      if (rotationParams.animateZ) {
        rotationParams.zRotation = delta;
        cube3.rotation.z = rotationParams.zRotation;
        degreeDisplay.zDegrees = (rotationParams.zRotation * 180) / Math.PI;
      }

      // 组合旋转动画
      if (rotationParams.animateCombined) {
        rotationParams.combinedX = delta * 0.5;
        rotationParams.combinedY = delta * 0.7;
        rotationParams.combinedZ = delta * 0.3;
        cube4.rotation.set(
          rotationParams.combinedX,
          rotationParams.combinedY,
          rotationParams.combinedZ
        );
      }

      // 更新 GUI 显示（在动画运行时更新控制器）
      if (rotationParams.animateX) {
        xRotationController.updateDisplay();
        xDegreesController.updateDisplay();
      }
      if (rotationParams.animateY) {
        yRotationController.updateDisplay();
        yDegreesController.updateDisplay();
      }
      if (rotationParams.animateZ) {
        zRotationController.updateDisplay();
        zDegreesController.updateDisplay();
      }
      if (rotationParams.animateCombined) {
        combinedXController.updateDisplay();
        combinedYController.updateDisplay();
        combinedZController.updateDisplay();
      }

      renderer.render(scene, camera);
    };

    // ==================== 响应式调整 ====================
    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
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
      disposeResources();
    };
  },
};

