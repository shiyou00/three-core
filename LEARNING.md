# Three-Core 学习笔记

记录在本项目中通过不同示例掌握的 Three.js 知识点，便于复习与扩展。

---

## 目录
1. [基础与核心概念](#基础与核心概念)
2. [光照与材质实验室](#光照与材质实验室)
3. [几何建模示例](#几何建模示例)
4. [应用级案例](#应用级案例)
5. [交互与工具](#交互与工具)
6. [通用场景辅助工具](#通用场景辅助工具)

---

## 基础与核心概念

| 示例 | 路径 | 关键收获 |
| --- | --- | --- |
| 立体机柜 (`index`) | `src/examples/basic/index.js` | 组件化构建复杂模型。通过 `registerGeometry` / `registerMaterial` 统一管理资源；大量 `BoxGeometry` / `PlaneGeometry` 组合；介绍 SpotLight、PointLight、动画循环等。 |
| 相机类型对比 | `src/examples/basic/cameraComparison.js` | 同时创建 `PerspectiveCamera` 与 `OrthographicCamera`，展示两者视锥差异，并结合键盘事件在运行时切换。 |
| 欧拉角与旋转 | `src/examples/basic/eulerRotationStudy.js` | 深入理解欧拉角（Euler）和 `rotation` 属性：x/y/z 三个轴的旋转、旋转顺序（order）的影响、弧度与度的转换、通过 GUI 实时调整旋转角度、坐标轴辅助线帮助理解旋转方向。 |
| Group 层级模型 | `src/examples/basic/groupHierarchyStudy.js` | 深入理解 Group（组）和层级模型：Group 的基本概念、嵌套 Group 的层级结构、Group 的变换操作（位置、旋转、缩放）、父子关系的变换影响、通过 Group 组织复杂模型（如机器人手臂）。 |
| UV 坐标与纹理贴图 | `src/examples/basic/uvTextureStudy.js` | 深入理解 UV 坐标和纹理贴图：UV 坐标的基本概念（0-1 范围）、如何设置和修改 UV 坐标、纹理贴图的加载和使用、纹理的重复（repeat）、偏移（offset）、旋转（rotation）等属性、不同几何体的 UV 坐标分布、通过 GUI 实时调整纹理参数。 |
| GLTF 模型加载 | `src/examples/basic/gltfLoaderStudy.js` | 深入理解 GLTF 模型加载：GLTF 格式的基本概念、使用 GLTFLoader 加载模型、模型加载的异步处理、模型的显示和定位、模型的动画播放（AnimationMixer）、模型的材质和纹理、通过 GUI 控制模型位置、旋转、缩放和动画。 |
| PBR 材质进阶 | `src/examples/basic/pbrMaterialStudy.js` | 学习 PBR 材质高级特性：纹理贴图、环境贴图、MeshPhysicalMaterial 清漆层 (clearcoat)、透光率 (transmission)、厚度 (thickness)、衰减 (attenuation)；创建多个对比球体并加载外部 GLTF 模型 (KnightCharacter.gltf)，实战演练材质替换与参数调优。 |
| Sprite 精灵模型 | `src/examples/basic/spriteStudy.js` | 深入理解 Sprite（精灵）对象：Sprite 的基本概念和特点（始终面向相机）、使用 SpriteMaterial 创建 Sprite、不同类型的 Sprite（文字标签、图标、粒子效果）、使用 Canvas 创建动态 Sprite、使用纹理创建 Sprite、通过 GUI 控制 Sprite 的属性。 |

**要点：**
- `useMemo` + 示例数组管理场景切换。
- 动画中记得 `cancelAnimationFrame` 与销毁几何/材质。
- 欧拉角使用弧度制，`Math.PI` 等于 180 度；旋转顺序（order）会影响最终结果；注意万向锁问题，复杂旋转建议使用四元数。
- Group 是 Object3D 的子类，可以包含多个子对象；Group 的变换会应用到所有子对象；Group 可以嵌套形成层级结构；使用 Group 可以方便地组织和管理复杂的场景。
- UV 坐标是 2D 坐标，范围通常是 0-1，用于将纹理映射到几何体表面；U 轴对应纹理的水平方向，V 轴对应纹理的垂直方向；每个顶点都有对应的 UV 坐标，决定纹理在顶点处的采样位置；可以通过修改 UV 坐标实现纹理的拉伸、重复、翻转等效果。
- GLTF 是 Khronos Group 开发的 3D 模型格式，广泛用于 Web 3D 应用；GLTFLoader 用于加载 .gltf 和 .glb 格式的模型文件；模型加载是异步的，需要使用 Promise 或回调函数处理；GLTF 模型可以包含网格、材质、纹理、动画等多种资源；可以使用 AnimationMixer 播放模型中的动画。
- Sprite 是一种始终面向相机的 2D 对象，常用于显示图标、标签、粒子效果等；Sprite 使用 SpriteMaterial 材质，可以设置纹理、颜色、透明度等；Sprite 的 scale 属性控制大小，不受相机距离影响（除非手动计算）；使用 Canvas 可以动态创建 Sprite 纹理，实现文字标签等功能；Sprite 的性能很好，适合大量使用（如粒子系统）。
- MeshPhysicalMaterial 支持 clearcoat、transmission、thickness 等高级属性，可模拟汽车油漆、玻璃、水晶等材质；环境贴图 (scene.environment) 能显著提升 PBR 材质的反射/折射真实感；PMREMGenerator 可将 equirect 纹理转换为环境贴图。

---

## 光照与材质实验室

| 示例 | 路径 | 重点 |
| --- | --- | --- |
| 光源全面学习 | `src/examples/basic/lightStudy.js` | 涵盖 Ambient / Directional / Hemisphere / Point / Spot / RectArea 光源，带 Helper + 面板说明，并通过数字快捷键开关光源。 |
| 材质对比 | `src/examples/basic/materialShowcase.js` | 使用 `MeshBasic / Lambert / Phong / Standard / Physical / Toon / Normal / Matcap` 等材质，逐个球体展示参数影响，配套底座与信息面板。 |

**经验：**
- RectAreaLight/Helper 需从 `three/examples/jsm` 独立导入。
- 通过径向渐变纹理和柔光地面凸显材质细节。

---

## 几何建模示例

| 示例 | 路径 | 关键收获 |
| --- | --- | --- |
| 常见几何体速查 | `src/examples/basic/geometryShowcase.js` | 集合 Box、Sphere、Cylinder、Cone、Plane、Torus、TorusKnot、Dodecahedron、Extrude、Text（示例位）等，附注每个几何体参数与用途。 |
| BufferGeometry 原理 | `src/examples/basic/bufferGeometryShowcase.js` | 手工创建属性数组 (`position` / `color` / `uv` / `index`)，在动画中更新顶点并 `needsUpdate = true`；示例点云（Points + BufferGeometry）和波浪面；带 GUI 调参。 |

**技巧：**
- `Float32Array`/`Uint16Array` 描述顶点与索引，`computeVertexNormals()` 保持光照正确。
- lil-gui 适合实时调节缓冲数据或动画参数。

---

## 应用级案例

| 示例 | 路径 | 重点 |
| --- | --- | --- |
| 3D 看房 | `src/examples/basic/houseViewing.js` | 模拟贝壳看房：搭建房间结构、家具模型、窗户/门、相机 Orbit 控制（自定义实现），并通过 GUI 提示/信息 overlay 讲解参数。 |

**实战经验：**
- 架构清晰的 `registerGeometry` 等函数有助于统一释放资源。
- 通过鼠标事件 + 球坐标实现自制 Orbit 控件，涵盖阻尼/角度限制。

---

## 交互与工具

| 示例 | 路径 | 关键收获 |
| --- | --- | --- |
| OrbitControls 学习 | `src/examples/basic/orbitControlsStudy.js` | 系统梳理 OrbitControls 配置：阻尼、旋转/缩放/平移限制、键盘/鼠标/触摸映射、事件监听（start/change/end）。 |
| GUI 控制面板 | `src/examples/basic/guiShowcase.js` | 使用 lil-gui 控制材质、灯光、动画参数；面板分组 (材质/灯光/动画) 并提供 DOM 小贴士。 |
| 后处理 EffectComposer | `src/examples/basic/postProcessingStudy.js` | 深入理解后处理系统：EffectComposer 的基本概念、RenderPass 基础渲染通道、Bloom 发光效果、SSAO 屏幕空间环境光遮蔽、FXAA 快速抗锯齿、OutputPass 色调映射、如何组合多个后处理效果、通过 GUI 控制后处理参数。 |
| 射线拾取 Raycaster | `src/examples/basic/raycastingStudy.js` | 深入理解射线拾取系统：Raycaster 的基本概念和使用方法、鼠标点击拾取模型、鼠标悬停高亮效果、多对象拾取、屏幕坐标到世界坐标的转换、相交结果按距离排序、通过 GUI 控制射线拾取参数、显示拾取信息（对象名称、位置等）。 |

**加分点：**
- GUI 调参时注意在清理阶段 `gui.destroy()`。
- OrbitControls 启用阻尼后需在动画循环中调用 `controls.update()`。
- EffectComposer 用于在渲染完成后对画面进行后处理；RenderPass 是基础渲染通道，必须作为第一个 Pass；后处理效果按添加顺序依次执行，顺序很重要；后处理会消耗性能，需要根据设备性能选择合适的效果。
- Raycaster 用于检测鼠标点击或触摸与 3D 对象的交互；通过将屏幕坐标转换为归一化设备坐标（NDC）来创建射线；`raycaster.intersectObjects()` 返回与射线相交的对象数组，按距离排序；可以设置拾取层级，只拾取特定类型的对象；鼠标悬停高亮是常见的交互模式。

---

## 通用场景辅助工具

| 工具 | 路径 | 说明 |
| --- | --- | --- |
| `createRenderer` | `src/examples/common/sceneHelpers.js` | 统一创建 WebGL 渲染器：自动配置抗锯齿、像素比、颜色空间和阴影映射，支持自定义选项。 |
| `createSceneAndCamera` | `src/examples/common/sceneHelpers.js` | 统一创建场景和透视相机：自动配置背景颜色、相机参数、位置和朝向，支持自定义选项。 |
| `createResourceManager` | `src/examples/common/sceneHelpers.js` | 创建资源管理器：提供统一的资源跟踪和清理功能，返回注册函数（registerGeometry、registerMaterial、registerMesh）和清理函数（dispose）。 |
| `createStandardLights` | `src/examples/common/sceneHelpers.js` | 创建标准三点光源系统：自动创建环境光、方向光和点光源，支持自定义颜色、强度、位置和阴影配置。 |
| `createGroundGridAxes` | `src/examples/common/sceneHelpers.js` | 统一创建地面、网格、坐标轴：支持自定义尺寸、颜色、材质、是否启用轴/网格；与示例中的 `registerGeometry` / `registerMaterial` / `registerMesh` 兼容，便于统一回收资源。 |

**使用方式：**
```js
// 创建渲染器
const renderer = createRenderer({
  canvas,
  options: {
    shadowMap: true,
    shadowMapType: THREE.PCFSoftShadowMap,
  },
});

// 创建场景和相机
const { scene, camera } = createSceneAndCamera({
  sceneOptions: {
    background: '#0f172a', // 深色背景
  },
  cameraOptions: {
    fov: 50,
    position: { x: 8, y: 6, z: 8 },
    lookAt: { x: 0, y: 0, z: 0 },
  },
});

// 创建资源管理器
const { registerGeometry, registerMaterial, registerMesh, dispose: disposeResources } =
  createResourceManager();

// 使用注册函数创建资源
const geometry = registerGeometry(new THREE.BoxGeometry(1, 1, 1));
const material = registerMaterial(new THREE.MeshStandardMaterial({ color: '#ff0000' }));
const mesh = registerMesh(new THREE.Mesh(geometry, material));

// 创建标准三点光源系统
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

// 创建地面、网格、坐标轴
createGroundGridAxes({
  scene,
  registerGeometry,
  registerMaterial,
  registerMesh,
  options: {
    groundSize: 20,
    gridColorCenter: '#34495e',
    includeAxes: true,
    groundMaterialProps: { roughness: 0.9 },
  },
});

// 在清理函数中释放所有资源
return () => {
  disposeResources();
};
```

---

## 运行与扩展
- 启动：`yarn install && yarn start`
- 新增示例步骤：
  1. `src/examples/basic/` 下创建示例文件，导出 `{ id, title, setup }`
  2. 在 `src/examples/index.js` 注册到对应分组
  3. 在页面即可通过折叠列表切换示例
- 遵循资源释放规范：动画帧、事件、几何/材质等需在 `setup` 返回的清理函数中释放。

> 如有新的学习内容，可继续在此文档追加章节或链接。

