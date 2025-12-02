/**
 * Tween.js 动画库学习示例
 *
 * 本示例用于深入理解 Tween.js 动画库的使用。
 * 内容包括：
 * - Tween.js 的基本概念和使用方法
 * - 相机运动动画
 * - 点击设备后相机靠近放大预览
 * - 缓动函数（Easing）的使用
 * - 动画链式调用和回调
 * - 通过 GUI 控制动画参数
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Group, Tween, Easing } from '@tweenjs/tween.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * Tween.js 动画库学习示例配置对象
 */
export const tweenAnimationStudy = {
  id: 'tween-animation-study',
  title: 'Tween.js 动画库',
  description: '深入理解 Tween.js 动画库的使用，掌握相机运动动画和交互式预览功能。',
  tags: ['Tween.js', '动画', '相机动画', '缓动函数', '交互预览'],
  docs: 'https://github.com/tweenjs/tween.js',
  notes: [
    'Tween.js 是一个简单而强大的 JavaScript 补间动画库',
    '可以轻松创建平滑的动画效果，支持多种缓动函数',
    '适合用于相机运动、对象变换、数值插值等场景',
    '需要在动画循环中调用 TWEEN.update() 来更新动画',
    '支持链式调用，可以创建复杂的动画序列',
    '提供了丰富的缓动函数，如 easeInOut、easeOutBounce 等',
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
        position: { x: 15, y: 10, z: 15 },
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

    // ==================== 创建设备对象 ====================
    // 设备 1：服务器机柜
    const device1Group = new THREE.Group();
    device1Group.name = 'device1';
    device1Group.position.set(-6, 0, 0);

    // 机柜主体
    const rackGeometry = registerGeometry(new THREE.BoxGeometry(2, 4, 1));
    const rackMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.2 })
    );
    const rack = registerMesh(new THREE.Mesh(rackGeometry, rackMaterial));
    rack.castShadow = true;
    rack.receiveShadow = true;
    device1Group.add(rack);

    // 机柜门
    const doorGeometry = registerGeometry(new THREE.BoxGeometry(1.8, 3.8, 0.1));
    const doorMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.9, roughness: 0.1 })
    );
    const door = registerMesh(new THREE.Mesh(doorGeometry, doorMaterial));
    door.position.z = 0.51;
    door.castShadow = true;
    device1Group.add(door);

    // 设备标签
    const label1Geometry = registerGeometry(new THREE.PlaneGeometry(0.8, 0.3));
    const label1Material = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#3b82f6', emissiveIntensity: 0.3 })
    );
    const label1 = registerMesh(new THREE.Mesh(label1Geometry, label1Material));
    label1.position.set(0, 1.5, 0.52);
    device1Group.add(label1);

    scene.add(device1Group);

    // 设备 2：网络交换机
    const device2Group = new THREE.Group();
    device2Group.name = 'device2';
    device2Group.position.set(0, 0, 0);

    const switchGeometry = registerGeometry(new THREE.BoxGeometry(3, 0.5, 2));
    const switchMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.7, roughness: 0.3 })
    );
    const switchDevice = registerMesh(new THREE.Mesh(switchGeometry, switchMaterial));
    switchDevice.castShadow = true;
    switchDevice.receiveShadow = true;
    device2Group.add(switchDevice);

    // 端口指示灯
    for (let i = 0; i < 8; i++) {
      const lightGeometry = registerGeometry(new THREE.SphereGeometry(0.05, 16, 16));
      const lightMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: '#ef4444',
          emissive: '#ef4444',
          emissiveIntensity: 1,
        })
      );
      const light = registerMesh(new THREE.Mesh(lightGeometry, lightMaterial));
      light.position.set(-1 + (i * 2) / 7, 0.26, 0.9);
      device2Group.add(light);
    }

    scene.add(device2Group);

    // 设备 3：存储设备
    const device3Group = new THREE.Group();
    device3Group.name = 'device3';
    device3Group.position.set(6, 0, 0);

    const storageGeometry = registerGeometry(new THREE.BoxGeometry(2.5, 2, 1.5));
    const storageMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({ color: '#8b5cf6', metalness: 0.6, roughness: 0.4 })
    );
    const storage = registerMesh(new THREE.Mesh(storageGeometry, storageMaterial));
    storage.castShadow = true;
    storage.receiveShadow = true;
    device3Group.add(storage);

    // 硬盘插槽
    for (let i = 0; i < 6; i++) {
      const slotGeometry = registerGeometry(new THREE.BoxGeometry(0.3, 0.2, 0.8));
      const slotMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.2 })
      );
      const slot = registerMesh(new THREE.Mesh(slotGeometry, slotMaterial));
      slot.position.set(-0.8 + (i * 0.32), -0.7, 0.76);
      device3Group.add(slot);
    }

    scene.add(device3Group);

    // 存储所有设备，用于射线拾取
    const devices = [device1Group, device2Group, device3Group];
    const deviceInfo = {
      device1: { name: '服务器机柜', description: '高性能服务器机柜，支持多台服务器部署' },
      device2: { name: '网络交换机', description: '24 端口千兆以太网交换机' },
      device3: { name: '存储设备', description: '企业级存储阵列，6 个硬盘插槽' },
    };

    // ==================== 相机控制 ====================
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2;
    
    // 监听控制器事件，确保点击事件不被阻止
    let isDragging = false;
    controls.addEventListener('start', () => {
      isDragging = true;
    });
    controls.addEventListener('end', () => {
      isDragging = false;
    });

    // 创建 Tween.js 组来管理所有动画
    // 新版本的 Tween.js 不再使用全局 TWEEN，而是使用 Group 来管理动画
    const tweenGroup = new Group();

    // 保存原始相机位置和目标
    const originalCameraPosition = camera.position.clone();
    const originalCameraTarget = new THREE.Vector3(0, 0, 0);
    let isPreviewMode = false;
    let currentTweens = []; // 存储所有当前活动的动画

    // ==================== 相机运动动画 ====================
    /**
     * 创建相机运动动画
     * 
     * @param {Object} targetPosition - 目标位置 {x, y, z}
     * @param {Object} targetLookAt - 目标朝向 {x, y, z}
     * @param {number} duration - 动画持续时间（毫秒）
     * @param {Function} easing - 缓动函数
     * @param {Function} onComplete - 完成回调
     */
    const animateCamera = (targetPosition, targetLookAt, duration = 2000, easing = Easing.Quadratic.InOut, onComplete) => {
      // 如果已有动画在进行，先停止所有动画
      currentTweens.forEach((tween) => {
        if (tween && tween.isPlaying) {
          tween.stop();
        }
      });
      currentTweens = [];

      // 创建相机位置动画
      // 新版本 API：将 Tween 添加到 Group 中
      const positionTween = new Tween(camera.position, tweenGroup)
        .to(targetPosition, duration)
        .easing(easing)
        .onStart(() => {
          console.log('位置动画开始:', camera.position.clone(), '->', targetPosition); // 调试信息
        })
        .onUpdate(() => {
          // 更新控制器
          controls.update();
        })
        .onComplete(() => {
          console.log('位置动画完成'); // 调试信息
        });

      // 创建控制器目标点动画
      const targetTween = new Tween(controls.target, tweenGroup)
        .to(targetLookAt, duration)
        .easing(easing)
        .onStart(() => {
          console.log('目标点动画开始:', controls.target.clone(), '->', targetLookAt); // 调试信息
        })
        .onUpdate(() => {
          // 更新控制器
          controls.update();
        })
        .onComplete(() => {
          console.log('目标点动画完成'); // 调试信息
        });

      // 同时启动两个动画
      positionTween.start();
      targetTween.start();

      // 保存所有活动的动画
      currentTweens.push(positionTween, targetTween);

      if (onComplete) {
        // 使用 Promise 或监听两个动画都完成
        let completed = 0;
        const checkComplete = () => {
          completed++;
          if (completed === 2 && onComplete) {
            onComplete();
          }
        };
        positionTween.onComplete(checkComplete);
        targetTween.onComplete(checkComplete);
      }

      return { positionTween, targetTween };
    };

    /**
     * 相机预设位置
     */
    const cameraPresets = {
      overview: {
        position: { x: 15, y: 10, z: 15 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
      left: {
        position: { x: -15, y: 8, z: 0 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
      right: {
        position: { x: 15, y: 8, z: 0 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
      top: {
        position: { x: 0, y: 20, z: 0 },
        lookAt: { x: 0, y: 0, z: 0 },
      },
    };

    // ==================== 设备预览功能 ====================
    /**
     * 预览设备：相机靠近设备并放大
     * 
     * @param {THREE.Object3D} device - 要预览的设备对象
     */
    const previewDevice = (device) => {
      if (isPreviewMode) {
        return; // 如果已经在预览模式，不重复执行
      }

      console.log('预览设备函数被调用:', device); // 调试信息

      isPreviewMode = true;
      controls.enabled = false; // 禁用控制器

      // 计算设备的位置和边界框
      const box = new THREE.Box3().setFromObject(device);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDimension = Math.max(size.x, size.y, size.z);

      console.log('设备边界框:', { center, size, maxDimension }); // 调试信息

      // 计算相机位置：在设备前方，距离根据设备大小调整
      const distance = maxDimension * 2.5;
      const cameraOffset = new THREE.Vector3(0, size.y * 0.3, distance);
      const targetPosition = center.clone().add(cameraOffset);

      console.log('目标相机位置:', targetPosition, '目标朝向:', center); // 调试信息

      // 创建动画：相机移动到目标位置
      animateCamera(
        targetPosition,
        center,
        1500,
        Easing.Cubic.InOut,
        () => {
          // 动画完成后，可以执行其他操作
          console.log('相机动画完成'); // 调试信息
        }
      );

      // 同时调整相机 FOV（视野角度）实现放大效果
      const fovTween = new Tween({ fov: camera.fov }, tweenGroup)
        .to({ fov: 30 }, 1500) // 缩小 FOV 实现放大效果
        .easing(Easing.Cubic.InOut)
        .onUpdate((object) => {
          camera.fov = object.fov;
          camera.updateProjectionMatrix();
        })
        .onStart(() => {
          console.log('FOV 动画开始'); // 调试信息
        })
        .onComplete(() => {
          console.log('FOV 动画完成'); // 调试信息
        });

      fovTween.start();
      currentTweens.push(fovTween); // 保存 FOV 动画
    };

    /**
     * 退出预览模式：返回原始视角
     */
    const exitPreview = () => {
      if (!isPreviewMode) {
        return;
      }

      isPreviewMode = false;

      // 恢复相机位置和 FOV
      animateCamera(
        originalCameraPosition,
        originalCameraTarget,
        1500,
        Easing.Cubic.InOut,
        () => {
          controls.enabled = true; // 重新启用控制器
        }
      );

      const fovTween = new Tween({ fov: camera.fov }, tweenGroup)
        .to({ fov: 50 }, 1500)
        .easing(Easing.Cubic.InOut)
        .onUpdate((object) => {
          camera.fov = object.fov;
          camera.updateProjectionMatrix();
        });

      fovTween.start();
      currentTweens.push(fovTween); // 保存 FOV 动画
    };

    // ==================== 射线拾取 ====================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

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
     */
    const performRaycast = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(devices, true); // true 表示递归检查子对象
      return intersects.length > 0 ? intersects[0] : null;
    };

    // ==================== 鼠标事件 ====================
    /**
     * 鼠标点击事件：点击设备进入预览模式
     */
    const onMouseClick = (event) => {
      // 如果控制器正在拖动，不处理点击事件
      if (isDragging) {
        console.log('控制器正在拖动，忽略点击'); // 调试信息
        return;
      }

      if (isPreviewMode) {
        // 如果已在预览模式，点击空白处退出
        console.log('退出预览模式'); // 调试信息
        exitPreview();
        return;
      }

      updateMousePosition(event);
      const intersect = performRaycast();

      console.log('点击检测:', { 
        intersect: intersect ? { object: intersect.object.name, distance: intersect.distance } : null, 
        mouse, 
        devicesCount: devices.length 
      }); // 调试信息

      if (intersect) {
        // 找到被点击的设备（可能是设备的子对象）
        let device = intersect.object;
        let depth = 0;
        while (device && !devices.includes(device) && depth < 10) {
          device = device.parent;
          depth++;
        }

        console.log('找到设备:', device ? device.name : '未找到', '深度:', depth); // 调试信息

        if (device) {
          console.log('开始预览设备:', device.name); // 调试信息
          previewDevice(device);
        }
      } else {
        console.log('未检测到设备，鼠标位置:', mouse); // 调试信息
      }
    };

    canvas.addEventListener('click', onMouseClick);

    // ==================== 信息显示面板 ====================
    const infoPanel = document.createElement('div');
    infoPanel.id = 'tween-info-panel';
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
    const updateInfo = (device) => {
      if (device && deviceInfo[device.name]) {
        const info = deviceInfo[device.name];
        infoPanel.innerHTML = `
          <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #3b82f6;">
            ${info.name}
          </div>
          <div style="margin-bottom: 8px; color: #94a3b8;">
            ${info.description}
          </div>
          <div style="margin-top: 8px; font-size: 12px; color: #64748b;">
            点击设备可进入预览模式
          </div>
        `;
        infoPanel.style.display = 'block';
      } else {
        infoPanel.style.display = 'none';
      }
    };

    /**
     * 鼠标移动事件：显示设备信息
     */
    const onMouseMove = (event) => {
      if (isPreviewMode) {
        return; // 预览模式下不显示信息
      }

      updateMousePosition(event);
      const intersect = performRaycast();

      if (intersect) {
        let device = intersect.object;
        while (device && !devices.includes(device)) {
          device = device.parent;
        }
        updateInfo(device);
      } else {
        updateInfo(null);
      }
    };

    canvas.addEventListener('mousemove', onMouseMove);

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: 'Tween.js 动画控制' });

    const tweenParams = {
      // 相机预设
      cameraPreset: 'overview',
      // 自动相机运动
      autoCameraMotion: false,
      autoMotionSpeed: 1.0,
      // 退出预览
      exitPreview: () => {
        exitPreview();
      },
    };

    // 相机预设选择
    gui
      .add(tweenParams, 'cameraPreset', ['overview', 'left', 'right', 'top'])
      .name('相机预设')
      .onChange((value) => {
        const preset = cameraPresets[value];
        if (preset) {
          animateCamera(preset.position, preset.lookAt, 2000, Easing.Quadratic.InOut, undefined);
        }
      });

    // 自动相机运动
    gui
      .add(tweenParams, 'autoCameraMotion')
      .name('自动相机运动')
      .onChange((value) => {
        if (value) {
          startAutoCameraMotion();
        } else {
          stopAutoCameraMotion();
        }
      });

    gui.add(tweenParams, 'autoMotionSpeed', 0.5, 2.0, 0.1).name('运动速度');

    gui.add(tweenParams, 'exitPreview').name('退出预览');

    // 自动相机运动相关变量
    let currentPresetIndex = 0;
    const presetKeys = Object.keys(cameraPresets);

    /**
     * 开始自动相机运动
     */
    const startAutoCameraMotion = () => {
      if (isPreviewMode) {
        return; // 预览模式下不执行自动运动
      }

      const moveToNextPreset = () => {
        if (!tweenParams.autoCameraMotion) {
          return;
        }

        const preset = cameraPresets[presetKeys[currentPresetIndex]];
        animateCamera(
          preset.position,
          preset.lookAt,
          3000 / tweenParams.autoMotionSpeed,
          Easing.Cubic.InOut,
          () => {
            // 移动到下一个预设
            currentPresetIndex = (currentPresetIndex + 1) % presetKeys.length;
            setTimeout(moveToNextPreset, 1000); // 停留 1 秒后继续
          }
        );
      };

      moveToNextPreset();
    };

    /**
     * 停止自动相机运动
     */
    const stopAutoCameraMotion = () => {
      // 停止所有当前活动的动画
      currentTweens.forEach((tween) => {
        if (tween && tween.isPlaying) {
          tween.stop();
        }
      });
      currentTweens = [];
    };

    // ==================== 动画循环 ====================
    let frameId = null;

    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新 Tween.js 动画
      // 新版本 API：使用 Group 的 update 方法，而不是全局 TWEEN.update()
      // 必须在每一帧调用，用于更新所有正在进行的补间动画
      // 注意：tweenGroup.update() 需要传入当前时间（毫秒），而不是时间增量
      // 使用 performance.now() 获取绝对时间
      const currentTime = performance.now();
      tweenGroup.update(currentTime);

      // 更新控制器
      controls.update();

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
      canvas.removeEventListener('click', onMouseClick);
      canvas.removeEventListener('mousemove', onMouseMove);
      gui.destroy();

      // 停止所有 Tween 动画
      // 新版本 API：使用 Group 的方法来停止所有动画
      tweenGroup.removeAll();

      // 清理信息面板
      if (infoPanel.parentNode) {
        infoPanel.parentNode.removeChild(infoPanel);
      }

      // 清理资源
      disposeResources();
      renderer.dispose();
    };
  },
};

