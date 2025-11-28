/**
 * Three.js 常见几何体学习示例
 *
 * 本示例用于快速了解 Three.js 中最常用的几何体（Geometry）。
 * 内容包括：
 * - 常见 3D/2D 几何体的创建方法
 * - 每种几何体的参数说明及取值含义
 * - 不同材质搭配带来的观感差异
 * - 如何给几何体添加自转动画便于观察
 * - 信息面板帮助记忆几何体的用途和特点
 */
import * as THREE from 'three';
import { createGroundGridAxes } from '../common/sceneHelpers';

/**
 * 几何体学习示例配置对象
 */
export const geometryShowcase = {
  id: 'geometry-showcase', // 唯一标识，用于列表渲染
  title: '常见几何体', // 示例标题
  description: '快速了解 Three.js 中常用几何体的外观、参数与用途。', // 示例简介
  tags: ['几何体', '基础', '建模'], // 标签
  docs: 'https://threejs.org/docs/index.html#api/zh/geometries/Geometry', // 文档链接
  notes: [
    '熟悉 Box、Sphere、Plane 等基础几何体的参数含义',
    '了解圆环、圆环结、圆柱等稍复杂几何体的用途',
    '掌握如何给几何体配合不同材质（Standard/Physical）',
    '学会通过自转动画更直观地观察几何体细节',
  ],
  /**
   * 场景初始化函数
   *
   * @param {Object} params - 初始化参数对象
   * @param {HTMLCanvasElement} params.canvas - 渲染所使用的 canvas
   * @param {Function} params.getSize - 获取容器尺寸，便于自适应
   * @returns {Function} 返回清理函数，组件卸载时释放资源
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
    scene.background = new THREE.Color('#0f172a'); // 深色背景突出模型

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(10, 8, 10);
    camera.lookAt(0, 0, 0);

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
    const createGroundTexture = () => {
      const size = 512;
      const canvasTex = document.createElement('canvas');
      canvasTex.width = canvasTex.height = size;
      const ctx = canvasTex.getContext('2d');
      const gradient = ctx.createRadialGradient(
        size / 2,
        size * 0.35,
        size * 0.05,
        size / 2,
        size / 2,
        size * 0.6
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

    const gradientTexture = createGroundTexture();

    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 30,
        groundPositionY: -1.2,
        gridOffset: 0.001,
        gridColorCenter: '#334155',
        gridColor: '#1f2937',
        axesSize: 4,
        groundMaterialProps: {
          color: '#1f2937',
          roughness: 0.9,
          metalness: 0.05,
          map: gradientTexture,
          envMapIntensity: 0.15,
        },
      },
    });

    // ==================== 灯光 ====================
    const ambient = new THREE.AmbientLight('#ffffff', 0.4);
    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight('#ffffff', 0.8);
    mainLight.position.set(6, 10, 6);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 30;
    scene.add(mainLight);

    const rimLight = new THREE.PointLight('#38bdf8', 0.6, 20);
    rimLight.position.set(-6, 6, -6);
    scene.add(rimLight);

    // ==================== 几何体定义 ====================
    /**
     * 几何体配置数组
     * 每个条目包含：
     * - label: 名称
     * - description: 简短说明
     * - create: 返回 { geometry, material, mesh } 的工厂函数
     * - position: 摆放位置
     */
    const samples = [
      {
        label: 'BoxGeometry (长方体)',
        description: '参数：宽 / 高 / 深。常用于模拟方块、家具等。',
        position: [-4, 0, -3],
        create: () => ({
          geometry: registerGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.5, 2, 2, 2)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#fbbf24',
              roughness: 0.4,
              metalness: 0.2,
            })
          ),
        }),
      },
      {
        label: 'SphereGeometry (球体)',
        description: '参数：半径、水平/垂直分段。越高越圆滑。',
        position: [-1.5, 0, -3],
        create: () => ({
          geometry: registerGeometry(new THREE.SphereGeometry(1, 32, 32)),
          material: registerMaterial(
            new THREE.MeshPhysicalMaterial({
              color: '#22d3ee',
              roughness: 0.1,
              metalness: 0.4,
              clearcoat: 1,
              clearcoatRoughness: 0.1,
            })
          ),
        }),
      },
      {
        label: 'CylinderGeometry (圆柱)',
        description: '参数：顶半径 / 底半径 / 高度 / 分段。可创建圆柱或圆锥。',
        position: [1.5, 0, -3],
        create: () => ({
          geometry: registerGeometry(new THREE.CylinderGeometry(0.7, 0.7, 2, 32)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#a855f7',
              roughness: 0.35,
              metalness: 0.5,
            })
          ),
        }),
      },
      {
        label: 'ConeGeometry (圆锥)',
        description: '参数：半径 / 高度 / 分段。常用于箭头、屋顶等。',
        position: [4, 0, -3],
        create: () => ({
          geometry: registerGeometry(new THREE.ConeGeometry(1, 2, 32)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#f87171',
              roughness: 0.5,
              metalness: 0.1,
            })
          ),
        }),
      },
      {
        label: 'PlaneGeometry (平面)',
        description: '参数：宽 / 高 / 分段。用于地面、墙壁、贴图承载面。',
        position: [-4, 0, 0],
        create: () => {
          const geometry = registerGeometry(new THREE.PlaneGeometry(2.2, 2.2, 10, 10));
          const material = registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#f1f5f9',
              side: THREE.DoubleSide, // 平面默认只有正面，DoubleSide 可双面可见
              wireframe: true, // 线框模式更易观察分段
            })
          );
          return { geometry, material };
        },
      },
      {
        label: 'TorusGeometry (圆环)',
        description: '参数：主半径 / 管道半径 / 分段。适合模拟轮胎、手环。',
        position: [-1.5, 0, 0],
        create: () => ({
          geometry: registerGeometry(new THREE.TorusGeometry(1, 0.3, 16, 48)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#60a5fa',
              roughness: 0.25,
              metalness: 0.6,
            })
          ),
        }),
      },
      {
        label: 'TorusKnotGeometry (圆环结)',
        description: '参数较多，可生成复杂数学曲面，常用于装饰或测试材质。',
        position: [1.5, 0, 0],
        create: () => ({
          geometry: registerGeometry(new THREE.TorusKnotGeometry(0.8, 0.25, 128, 32, 2, 3)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#f472b6',
              roughness: 0.2,
              metalness: 0.8,
            })
          ),
        }),
      },
      {
        label: 'DodecahedronGeometry (十二面体)',
        description: '参数：半径 / 细分。多面体适合低模风格模型。',
        position: [4, 0, 0],
        create: () => ({
          geometry: registerGeometry(new THREE.DodecahedronGeometry(1, 0)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#facc15',
              flatShading: true, // 平面着色，突出多面体风格
            })
          ),
        }),
      },
      {
        label: 'ExtrudeGeometry (拉伸轮廓)',
        description: '根据 2D 轮廓向外拉伸，可用于徽标、文字、墙体等。',
        position: [-2, 0, 3],
        create: () => {
          // 创建简单的星形 2D 轮廓
          const shape = new THREE.Shape();
          const outerRadius = 0.9;
          const innerRadius = 0.4;
          for (let i = 0; i < 5; i += 1) {
            const angle = (i / 5) * Math.PI * 2;
            const x = Math.cos(angle) * outerRadius;
            const y = Math.sin(angle) * outerRadius;
            if (i === 0) {
              shape.moveTo(x, y);
            } else {
              shape.lineTo(x, y);
            }
            const innerAngle = angle + Math.PI / 5;
            shape.lineTo(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius);
          }
          shape.closePath();

          const geometry = registerGeometry(
            new THREE.ExtrudeGeometry(shape, {
              depth: 0.4, // 拉伸深度
              bevelEnabled: true, // 倒角
              bevelThickness: 0.1,
              bevelSize: 0.08,
              bevelSegments: 2,
            })
          );
          const material = registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#34d399',
              roughness: 0.3,
              metalness: 0.5,
            })
          );
          return { geometry, material };
        },
      },
      {
        label: 'TextGeometry (文字)',
        description: '需结合字体加载器使用，可自定义文案。此处用 Box 模拟说明位。',
        position: [2, 0, 3],
        create: () => ({
          geometry: registerGeometry(new THREE.BoxGeometry(2, 0.4, 0.2)),
          material: registerMaterial(
            new THREE.MeshStandardMaterial({
              color: '#c084fc',
              roughness: 0.5,
            })
          ),
        }),
      },
    ];

    // 实例化几何体并保存自转速度
    const spinningMeshes = samples.map((sample) => {
      const { geometry, material } = sample.create();
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.set(sample.position[0], sample.position[1] + 1, sample.position[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return {
        mesh,
        label: sample.label,
        description: sample.description,
        rotationSpeed: 0.2 + Math.random() * 0.3,
      };
    });

    // ==================== 信息面板 ====================
    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position: absolute;
      top: 20px;
      left: 80px;
      background: rgba(15, 23, 42, 0.85);
      color: #e2e8f0;
      padding: 16px;
      border-radius: 12px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
      max-width: 360px;
      pointer-events: none;
      z-index: 1000;
      border: 1px solid rgba(148, 163, 184, 0.3);
    `;
    document.body.appendChild(infoPanel);

    const renderInfo = () => {
      const items = spinningMeshes
        .map(
          (item) => `
          <div style="margin-bottom: 12px;">
            <div style="color:#38bdf8;font-weight:bold;">${item.label}</div>
            <div style="color:#94a3b8;">${item.description}</div>
          </div>
        `
        )
        .join('');
      infoPanel.innerHTML = `
        <div style="font-size:14px;font-weight:bold;margin-bottom:12px;color:#f8fafc;">
          几何体速查
        </div>
        ${items}
        <div style="font-size:11px;color:#64748b;">提示：模型会缓慢自转，方便观察细节。</div>
      `;
    };
    renderInfo();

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

      spinningMeshes.forEach(({ mesh, rotationSpeed }, index) => {
        const speed = rotationSpeed * 0.001;
        mesh.rotation.y += speed * (index % 2 === 0 ? 1 : -1);
        mesh.rotation.x += speed * 0.3;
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

