/**
 * Three.js 常见材质学习示例
 *
 * 本示例聚焦于材质（Material）的差异与使用场景。
 * 内容覆盖：
 * - MeshBasicMaterial / MeshLambertMaterial / MeshPhongMaterial
 * - MeshStandardMaterial / MeshPhysicalMaterial / MeshToonMaterial / MeshNormalMaterial
 * - MatCap 与自发光材质的快速演示
 * - 每种材质的主要参数、是否受光照影响、阴影支持情况
 * - 信息面板帮助快速对比和记忆
 */
import * as THREE from 'three';
import { createGroundGridAxes } from '../common/sceneHelpers';

/**
 * 常见材质示例配置对象
 */
export const materialShowcase = {
  id: 'material-showcase',
  title: '常见材质',
  description: '直观对比 Three.js 中常用材质的外观、参数与适用场景。',
  tags: ['材质', '基础', '渲染'],
  docs: 'https://threejs.org/docs/index.html#api/zh/materials/Material',
  notes: [
    '基础材质 (Basic) 不受光照影响，适合 HUD、调试等场景',
    'Lambert/Phong 是传统 Blinn-Phong 模型，性能较好',
    'Standard/Physical 材质符合 PBR 规范，渲染更真实',
    'Toon/Matcap 适合风格化渲染',
  ],
  /**
   * 场景初始化
   *
   * @param {Object} params - 初始化参数对象
   * @param {HTMLCanvasElement} params.canvas - WebGL 渲染目标
   * @param {Function} params.getSize - 返回容器尺寸，便于响应式
   * @returns {Function} 清理函数
   */
  setup: ({ canvas, getSize }) => {
    // ==================== 渲染器 ====================
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // ==================== 场景与相机 ====================
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020817');

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(8, 6, 12);
    camera.lookAt(0, 1.2, 0);

    // ==================== 资源管理 ====================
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

    // ==================== 地面与辅助线 ====================
    // 使用径向渐变纹理为地板创建柔和的光斑，提升层次感
    const createRadialGradientTexture = () => {
      const size = 512;
      const canvasTex = document.createElement('canvas');
      canvasTex.width = canvasTex.height = size;
      const ctx = canvasTex.getContext('2d');
      const gradient = ctx.createRadialGradient(
        size / 2,
        size / 2,
        size * 0.1,
        size / 2,
        size / 2,
        size * 0.5
      );
      gradient.addColorStop(0, '#1f2a44');
      gradient.addColorStop(0.5, '#111827');
      gradient.addColorStop(1, '#050b16');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      const texture = new THREE.CanvasTexture(canvasTex);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      return texture;
    };

    const groundTexture = createRadialGradientTexture();

    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 40,
        groundPositionY: -1.5,
        gridOffset: 0.01,
        gridColorCenter: '#1e293b',
        gridColor: '#0f172a',
        includeAxes: false,
        groundMaterialProps: {
          color: '#0f172a',
          roughness: 0.95,
          metalness: 0.1,
          map: groundTexture,
          envMapIntensity: 0.2,
        },
      },
    });

    // ==================== 灯光 ====================
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.35);
    scene.add(ambientLight);

    const hemisphereLight = new THREE.HemisphereLight('#e2e8f0', '#0f172a', 0.6);
    scene.add(hemisphereLight);

    const keyLight = new THREE.SpotLight('#ffffff', 1.25, 40, Math.PI / 6, 0.35, 1);
    keyLight.position.set(10, 15, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.PointLight('#38bdf8', 0.9, 25);
    rimLight.position.set(-10, 8, -6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#93c5fd', 0.5);
    fillLight.position.set(-6, 6, 4);
    scene.add(fillLight);

    // ==================== 材质示例 ====================
    /**
     * 每个材质使用同一套球体几何体，确保对比公平
     * radius = 1, segments = 64 => 足够平滑，便于观察高光与法线效果
     */
    const sphereGeometry = registerGeometry(new THREE.SphereGeometry(1, 64, 64));

    /**
     * 材质配置列表
     * - label: 名称
     * - description: 特点说明
     * - createMaterial: 返回材质实例的函数
     * - note: 额外提示（例如是否受光照）
     */
    const materialSamples = [
      {
        label: 'MeshBasicMaterial',
        description: '基础材质，不受光照影响，颜色始终保持不变。',
        note: '适合 HUD、线框、调试渲染',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshBasicMaterial({
              color: '#f87171',
              wireframe: false,
            })
          ),
      },
      {
        label: 'MeshLambertMaterial',
        description: 'Lambert 漫反射模型，计算成本低，不带高光。',
        note: '适合对性能要求较高的场景',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshLambertMaterial({
              color: '#fbbf24',
            })
          ),
      },
      {
        label: 'MeshPhongMaterial',
        description: 'Phong 模型，支持高光 (specular)，可调 shininess。',
        note: '传统光照模型，适度真实',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshPhongMaterial({
              color: '#34d399',
              shininess: 80,
              specular: '#ffffff',
            })
          ),
      },
      {
        label: 'MeshStandardMaterial',
        description: 'PBR 材质，使用金属度与粗糙度描述表面。',
        note: '推荐用于大部分真实感项目',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#38bdf8',
              metalness: 0.6,
              roughness: 0.2,
            })
          ),
      },
      {
        label: 'MeshPhysicalMaterial',
        description: 'Standard 的扩展版，支持 clearcoat / transmission 等高级特性。',
        note: '模拟汽车漆、玻璃等复杂材质',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshPhysicalMaterial({
              color: '#c084fc',
              metalness: 0.4,
              roughness: 0.05,
              clearcoat: 1,
              clearcoatRoughness: 0.1,
              transmission: 0.6,
              thickness: 0.8,
            })
          ),
      },
      {
        label: 'MeshToonMaterial',
        description: '卡通着色，使用渐变贴图模拟分段光照。',
        note: '常用于二次元、低多边风格',
        createMaterial: () =>
          registerMaterial(
            new THREE.MeshToonMaterial({
              color: '#f472b6',
              gradientMap: (() => {
                // 生成简单的渐变贴图
                const size = 4;
                const data = new Uint8Array(size * 3);
                for (let i = 0; i < size; i += 1) {
                  const shade = (i / (size - 1)) * 255;
                  data[i * 3] = shade;
                  data[i * 3 + 1] = shade;
                  data[i * 3 + 2] = shade;
                }
                const texture = new THREE.DataTexture(data, size, 1, THREE.RGBFormat);
                texture.needsUpdate = true;
                return texture;
              })(),
            })
          ),
      },
      {
        label: 'MeshNormalMaterial',
        description: '直接根据法线方向着色，常用于调试。',
        note: '不受光照影响，展示模型结构',
        createMaterial: () => registerMaterial(new THREE.MeshNormalMaterial({ flatShading: false })),
      },
      {
        label: 'Matcap (MeshMatcapMaterial)',
        description: '通过贴图直接映射法线方向，渲染速度快。',
        note: '适合静态模型预览、雕刻软件常用效果',
        createMaterial: () => {
          // 创建一个简单的 matcap 纹理（纯色渐变）
          const size = 64;
          const data = new Uint8Array(size * size * 4);
          for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
              const idx = (y * size + x) * 4;
              const gradient = (x / size) * 255;
              data[idx] = gradient;
              data[idx + 1] = 200;
              data[idx + 2] = 255;
              data[idx + 3] = 255;
            }
          }
          const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
          texture.needsUpdate = true;
          return registerMaterial(
            new THREE.MeshMatcapMaterial({
              matcap: texture,
            })
          );
        },
      },
    ];

    // ==================== 生成材质球 ====================
    const spacing = 2.4;
    const startX = -((materialSamples.length - 1) * spacing) / 2;
    const materialMeshes = materialSamples.map((sample, index) => {
      const mesh = registerMesh(new THREE.Mesh(sphereGeometry, sample.createMaterial()));
      mesh.position.set(startX + index * spacing, 0.8, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      // 为每个球体添加一个底座，提升与地面的联系和整体视觉
      const pedestal = registerMesh(
        new THREE.Mesh(
          registerGeometry(new THREE.CylinderGeometry(0.9, 1.05, 0.25, 48)),
          registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#0f172a',
              metalness: 0.2,
              roughness: 0.6,
              envMapIntensity: 0.2,
            })
          )
        )
      );
      pedestal.position.set(startX + index * spacing, -0.4, 0);
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      return {
        mesh,
        label: sample.label,
        description: sample.description,
        note: sample.note,
      };
    });

    // ==================== 信息面板 ====================
    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position: absolute;
      top: 20px;
      left: 80px;
      background: rgba(2, 8, 23, 0.85);
      color: #f8fafc;
      padding: 18px;
      border-radius: 14px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
      max-width: 420px;
      pointer-events: none;
      z-index: 1000;
      border: 1px solid rgba(148, 163, 184, 0.3);
      box-shadow: 0 10px 40px rgba(2, 8, 23, 0.6);
      overflow-y: auto;
      max-height: 70vh;
    `;
    document.body.appendChild(infoPanel);

    const renderInfoPanel = () => {
      const content = materialMeshes
        .map(
          (item) => `
        <div style="margin-bottom: 14px;">
          <div style="color:#38bdf8;font-weight:bold;">${item.label}</div>
          <div style="color:#cbd5f5;">${item.description}</div>
          <div style="color:#94a3b8;font-size:11px;">${item.note}</div>
        </div>
      `
        )
        .join('');

      infoPanel.innerHTML = `
        <div style="font-size:15px;font-weight:bold;margin-bottom:12px;">
          材质速览（左→右）
        </div>
        ${content}
        <div style="font-size:11px;color:#64748b;">
          提示：部分材质（如 Basic、Normal、Matcap）不需要光照；
          PBR 材质（Standard、Physical）需要 HDR / IBL 时表现更佳。
        </div>
      `;
    };
    renderInfoPanel();

    // ==================== 响应式处理 ====================
    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 缓慢自转方便观察高光与法线变化
      materialMeshes.forEach(({ mesh }, idx) => {
        const speed = 0.0005 + idx * 0.0001;
        mesh.rotation.y += speed * 60; // y 轴旋转
        mesh.rotation.x = Math.sin(time * 0.0003 + idx) * 0.3; // 轻微上下摇摆
      });

      renderer.render(scene, camera);
    };
    animate(0);

    // ==================== 清理函数 ====================
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      if (infoPanel?.parentNode) {
        document.body.removeChild(infoPanel);
      }
      geometries.forEach((geometry) => geometry?.dispose());
      materials.forEach((material) => material?.dispose());
      renderer?.dispose();
    };
  },
};

