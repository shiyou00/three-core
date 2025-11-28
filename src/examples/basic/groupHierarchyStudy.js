/**
 * Group 层级模型学习示例
 *
 * 本示例用于深入理解 Three.js 中的 Group（组）和层级模型。
 * 内容包括：
 * - Group 的基本概念和创建方法
 * - Group 的层级结构（嵌套 Group）
 * - Group 的变换操作（位置、旋转、缩放）
 * - Group 与单个对象的区别
 * - 通过 GUI 控制 Group 的变换
 * - 展示 Group 如何组织复杂模型
 * - 父子关系的变换影响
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
 * Group 层级模型学习示例配置对象
 */
export const groupHierarchyStudy = {
  id: 'group-hierarchy-study',
  title: 'Group 层级模型',
  description: '深入理解 Three.js 中的 Group（组）和层级模型，掌握复杂场景的组织与管理。',
  tags: ['Group', '层级', '组织', '基础'],
  docs: 'https://threejs.org/docs/index.html#api/zh/objects/Group',
  notes: [
    'Group 是 Object3D 的子类，可以包含多个子对象',
    'Group 的变换会应用到所有子对象（位置、旋转、缩放）',
    'Group 可以嵌套，形成层级结构',
    '使用 Group 可以方便地组织和管理复杂的场景',
    'Group 的变换是相对于父对象的局部坐标系',
    '可以通过 add() 和 remove() 方法动态管理子对象',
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
        position: { x: 12, y: 8, z: 12 },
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
        groundSize: 30,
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

    // ==================== 创建演示模型 ====================

    /**
     * 创建一个简单的立方体
     */
    const createCube = (size, color, position) => {
      const geometry = registerGeometry(new THREE.BoxGeometry(size, size, size));
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const cube = registerMesh(new THREE.Mesh(geometry, material));
      cube.position.copy(position);
      cube.castShadow = true;
      cube.receiveShadow = true;
      return cube;
    };

    /**
     * 创建一个带标签的组
     */
    const createLabeledGroup = (name, position, color) => {
      const group = new THREE.Group();
      group.name = name;
      group.position.copy(position);

      // 创建中心立方体
      const centerCube = createCube(0.8, color, new THREE.Vector3(0, 0, 0));
      group.add(centerCube);

      // 创建标签（使用 Sprite）
      const createLabel = (text) => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = 'rgba(255, 255, 255, 0.9)';
        context.font = 'Bold 28px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 128, 32);
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = registerMaterial(
          new THREE.SpriteMaterial({ map: texture, transparent: true })
        );
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.set(0, 1.2, 0);
        sprite.scale.set(0.6, 0.15, 1);
        return sprite;
      };

      const label = createLabel(name);
      group.add(label);

      return group;
    };

    // 示例 1: 基本 Group - 三个独立的立方体
    const basicGroup = new THREE.Group();
    basicGroup.name = '基本Group';
    basicGroup.position.set(-6, 0, 0);

    const cube1 = createCube(0.6, '#3b82f6', new THREE.Vector3(-1, 0, 0));
    const cube2 = createCube(0.6, '#10b981', new THREE.Vector3(0, 0, 0));
    const cube3 = createCube(0.6, '#f59e0b', new THREE.Vector3(1, 0, 0));

    basicGroup.add(cube1);
    basicGroup.add(cube2);
    basicGroup.add(cube3);
    scene.add(basicGroup);

    // 示例 2: 嵌套 Group - 层级结构
    const parentGroup = new THREE.Group();
    parentGroup.name = '父Group';
    parentGroup.position.set(0, 0, 0);

    // 创建子 Group 1
    const childGroup1 = new THREE.Group();
    childGroup1.name = '子Group1';
    childGroup1.position.set(-2, 0, 0);

    const childCube1 = createCube(0.5, '#8b5cf6', new THREE.Vector3(0, 0, 0));
    const childCube2 = createCube(0.5, '#ec4899', new THREE.Vector3(0.8, 0, 0));
    childGroup1.add(childCube1);
    childGroup1.add(childCube2);

    // 创建子 Group 2
    const childGroup2 = new THREE.Group();
    childGroup2.name = '子Group2';
    childGroup2.position.set(2, 0, 0);

    const childCube3 = createCube(0.5, '#06b6d4', new THREE.Vector3(0, 0, 0));
    const childCube4 = createCube(0.5, '#f97316', new THREE.Vector3(0.8, 0, 0));
    childGroup2.add(childCube3);
    childGroup2.add(childCube4);

    // 将子 Group 添加到父 Group
    parentGroup.add(childGroup1);
    parentGroup.add(childGroup2);
    scene.add(parentGroup);

    // 示例 3: 复杂模型 - 机器人手臂（展示层级变换）
    const createRobotArm = () => {
      const armGroup = new THREE.Group();
      armGroup.name = '机器人手臂';
      armGroup.position.set(6, 0, 0);

      // 基座
      const baseGeometry = registerGeometry(new THREE.CylinderGeometry(0.4, 0.5, 0.3, 16));
      const baseMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.6, roughness: 0.3 })
      );
      const base = registerMesh(new THREE.Mesh(baseGeometry, baseMaterial));
      base.position.y = 0.15;
      base.castShadow = true;
      armGroup.add(base);

      // 第一段手臂（肩部）
      const shoulderGroup = new THREE.Group();
      shoulderGroup.name = '肩部';
      shoulderGroup.position.y = 0.3;

      const shoulderGeometry = registerGeometry(new THREE.BoxGeometry(0.3, 0.8, 0.3));
      const shoulderMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.5, roughness: 0.4 })
      );
      const shoulder = registerMesh(new THREE.Mesh(shoulderGeometry, shoulderMaterial));
      shoulder.position.y = 0.4;
      shoulder.castShadow = true;
      shoulderGroup.add(shoulder);

      // 第二段手臂（肘部）
      const elbowGroup = new THREE.Group();
      elbowGroup.name = '肘部';
      elbowGroup.position.set(0, 0.8, 0);

      const elbowGeometry = registerGeometry(new THREE.BoxGeometry(0.25, 0.6, 0.25));
      const elbowMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.5, roughness: 0.4 })
      );
      const elbow = registerMesh(new THREE.Mesh(elbowGeometry, elbowMaterial));
      elbow.position.y = 0.3;
      elbow.castShadow = true;
      elbowGroup.add(elbow);

      // 第三段手臂（手腕）
      const wristGroup = new THREE.Group();
      wristGroup.name = '手腕';
      wristGroup.position.set(0, 0.6, 0);

      const wristGeometry = registerGeometry(new THREE.BoxGeometry(0.2, 0.4, 0.2));
      const wristMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.5, roughness: 0.4 })
      );
      const wrist = registerMesh(new THREE.Mesh(wristGeometry, wristMaterial));
      wrist.position.y = 0.2;
      wrist.castShadow = true;
      wristGroup.add(wrist);

      // 手部（末端执行器）
      const handGeometry = registerGeometry(new THREE.BoxGeometry(0.15, 0.15, 0.3));
      const handMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.5, roughness: 0.4 })
      );
      const hand = registerMesh(new THREE.Mesh(handGeometry, handMaterial));
      hand.position.set(0, 0.4, 0);
      hand.castShadow = true;
      wristGroup.add(hand);

      // 组装层级结构
      elbowGroup.add(wristGroup);
      shoulderGroup.add(elbowGroup);
      armGroup.add(shoulderGroup);

      return { armGroup, shoulderGroup, elbowGroup, wristGroup };
    };

    const { armGroup, shoulderGroup, elbowGroup, wristGroup } = createRobotArm();
    scene.add(armGroup);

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
    const gui = new GUI({ title: 'Group 控制面板' });
    gui.close(); // 默认折叠

    // 基本 Group 控制
    const basicGroupParams = {
      positionX: -6,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
      scale: 1,
    };

    const basicGroupFolder = gui.addFolder('基本 Group');
    basicGroupFolder
      .add(basicGroupParams, 'positionX', -10, 10, 0.1)
      .name('位置 X')
      .onChange((value) => {
        basicGroup.position.x = value;
      });
    basicGroupFolder
      .add(basicGroupParams, 'positionY', -5, 5, 0.1)
      .name('位置 Y')
      .onChange((value) => {
        basicGroup.position.y = value;
      });
    basicGroupFolder
      .add(basicGroupParams, 'positionZ', -10, 10, 0.1)
      .name('位置 Z')
      .onChange((value) => {
        basicGroup.position.z = value;
      });
    basicGroupFolder
      .add(basicGroupParams, 'rotationY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('旋转 Y (弧度)')
      .onChange((value) => {
        basicGroup.rotation.y = value;
      });
    basicGroupFolder
      .add(basicGroupParams, 'scale', 0.5, 2, 0.1)
      .name('缩放')
      .onChange((value) => {
        basicGroup.scale.set(value, value, value);
      });

    // 嵌套 Group 控制
    const parentGroupParams = {
      positionX: 0,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
    };

    const childGroup1Params = {
      positionX: -2,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
    };

    const childGroup2Params = {
      positionX: 2,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
    };

    const parentGroupFolder = gui.addFolder('父 Group');
    parentGroupFolder
      .add(parentGroupParams, 'positionX', -5, 5, 0.1)
      .name('位置 X')
      .onChange((value) => {
        parentGroup.position.x = value;
      });
    parentGroupFolder
      .add(parentGroupParams, 'rotationY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('旋转 Y (弧度)')
      .onChange((value) => {
        parentGroup.rotation.y = value;
      });

    const childGroup1Folder = parentGroupFolder.addFolder('子 Group 1');
    childGroup1Folder
      .add(childGroup1Params, 'positionX', -5, 5, 0.1)
      .name('位置 X (相对父Group)')
      .onChange((value) => {
        childGroup1.position.x = value;
      });
    childGroup1Folder
      .add(childGroup1Params, 'rotationY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('旋转 Y (弧度)')
      .onChange((value) => {
        childGroup1.rotation.y = value;
      });

    const childGroup2Folder = parentGroupFolder.addFolder('子 Group 2');
    childGroup2Folder
      .add(childGroup2Params, 'positionX', -5, 5, 0.1)
      .name('位置 X (相对父Group)')
      .onChange((value) => {
        childGroup2.position.x = value;
      });
    childGroup2Folder
      .add(childGroup2Params, 'rotationY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('旋转 Y (弧度)')
      .onChange((value) => {
        childGroup2.rotation.y = value;
      });

    // 机器人手臂控制
    const armParams = {
      baseRotationY: 0,
      shoulderRotationZ: 0,
      elbowRotationZ: 0,
      wristRotationZ: 0,
      animate: false,
      animationSpeed: 1,
    };

    const armFolder = gui.addFolder('机器人手臂');
    armFolder
      .add(armParams, 'baseRotationY', -Math.PI * 2, Math.PI * 2, 0.01)
      .name('基座旋转 Y')
      .onChange((value) => {
        armGroup.rotation.y = value;
      });
    armFolder
      .add(armParams, 'shoulderRotationZ', -Math.PI / 2, Math.PI / 2, 0.01)
      .name('肩部旋转 Z')
      .onChange((value) => {
        shoulderGroup.rotation.z = value;
      });
    armFolder
      .add(armParams, 'elbowRotationZ', -Math.PI / 2, Math.PI / 2, 0.01)
      .name('肘部旋转 Z')
      .onChange((value) => {
        elbowGroup.rotation.z = value;
      });
    armFolder
      .add(armParams, 'wristRotationZ', -Math.PI / 2, Math.PI / 2, 0.01)
      .name('手腕旋转 Z')
      .onChange((value) => {
        wristGroup.rotation.z = value;
      });
    armFolder.add(armParams, 'animate').name('动画');
    armFolder
      .add(armParams, 'animationSpeed', 0.1, 3, 0.1)
      .name('动画速度');

    // 预设按钮
    const presetsFolder = gui.addFolder('预设');
    presetsFolder.add({
      resetAll: () => {
        basicGroupParams.positionX = -6;
        basicGroupParams.positionY = 0;
        basicGroupParams.positionZ = 0;
        basicGroupParams.rotationY = 0;
        basicGroupParams.scale = 1;
        basicGroup.position.set(-6, 0, 0);
        basicGroup.rotation.set(0, 0, 0);
        basicGroup.scale.set(1, 1, 1);

        parentGroupParams.positionX = 0;
        parentGroupParams.rotationY = 0;
        parentGroup.position.set(0, 0, 0);
        parentGroup.rotation.set(0, 0, 0);

        childGroup1Params.positionX = -2;
        childGroup1Params.rotationY = 0;
        childGroup1.position.set(-2, 0, 0);
        childGroup1.rotation.set(0, 0, 0);

        childGroup2Params.positionX = 2;
        childGroup2Params.rotationY = 0;
        childGroup2.position.set(2, 0, 0);
        childGroup2.rotation.set(0, 0, 0);

        armParams.baseRotationY = 0;
        armParams.shoulderRotationZ = 0;
        armParams.elbowRotationZ = 0;
        armParams.wristRotationZ = 0;
        armGroup.rotation.set(0, 0, 0);
        shoulderGroup.rotation.set(0, 0, 0);
        elbowGroup.rotation.set(0, 0, 0);
        wristGroup.rotation.set(0, 0, 0);
      },
    }, 'resetAll').name('重置所有');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      if (armParams.animate) {
        const delta = time * 0.001 * armParams.animationSpeed;
        armParams.baseRotationY = Math.sin(delta * 0.3) * Math.PI;
        armParams.shoulderRotationZ = Math.sin(delta * 0.5) * (Math.PI / 3);
        armParams.elbowRotationZ = Math.sin(delta * 0.7) * (Math.PI / 4);
        armParams.wristRotationZ = Math.sin(delta * 0.9) * (Math.PI / 6);

        armGroup.rotation.y = armParams.baseRotationY;
        shoulderGroup.rotation.z = armParams.shoulderRotationZ;
        elbowGroup.rotation.z = armParams.elbowRotationZ;
        wristGroup.rotation.z = armParams.wristRotationZ;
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

