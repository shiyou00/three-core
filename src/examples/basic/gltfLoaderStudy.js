/**
 * GLTF 模型加载学习示例
 *
 * 本示例用于深入理解 Three.js 中如何加载和使用外部三维模型（GLTF 格式）。
 * 内容包括：
 * - GLTF 格式的基本概念
 * - 使用 GLTFLoader 加载模型
 * - 模型加载的异步处理
 * - 模型的显示和定位
 * - 模型的动画播放（如果有）
 * - 模型的材质和纹理
 * - 通过 GUI 控制模型
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * GLTF 模型加载学习示例配置对象
 */
export const gltfLoaderStudy = {
  id: 'gltf-loader-study',
  title: 'GLTF 模型加载',
  description: '深入理解 Three.js 中如何加载和使用外部三维模型（GLTF 格式），掌握模型导入与动画控制。',
  tags: ['GLTF', '模型', '加载', '动画'],
  docs: 'https://threejs.org/docs/index.html#examples/zh/loaders/GLTFLoader',
  notes: [
    'GLTF 是 Khronos Group 开发的 3D 模型格式，广泛用于 Web 3D 应用',
    'GLTFLoader 用于加载 .gltf 和 .glb 格式的模型文件',
    '模型加载是异步的，需要使用 Promise 或回调函数处理',
    'GLTF 模型可以包含网格、材质、纹理、动画等多种资源',
    '加载后的模型是一个 Scene 对象，需要遍历获取其中的 Mesh',
    '可以使用 AnimationMixer 播放模型中的动画',
    '模型文件通常需要放在 public 目录下，通过相对路径访问',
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
        position: { x: 5, y: 3, z: 5 },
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

    // ==================== 模型加载 ====================
    const loader = new GLTFLoader();
    let model = null;
    let mixer = null;
    let animations = [];
    const clock = new THREE.Clock();

    // 加载状态
    const loadingState = {
      isLoading: true,
      error: null,
      progress: 0,
    };

    // 创建加载提示
    const createLoadingInfo = () => {
      const infoDiv = document.createElement('div');
      infoDiv.id = 'gltf-loading-info';
      infoDiv.style.cssText = `
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(15, 23, 42, 0.9);
        color: #e2e8f0;
        padding: 16px 24px;
        border-radius: 12px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 14px;
        z-index: 1000;
        border: 1px solid rgba(148, 163, 184, 0.3);
      `;
      infoDiv.innerHTML = '正在加载模型...';
      document.body.appendChild(infoDiv);
      return infoDiv;
    };

    const loadingInfo = createLoadingInfo();

    // 加载模型
    loader.load(
      '/gltf/Sheep.gltf',
      // 加载成功回调
      (gltf) => {
        loadingState.isLoading = false;
        loadingInfo.style.display = 'none';

        // gltf.scene 是加载后的场景对象
        model = gltf.scene;

        // 遍历模型中的所有对象，启用阴影
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        // 计算模型的边界框，用于自动定位和缩放
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // 将模型居中
        model.position.x = -center.x;
        model.position.y = -center.y;
        model.position.z = -center.z;

        // 根据模型大小自动缩放（可选）
        const maxDimension = Math.max(size.x, size.y, size.z);
        if (maxDimension > 3) {
          const scale = 3 / maxDimension;
          model.scale.set(scale, scale, scale);
        }

        // 添加到场景
        scene.add(model);

        // 处理动画
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          animations = gltf.animations.map((clip) => {
            const action = mixer.clipAction(clip);
            return { clip, action, name: clip.name || 'Animation' };
          });

          // 默认播放第一个动画
          if (animations.length > 0) {
            animations[0].action.play();
          }
        }

        // 更新 GUI
        if (gui) {
          updateGUI();
        }
      },
      // 加载进度回调
      (progress) => {
        if (progress.total > 0) {
          loadingState.progress = (progress.loaded / progress.total) * 100;
          loadingInfo.innerHTML = `正在加载模型... ${Math.round(loadingState.progress)}%`;
        }
      },
      // 加载错误回调
      (error) => {
        loadingState.isLoading = false;
        loadingState.error = error.message || '加载失败';
        loadingInfo.innerHTML = `加载失败: ${loadingState.error}`;
        loadingInfo.style.background = 'rgba(239, 68, 68, 0.9)';
        console.error('GLTF 加载错误:', error);
      }
    );

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: 'GLTF 模型控制面板' });
    gui.close(); // 默认折叠

    const modelParams = {
      positionX: 0,
      positionY: 0,
      positionZ: 0,
      rotationY: 0,
      scale: 1,
      visible: true,
    };

    const animationParams = {
      playAnimation: false,
      animationIndex: 0,
      animationSpeed: 1,
    };

    let modelFolder = null;
    let animationFolder = null;

    // 更新 GUI（在模型加载后调用）
    const updateGUI = () => {
      // 清除现有控制
      if (modelFolder) {
        gui.removeFolder(modelFolder);
        modelFolder = null;
      }
      if (animationFolder) {
        gui.removeFolder(animationFolder);
        animationFolder = null;
      }

      // 模型控制
      modelFolder = gui.addFolder('模型控制');
      modelFolder
        .add(modelParams, 'positionX', -5, 5, 0.1)
        .name('位置 X')
        .onChange((value) => {
          if (model) model.position.x = value;
        });
      modelFolder
        .add(modelParams, 'positionY', -5, 5, 0.1)
        .name('位置 Y')
        .onChange((value) => {
          if (model) model.position.y = value;
        });
      modelFolder
        .add(modelParams, 'positionZ', -5, 5, 0.1)
        .name('位置 Z')
        .onChange((value) => {
          if (model) model.position.z = value;
        });
      modelFolder
        .add(modelParams, 'rotationY', -Math.PI * 2, Math.PI * 2, 0.01)
        .name('旋转 Y (弧度)')
        .onChange((value) => {
          if (model) model.rotation.y = value;
        });
      modelFolder
        .add(modelParams, 'scale', 0.1, 3, 0.1)
        .name('缩放')
        .onChange((value) => {
          if (model) model.scale.set(value, value, value);
        });
      modelFolder
        .add(modelParams, 'visible')
        .name('可见')
        .onChange((value) => {
          if (model) model.visible = value;
        });

      // 动画控制
      if (animations.length > 0) {
        animationFolder = gui.addFolder('动画控制');
        const animationNames = animations.map((a, i) => `${i}: ${a.name}`);
        animationParams.animationIndex = 0; // 重置为第一个动画
        animationFolder
          .add(animationParams, 'animationIndex', animationNames)
          .name('选择动画')
          .onChange((value) => {
            // 停止所有动画
            animations.forEach((a) => {
              a.action.stop();
              a.action.reset();
            });
            // 播放选中的动画
            const index = parseInt(value.split(':')[0]);
            if (animations[index]) {
              animations[index].action.play();
              animationParams.playAnimation = true;
            }
          });
        animationFolder
          .add(animationParams, 'playAnimation')
          .name('播放/暂停')
          .onChange((value) => {
            animations.forEach((a) => {
              if (value) {
                a.action.play();
              } else {
                a.action.paused = true;
              }
            });
          });
        animationFolder
          .add(animationParams, 'animationSpeed', 0, 3, 0.1)
          .name('动画速度')
          .onChange((value) => {
            animations.forEach((a) => {
              a.action.timeScale = value;
            });
          });
      } else {
        animationFolder = gui.addFolder('动画控制');
        animationFolder.add({ note: '此模型没有动画' }, 'note').name('提示');
      }
    };

    // 初始 GUI（模型加载前）
    const initialFolder = gui.addFolder('模型信息');
    initialFolder.add({ status: '正在加载...' }, 'status').name('状态');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 更新动画混合器（如果存在）
      if (mixer) {
        const delta = clock.getDelta();
        mixer.update(delta);
      }

      // 可选：让模型缓慢旋转，方便观察
      if (model && !animationParams.playAnimation) {
        model.rotation.y += 0.005;
        modelParams.rotationY = model.rotation.y;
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
      
      // 移除加载提示
      const loadingInfoEl = document.getElementById('gltf-loading-info');
      if (loadingInfoEl) {
        document.body.removeChild(loadingInfoEl);
      }

      // 释放动画混合器
      if (mixer) {
        animations.forEach((a) => a.action.stop());
        mixer = null;
      }

      // 释放模型资源
      if (model) {
        scene.remove(model);
        model.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach((mat) => mat.dispose());
              } else {
                child.material.dispose();
              }
            }
          }
        });
        model = null;
      }

      disposeResources();
    };
  },
};

