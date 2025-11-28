/**
 * GUI (lil-gui) 学习示例
 *
 * 演示如何在 Three.js 场景中集成 GUI 控制面板，
 * 以实时调整材质、灯光、动画等参数。
 *
 * 使用库：lil-gui（现代版 dat.GUI）
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { createGroundGridAxes } from '../common/sceneHelpers';

/**
 * GUI 控制示例配置对象
 */
export const guiShowcase = {
  id: 'gui-showcase',
  title: 'GUI 控制面板',
  description: '学习如何使用 lil-gui 实时调整 three.js 场景的各种参数。',
  tags: ['GUI', '交互', '调试'],
  docs: 'https://github.com/georgealways/lil-gui',
  notes: [
    'GUI 可以绑定任意对象属性，实现实时调参',
    '搭配材质、灯光、动画等参数可快速调试场景效果',
    '记得在组件卸载时销毁 GUI，避免资源泄露',
  ],
  /**
   * 场景初始化
   *
   * @param {Object} params - 初始化参数
   * @param {HTMLCanvasElement} params.canvas - 渲染使用的 canvas
   * @param {Function} params.getSize - 返回容器宽高
   * @returns {Function} 清理函数
   */
  setup: ({ canvas, getSize }) => {
    // 渲染器
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 场景与相机
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1120');

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(4, 3, 6);
    camera.lookAt(0, 1, 0);

    // 资源跟踪，方便清理
    const geometries = [];
    const materials = [];
    const meshes = [];

    const registerGeometry = (geometry) => {
      geometries.push(geometry);
      return geometry;
    };
    const registerMaterial = (material) => {
      materials.push(material);
      return material;
    };
    const registerMesh = (mesh) => {
      meshes.push(mesh);
      return mesh;
    };

    // 地面
    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 20,
        groundPositionY: -1,
        gridOffset: 0.001,
        gridColorCenter: '#34495e',
        gridColor: '#2c3e50',
        includeAxes: false,
        groundMaterialProps: {
          color: '#111827',
          roughness: 0.9,
          metalness: 0.1,
        },
      },
    });

    // 模型：一个可调节材质的球体
    const sphereGeometry = registerGeometry(new THREE.SphereGeometry(1.2, 64, 64));
    const sphereMaterial = registerMaterial(
      new THREE.MeshPhysicalMaterial({
        color: '#60a5fa',
        roughness: 0.3,
        metalness: 0.4,
        clearcoat: 0.6,
        clearcoatRoughness: 0.1,
      })
    );
    const sphere = registerMesh(new THREE.Mesh(sphereGeometry, sphereMaterial));
    sphere.position.set(0, 0.3, 0);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    scene.add(sphere);

    // 背景模型：环绕的圆环，用于展示旋转效果
    const torus = registerMesh(
      new THREE.Mesh(
        registerGeometry(new THREE.TorusGeometry(2.4, 0.08, 32, 100)),
        registerMaterial(
          new THREE.MeshStandardMaterial({
            color: '#c084fc',
            emissive: '#581c87',
            emissiveIntensity: 0.4,
            roughness: 0.4,
            metalness: 0.6,
          })
        )
      )
    );
    torus.rotation.x = Math.PI / 2;
    torus.castShadow = true;
    scene.add(torus);

    // 灯光
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.35);
    scene.add(ambientLight);

    const spotLight = new THREE.SpotLight('#ffffff', 1.2, 30, Math.PI / 5, 0.3, 1);
    spotLight.position.set(6, 8, 5);
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.set(2048, 2048);
    scene.add(spotLight);
    scene.add(spotLight.target);

    const pointLight = new THREE.PointLight('#38bdf8', 0.8, 20);
    pointLight.position.set(-3, 4, -4);
    scene.add(pointLight);

    // lil-gui 控制面板
    const gui = new GUI({ title: '材质 & 灯光调参' });
    gui.domElement.style.zIndex = '1100'; // 确保在信息面板之上

    // 控制参数对象
    const params = {
      color: sphereMaterial.color.getHexString(),
      metalness: sphereMaterial.metalness,
      roughness: sphereMaterial.roughness,
      clearcoat: sphereMaterial.clearcoat,
      clearcoatRoughness: sphereMaterial.clearcoatRoughness,
      emissive: '#000000',
      spotLightIntensity: spotLight.intensity,
      pointLightColor: pointLight.color.getHexString(),
      pointLightIntensity: pointLight.intensity,
      autoRotate: true,
      rotationSpeed: 0.6,
    };

    // 材质控制
    const materialFolder = gui.addFolder('材质参数 (MeshPhysicalMaterial)');
    materialFolder
      .addColor(params, 'color')
      .name('baseColor')
      .onChange((value) => {
        sphereMaterial.color.set(value);
      });
    materialFolder
      .add(params, 'metalness', 0, 1, 0.01)
      .name('metalness')
      .onChange((value) => {
        sphereMaterial.metalness = value;
      });
    materialFolder
      .add(params, 'roughness', 0, 1, 0.01)
      .name('roughness')
      .onChange((value) => {
        sphereMaterial.roughness = value;
      });
    materialFolder
      .add(params, 'clearcoat', 0, 1, 0.01)
      .name('clearcoat')
      .onChange((value) => {
        sphereMaterial.clearcoat = value;
      });
    materialFolder
      .add(params, 'clearcoatRoughness', 0, 1, 0.01)
      .name('clearcoatRoughness')
      .onChange((value) => {
        sphereMaterial.clearcoatRoughness = value;
      });
    materialFolder
      .addColor(params, 'emissive')
      .name('emissive')
      .onChange((value) => {
        sphereMaterial.emissive.set(value);
      });
    materialFolder.open();

    // 灯光控制
    const lightFolder = gui.addFolder('灯光');
    lightFolder
      .add(params, 'spotLightIntensity', 0, 2, 0.01)
      .name('spot intensity')
      .onChange((value) => {
        spotLight.intensity = value;
      });
    lightFolder
      .add(params, 'pointLightIntensity', 0, 2, 0.01)
      .name('point intensity')
      .onChange((value) => {
        pointLight.intensity = value;
      });
    lightFolder
      .addColor(params, 'pointLightColor')
      .name('point color')
      .onChange((value) => {
        pointLight.color.set(value);
      });
    lightFolder.open();

    // 动画控制
    const animationFolder = gui.addFolder('动画');
    animationFolder.add(params, 'autoRotate').name('自动旋转');
    animationFolder
      .add(params, 'rotationSpeed', 0, 2, 0.01)
      .name('旋转速度 (rad/s)');

    // 信息提示 DOM
    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.3);
      border-radius: 12px;
      color: #e2e8f0;
      padding: 16px;
      max-width: 360px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
      pointer-events: none;
      z-index: 900;
    `;
    infoPanel.innerHTML = `
      <div style="font-size:14px;font-weight:bold;margin-bottom:8px;color:#38bdf8;">lil-gui 小贴士</div>
      <ul style="padding-left:18px;margin:0;color:#cbd5f5;">
        <li>add(object, 'prop', min, max, step) 可绑定数值滑块</li>
        <li>addColor 可绑定颜色选择器（支持 hex / rgb）</li>
        <li>通过 folder 分组，保持面板结构清晰</li>
        <li>记得在组件卸载时调用 gui.destroy()</li>
      </ul>
    `;
    document.body.appendChild(infoPanel);

    // 响应式
    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // 动画
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      if (params.autoRotate) {
        const speed = params.rotationSpeed * 0.001;
        sphere.rotation.y += speed * 60;
        torus.rotation.z += speed * 30;
      }

      pointLight.position.x = Math.sin(time * 0.0005) * 4;
      pointLight.position.z = Math.cos(time * 0.0005) * 4;

      renderer.render(scene, camera);
    };
    animate(0);

    // 清理逻辑
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);

      gui.destroy();
      if (infoPanel?.parentNode) {
        document.body.removeChild(infoPanel);
      }

      geometries.forEach((geometry) => geometry?.dispose());
      materials.forEach((material) => material?.dispose());
      renderer?.dispose();
    };
  },
};

