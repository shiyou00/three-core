/**
 * CSS3DRenderer 结合射线拾取学习示例
 *
 * 本示例用于深入理解 Three.js 中的 CSS3DRenderer 和射线拾取的结合使用。
 * 内容包括：
 * - CSS3DRenderer 的基本概念和使用方法
 * - CSS3DObject 和 CSS3DSprite 的区别
 * - 在 3D 空间中放置 HTML 元素
 * - 使用 Raycaster 检测鼠标与 CSS3D 对象的交互
 * - 鼠标悬停时高亮或显示信息
 * - 点击 HTML 元素触发操作
 * - 动态更新 HTML 元素内容
 * - 同时使用 WebGLRenderer 和 CSS3DRenderer（双渲染器）
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * CSS3DRenderer 结合射线拾取学习示例配置对象
 */
export const css3dRaycastingStudy = {
  id: 'css3d-raycasting-study',
  title: 'CSS3D 渲染器与射线拾取',
  description: '深入理解 CSS3DRenderer 的使用，结合 Raycaster 实现 HTML 元素与 3D 场景的交互。',
  tags: ['CSS3DRenderer', '射线拾取', 'Raycaster', 'HTML 交互', '双渲染器'],
  docs: 'https://threejs.org/docs/index.html#api/zh/renderers/CSS3DRenderer',
  notes: [
    'CSS3DRenderer 可以将 HTML/CSS 元素渲染到 3D 场景中',
    'CSS3DObject 用于固定大小的 HTML 元素，始终面向相机',
    'CSS3DSprite 用于固定大小的 HTML 元素，但可以旋转',
    '需要同时使用 WebGLRenderer 和 CSS3DRenderer 实现混合渲染',
    'Raycaster 可以检测鼠标与 CSS3D 对象的交互',
    'CSS3D 对象需要添加到场景中才能被射线检测到',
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
    // WebGL 渲染器：用于渲染 3D 几何体和材质
    const webglRenderer = createRenderer({
      canvas,
      options: {
        shadowMap: true,
        shadowMapType: THREE.PCFSoftShadowMap,
      },
    });

    // CSS3D 渲染器：用于渲染 HTML 元素到 3D 场景中
    // CSS3DRenderer 需要一个容器元素来放置 HTML 元素
    // 重要：CSS3D 容器必须与 canvas 完全重叠，确保标签定位正确
    const container = canvas.parentElement; // 获取 canvas 的父容器（.three-canvas）
    
    // 确保容器有相对定位，这样绝对定位的子元素可以相对于它定位
    const containerStyle = window.getComputedStyle(container);
    if (containerStyle.position === 'static') {
      container.style.position = 'relative';
    }
    
    // 获取容器尺寸（与 canvas 一致）
    const { width, height } = getSize();
    
    // 创建 CSS3D 容器，完全覆盖 canvas
    const css3dContainer = document.createElement('div');
    css3dContainer.style.position = 'absolute';
    css3dContainer.style.top = '0';
    css3dContainer.style.left = '0';
    css3dContainer.style.width = '100%';
    css3dContainer.style.height = '100%';
    css3dContainer.style.pointerEvents = 'none'; // 允许鼠标事件穿透到 canvas
    css3dContainer.style.overflow = 'hidden'; // 确保内容不溢出
    // 将 CSS3D 容器添加到 canvas 的父容器中，与 canvas 同级
    container.appendChild(css3dContainer);
    
    const css3dRenderer = new CSS3DRenderer();
    css3dRenderer.setSize(width, height); // 使用容器的实际尺寸
    css3dRenderer.domElement.style.position = 'absolute';
    css3dRenderer.domElement.style.top = '0';
    css3dRenderer.domElement.style.left = '0';
    css3dRenderer.domElement.style.width = '100%';
    css3dRenderer.domElement.style.height = '100%';
    css3dRenderer.domElement.style.pointerEvents = 'none'; // 允许鼠标事件穿透
    css3dRenderer.domElement.style.overflow = 'hidden'; // 确保内容不溢出
    css3dContainer.appendChild(css3dRenderer.domElement);

    // ==================== 场景与相机 ====================
    const { scene, camera } = createSceneAndCamera({
      sceneOptions: {
        background: '#0f172a', // 深色背景
      },
      cameraOptions: {
        fov: 50,
        position: { x: 8, y: 6, z: 8 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    });

    // CSS3D 场景：用于放置 CSS3D 对象
    const css3dScene = new THREE.Scene();

    // ==================== 资源管理 ====================
    const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
      createResourceManager();

    // CSS3D 对象数组，用于清理
    const css3dObjects = [];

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

    // ==================== 3D 对象 ====================
    // 创建一些可交互的 3D 对象
    const pickableObjects = [];

    // 立方体 1
    const cube1Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube1Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.7, roughness: 0.3 })
    );
    const cube1 = registerMesh(new THREE.Mesh(cube1Geometry, cube1Material));
    cube1.position.set(-3, 0.5, 0);
    cube1.castShadow = true;
    cube1.receiveShadow = true;
    cube1.userData.name = '蓝色立方体';
    cube1.userData.description = '这是一个蓝色的金属立方体';
    scene.add(cube1);
    pickableObjects.push(cube1);

    // 立方体 2
    const cube2Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube2Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.7, roughness: 0.3 })
    );
    const cube2 = registerMesh(new THREE.Mesh(cube2Geometry, cube2Material));
    cube2.position.set(0, 0.5, 0);
    cube2.castShadow = true;
    cube2.receiveShadow = true;
    cube2.userData.name = '红色立方体';
    cube2.userData.description = '这是一个红色的金属立方体';
    scene.add(cube2);
    pickableObjects.push(cube2);

    // 立方体 3
    const cube3Geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cube3Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.7, roughness: 0.3 })
    );
    const cube3 = registerMesh(new THREE.Mesh(cube3Geometry, cube3Material));
    cube3.position.set(3, 0.5, 0);
    cube3.castShadow = true;
    cube3.receiveShadow = true;
    cube3.userData.name = '绿色立方体';
    cube3.userData.description = '这是一个绿色的金属立方体';
    scene.add(cube3);
    pickableObjects.push(cube3);

    // 球体
    const sphereGeometry = registerGeometry(new THREE.SphereGeometry(0.8, 32, 32));
    const sphereMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.7, roughness: 0.3 })
    );
    const sphere = registerMesh(new THREE.Mesh(sphereGeometry, sphereMaterial));
    sphere.position.set(-1.5, 0.8, -2);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    sphere.userData.name = '橙色球体';
    sphere.userData.description = '这是一个橙色的金属球体';
    scene.add(sphere);
    pickableObjects.push(sphere);

    // 圆柱体
    const cylinderGeometry = registerGeometry(new THREE.CylinderGeometry(0.6, 0.6, 1.5, 32));
    const cylinderMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#8b5cf6', metalness: 0.7, roughness: 0.3 })
    );
    const cylinder = registerMesh(new THREE.Mesh(cylinderGeometry, cylinderMaterial));
    cylinder.position.set(1.5, 0.75, -2);
    cylinder.castShadow = true;
    cylinder.receiveShadow = true;
    cylinder.userData.name = '紫色圆柱体';
    cylinder.userData.description = '这是一个紫色的金属圆柱体';
    scene.add(cylinder);
    pickableObjects.push(cylinder);

    // ==================== CSS3D 标签 ====================
    /**
     * 创建 CSS3D 标签函数
     * 
     * @param {THREE.Object3D} object - 要附加标签的 3D 对象
     * @param {string} text - 标签文本
     * @param {Object} options - 选项
     * @param {string} options.color - 标签颜色
     * @param {number} options.offsetY - Y 轴偏移量
     * @returns {THREE.CSS3DObject} 返回 CSS3D 对象
     */
    const createCSS3DLabel = (object, text, options = {}) => {
      const { color = '#ffffff', offsetY = 1.2 } = options;

      // 创建 HTML 元素
      const element = document.createElement('div');
      element.className = 'css3d-label';
      element.style.cssText = `
        padding: 8px 16px;
        background: rgba(0, 0, 0, 0.8);
        color: ${color};
        border: 2px solid ${color};
        border-radius: 8px;
        font-size: 14px;
        font-weight: bold;
        white-space: nowrap;
        pointer-events: auto;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        user-select: none;
      `;
      element.textContent = text;

      // 创建 CSS3D 对象
      // CSS3DObject 会始终面向相机，适合用作标签
      const css3dObject = new CSS3DObject(element);
      css3dObject.scale.set(0.01, 0.01, 0.01); // CSS3D 使用米为单位，需要缩放
      css3dObject.position.copy(object.position);
      css3dObject.position.y += offsetY;
      css3dObject.userData.targetObject = object; // 保存关联的 3D 对象
      css3dObject.userData.element = element; // 保存 HTML 元素引用

      // 添加到 CSS3D 场景
      css3dScene.add(css3dObject);
      css3dObjects.push(css3dObject);

      return css3dObject;
    };

    // 为每个对象创建标签
    const labels = {};
    pickableObjects.forEach((obj) => {
      labels[obj.userData.name] = createCSS3DLabel(obj, obj.userData.name, {
        color: obj.material.color.getHexString() ? `#${obj.material.color.getHexString()}` : '#ffffff',
        offsetY: 1.2,
      });
    });

    // ==================== 射线拾取 ====================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredObject = null;
    let selectedObject = null;

    // 高亮材质
    const highlightMaterial = new THREE.MeshStandardMaterial({
      color: '#ffff00',
      metalness: 0.7,
      roughness: 0.3,
      emissive: '#ffff00',
      emissiveIntensity: 0.5,
    });

    // 存储原始材质
    const originalMaterials = new Map();

    /**
     * 更新鼠标位置
     */
    const updateMousePosition = (event) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    /**
     * 执行射线拾取
     * 注意：CSS3D 对象不能直接通过 Raycaster 拾取，需要单独处理
     */
    const performRaycast = () => {
      raycaster.setFromCamera(mouse, camera);
      // 只对 3D 网格对象进行射线拾取
      const intersects = raycaster.intersectObjects(pickableObjects, false);
      return intersects.length > 0 ? intersects[0] : null;
    };

    /**
     * 检查鼠标是否悬停在 CSS3D 标签上
     * 通过计算 CSS3D 对象在屏幕上的位置来判断
     */
    const checkCSS3DHover = (event) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      // 遍历所有 CSS3D 对象，检查鼠标是否在其范围内
      for (const css3dObj of css3dObjects) {
        const element = css3dObj.userData.element;
        if (!element) continue;

        // 获取元素在屏幕上的位置和尺寸
        const elementRect = element.getBoundingClientRect();
        const elementLeft = elementRect.left - rect.left;
        const elementTop = elementRect.top - rect.top;
        const elementWidth = elementRect.width;
        const elementHeight = elementRect.height;

        // 检查鼠标是否在元素范围内
        if (
          mouseX >= elementLeft &&
          mouseX <= elementLeft + elementWidth &&
          mouseY >= elementTop &&
          mouseY <= elementTop + elementHeight
        ) {
          return css3dObj;
        }
      }
      return null;
    };

    /**
     * 清除高亮
     */
    const clearHighlight = () => {
      if (hoveredObject && hoveredObject !== selectedObject) {
        if (hoveredObject.isMesh) {
          // 恢复原始材质
          const originalMaterial = originalMaterials.get(hoveredObject);
          if (originalMaterial) {
            hoveredObject.material = originalMaterial;
            originalMaterials.delete(hoveredObject);
          }
        } else if (hoveredObject instanceof CSS3DObject) {
          // 恢复 CSS3D 标签样式
          const element = hoveredObject.userData.element;
          if (element) {
            // 恢复原始背景色（不要修改 transform，因为 CSS3D 会处理 3D 变换）
            const originalColor = hoveredObject.userData.originalColor || '#000000';
            element.style.background = `rgba(${originalColor}, 0.8)`;
            element.style.borderColor = hoveredObject.userData.originalBorderColor || element.style.color;
            element.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
          }
          // 恢复原始缩放
          if (hoveredObject.userData.originalScale) {
            hoveredObject.scale.copy(hoveredObject.userData.originalScale);
          }
        }
        hoveredObject = null;
      }
    };

    /**
     * 设置高亮
     */
    const setHighlight = (object) => {
      if (object.isMesh) {
        // 保存原始材质
        if (!originalMaterials.has(object)) {
          originalMaterials.set(object, object.material);
        }
        // 应用高亮材质
        object.material = highlightMaterial;
      } else if (object instanceof CSS3DObject) {
        // 高亮 CSS3D 标签
        const element = object.userData.element;
        if (element) {
          // 保存原始样式和缩放值
          if (!object.userData.originalScale) {
            object.userData.originalScale = object.scale.clone();
            // 从背景色中提取原始颜色
            const bgColor = window.getComputedStyle(element).backgroundColor;
            object.userData.originalColor = bgColor;
            object.userData.originalBorderColor = window.getComputedStyle(element).borderColor;
          }
          // 修改视觉样式（背景色、边框、阴影）
          element.style.background = 'rgba(255, 255, 0, 0.9)';
          element.style.borderColor = '#ffff00';
          element.style.boxShadow = '0 6px 20px rgba(255, 255, 0, 0.6)';
          // 轻微放大 CSS3D 对象的 scale（而不是元素的 transform）
          object.scale.multiplyScalar(1.1);
        }
      }
      hoveredObject = object;
    };

    /**
     * 设置选中
     */
    const setSelected = (object) => {
      // 清除之前的选中
      if (selectedObject && selectedObject.isMesh) {
        const originalMaterial = originalMaterials.get(selectedObject);
        if (originalMaterial) {
          selectedObject.material = originalMaterial;
          originalMaterials.delete(selectedObject);
        }
      }

      selectedObject = object;

      // 应用选中高亮
      if (selectedObject && selectedObject.isMesh) {
        if (!originalMaterials.has(selectedObject)) {
          originalMaterials.set(selectedObject, selectedObject.material);
        }
        selectedObject.material = highlightMaterial;
      }
    };

    // ==================== 信息显示面板 ====================
    const infoPanel = document.createElement('div');
    infoPanel.id = 'css3d-info-panel';
    infoPanel.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      width: 300px;
      padding: 16px;
      background: rgba(0, 0, 0, 0.9);
      color: #ffffff;
      border: 2px solid #3b82f6;
      border-radius: 8px;
      font-size: 14px;
      line-height: 1.6;
      pointer-events: auto;
      z-index: 1000;
      display: none;
    `;
    document.body.appendChild(infoPanel);

    /**
     * 更新信息显示
     */
    const updateInfo = (intersect) => {
      if (intersect && intersect.object) {
        const obj = intersect.object;
        let name = '';
        let description = '';
        let position = '';

        if (obj.isMesh) {
          name = obj.userData.name || '未知对象';
          description = obj.userData.description || '无描述';
          position = `位置: (${obj.position.x.toFixed(2)}, ${obj.position.y.toFixed(2)}, ${obj.position.z.toFixed(2)})`;
        } else if (obj instanceof CSS3DObject) {
          const targetObj = obj.userData.targetObject;
          if (targetObj) {
            name = targetObj.userData.name || '未知对象';
            description = targetObj.userData.description || '无描述';
            position = `位置: (${targetObj.position.x.toFixed(2)}, ${targetObj.position.y.toFixed(2)}, ${targetObj.position.z.toFixed(2)})`;
          } else {
            name = 'CSS3D 标签';
            description = '这是一个 CSS3D 标签';
            position = `位置: (${obj.position.x.toFixed(2)}, ${obj.position.y.toFixed(2)}, ${obj.position.z.toFixed(2)})`;
          }
        }

        infoPanel.innerHTML = `
          <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #3b82f6;">
            ${name}
          </div>
          <div style="margin-bottom: 8px; color: #94a3b8;">
            ${description}
          </div>
          <div style="font-size: 12px; color: #64748b;">
            ${position}
          </div>
          <div style="margin-top: 8px; font-size: 12px; color: #64748b;">
            距离: ${intersect.distance.toFixed(2)} 单位
          </div>
        `;
        infoPanel.style.display = 'block';
      } else {
        infoPanel.style.display = 'none';
      }
    };

    // ==================== 鼠标事件 ====================
    /**
     * 鼠标移动事件：处理悬停高亮
     */
    const onMouseMove = (event) => {
      updateMousePosition(event);

      // 先检查是否悬停在 CSS3D 标签上
      const css3dHover = checkCSS3DHover(event);
      if (css3dHover) {
        clearHighlight();
        setHighlight(css3dHover);
        // 显示关联的 3D 对象信息
        const targetObj = css3dHover.userData.targetObject;
        if (targetObj) {
          updateInfo({ object: targetObj, distance: 0 });
        }
        return;
      }

      // 如果没有悬停在 CSS3D 标签上，检查 3D 对象
      const intersect = performRaycast();

      clearHighlight();

      if (intersect && intersect.object !== selectedObject) {
        setHighlight(intersect.object);
      }

      updateInfo(intersect);
    };

    /**
     * 鼠标点击事件：处理选中
     */
    const onMouseClick = (event) => {
      updateMousePosition(event);

      // 先检查是否点击了 CSS3D 标签
      const css3dHover = checkCSS3DHover(event);
      if (css3dHover) {
        // 如果点击的是 CSS3D 标签，选中关联的 3D 对象
        const targetObj = css3dHover.userData.targetObject;
        if (targetObj) {
          setSelected(targetObj);
        }
        return;
      }

      // 如果没有点击 CSS3D 标签，检查 3D 对象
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

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onMouseClick);

    // 为每个 CSS3D 标签添加 DOM 事件监听器
    css3dObjects.forEach((css3dObj) => {
      const element = css3dObj.userData.element;
      if (element) {
        // 鼠标进入标签
        element.addEventListener('mouseenter', () => {
          if (raycastParams.enabled) {
            clearHighlight();
            setHighlight(css3dObj);
            const targetObj = css3dObj.userData.targetObject;
            if (targetObj) {
              updateInfo({ object: targetObj, distance: 0 });
            }
          }
        });

        // 鼠标离开标签
        element.addEventListener('mouseleave', () => {
          if (raycastParams.enabled && hoveredObject === css3dObj) {
            clearHighlight();
            updateInfo(null);
          }
        });

        // 点击标签
        element.addEventListener('click', (e) => {
          e.stopPropagation(); // 阻止事件冒泡到 canvas
          const targetObj = css3dObj.userData.targetObject;
          if (targetObj) {
            if (selectedObject === targetObj) {
              setSelected(null);
            } else {
              setSelected(targetObj);
            }
          }
        });
      }
    });

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2;

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: 'CSS3D 与射线拾取控制' });

    const raycastParams = {
      enabled: true,
      showLabels: true,
      labelScale: 1.0,
      labelOffsetY: 1.2,
    };

    gui.add(raycastParams, 'enabled').name('启用射线拾取').onChange((value) => {
      if (!value) {
        clearHighlight();
        setSelected(null);
        updateInfo(null);
      }
    });

    gui.add(raycastParams, 'showLabels').name('显示标签').onChange((value) => {
      css3dObjects.forEach((obj) => {
        obj.visible = value;
      });
    });

    gui
      .add(raycastParams, 'labelScale', 0.5, 2.0, 0.1)
      .name('标签缩放')
      .onChange((value) => {
        css3dObjects.forEach((obj) => {
          obj.scale.setScalar(value * 0.01);
        });
      });

    gui
      .add(raycastParams, 'labelOffsetY', 0.5, 2.5, 0.1)
      .name('标签 Y 偏移')
      .onChange((value) => {
        css3dObjects.forEach((obj) => {
          const targetObj = obj.userData.targetObject;
          if (targetObj) {
            obj.position.copy(targetObj.position);
            obj.position.y += value;
          }
        });
      });

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

      // 更新射线拾取
      if (raycastParams.enabled) {
        const intersect = performRaycast();
        if (!intersect || intersect.object !== hoveredObject) {
          clearHighlight();
          if (intersect && intersect.object !== selectedObject) {
            setHighlight(intersect.object);
          }
        }
      }

      // 更新 CSS3D 标签位置（跟随 3D 对象）
      css3dObjects.forEach((obj) => {
        const targetObj = obj.userData.targetObject;
        if (targetObj) {
          obj.position.copy(targetObj.position);
          obj.position.y += raycastParams.labelOffsetY;
        }
      });

      // 让对象缓慢旋转，便于观察
      pickableObjects.forEach((obj) => {
        obj.rotation.y += 0.005;
      });

      // 在渲染前更新场景中所有对象的世界矩阵
      scene.updateMatrixWorld();
      css3dScene.updateMatrixWorld();

      // 渲染 WebGL 场景
      webglRenderer.render(scene, camera);

      // 渲染 CSS3D 场景（使用相同的相机）
      css3dRenderer.render(css3dScene, camera);
    };

    // ==================== 响应式调整 ====================
    const resize = () => {
      const { width: w, height: h } = getSize();
      // 更新 WebGL 渲染器尺寸
      webglRenderer.setSize(w, h, false);
      // 更新 CSS3D 渲染器尺寸（必须与 WebGL 渲染器完全一致）
      css3dRenderer.setSize(w, h);
      // 确保 CSS3D 容器尺寸正确（虽然使用百分比，但确保样式正确）
      css3dContainer.style.width = '100%';
      css3dContainer.style.height = '100%';
      // 更新相机宽高比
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
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onMouseClick);
      gui.destroy();

      // 清理 CSS3D 对象
      css3dObjects.forEach((obj) => {
        if (obj.userData.element && obj.userData.element.parentNode) {
          obj.userData.element.parentNode.removeChild(obj.userData.element);
        }
        css3dScene.remove(obj);
      });
      css3dObjects.length = 0;

      // 清理信息面板
      if (infoPanel.parentNode) {
        infoPanel.parentNode.removeChild(infoPanel);
      }

      // 清理 CSS3D 容器
      if (css3dContainer.parentNode) {
        css3dContainer.parentNode.removeChild(css3dContainer);
      }

      // 清理资源
      disposeResources();
      webglRenderer.dispose();
    };
  },
};

