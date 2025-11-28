/**
 * PBR 材质与高级物理材质学习示例
 *
 * 本示例用于系统学习 Three.js 中的 PBR（基于物理的渲染）材质，
 * 包含纹理贴图、环境贴图、MeshPhysicalMaterial 清漆层 (clearcoat)、
 * 透光率 (transmission) 等进阶特性，同时加载一个 GLTF 模型进行实战演示。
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

export const pbrMaterialStudy = {
  id: 'pbr-material-study',
  title: 'PBR 材质进阶',
  description:
    '学习纹理贴图、环境贴图、MeshPhysicalMaterial 清漆与透光率等 PBR 进阶特性，并加载外部 GLTF 模型实战演练。',
  tags: ['PBR', '材质', 'GLTF', 'PhysicalMaterial'],
  docs: 'https://threejs.org/docs/index.html#api/zh/materials/MeshPhysicalMaterial',
  notes: [
    'PBR 材质常见贴图：BaseColor、Metalness、Roughness、Normal、AO。',
    '环境贴图 (Environment Map) 用于产生真实的反射与折射效果。',
    'MeshPhysicalMaterial 扩展了标准材质，支持 clearcoat、transmission、thickness 等高级属性。',
    '清漆 (clearcoat) 可模拟汽车漆的双层结构，配合 clearcoatRoughness 调整高光宽度。',
    '透光率 (transmission) 与 thickness/attenuationColor/range 配合，可模拟玻璃、水晶等透光材质。',
    '加载 GLTF 模型时可通过 traverse 为 Mesh 替换材质或追加自定义效果。',
  ],
  setup: ({ canvas, getSize }) => {
    // =============== 渲染器 ===============
    const renderer = createRenderer({
      canvas,
      options: {
        shadowMap: true,
        shadowMapType: THREE.PCFSoftShadowMap,
      },
    });

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // =============== 场景与相机 ===============
    const { scene, camera } = createSceneAndCamera({
      sceneOptions: {
        background: '#0b1120',
      },
      cameraOptions: {
        fov: 45,
        aspect: 1,
        near: 0.1,
        far: 80,
        position: { x: 8, y: 5, z: 10 },
        lookAt: { x: 0, y: 1.5, z: 0 },
      },
    });

    // =============== 资源管理 ===============
    const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
      createResourceManager();

    // =============== 地面与辅助线 ===============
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
        gridColor: '#1f2937',
        includeAxes: true,
        groundMaterialProps: {
          color: '#111827',
          roughness: 0.9,
          metalness: 0.1,
        },
      },
    });

    // =============== 环境贴图 ===============
    // 使用 PMREM 将 equirect 纹理转换为可供 PBR 材质使用的立方体环境贴图。
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader(); // 预编译，避免首次转换卡顿

    // 1. 先用 canvas 动态生成一张 equirectangular 纹理（长宽比 2:1）
    //    在没有 HDR 资源时，这种方式可以立即得到一张简单的环境贴图。
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const envCtx = envCanvas.getContext('2d');
    const gradient = envCtx.createLinearGradient(0, 0, envCanvas.width, envCanvas.height);
    gradient.addColorStop(0, '#0f172a');   // 深蓝
    gradient.addColorStop(0.5, '#1d4ed8'); // 中部偏亮
    gradient.addColorStop(1, '#0f172a');   // 再回到深蓝
    envCtx.fillStyle = gradient;
    envCtx.fillRect(0, 0, envCanvas.width, envCanvas.height);

    // 2. 将 canvas 转成 Three.js 纹理，并标记为 equirect 映射
    const envEquirectTexture = new THREE.CanvasTexture(envCanvas);
    envEquirectTexture.colorSpace = THREE.SRGBColorSpace;
    envEquirectTexture.mapping = THREE.EquirectangularReflectionMapping;

    // 3. 通过 PMREM 转换为经过滤波的环境贴图，在 PBR 材质中用于反射/折射
    const envMap = pmremGenerator.fromEquirectangular(envEquirectTexture).texture;
    scene.environment = envMap; // 设置后，所有 PBR 材质都会使用该环境光照

    // 4. 释放临时资源（生成器和原始纹理）
    envEquirectTexture.dispose();
    pmremGenerator.dispose();

    // =============== 纹理贴图（使用 public/time-bg.png 占位） ===============
    const textureLoader = new THREE.TextureLoader();
    const baseColorTexture = textureLoader.load('/time-bg.png');
    baseColorTexture.colorSpace = THREE.SRGBColorSpace;

    const roughnessTexture = textureLoader.load('/time-bg.png');
    roughnessTexture.wrapS = roughnessTexture.wrapT = THREE.RepeatWrapping;
    roughnessTexture.repeat.set(4, 4);

    const normalTexture = textureLoader.load('/time-bg.png');
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    normalTexture.repeat.set(4, 4);

    // =============== 示例几何体：PBR 球体对比 ===============
    const createPbrSphere = ({ position, materialSettings }) => {
      const geometry = registerGeometry(new THREE.SphereGeometry(0.8, 64, 64));
      const material = registerMaterial(
        new THREE.MeshPhysicalMaterial({
          map: baseColorTexture,
          roughnessMap: roughnessTexture,
          normalMap: normalTexture,
          envMap,
          envMapIntensity: 1.2,
          metalness: 0.5,
          roughness: 0.3,
          clearcoat: 1,
          clearcoatRoughness: 0.1,
          ...materialSettings,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };

    const carPaintSphere = createPbrSphere({
      position: new THREE.Vector3(-3, 1, 0),
      materialSettings: {
        color: '#1d4ed8',
        metalness: 0.9,
        roughness: 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      },
    });

    const glassSphere = createPbrSphere({
      position: new THREE.Vector3(0, 1, 0),
      materialSettings: {
        color: '#e0f2fe',
        metalness: 0,
        roughness: 0,
        transmission: 0.95,
        thickness: 0.4,
        attenuationDistance: 2,
        attenuationColor: '#bfdbfe',
      },
    });

    const brushedMetalSphere = createPbrSphere({
      position: new THREE.Vector3(3, 1, 0),
      materialSettings: {
        color: '#94a3b8',
        metalness: 1,
        roughness: 0.4,
        clearcoat: 0.2,
        clearcoatRoughness: 0.6,
      },
    });

    // =============== GLTF 模型加载 ===============
    const loader = new GLTFLoader();
    let knight = null;
    loader.load(
      '/gltf/KnightCharacter.gltf',
      (gltf) => {
        knight = gltf.scene;
        knight.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            // 替换为 MeshPhysicalMaterial，展示 clearcoat + transmission
            child.material = registerMaterial(
              new THREE.MeshPhysicalMaterial({
                color: '#f8fafc',
                metalness: 0.25,
                roughness: 0.35,
                transmission: 0.2,
                thickness: 0.15,
                clearcoat: 0.6,
                clearcoatRoughness: 0.15,
                envMap,
                envMapIntensity: 1.5,
              })
            );
          }
        });

        // 自动居中并落地
        const boundingBox = new THREE.Box3().setFromObject(knight);
        const center = boundingBox.getCenter(new THREE.Vector3());
        const size = boundingBox.getSize(new THREE.Vector3());
        knight.position.sub(center);
        knight.position.y -= boundingBox.min.y - 0.001;

        const maxDimension = Math.max(size.x, size.y, size.z);
        if (maxDimension > 4) {
          const scale = 4 / maxDimension;
          knight.scale.set(scale, scale, scale);
        }

        knight.position.x = 0;
        knight.position.z = -3.5;
        scene.add(knight);
        buildKnightFolder();
      },
      undefined,
      (error) => {
        console.error('加载 KnightCharacter.gltf 失败:', error);
      }
    );

    // =============== 光源 ===============
    createStandardLights({
      scene,
      options: {
        ambient: { color: '#ffffff', intensity: 0.45 },
        directional: {
          color: '#ffffff',
          intensity: 1.1,
          position: { x: 6, y: 10, z: 6 },
          castShadow: true,
          shadowMapSize: 4096,
        },
        point: {
          color: '#38bdf8',
          intensity: 0.8,
          distance: 15,
          position: { x: -4, y: 4, z: 4 },
        },
      },
    });

    // =============== GUI 控制 ===============
    const gui = new GUI({ title: 'PBR 材质参数面板' });
    gui.close();

    const materialParams = {
      carPaint: {
        metalness: carPaintSphere.material.metalness,
        roughness: carPaintSphere.material.roughness,
        clearcoat: carPaintSphere.material.clearcoat,
        clearcoatRoughness: carPaintSphere.material.clearcoatRoughness,
      },
      glass: {
        transmission: glassSphere.material.transmission,
        thickness: glassSphere.material.thickness,
        roughness: glassSphere.material.roughness,
        attenuationDistance: glassSphere.material.attenuationDistance,
      },
    };

    const carFolder = gui.addFolder('汽车漆球体');
    carFolder
      .add(materialParams.carPaint, 'metalness', 0, 1, 0.01)
      .name('金属度')
      .onChange((value) => {
        carPaintSphere.material.metalness = value;
      });
    carFolder
      .add(materialParams.carPaint, 'roughness', 0, 1, 0.01)
      .name('粗糙度')
      .onChange((value) => {
        carPaintSphere.material.roughness = value;
      });
    carFolder
      .add(materialParams.carPaint, 'clearcoat', 0, 1, 0.01)
      .name('清漆层')
      .onChange((value) => {
        carPaintSphere.material.clearcoat = value;
      });
    carFolder
      .add(materialParams.carPaint, 'clearcoatRoughness', 0, 1, 0.01)
      .name('清漆粗糙度')
      .onChange((value) => {
        carPaintSphere.material.clearcoatRoughness = value;
      });

    const glassFolder = gui.addFolder('玻璃球体');
    glassFolder
      .add(materialParams.glass, 'transmission', 0, 1, 0.01)
      .name('透光率')
      .onChange((value) => {
        glassSphere.material.transmission = value;
      });
    glassFolder
      .add(materialParams.glass, 'thickness', 0, 3, 0.01)
      .name('厚度')
      .onChange((value) => {
        glassSphere.material.thickness = value;
      });
    glassFolder
      .add(materialParams.glass, 'roughness', 0, 0.4, 0.01)
      .name('粗糙度')
      .onChange((value) => {
        glassSphere.material.roughness = value;
      });
    glassFolder
      .add(materialParams.glass, 'attenuationDistance', 0.1, 5, 0.1)
      .name('衰减距离')
      .onChange((value) => {
        glassSphere.material.attenuationDistance = value;
      });

    let knightFolder = null;
    const buildKnightFolder = () => {
      if (!knight) return;
      if (knightFolder) {
        gui.removeFolder(knightFolder);
      }
      knightFolder = gui.addFolder('Knight 模型');
      const params = { envIntensity: 1.5 };
      knightFolder
        .add(params, 'envIntensity', 0, 3, 0.1)
        .name('环境强度')
        .onChange((value) => {
          knight.traverse((child) => {
            if (child.isMesh && child.material?.envMapIntensity !== undefined) {
              child.material.envMapIntensity = value;
            }
          });
        });
    };

    // =============== 动画循环 ===============
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      carPaintSphere.rotation.y += 0.005;
      glassSphere.rotation.y -= 0.005;
      brushedMetalSphere.rotation.y += 0.003;

      renderer.render(scene, camera);
    };

    // =============== 响应式 ===============
    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();
    window.addEventListener('resize', resize);
    animate(0);

    // =============== 清理函数 ===============
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      gui.destroy();

      if (knight) {
        scene.remove(knight);
        knight.traverse((child) => {
          if (child.isMesh) {
            child.geometry?.dispose();
            const { material } = child;
            if (material) {
              if (Array.isArray(material)) material.forEach((mat) => mat.dispose());
              else material.dispose();
            }
          }
        });
      }

      envMap?.dispose();
      baseColorTexture.dispose();
      roughnessTexture.dispose();
      normalTexture.dispose();
      disposeResources();
    };
  },
};

