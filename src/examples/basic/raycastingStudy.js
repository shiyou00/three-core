/**
 * 射线拾取（Raycasting）学习示例
 *
 * 本示例用于深入理解 Three.js 中的射线拾取系统（Raycaster）。
 * 内容包括：
 * - Raycaster 的基本概念和使用方法
 * - 鼠标点击拾取模型
 * - 鼠标悬停高亮效果
 * - 多对象拾取
 * - 通过 GUI 控制射线拾取参数
 * - 显示拾取信息（对象名称、位置等）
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
 * 射线拾取学习示例配置对象
 */
export const raycastingStudy = {
  id: 'raycasting-study',
  title: '射线拾取 Raycaster',
  description: '深入理解 Three.js 中的射线拾取系统（Raycaster），掌握鼠标交互的实现方法。',
  tags: ['射线拾取', 'Raycaster', '鼠标交互', '3D 拾取'],
  docs: 'https://threejs.org/docs/index.html#api/zh/core/Raycaster',
  notes: [
    'Raycaster 用于检测鼠标点击或触摸与 3D 对象的交互',
    '通过将屏幕坐标转换为世界坐标来创建射线',
    'raycaster.intersectObjects() 返回与射线相交的对象数组',
    '相交结果按距离排序，最近的在前',
    '可以设置拾取层级，只拾取特定类型的对象',
    '鼠标悬停高亮是常见的交互模式',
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
        background: '#0a0a0a',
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

    // ==================== 创建演示对象 ====================

    /**
     * 创建一个可拾取的立方体
     */
    const createPickableCube = (position, color, name) => {
      const geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.name = name; // 设置名称，便于识别
      mesh.userData.isPickable = true; // 标记为可拾取
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    /**
     * 创建一个可拾取的球体
     */
    const createPickableSphere = (position, color, name) => {
      const geometry = registerGeometry(new THREE.SphereGeometry(0.8, 32, 32));
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.name = name;
      mesh.userData.isPickable = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    /**
     * 创建一个可拾取的圆环
     */
    const createPickableTorus = (position, color, name) => {
      const geometry = registerGeometry(new THREE.TorusGeometry(0.6, 0.2, 16, 32));
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.name = name;
      mesh.userData.isPickable = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    // 创建多个演示对象
    const cube1 = createPickableCube(new THREE.Vector3(-3, 1, 0), '#3b82f6', '蓝色立方体');
    const cube2 = createPickableCube(new THREE.Vector3(0, 1, 0), '#10b981', '绿色立方体');
    const cube3 = createPickableCube(new THREE.Vector3(3, 1, 0), '#f59e0b', '橙色立方体');
    const sphere1 = createPickableSphere(new THREE.Vector3(-3, 1, -3), '#8b5cf6', '紫色球体');
    const sphere2 = createPickableSphere(new THREE.Vector3(0, 1, -3), '#ec4899', '粉色球体');
    const sphere3 = createPickableSphere(new THREE.Vector3(3, 1, -3), '#06b6d4', '青色球体');
    const torus1 = createPickableTorus(new THREE.Vector3(-3, 1, 3), '#ef4444', '红色圆环');
    const torus2 = createPickableTorus(new THREE.Vector3(0, 1, 3), '#84cc16', '黄绿色圆环');
    const torus3 = createPickableTorus(new THREE.Vector3(3, 1, 3), '#f97316', '橙红色圆环');

    // 收集所有可拾取的对象
    const pickableObjects = [cube1, cube2, cube3, sphere1, sphere2, sphere3, torus1, torus2, torus3];

    // ==================== 光源 ====================
    createStandardLights({
      scene,
      options: {
        ambient: {
          color: '#ffffff',
          intensity: 0.4,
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

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 20;

    // ==================== 射线拾取系统 ====================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(0, 0); // 初始化为屏幕中心

    // 当前选中的对象
    let selectedObject = null;
    // 当前悬停的对象
    let hoveredObject = null;
    // 原始材质（用于恢复）
    const originalMaterials = new Map();
    // 高亮材质
    const highlightMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: '#ffff00',
        metalness: 0.5,
        roughness: 0.3,
        emissive: '#ffff00',
        emissiveIntensity: 0.3,
      })
    );
    // 选中材质
    const selectedMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: '#00ff00',
        metalness: 0.5,
        roughness: 0.3,
        emissive: '#00ff00',
        emissiveIntensity: 0.5,
      })
    );

    /**
     * 将屏幕坐标转换为归一化设备坐标（NDC）
     * NDC 范围：x 和 y 都在 [-1, 1] 之间
     */
    const updateMousePosition = (event) => {
      const { width, height } = getSize();
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / height) * 2 + 1;
    };

    /**
     * 执行射线拾取
     */
    const performRaycast = () => {
      // 从相机位置和鼠标位置创建射线
      raycaster.setFromCamera(mouse, camera);

      // 检测与可拾取对象的相交
      const intersects = raycaster.intersectObjects(pickableObjects, false);

      return intersects.length > 0 ? intersects[0] : null;
    };

    /**
     * 清除高亮效果
     */
    const clearHighlight = () => {
      if (hoveredObject && hoveredObject !== selectedObject) {
        const originalMaterial = originalMaterials.get(hoveredObject);
        if (originalMaterial) {
          hoveredObject.material = originalMaterial;
        }
        hoveredObject = null;
      }
    };

    /**
     * 设置高亮效果
     */
    const setHighlight = (object) => {
      if (object && object !== selectedObject) {
        // 保存原始材质
        if (!originalMaterials.has(object)) {
          originalMaterials.set(object, object.material);
        }
        hoveredObject = object;
        object.material = highlightMaterial;
      }
    };

    /**
     * 设置选中效果
     */
    const setSelected = (object) => {
      // 清除之前的选中
      if (selectedObject) {
        const originalMaterial = originalMaterials.get(selectedObject);
        if (originalMaterial) {
          selectedObject.material = originalMaterial;
        }
      }

      // 设置新的选中
      if (object) {
        // 保存原始材质
        if (!originalMaterials.has(object)) {
          originalMaterials.set(object, object.material);
        }
        selectedObject = object;
        object.material = selectedMaterial;
      } else {
        selectedObject = null;
      }
    };

    // ==================== 鼠标事件处理 ====================

    /**
     * 鼠标移动事件：处理悬停高亮
     */
    const onMouseMove = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      clearHighlight();

      if (intersect && intersect.object !== selectedObject) {
        setHighlight(intersect.object);
      }

      // 如果启用了射线显示，更新射线可视化
      if (raycastParams.showRay) {
        updateRayHelper();
        // 确保射线对象的世界矩阵已更新
        if (rayHelper) {
          rayHelper.updateMatrixWorld();
        }
      }
    };

    /**
     * 鼠标点击事件：处理选中
     */
    const onMouseClick = (event) => {
      updateMousePosition(event);
      const intersect = performRaycast();

      if (intersect) {
        // 如果点击的是已选中的对象，则取消选中
        if (selectedObject === intersect.object) {
          setSelected(null);
        } else {
          setSelected(intersect.object);
        }
      } else {
        // 点击空白处，取消选中
        setSelected(null);
      }
    };

    // 添加事件监听器
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onMouseClick);

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '射线拾取控制面板' });
    gui.close(); // 默认折叠

    // 射线拾取参数
    const raycastParams = {
      enabled: true,
      showRay: false,
      threshold: 0.1,
    };

    const mainFolder = gui.addFolder('射线拾取设置');
    mainFolder
      .add(raycastParams, 'enabled')
      .name('启用拾取')
      .onChange((value) => {
        if (!value) {
          clearHighlight();
          setSelected(null);
        }
      });
    mainFolder.add(raycastParams, 'showRay').name('显示射线');
    mainFolder
      .add(raycastParams, 'threshold', 0, 1, 0.01)
      .name('拾取阈值')
      .onChange((value) => {
        raycaster.params.Points.threshold = value;
        raycaster.params.Line.threshold = value;
      });

    // 高亮效果参数
    const highlightParams = {
      highlightColor: '#ffff00',
      highlightIntensity: 0.3,
      selectedColor: '#00ff00',
      selectedIntensity: 0.5,
    };

    const highlightFolder = gui.addFolder('高亮效果');
    highlightFolder
      .addColor(highlightParams, 'highlightColor')
      .name('悬停颜色')
      .onChange((value) => {
        highlightMaterial.color.set(value);
        highlightMaterial.emissive.set(value);
      });
    highlightFolder
      .add(highlightParams, 'highlightIntensity', 0, 1, 0.1)
      .name('悬停强度')
      .onChange((value) => {
        highlightMaterial.emissiveIntensity = value;
      });
    highlightFolder
      .addColor(highlightParams, 'selectedColor')
      .name('选中颜色')
      .onChange((value) => {
        selectedMaterial.color.set(value);
        selectedMaterial.emissive.set(value);
      });
    highlightFolder
      .add(highlightParams, 'selectedIntensity', 0, 1, 0.1)
      .name('选中强度')
      .onChange((value) => {
        selectedMaterial.emissiveIntensity = value;
      });

    // 信息显示
    const infoFolder = gui.addFolder('拾取信息');
    const infoDisplay = {
      objectName: '无',
      objectType: '无',
      position: '无',
      distance: '无',
    };

    infoFolder.add(infoDisplay, 'objectName').name('对象名称').listen();
    infoFolder.add(infoDisplay, 'objectType').name('对象类型').listen();
    infoFolder.add(infoDisplay, 'position').name('位置').listen();
    infoFolder.add(infoDisplay, 'distance').name('距离').listen();

    // 更新信息显示
    const updateInfo = (intersect) => {
      if (intersect) {
        infoDisplay.objectName = intersect.object.name || '未命名';
        infoDisplay.objectType = intersect.object.type;
        const pos = intersect.object.position;
        infoDisplay.position = `(${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})`;
        infoDisplay.distance = intersect.distance.toFixed(2);
      } else {
        infoDisplay.objectName = '无';
        infoDisplay.objectType = '无';
        infoDisplay.position = '无';
        infoDisplay.distance = '无';
      }
    };

    // 射线可视化（可选）
    let rayHelper = null;
    let rayGeometry = null;
    let rayMaterial = null;

    const updateRayHelper = () => {
      if (!raycastParams.showRay) {
        // 如果关闭显示，移除射线
        if (rayHelper) {
          scene.remove(rayHelper);
          rayHelper = null;
        }
        return;
      }

      // 先更新射线（使用当前鼠标位置）
      raycaster.setFromCamera(mouse, camera);

      const length = 20; // 射线长度
      // 使用相机位置作为起点（更可靠）
      const origin = camera.position.clone();
      // 计算射线终点（起点 + 方向 * 长度）
      const direction = raycaster.ray.direction.clone().multiplyScalar(length);
      const end = origin.clone().add(direction);

      // 如果射线辅助对象不存在，创建它
      if (!rayHelper) {
        rayGeometry = registerGeometry(
          new THREE.BufferGeometry().setFromPoints([origin, end])
        );
        // 使用更粗的线条材质（linewidth 在 WebGL 中可能不起作用，所以使用更亮的颜色）
        rayMaterial = registerMaterial(
          new THREE.LineBasicMaterial({ 
            color: '#00ff00',
            linewidth: 3, // 注意：WebGL 中 linewidth 可能不起作用
            depthTest: true, // 启用深度测试
            depthWrite: true, // 启用深度写入
          })
        );
        rayHelper = registerMesh(new THREE.Line(rayGeometry, rayMaterial));
        // 确保射线在场景中正确渲染
        rayHelper.renderOrder = 999; // 设置较高的渲染顺序
        // 重要：更新对象的世界矩阵，确保变换正确应用
        rayHelper.updateMatrixWorld();
        scene.add(rayHelper);
      } else {
        // 如果已存在，只更新几何体的顶点
        const positions = rayGeometry.attributes.position;
        if (positions) {
          positions.setXYZ(0, origin.x, origin.y, origin.z);
          positions.setXYZ(1, end.x, end.y, end.z);
          positions.needsUpdate = true;
        }
      }
    };

    // 监听射线显示开关
    mainFolder
      .add(raycastParams, 'showRay')
      .name('显示射线')
      .onChange(() => {
        updateRayHelper();
      });

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

      // 更新信息显示
      if (raycastParams.enabled) {
        const intersect = performRaycast();
        updateInfo(intersect);
      }

      // 更新射线可视化（每一帧都更新，确保相机移动时也能正确显示）
      if (raycastParams.showRay) {
        // 如果射线不存在，先创建它
        if (!rayHelper) {
          updateRayHelper();
        } else {
          // 只更新已存在的射线，避免频繁创建/销毁
          raycaster.setFromCamera(mouse, camera);
          const length = 20;
          const origin = camera.position.clone();
          const direction = raycaster.ray.direction.clone().multiplyScalar(length);
          const end = origin.clone().add(direction);
          
          const positions = rayGeometry.attributes.position;
          if (positions) {
            positions.setXYZ(0, origin.x, origin.y, origin.z);
            positions.setXYZ(1, end.x, end.y, end.z);
            positions.needsUpdate = true;
          }
          
          // 重要：更新对象的世界矩阵，确保变换正确应用
          rayHelper.updateMatrixWorld();
        }
      }

      // 让对象缓慢旋转，便于观察
      pickableObjects.forEach((obj) => {
        obj.rotation.y += 0.005;
      });

      // 在渲染前更新场景中所有对象的世界矩阵
      // 这对于确保射线等动态对象正确显示很重要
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
    
    // 初始化射线显示（如果启用）
    if (raycastParams.showRay) {
      updateRayHelper();
    }
    
    animate(0);

    // ==================== 清理函数 ====================
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onMouseClick);
      gui.destroy();
      controls.dispose();
      disposeResources();
    };
  },
};

