/**
 * Sprite（精灵）学习示例
 *
 * 本示例用于深入理解 Three.js 中的 Sprite（精灵）对象。
 * 内容包括：
 * - Sprite 的基本概念和特点（始终面向相机）
 * - 如何创建 Sprite（使用 SpriteMaterial）
 * - 不同类型的 Sprite（文字标签、图标、粒子效果等）
 * - Sprite 的缩放、位置、旋转等属性
 * - 使用纹理创建 Sprite
 * - 使用 Canvas 创建动态 Sprite
 * - 通过 GUI 控制 Sprite 的属性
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
 * Sprite 学习示例配置对象
 */
export const spriteStudy = {
  id: 'sprite-study',
  title: 'Sprite 精灵模型',
  description: '深入理解 Three.js 中的 Sprite（精灵）对象，掌握始终面向相机的 2D 对象的使用方法。',
  tags: ['Sprite', '精灵', '2D', '标签'],
  docs: 'https://threejs.org/docs/index.html#api/zh/objects/Sprite',
  notes: [
    'Sprite 是一种始终面向相机的 2D 对象，常用于显示图标、标签、粒子效果等',
    'Sprite 使用 SpriteMaterial 材质，可以设置纹理、颜色、透明度等',
    'Sprite 的 scale 属性控制大小，不受相机距离影响（除非手动计算）',
    'Sprite 可以用于创建文字标签、图标、粒子系统等效果',
    '使用 Canvas 可以动态创建 Sprite 纹理，实现文字标签等功能',
    'Sprite 的性能很好，适合大量使用（如粒子系统）',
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
     * 创建一个简单的立方体作为参考点
     */
    const createReferenceCube = (position, color) => {
      const geometry = registerGeometry(new THREE.BoxGeometry(0.5, 0.5, 0.5));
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

    /**
     * 使用 Canvas 创建文字标签 Sprite
     */
    const createTextSprite = (text, position, options = {}) => {
      const {
        fontSize = 32,
        fontColor = 'rgba(255, 255, 255, 0.9)',
        backgroundColor = 'rgba(0, 0, 0, 0.5)',
        padding = 10,
        scale = 0.5,
      } = options;

      // 创建 Canvas 用于绘制文字
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      // 设置字体并测量文字尺寸
      context.font = `Bold ${fontSize}px Arial`;
      const metrics = context.measureText(text);
      const textWidth = metrics.width;
      const textHeight = fontSize;

      // 设置 Canvas 尺寸（文字 + 内边距）
      canvas.width = textWidth + padding * 2;
      canvas.height = textHeight + padding * 2;

      // 重新设置字体（因为 canvas 尺寸改变了）
      context.font = `Bold ${fontSize}px Arial`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      // 绘制背景
      if (backgroundColor) {
        context.fillStyle = backgroundColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      // 绘制文字
      context.fillStyle = fontColor;
      context.fillText(text, canvas.width / 2, canvas.height / 2);

      // 创建纹理
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;

      // 创建 Sprite 材质
      const spriteMaterial = registerMaterial(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.1, // 丢弃透明度低于 0.1 的像素
        })
      );

      // 创建 Sprite
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.copy(position);
      sprite.scale.set(scale, scale * (canvas.height / canvas.width), 1);

      scene.add(sprite);
      return { sprite, material: spriteMaterial, texture };
    };

    /**
     * 使用颜色创建简单的 Sprite
     */
    const createColorSprite = (position, color, size = 0.5) => {
      const spriteMaterial = registerMaterial(
        new THREE.SpriteMaterial({
          color,
          transparent: true,
          opacity: 0.8,
        })
      );

      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.copy(position);
      sprite.scale.set(size, size, 1);

      scene.add(sprite);
      return { sprite, material: spriteMaterial };
    };

    /**
     * 使用纹理创建 Sprite（使用 time-bg.png）
     */
    const createTextureSprite = (position, texturePath, size = 1) => {
      const textureLoader = new THREE.TextureLoader();
      const texture = textureLoader.load(texturePath);
      texture.colorSpace = THREE.SRGBColorSpace;

      const spriteMaterial = registerMaterial(
        new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
        })
      );

      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.position.copy(position);
      sprite.scale.set(size, size, 1);

      scene.add(sprite);
      return { sprite, material: spriteMaterial, texture };
    };

    // 创建参考立方体
    const cube1 = createReferenceCube(new THREE.Vector3(-4, 0, 0), '#3b82f6');
    const cube2 = createReferenceCube(new THREE.Vector3(0, 0, 0), '#10b981');
    const cube3 = createReferenceCube(new THREE.Vector3(4, 0, 0), '#f59e0b');
    const cube4 = createReferenceCube(new THREE.Vector3(-2, 0, -3), '#8b5cf6');
    const cube5 = createReferenceCube(new THREE.Vector3(2, 0, -3), '#ec4899');

    // 创建文字标签 Sprite
    const textSprite1 = createTextSprite('文字标签1', new THREE.Vector3(-4, 1.2, 0), {
      fontSize: 28,
      fontColor: '#ffffff',
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      scale: 0.4,
    });

    const textSprite2 = createTextSprite('文字标签2', new THREE.Vector3(0, 1.2, 0), {
      fontSize: 32,
      fontColor: '#ffffff',
      backgroundColor: 'rgba(16, 185, 129, 0.8)',
      scale: 0.5,
    });

    const textSprite3 = createTextSprite('文字标签3', new THREE.Vector3(4, 1.2, 0), {
      fontSize: 36,
      fontColor: '#ffffff',
      backgroundColor: 'rgba(245, 158, 11, 0.8)',
      scale: 0.6,
    });

    // 创建颜色 Sprite
    const colorSprite1 = createColorSprite(new THREE.Vector3(-2, 1.2, -3), '#8b5cf6', 0.6);
    const colorSprite2 = createColorSprite(new THREE.Vector3(2, 1.2, -3), '#ec4899', 0.8);

    // 创建纹理 Sprite
    const textureSprite = createTextureSprite(new THREE.Vector3(0, 1.2, -3), '/time-bg.png', 1.5);

    // 创建粒子效果 Sprite（多个小点）
    const particleSprites = [];
    for (let i = 0; i < 50; i += 1) {
      const angle = (i / 50) * Math.PI * 2;
      const radius = 3 + Math.random() * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = Math.random() * 3;

      const sprite = createColorSprite(
        new THREE.Vector3(x, y, z),
        `hsl(${(i / 50) * 360}, 70%, 60%)`,
        0.1 + Math.random() * 0.2
      );
      particleSprites.push(sprite);
    }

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
    const gui = new GUI({ title: 'Sprite 控制面板' });
    gui.close(); // 默认折叠

    // 文字标签1控制
    const textSprite1Params = {
      scale: 0.4,
      opacity: 1,
      positionY: 1.2,
    };

    const textSprite1Folder = gui.addFolder('文字标签1');
    textSprite1Folder
      .add(textSprite1Params, 'scale', 0.1, 2, 0.1)
      .name('缩放')
      .onChange((value) => {
        const aspect = textSprite1.sprite.scale.y / textSprite1.sprite.scale.x;
        textSprite1.sprite.scale.set(value, value * aspect, 1);
      });
    textSprite1Folder
      .add(textSprite1Params, 'opacity', 0, 1, 0.01)
      .name('透明度')
      .onChange((value) => {
        textSprite1.material.opacity = value;
      });
    textSprite1Folder
      .add(textSprite1Params, 'positionY', -2, 5, 0.1)
      .name('位置 Y')
      .onChange((value) => {
        textSprite1.sprite.position.y = value;
      });

    // 颜色 Sprite 控制
    const colorSpriteParams = {
      scale: 0.6,
      opacity: 0.8,
      color: '#8b5cf6',
    };

    const colorSpriteFolder = gui.addFolder('颜色 Sprite');
    colorSpriteFolder
      .add(colorSpriteParams, 'scale', 0.1, 2, 0.1)
      .name('缩放')
      .onChange((value) => {
        colorSprite1.sprite.scale.set(value, value, 1);
      });
    colorSpriteFolder
      .add(colorSpriteParams, 'opacity', 0, 1, 0.01)
      .name('透明度')
      .onChange((value) => {
        colorSprite1.material.opacity = value;
      });
    colorSpriteFolder
      .addColor(colorSpriteParams, 'color')
      .name('颜色')
      .onChange((value) => {
        colorSprite1.material.color.set(value);
      });

    // 纹理 Sprite 控制
    const textureSpriteParams = {
      scale: 1.5,
      opacity: 1,
      rotation: 0,
    };

    const textureSpriteFolder = gui.addFolder('纹理 Sprite');
    textureSpriteFolder
      .add(textureSpriteParams, 'scale', 0.1, 3, 0.1)
      .name('缩放')
      .onChange((value) => {
        textureSprite.sprite.scale.set(value, value, 1);
      });
    textureSpriteFolder
      .add(textureSpriteParams, 'opacity', 0, 1, 0.01)
      .name('透明度')
      .onChange((value) => {
        textureSprite.material.opacity = value;
      });
    textureSpriteFolder
      .add(textureSpriteParams, 'rotation', -Math.PI, Math.PI, 0.01)
      .name('旋转 (弧度)')
      .onChange((value) => {
        textureSprite.sprite.rotation.z = value;
      });

    // 粒子效果控制
    const particleParams = {
      animate: true,
      speed: 1,
      scale: 0.15,
    };

    const particleFolder = gui.addFolder('粒子效果');
    particleFolder.add(particleParams, 'animate').name('动画');
    particleFolder
      .add(particleParams, 'speed', 0.1, 3, 0.1)
      .name('速度')
      .onChange((value) => {
        particleParams.speed = value;
      });
    particleFolder
      .add(particleParams, 'scale', 0.05, 0.5, 0.01)
      .name('粒子大小')
      .onChange((value) => {
        particleSprites.forEach((sprite) => {
          sprite.sprite.scale.set(value, value, 1);
        });
      });

    // ==================== 动画循环 ====================
    let frameId = null;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);

      // 粒子动画
      if (particleParams.animate) {
        particleSprites.forEach((sprite, index) => {
          const angle = (index / particleSprites.length) * Math.PI * 2;
          const radius = 3 + Math.sin(time * 0.001 * particleParams.speed + index) * 1;
          sprite.sprite.position.x = Math.cos(angle) * radius;
          sprite.sprite.position.z = Math.sin(angle) * radius;
          sprite.sprite.position.y = Math.sin(time * 0.002 * particleParams.speed + index) * 1.5 + 1.5;
        });
      }

      // 可选：让参考立方体缓慢旋转，展示 Sprite 始终面向相机
      cube1.rotation.y += 0.005;
      cube2.rotation.y += 0.005;
      cube3.rotation.y += 0.005;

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
      disposeResources();
    };
  },
};

