/**
 * 自定义 BufferGeometry 平面示例
 *
 * 演示如何不用内置 PlaneGeometry，而是手动拼装 position / color / uv / index
 * 等缓冲区，构建矩形平面并应用贴图与动画。
 */
import * as THREE from 'three';
import { createGroundGridAxes } from '../common/sceneHelpers';

export const customBufferPlaneExample = {
  id: 'custom-buffer-plane',
  title: '自定义 Buffer 平面',
  description: '通过 BufferGeometry 手工拼装一个矩形平面，理解底层结构与属性更新。',
  tags: ['BufferGeometry', '几何体', '进阶'],
  docs: 'https://threejs.org/docs/index.html#api/zh/core/BufferGeometry',
  notes: [
    '直接使用 typed array（Float32Array 等）描述顶点和索引',
    '`setAttribute` / `setIndex` 后需 computeVertexNormals 保证光照正确',
    '更新顶点时记得 attribute.needsUpdate = true',
  ],
  setup: ({ canvas, getSize }) => {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio ?? 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020617');

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(4, 3, 6);
    camera.lookAt(0, 0.5, 0);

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

    createGroundGridAxes({
      scene,
      registerGeometry,
      registerMaterial,
      registerMesh,
      options: {
        groundSize: 12,
        groundPositionY: -1.2,
        includeAxes: false,
        gridColorCenter: '#1e293b',
        gridColor: '#0f172a',
      },
    });

    const ambient = new THREE.AmbientLight('#ffffff', 0.35);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight('#ffffff', 0.8);
    dirLight.position.set(5, 6, 4);
    dirLight.castShadow = true;
    scene.add(dirLight);

    /**
     * 自定义平面参数说明
     *
     * width / height          -> 平面的物理宽度与高度（世界单位）
     * widthSegments / heightSegments -> 横向/纵向的细分数，越高越平滑，可用于后续变形
     */
    const width = 4;
    const height = 2.5;
    const widthSegments = 8;
    const heightSegments = 5;

    // 创建空 BufferGeometry，准备手动填充属性
    const geometry = registerGeometry(new THREE.BufferGeometry());

    // 顶点数量：横纵细分后，需要 (segments + 1) 个顶点
    const vertexCount = (widthSegments + 1) * (heightSegments + 1);

    // typed array 存放属性：
    // - positions: 每个顶点 3 个分量 (x, y, z)
    // - colors: 顶点颜色，同样 3 个分量 (r, g, b)
    // - uvs: 贴图坐标，2 个分量 (u, v)
    const positions = new Float32Array(vertexCount * 3);
    const colors = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);

    let ptr = 0;
    for (let iy = 0; iy <= heightSegments; iy += 1) {
      const y = (iy / heightSegments - 0.5) * height;
      for (let ix = 0; ix <= widthSegments; ix += 1) {
        const x = (ix / widthSegments - 0.5) * width;

        positions[ptr * 3] = x;
        positions[ptr * 3 + 1] = y;
        positions[ptr * 3 + 2] = 0;

        const color = new THREE.Color().setHSL(0.57, 0.5 + ix / widthSegments * 0.3, 0.5);
        colors[ptr * 3] = color.r;
        colors[ptr * 3 + 1] = color.g;
        colors[ptr * 3 + 2] = color.b;

        uvs[ptr * 2] = ix / widthSegments;
        uvs[ptr * 2 + 1] = iy / heightSegments;
        ptr += 1;
      }
    }

    /**
     * 索引构建：
     * - 每个格子由两个三角形组成
     * - 通过复用顶点，可以显著减少数据重复
     */
    const indices = [];
    for (let iy = 0; iy < heightSegments; iy += 1) {
      for (let ix = 0; ix < widthSegments; ix += 1) {
        const a = ix + (widthSegments + 1) * iy;
        const b = ix + (widthSegments + 1) * (iy + 1);
        const c = ix + 1 + (widthSegments + 1) * (iy + 1);
        const d = ix + 1 + (widthSegments + 1) * iy;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    // 将属性挂载到 BufferGeometry 上，Three.js 会读取这些缓冲区
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);

    // 计算法线，确保光照正常；手动修改 position 后需重新计算
    geometry.computeVertexNormals();

    const material = registerMaterial(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.45,
        metalness: 0.1,
      })
    );
    const mesh = registerMesh(new THREE.Mesh(geometry, material));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const infoPanel = document.createElement('div');
    infoPanel.style.cssText = `
      position:absolute;bottom:20px;left:20px;
      background:rgba(15,23,42,0.85);color:#e2e8f0;
      border:1px solid rgba(148,163,184,0.3);border-radius:12px;
      padding:16px;max-width:360px;font-family:'JetBrains Mono',monospace;
      font-size:12px;line-height:1.6;
    `;
    infoPanel.innerHTML = `
      <div style="font-weight:bold;color:#38bdf8;margin-bottom:8px;">Buffer 自定义平面</div>
      <ul style="margin:0;padding-left:16px;">
        <li>Float32Array 存储 position/color/uv 数据</li>
        <li>索引用双三角形拼装矩形</li>
        <li>DoubleSide 以观察正反面</li>
      </ul>
    `;
    document.body.appendChild(infoPanel);

    const resize = () => {
      const { width: w, height: h } = getSize();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);
      mesh.rotation.y = Math.sin(time * 0.0004) * 0.6;
      mesh.rotation.x = Math.cos(time * 0.0002) * 0.2;
      renderer.render(scene, camera);
    };
    animate(0);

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

