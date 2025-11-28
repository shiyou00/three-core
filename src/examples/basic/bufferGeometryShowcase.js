/**
 * BufferGeometry 学习示例
 *
 * 目标：
 * - 了解 BufferGeometry 如何通过 Float32Array/Sphere 等缓冲区描述顶点
 * - 手动创建顶点位置、颜色、索引，实现自定义网格
 * - 展示动态更新（顶点动画）与属性可视化
 * - 提供 lil-gui 交互控制随机化/重置等操作
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { createGroundGridAxes } from '../common/sceneHelpers';

/**
 * BufferGeometry 示例配置对象
 */
export const bufferGeometryShowcase = {
  id: 'buffer-geometry-showcase',
  title: 'BufferGeometry 原理',
  description: '手工拼装顶点/颜色/索引，理解 BufferGeometry 的底层结构与动画更新。',
  tags: ['几何体', 'BufferGeometry', '进阶'],
  docs: 'https://threejs.org/docs/index.html#api/zh/core/BufferGeometry',
  notes: [
    'BufferGeometry 直接操作 typed array，效率高但需要手动管理',
    'position / normal / color 等属性都可以自定义',
    '需要调用 geometry.attributes.xxx.needsUpdate = true 来同步更新',
  ],
  setup: ({ canvas, getSize }) => {
    // 渲染器
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 场景 & 相机
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(4, 3.5, 7);
    camera.lookAt(0, 0.5, 0);

    // 资源跟踪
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

    // 公共地面 / 网格
    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 18,
        groundPositionY: -1.2,
        includeAxes: false,
        gridColorCenter: '#1e293b',
        gridColor: '#0f172a',
        gridOffset: 0.002,
        groundMaterialProps: {
          color: '#0f172a',
          roughness: 0.98,
        },
      },
    });

    // 灯光
    scene.add(new THREE.AmbientLight('#ffffff', 0.25));

    const dirLight = new THREE.DirectionalLight('#f8fafc', 0.8);
    dirLight.position.set(5, 6, 4);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const rimLight = new THREE.PointLight('#60a5fa', 0.6, 15);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    /**
     * 创建自定义 BufferGeometry
     * - generatePlane: 构建一个自定义细分平面（波浪动画用）
     * - createRandomPoly: 生成随机凸多边形
     */
    const planeSegments = 60;
    const planeSize = 4;

    const planeGeometry = registerGeometry(new THREE.BufferGeometry());
    const vertexCount = (planeSegments + 1) * (planeSegments + 1);
    const positions = new Float32Array(vertexCount * 3);
    const colors = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);

    // 填充位置/颜色/UV
    let ptr = 0;
    for (let iy = 0; iy <= planeSegments; iy += 1) {
      for (let ix = 0; ix <= planeSegments; ix += 1) {
        const x = (ix / planeSegments - 0.5) * planeSize;
        const z = (iy / planeSegments - 0.5) * planeSize;
        positions[ptr * 3] = x;
        positions[ptr * 3 + 1] = 0;
        positions[ptr * 3 + 2] = z;

        const color = new THREE.Color();
        color.setHSL(0.55 + (ix / planeSegments) * 0.1, 0.6, 0.5 + (iy / planeSegments) * 0.2);
        colors[ptr * 3] = color.r;
        colors[ptr * 3 + 1] = color.g;
        colors[ptr * 3 + 2] = color.b;

        uvs[ptr * 2] = ix / planeSegments;
        uvs[ptr * 2 + 1] = iy / planeSegments;
        ptr += 1;
      }
    }

    // 构建索引
    const indices = [];
    for (let iy = 0; iy < planeSegments; iy += 1) {
      for (let ix = 0; ix < planeSegments; ix += 1) {
        const a = ix + (planeSegments + 1) * iy;
        const b = ix + (planeSegments + 1) * (iy + 1);
        const c = ix + 1 + (planeSegments + 1) * (iy + 1);
        const d = ix + 1 + (planeSegments + 1) * iy;

        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    planeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    planeGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    planeGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    planeGeometry.setIndex(indices);
    planeGeometry.computeVertexNormals();

    const planeMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.1,
        side: THREE.DoubleSide,
      })
    );
    const planeMesh = registerMesh(new THREE.Mesh(planeGeometry, planeMaterial));
    planeMesh.rotation.x = -Math.PI / 2;
    planeMesh.position.y = -0.4;
    planeMesh.castShadow = true;
    planeMesh.receiveShadow = true;
    scene.add(planeMesh);

    // 另一个示例：通过随机点构建 BufferGeometry
    const randomGeometry = registerGeometry(new THREE.BufferGeometry());
    const randomCount = 600;
    const randomPositions = new Float32Array(randomCount * 3);
    const randomColors = new Float32Array(randomCount * 3);

    for (let i = 0; i < randomCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1 + Math.random() * 1.5;
      const height = (Math.random() - 0.5) * 2;
      randomPositions[i * 3] = Math.cos(angle) * radius;
      randomPositions[i * 3 + 1] = height;
      randomPositions[i * 3 + 2] = Math.sin(angle) * radius;

      const color = new THREE.Color().setHSL(Math.random(), 0.7, 0.55);
      randomColors[i * 3] = color.r;
      randomColors[i * 3 + 1] = color.g;
      randomColors[i * 3 + 2] = color.b;
    }

    randomGeometry.setAttribute('position', new THREE.BufferAttribute(randomPositions, 3));
    randomGeometry.setAttribute('color', new THREE.BufferAttribute(randomColors, 3));

    const pointsMaterial = registerMaterial(
      new THREE.PointsMaterial({
        size: 0.06,
        vertexColors: true,
        emissive: '#ffffff',
      })
    );
    const points = registerMesh(new THREE.Points(randomGeometry, pointsMaterial));
    points.position.set(0, 1.2, 0);
    scene.add(points);

    // GUI 控制
    const gui = new GUI({ title: 'BufferGeometry 调试' });
    gui.domElement.style.zIndex = '1100';

    /**
     * GUI 控制参数
     * waveAmplitude   - 波浪振幅（数值越大，几何体上下起伏越明显）
     * waveFrequency   - 波浪频率（控制波峰密度）
     * waveSpeed       - 动画播放速度
     * pointSize       - 点云大小
     * scramblePoints  - 将点云随机打散在空间中
     * resetPoints     - 恢复为初始的环状/柱状分布
     */
    const params = {
      waveAmplitude: 0.5,
      waveFrequency: 1.5,
      waveSpeed: 0.8,
      pointSize: pointsMaterial.size,
      scramblePoints: () => {
        for (let i = 0; i < randomCount; i += 1) {
          randomPositions[i * 3] = (Math.random() - 0.5) * 4;
          randomPositions[i * 3 + 1] = (Math.random() - 0.5) * 2.5;
          randomPositions[i * 3 + 2] = (Math.random() - 0.5) * 4;
        }
        randomGeometry.attributes.position.needsUpdate = true;
      },
      resetPoints: () => {
        for (let i = 0; i < randomCount; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 1 + Math.random() * 1.5;
          const height = (Math.random() - 0.5) * 2;
          randomPositions[i * 3] = Math.cos(angle) * radius;
          randomPositions[i * 3 + 1] = height;
          randomPositions[i * 3 + 2] = Math.sin(angle) * radius;
        }
        randomGeometry.attributes.position.needsUpdate = true;
      },
    };

    // GUI.add(object, property, min, max, step)
    //  - 第 1 个参数为被绑定的对象
    //  - 第 2 个参数为对象中的属性名
    //  - 后续可选的 min/max/step 控制滑块范围与精度
    gui.add(params, 'waveAmplitude', 0, 1, 0.01).name('波浪振幅');
    gui.add(params, 'waveFrequency', 0.1, 4, 0.05).name('波浪频率');
    gui.add(params, 'waveSpeed', 0, 3, 0.05).name('动画速度');
    gui
      .add(params, 'pointSize', 0.01, 0.2, 0.01)
      .name('点大小')
      .onChange((value) => {
        pointsMaterial.size = value;
      });
    gui.add(params, 'scramblePoints').name('随机打散点云');
    gui.add(params, 'resetPoints').name('重置点云');

    // 信息面板
    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      max-width: 360px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
      color: #e2e8f0;
      background: rgba(2, 6, 23, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 12px;
      padding: 16px;
      pointer-events: none;
      z-index: 900;
    `;
    infoPanel.innerHTML = `
      <div style="font-size:14px;font-weight:bold;margin-bottom:8px;color:#38bdf8;">
        BufferGeometry 要点
      </div>
      <ul style="margin:0;padding-left:18px;">
        <li>属性需使用 typed array (Float32Array / Uint16Array 等)</li>
        <li>attribute.needsUpdate = true 才能在动画中更新顶点</li>
        <li>setIndex 支持复用顶点，降低数据量</li>
        <li>可自定义 color / uv / normal 等任意数据通道</li>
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

      const positionsAttr = planeGeometry.attributes.position;
      for (let i = 0; i < positionsAttr.count; i += 1) {
        const ix = i % (planeSegments + 1);
        const iz = Math.floor(i / (planeSegments + 1));
        const x = ix / planeSegments;
        const z = iz / planeSegments;
        positionsAttr.setY(
          i,
          Math.sin((x + time * 0.0001 * params.waveSpeed) * Math.PI * params.waveFrequency) *
            params.waveAmplitude +
            Math.cos((z + time * 0.0001 * params.waveSpeed) * Math.PI * params.waveFrequency) *
              params.waveAmplitude * 0.6
        );
      }
      positionsAttr.needsUpdate = true;
      planeGeometry.computeVertexNormals();

      points.rotation.y += 0.0015;
      renderer.render(scene, camera);
    };
    animate(0);

    // 清理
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

