/**
 * UV 坐标与纹理贴图学习示例
 *
 * 本示例用于深入理解 Three.js 中的 UV 坐标和纹理贴图。
 * 内容包括：
 * - UV 坐标的基本概念（0-1 范围，映射纹理到几何体）
 * - 如何设置和修改 UV 坐标
 * - 纹理贴图的加载和使用
 * - 纹理的重复、偏移、旋转等属性
 * - 不同几何体的 UV 坐标分布
 * - 通过 GUI 实时调整纹理参数
 */
import * as THREE from 'three';
import { GUI } from 'lil-gui';
import {
  createRenderer,
  createSceneAndCamera,
  createResourceManager,
  createGroundGridAxes,
  createStandardLights,
} from '../common/sceneHelpers';

/**
 * UV 坐标与纹理贴图学习示例配置对象
 */
export const uvTextureStudy = {
  id: 'uv-texture-study',
  title: 'UV 坐标与纹理贴图',
  description: '深入理解 Three.js 中的 UV 坐标和纹理贴图，掌握纹理映射的原理与应用。',
  tags: ['UV', '纹理', '贴图', '基础'],
  docs: 'https://threejs.org/docs/index.html#api/zh/core/BufferGeometry.attributes.uv',
  notes: [
    'UV 坐标是 2D 坐标，范围通常是 0-1，用于将纹理映射到几何体表面',
    'U 轴对应纹理的水平方向，V 轴对应纹理的垂直方向',
    '每个顶点都有对应的 UV 坐标，决定纹理在顶点处的采样位置',
    '可以通过修改 UV 坐标实现纹理的拉伸、重复、翻转等效果',
    '纹理的 repeat、offset、rotation 属性可以方便地调整纹理显示',
    '使用 TextureLoader 可以加载外部图片作为纹理',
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
        position: { x: 10, y: 6, z: 10 },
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

    // ==================== 加载纹理 ====================
    const textureLoader = new THREE.TextureLoader();
    
    /**
     * 加载纹理的辅助函数
     */
    const loadTexture = () => {
      const texture = textureLoader.load('/time-bg.png');
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      return texture;
    };

    // ==================== 创建演示模型 ====================

    /**
     * 创建一个带纹理的平面，展示 UV 坐标
     */
    const createTexturedPlane = (position, size = 2) => {
      const geometry = registerGeometry(new THREE.PlaneGeometry(size, size));
      const texture = loadTexture();
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          map: texture,
          side: THREE.DoubleSide,
          roughness: 0.4,
          metalness: 0.1,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { mesh, material, geometry, texture };
    };

    /**
     * 创建一个带纹理的立方体
     */
    const createTexturedBox = (position, size = 1.5) => {
      const geometry = registerGeometry(new THREE.BoxGeometry(size, size, size));
      const texture = loadTexture();
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.4,
          metalness: 0.1,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { mesh, material, geometry, texture };
    };

    /**
     * 创建一个带纹理的圆柱体
     */
    const createTexturedCylinder = (position, radius = 0.8, height = 2) => {
      const geometry = registerGeometry(new THREE.CylinderGeometry(radius, radius, height, 32));
      const texture = loadTexture();
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.4,
          metalness: 0.1,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { mesh, material, geometry, texture };
    };

    /**
     * 创建一个自定义 UV 坐标的平面（用于演示 UV 修改）
     */
    const createCustomUVPlane = (position, size = 2) => {
      const geometry = registerGeometry(new THREE.PlaneGeometry(size, size, 1, 1));
      const uvAttribute = geometry.attributes.uv;
      const uvArray = uvAttribute.array;

      // 修改 UV 坐标，实现纹理的拉伸或翻转效果
      // 默认 UV: [0,1, 1,1, 0,0, 1,0] (左下、右下、左上、右上)
      // 这里保持默认，但可以通过 GUI 修改

      const texture = loadTexture();
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          map: texture,
          side: THREE.DoubleSide,
          roughness: 0.4,
          metalness: 0.1,
        })
      );
      const mesh = registerMesh(new THREE.Mesh(geometry, material));
      mesh.position.copy(position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { mesh, material, geometry, uvAttribute, texture };
    };

    // 创建演示对象
    const plane1 = createTexturedPlane(new THREE.Vector3(-4, 1, 0), 2);
    const plane2 = createTexturedPlane(new THREE.Vector3(0, 1, 0), 2);
    const plane3 = createTexturedPlane(new THREE.Vector3(4, 1, 0), 2);
    const box = createTexturedBox(new THREE.Vector3(-4, 1, -3), 1.5);
    const cylinder = createTexturedCylinder(new THREE.Vector3(0, 1, -3), 0.8, 2);
    const customPlane = createCustomUVPlane(new THREE.Vector3(4, 1, -3), 2);

    // 将物体添加到场景中
    scene.add(plane1.mesh);
    scene.add(plane2.mesh);
    scene.add(plane3.mesh);
    scene.add(box.mesh);
    scene.add(cylinder.mesh);
    scene.add(customPlane.mesh);

    // 添加标签
    const createLabel = (text, position) => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 256;
      canvas.height = 64;
      context.fillStyle = 'rgba(255, 255, 255, 0.9)';
      context.font = 'Bold 24px Arial';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, 128, 32);
      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = registerMaterial(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
      );
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.copy(position);
      sprite.position.y += 1.5;
      sprite.scale.set(0.5, 0.125, 1);
      scene.add(sprite);
    };

    createLabel('平面1 (默认)', new THREE.Vector3(-4, 0, 0));
    createLabel('平面2 (重复)', new THREE.Vector3(0, 0, 0));
    createLabel('平面3 (偏移)', new THREE.Vector3(4, 0, 0));
    createLabel('立方体', new THREE.Vector3(-4, 0, -3));
    createLabel('圆柱体', new THREE.Vector3(0, 0, -3));
    createLabel('自定义UV', new THREE.Vector3(4, 0, -3));

    // 设置不同的纹理参数作为演示
    plane2.material.map.repeat.set(2, 2); // 重复 2x2
    plane3.material.map.offset.set(0.5, 0.5); // 偏移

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

    // ==================== GUI 控制面板 ====================
    const gui = new GUI({ title: 'UV 与纹理控制面板' });
    gui.close(); // 默认折叠

    // 纹理参数
    const textureParams = {
      repeatX: 1,
      repeatY: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      centerX: 0.5,
      centerY: 0.5,
    };

    // 平面1控制
    const plane1Folder = gui.addFolder('平面1 (默认)');
    plane1Folder
      .add(textureParams, 'repeatX', 0.1, 5, 0.1)
      .name('重复 X')
      .onChange((value) => {
        plane1.material.map.repeat.x = value;
      });
    plane1Folder
      .add(textureParams, 'repeatY', 0.1, 5, 0.1)
      .name('重复 Y')
      .onChange((value) => {
        plane1.material.map.repeat.y = value;
      });
    plane1Folder
      .add(textureParams, 'offsetX', -1, 1, 0.01)
      .name('偏移 X')
      .onChange((value) => {
        plane1.material.map.offset.x = value;
      });
    plane1Folder
      .add(textureParams, 'offsetY', -1, 1, 0.01)
      .name('偏移 Y')
      .onChange((value) => {
        plane1.material.map.offset.y = value;
      });
    plane1Folder
      .add(textureParams, 'rotation', -Math.PI, Math.PI, 0.01)
      .name('旋转 (弧度)')
      .onChange((value) => {
        plane1.material.map.rotation = value;
      });
    plane1Folder
      .add(textureParams, 'centerX', 0, 1, 0.01)
      .name('中心 X')
      .onChange((value) => {
        plane1.material.map.center.x = value;
      });
    plane1Folder
      .add(textureParams, 'centerY', 0, 1, 0.01)
      .name('中心 Y')
      .onChange((value) => {
        plane1.material.map.center.y = value;
      });

    // 自定义 UV 控制
    const customUVParams = {
      uv0x: 0,
      uv0y: 1,
      uv1x: 1,
      uv1y: 1,
      uv2x: 0,
      uv2y: 0,
      uv3x: 1,
      uv3y: 0,
    };

    const customUVFolder = gui.addFolder('自定义 UV 坐标');
    customUVFolder
      .add(customUVParams, 'uv0x', 0, 2, 0.01)
      .name('UV[0] X (左下)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[0] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv0y', 0, 2, 0.01)
      .name('UV[0] Y (左下)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[1] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv1x', 0, 2, 0.01)
      .name('UV[1] X (右下)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[2] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv1y', 0, 2, 0.01)
      .name('UV[1] Y (右下)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[3] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv2x', 0, 2, 0.01)
      .name('UV[2] X (左上)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[4] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv2y', 0, 2, 0.01)
      .name('UV[2] Y (左上)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[5] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv3x', 0, 2, 0.01)
      .name('UV[3] X (右上)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[6] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });
    customUVFolder
      .add(customUVParams, 'uv3y', 0, 2, 0.01)
      .name('UV[3] Y (右上)')
      .onChange((value) => {
        const uvArray = customPlane.uvAttribute.array;
        uvArray[7] = value;
        customPlane.uvAttribute.needsUpdate = true;
      });

    // 预设按钮
    const presetsFolder = gui.addFolder('预设');
    presetsFolder.add({
      resetUV: () => {
        customUVParams.uv0x = 0;
        customUVParams.uv0y = 1;
        customUVParams.uv1x = 1;
        customUVParams.uv1y = 1;
        customUVParams.uv2x = 0;
        customUVParams.uv2y = 0;
        customUVParams.uv3x = 1;
        customUVParams.uv3y = 0;
        const uvArray = customPlane.uvAttribute.array;
        uvArray[0] = 0;
        uvArray[1] = 1;
        uvArray[2] = 1;
        uvArray[3] = 1;
        uvArray[4] = 0;
        uvArray[5] = 0;
        uvArray[6] = 1;
        uvArray[7] = 0;
        customPlane.uvAttribute.needsUpdate = true;
      },
    }, 'resetUV').name('重置 UV');
    presetsFolder.add({
      flipHorizontal: () => {
        const uvArray = customPlane.uvAttribute.array;
        // 水平翻转：交换左右
        [uvArray[0], uvArray[2]] = [uvArray[2], uvArray[0]];
        [uvArray[1], uvArray[3]] = [uvArray[3], uvArray[1]];
        [uvArray[4], uvArray[6]] = [uvArray[6], uvArray[4]];
        [uvArray[5], uvArray[7]] = [uvArray[7], uvArray[5]];
        customUVParams.uv0x = uvArray[0];
        customUVParams.uv0y = uvArray[1];
        customUVParams.uv1x = uvArray[2];
        customUVParams.uv1y = uvArray[3];
        customUVParams.uv2x = uvArray[4];
        customUVParams.uv2y = uvArray[5];
        customUVParams.uv3x = uvArray[6];
        customUVParams.uv3y = uvArray[7];
        customPlane.uvAttribute.needsUpdate = true;
      },
    }, 'flipHorizontal').name('水平翻转');
    presetsFolder.add({
      flipVertical: () => {
        const uvArray = customPlane.uvAttribute.array;
        // 垂直翻转：交换上下
        [uvArray[0], uvArray[4]] = [uvArray[4], uvArray[0]];
        [uvArray[1], uvArray[5]] = [uvArray[5], uvArray[1]];
        [uvArray[2], uvArray[6]] = [uvArray[6], uvArray[2]];
        [uvArray[3], uvArray[7]] = [uvArray[7], uvArray[3]];
        customUVParams.uv0x = uvArray[0];
        customUVParams.uv0y = uvArray[1];
        customUVParams.uv1x = uvArray[2];
        customUVParams.uv1y = uvArray[3];
        customUVParams.uv2x = uvArray[4];
        customUVParams.uv2y = uvArray[5];
        customUVParams.uv3x = uvArray[6];
        customUVParams.uv3y = uvArray[7];
        customPlane.uvAttribute.needsUpdate = true;
      },
    }, 'flipVertical').name('垂直翻转');
    presetsFolder.add({
      stretch: () => {
        customUVParams.uv0x = 0;
        customUVParams.uv0y = 2;
        customUVParams.uv1x = 2;
        customUVParams.uv1y = 2;
        customUVParams.uv2x = 0;
        customUVParams.uv2y = 0;
        customUVParams.uv3x = 2;
        customUVParams.uv3y = 0;
        const uvArray = customPlane.uvAttribute.array;
        uvArray[0] = 0;
        uvArray[1] = 2;
        uvArray[2] = 2;
        uvArray[3] = 2;
        uvArray[4] = 0;
        uvArray[5] = 0;
        uvArray[6] = 2;
        uvArray[7] = 0;
        customPlane.uvAttribute.needsUpdate = true;
      },
    }, 'stretch').name('拉伸 (2x2)');

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 可选：让立方体和圆柱体缓慢旋转，方便观察纹理
      box.mesh.rotation.y += 0.005;
      cylinder.mesh.rotation.y += 0.005;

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
      // 释放纹理资源（所有纹理都会在材质释放时自动释放）
      disposeResources();
    };
  },
};

