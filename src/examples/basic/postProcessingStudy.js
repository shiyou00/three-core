/**
 * 后处理（EffectComposer）学习示例
 *
 * 本示例用于深入理解 Three.js 中的后处理系统（EffectComposer）。
 * 内容包括：
 * - EffectComposer 的基本概念和使用方法
 * - RenderPass 基础渲染通道
 * - 各种后处理效果（Bloom、SSAO、FXAA、ColorCorrection 等）
 * - 如何组合多个后处理效果
 * - 通过 GUI 控制后处理参数
 * - 性能优化建议
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * 后处理学习示例配置对象
 */
export const postProcessingStudy = {
  id: 'post-processing-study',
  title: '后处理 EffectComposer',
  description: '深入理解 Three.js 中的后处理系统（EffectComposer），掌握各种视觉效果的实现方法。',
  tags: ['后处理', 'EffectComposer', 'Bloom', 'SSAO', '视觉效果'],
  docs: 'https://threejs.org/docs/index.html#examples/zh/postprocessing/EffectComposer',
  notes: [
    'EffectComposer 用于在渲染完成后对画面进行后处理',
    'RenderPass 是基础渲染通道，必须作为第一个 Pass',
    '后处理效果按添加顺序依次执行，顺序很重要',
    'Bloom 效果可以创建发光效果，常用于增强场景的视觉冲击力',
    'SSAO 可以增强场景的深度感和真实感',
    'FXAA 是快速抗锯齿，性能比 MSAA 好',
    '后处理会消耗性能，需要根据设备性能选择合适的效果',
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
        background: '#0a0a0a', // 深色背景，便于观察后处理效果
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
     * 创建一个发光的球体（用于展示 Bloom 效果）
     */
    const createGlowingSphere = (position, color, emissiveIntensity = 2) => {
      const geometry = registerGeometry(new THREE.SphereGeometry(0.8, 64, 64));
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity,
          metalness: 0.3,
          roughness: 0.4,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    /**
     * 创建一个普通立方体
     */
    const createCube = (position, color) => {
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
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    // 创建多个演示对象
    const sphere1 = createGlowingSphere(new THREE.Vector3(-3, 1, 0), '#3b82f6', 2);
    const sphere2 = createGlowingSphere(new THREE.Vector3(0, 1, 0), '#10b981', 2);
    const sphere3 = createGlowingSphere(new THREE.Vector3(3, 1, 0), '#f59e0b', 2);
    const cube1 = createCube(new THREE.Vector3(-3, 1, -3), '#8b5cf6');
    const cube2 = createCube(new THREE.Vector3(0, 1, -3), '#ec4899');
    const cube3 = createCube(new THREE.Vector3(3, 1, -3), '#06b6d4');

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

    // ==================== 后处理设置 ====================
    const { width, height } = getSize();

    // 创建 EffectComposer
    const composer = new EffectComposer(renderer);

    // 创建基础渲染通道（必须作为第一个 Pass）
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    // 创建 SSAO 通道（屏幕空间环境光遮蔽）
    const ssaoPass = new SSAOPass(scene, camera, width, height);
    ssaoPass.kernelRadius = 16;
    ssaoPass.kernelSize = 16;
    ssaoPass.noiseScale = 1;
    ssaoPass.minDistance = 0.005;
    ssaoPass.maxDistance = 0.1;
    composer.addPass(ssaoPass);

    // 创建 Bloom 通道（发光效果）
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height), // 分辨率
      1.5, // 强度
      0.4, // 半径
      0.85 // 阈值
    );
    composer.addPass(bloomPass);

    // 创建 FXAA 通道（快速近似抗锯齿）
    const fxaaPass = new ShaderPass(FXAAShader);
    const pixelRatio = renderer.getPixelRatio();
    fxaaPass.material.uniforms.resolution.value.x = 1 / (width * pixelRatio);
    fxaaPass.material.uniforms.resolution.value.y = 1 / (height * pixelRatio);
    composer.addPass(fxaaPass);

    // 创建 OutputPass（用于色调映射和颜色校正）
    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: '后处理控制面板' });
    gui.close(); // 默认折叠

    // 后处理开关
    const postProcessingParams = {
      enabled: true,
      ssaoEnabled: true,
      bloomEnabled: true,
      fxaaEnabled: true,
    };

    const mainFolder = gui.addFolder('后处理开关');
    mainFolder
      .add(postProcessingParams, 'enabled')
      .name('启用后处理')
      .onChange((value) => {
        // 可以通过禁用所有 Pass 来关闭后处理
        ssaoPass.enabled = value && postProcessingParams.ssaoEnabled;
        bloomPass.enabled = value && postProcessingParams.bloomEnabled;
        fxaaPass.enabled = value && postProcessingParams.fxaaEnabled;
      });
    mainFolder
      .add(postProcessingParams, 'ssaoEnabled')
      .name('SSAO')
      .onChange((value) => {
        ssaoPass.enabled = value && postProcessingParams.enabled;
      });
    mainFolder
      .add(postProcessingParams, 'bloomEnabled')
      .name('Bloom')
      .onChange((value) => {
        bloomPass.enabled = value && postProcessingParams.enabled;
      });
    mainFolder
      .add(postProcessingParams, 'fxaaEnabled')
      .name('FXAA')
      .onChange((value) => {
        fxaaPass.enabled = value && postProcessingParams.enabled;
      });

    // SSAO 参数控制
    const ssaoParams = {
      kernelRadius: 16,
      kernelSize: 16,
      noiseScale: 1,
      minDistance: 0.005,
      maxDistance: 0.1,
    };

    const ssaoFolder = gui.addFolder('SSAO 参数');
    const ssaoKernelRadiusController = ssaoFolder
      .add(ssaoParams, 'kernelRadius', 1, 50, 1)
      .name('采样半径')
      .onChange((value) => {
        ssaoPass.kernelRadius = value;
      });
    const ssaoKernelSizeController = ssaoFolder
      .add(ssaoParams, 'kernelSize', 1, 64, 1)
      .name('采样数量')
      .onChange((value) => {
        ssaoPass.kernelSize = value;
      });
    const ssaoNoiseScaleController = ssaoFolder
      .add(ssaoParams, 'noiseScale', 0.1, 5, 0.1)
      .name('噪声缩放')
      .onChange((value) => {
        ssaoPass.noiseScale = value;
      });
    const ssaoMinDistanceController = ssaoFolder
      .add(ssaoParams, 'minDistance', 0.001, 0.01, 0.001)
      .name('最小距离')
      .onChange((value) => {
        ssaoPass.minDistance = value;
      });
    const ssaoMaxDistanceController = ssaoFolder
      .add(ssaoParams, 'maxDistance', 0.01, 1, 0.01)
      .name('最大距离')
      .onChange((value) => {
        ssaoPass.maxDistance = value;
      });

    // Bloom 参数控制
    const bloomParams = {
      strength: 1.5,
      radius: 0.4,
      threshold: 0.85,
    };

    const bloomFolder = gui.addFolder('Bloom 参数');
    const bloomStrengthController = bloomFolder
      .add(bloomParams, 'strength', 0, 5, 0.1)
      .name('强度')
      .onChange((value) => {
        bloomPass.strength = value;
      });
    const bloomRadiusController = bloomFolder
      .add(bloomParams, 'radius', 0, 2, 0.01)
      .name('半径')
      .onChange((value) => {
        bloomPass.radius = value;
      });
    const bloomThresholdController = bloomFolder
      .add(bloomParams, 'threshold', 0, 2, 0.01)
      .name('阈值')
      .onChange((value) => {
        bloomPass.threshold = value;
      });

    // OutputPass 参数控制
    const outputParams = {
      exposure: 1,
      toneMapping: 'ACESFilmic',
    };

    const outputFolder = gui.addFolder('输出参数');
    const outputExposureController = outputFolder
      .add(outputParams, 'exposure', 0, 3, 0.1)
      .name('曝光度')
      .onChange((value) => {
        outputPass.toneMappingExposure = value;
      });
    const outputToneMappingController = outputFolder
      .add(outputParams, 'toneMapping', ['None', 'Linear', 'Reinhard', 'Cineon', 'ACESFilmic'])
      .name('色调映射')
      .onChange((value) => {
        const mapping = {
          None: THREE.NoToneMapping,
          Linear: THREE.LinearToneMapping,
          Reinhard: THREE.ReinhardToneMapping,
          Cineon: THREE.CineonToneMapping,
          ACESFilmic: THREE.ACESFilmicToneMapping,
        };
        renderer.toneMapping = mapping[value];
      });

    // 预设按钮
    const presetsFolder = gui.addFolder('预设');
    
    // 辅助函数：更新所有控制器的显示
    const updateAllControllers = () => {
      ssaoKernelRadiusController.updateDisplay();
      ssaoKernelSizeController.updateDisplay();
      ssaoNoiseScaleController.updateDisplay();
      ssaoMinDistanceController.updateDisplay();
      ssaoMaxDistanceController.updateDisplay();
      bloomStrengthController.updateDisplay();
      bloomRadiusController.updateDisplay();
      bloomThresholdController.updateDisplay();
      outputExposureController.updateDisplay();
      outputToneMappingController.updateDisplay();
    };

    presetsFolder.add({
      reset: () => {
        ssaoParams.kernelRadius = 16;
        ssaoParams.kernelSize = 16;
        ssaoParams.noiseScale = 1;
        ssaoParams.minDistance = 0.005;
        ssaoParams.maxDistance = 0.1;
        ssaoPass.kernelRadius = 16;
        ssaoPass.kernelSize = 16;
        ssaoPass.noiseScale = 1;
        ssaoPass.minDistance = 0.005;
        ssaoPass.maxDistance = 0.1;

        bloomParams.strength = 1.5;
        bloomParams.radius = 0.4;
        bloomParams.threshold = 0.85;
        bloomPass.strength = 1.5;
        bloomPass.radius = 0.4;
        bloomPass.threshold = 0.85;

        outputParams.exposure = 1;
        outputParams.toneMapping = 'ACESFilmic';
        outputPass.toneMappingExposure = 1;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;

        updateAllControllers();
      },
    }, 'reset').name('重置所有');
    presetsFolder.add({
      strongBloom: () => {
        bloomParams.strength = 3;
        bloomParams.radius = 0.8;
        bloomParams.threshold = 0.6;
        bloomPass.strength = 3;
        bloomPass.radius = 0.8;
        bloomPass.threshold = 0.6;
        bloomStrengthController.updateDisplay();
        bloomRadiusController.updateDisplay();
        bloomThresholdController.updateDisplay();
      },
    }, 'strongBloom').name('强发光效果');
    presetsFolder.add({
      subtleSSAO: () => {
        ssaoParams.kernelRadius = 8;
        ssaoParams.kernelSize = 8;
        ssaoParams.minDistance = 0.001;
        ssaoParams.maxDistance = 0.05;
        ssaoPass.kernelRadius = 8;
        ssaoPass.kernelSize = 8;
        ssaoPass.minDistance = 0.001;
        ssaoPass.maxDistance = 0.05;
        ssaoKernelRadiusController.updateDisplay();
        ssaoKernelSizeController.updateDisplay();
        ssaoMinDistanceController.updateDisplay();
        ssaoMaxDistanceController.updateDisplay();
      },
    }, 'subtleSSAO').name('柔和 SSAO');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 让球体和立方体缓慢旋转，便于观察后处理效果
      sphere1.rotation.y += 0.005;
      sphere2.rotation.y += 0.005;
      sphere3.rotation.y += 0.005;
      cube1.rotation.y += 0.005;
      cube2.rotation.y += 0.005;
      cube3.rotation.y += 0.005;

      // 使用 composer 渲染（而不是直接使用 renderer）
      composer.render();
    };

    // ==================== 响应式调整 ====================
    const resize = () => {
      const { width: w, height: h } = getSize();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      // 更新 composer 尺寸
      composer.setSize(w, h);

      // 更新 SSAO Pass 尺寸
      ssaoPass.setSize(w, h);

      // 更新 Bloom Pass 尺寸
      bloomPass.setSize(w, h);

      // 更新 FXAA 分辨率
      const pixelRatio = renderer.getPixelRatio();
      fxaaPass.material.uniforms.resolution.value.x = 1 / (w * pixelRatio);
      fxaaPass.material.uniforms.resolution.value.y = 1 / (h * pixelRatio);
    };

    resize();
    window.addEventListener('resize', resize);
    animate(0);

    // ==================== 清理函数 ====================
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      gui.destroy();

      // 释放后处理资源
      composer.dispose();
      ssaoPass.dispose();
      bloomPass.dispose();
      fxaaPass.dispose();
      outputPass.dispose();

      disposeResources();
    };
  },
};

