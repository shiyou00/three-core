/**
 * 平面几何体示例
 *
 * 演示如何使用 Three.js 创建矩形平面（PlaneGeometry），
 * 调整尺寸、细分数与材质，并展示贴图/双面渲染等常见配置。
 */
import * as THREE from 'three';
import { createGroundGridAxes } from '../common/sceneHelpers';

export const planeGeometryExample = {
  id: 'plane-geometry',
  title: '矩形平面',
  description: '构建一个可自定义宽高/细分的平面，展示贴图与双面渲染等常用设置。',
  tags: ['几何体', '基础'],
  docs: 'https://threejs.org/docs/index.html#api/zh/geometries/PlaneGeometry',
  notes: [
    'PlaneGeometry(width, height, widthSegments, heightSegments)',
    '默认只渲染正面，可通过 side: DoubleSide 显示双面',
    '贴图需设置 wrapS / wrapT 才能重复',
  ],
  setup: ({ canvas, getSize }) => {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(4, 3, 6);
    camera.lookAt(0, 0.5, 0);

    const geometries = [];
    const materials = [];
    const meshes = [];
    const registerGeometry = (g) => {
      geometries.push(g);
      return g;
    };
    const registerMaterial = (m) => {
      materials.push(m);
      return m;
    };
    const registerMesh = (mesh) => {
      meshes.push(mesh);
      return mesh;
    };

    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 12,
        groundPositionY: -1.2,
        gridColorCenter: '#1f2937',
        gridColor: '#0f172a',
        includeAxes: false,
      },
    });

    scene.add(new THREE.AmbientLight('#ffffff', 0.35));
    const keyLight = new THREE.DirectionalLight('#ffffff', 0.8);
    keyLight.position.set(5, 6, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = textureCanvas.height = 256;
    const ctx = textureCanvas.getContext('2d');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 248);
    ctx.fillStyle = '#0ea5e9';
    ctx.font = 'bold 48px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Plane', 128, 128);

    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);

    const planeGeometry = registerGeometry(new THREE.PlaneGeometry(4, 2.5, 10, 6));
    const planeMaterial = registerMaterial(
      new THREE.MeshStandardMaterial({
        map: texture,
        side: THREE.DoubleSide,
        roughness: 0.4,
        metalness: 0.1,
      })
    );

    const plane = registerMesh(new THREE.Mesh(planeGeometry, planeMaterial));
    plane.position.set(0, 0.8, 0);
    plane.receiveShadow = true;
    plane.castShadow = true;
    scene.add(plane);

    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position:absolute;top:20px;left:20px;
      background:rgba(15,23,42,0.85);color:#e2e8f0;
      border-radius:12px;padding:14px;max-width:320px;
      font-family:'JetBrains Mono',monospace;font-size:12px;line-height:1.6;
      border:1px solid rgba(148,163,184,0.35);
    `;
    infoPanel.innerHTML = `
      <strong>PlaneGeometry 参数</strong>
      <ul style="margin:8px 0 0;padding-left:16px;">
        <li>宽度 width：4</li>
        <li>高度 height：2.5</li>
        <li>宽度细分 widthSegments：10</li>
        <li>高度细分 heightSegments：6</li>
      </ul>
      <p>细分越高，平面越平滑，也能进行更精细的变形。</p>
    `;
    document.body.appendChild(infoPanel);

    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);
      plane.rotation.y = Math.sin(time * 0.0004) * 0.6;
      plane.rotation.x = Math.cos(time * 0.0003) * 0.2;
      renderer.render(scene, camera);
    };
    animate(0);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      if (infoPanel?.parentNode) {
        document.body.removeChild(infoPanel);
      }
      geometries.forEach((g) => g?.dispose());
      materials.forEach((m) => m?.dispose());
      renderer?.dispose();
    };
  },
};

