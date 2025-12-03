/**
 * 示例索引文件
 * 
 * 集中管理所有 three.js 示例，提供统一的导入和查询接口。
 */

// 导入各个基础示例模块
import { index } from './basic/index';
import { cameraComparison } from './basic/cameraComparison';
import { houseViewing } from './basic/houseViewing';
import { lightStudy } from './basic/lightStudy';
import { materialShowcase } from './basic/materialShowcase';
import { geometryShowcase } from './basic/geometryShowcase';
import { bufferGeometryShowcase } from './basic/bufferGeometryShowcase';
import { planeGeometryExample } from './basic/planeGeometryExample';
import { customBufferPlaneExample } from './basic/customBufferPlaneExample';
import { orbitControlsStudy } from './basic/orbitControlsStudy';
import { guiShowcase } from './basic/guiShowcase';
import { eulerRotationStudy } from './basic/eulerRotationStudy';
import { groupHierarchyStudy } from './basic/groupHierarchyStudy';
import { uvTextureStudy } from './basic/uvTextureStudy';
import { gltfLoaderStudy } from './basic/gltfLoaderStudy';
import { pbrMaterialStudy } from './basic/pbrMaterialStudy';
import { spriteStudy } from './basic/spriteStudy';
import { postProcessingStudy } from './basic/postProcessingStudy';
import { raycastingStudy } from './basic/raycastingStudy';
import { css3dRaycastingStudy } from './basic/css3dRaycastingStudy';
import { keyframeAnimationStudy } from './basic/keyframeAnimationStudy';
import { tweenAnimationStudy } from './basic/tweenAnimationStudy';
import { threeDMapStudy } from './basic/threeDMapStudy';
import { chinaMap3DStudy } from './basic/chinaMap3DStudy';

/**
 * 所有示例的数组
 * 
 * 包含应用中所有可用的 three.js 示例对象。
 * 每个示例对象包含以下属性：
 *   - id: 唯一标识符（字符串）
 *   - title: 示例标题（字符串）
 *   - description: 示例描述（字符串）
 *   - tags: 标签数组（字符串数组）
 *   - docs: 文档链接（字符串，可选）
 *   - setup: 场景初始化函数（函数）
 *   - notes: 学习要点（字符串数组，可选）
 * 
 * @type {Array<Object>}
 */
/**
 * 为了在侧边栏中折叠展示，示例按照主题归组。
 */
export const exampleGroups = [
  {
    id: 'fundamentals',
    title: '基础与核心概念',
    description: '从零搭建场景，理解相机 / 几何体等关键概念。',
    items: [
      index,
      cameraComparison,
      eulerRotationStudy,
      groupHierarchyStudy,
      uvTextureStudy,
      gltfLoaderStudy,
      pbrMaterialStudy,
      spriteStudy,
    ],
  },
  {
    id: 'lighting-materials',
    title: '光照与材质实验室',
    description: 'PBR、传统光照与材质对比，理解视觉风格差异。',
    items: [lightStudy, materialShowcase],
  },
  {
    id: 'modeling-showcase',
    title: '几何建模示例',
    description: '常见几何体与复合建模技巧。',
    items: [geometryShowcase, bufferGeometryShowcase, planeGeometryExample, customBufferPlaneExample],
  },
  {
    id: 'application-demos',
    title: '应用级案例',
    description: '贴近实际项目的综合示例。',
    items: [houseViewing],
  },
  {
    id: 'tools-interaction',
    title: '交互与工具',
    description: 'OrbitControls、GUI 调参等开发必备工具。',
    items: [orbitControlsStudy, guiShowcase, postProcessingStudy, raycastingStudy, css3dRaycastingStudy],
  },
  {
    id: 'animation',
    title: '动画系统',
    description: '关键帧动画、动画混合等动画相关技术。',
    items: [keyframeAnimationStudy, tweenAnimationStudy],
  },
  {
    id: 'applications',
    title: '应用案例',
    description: '3D 地图、可视化等实际应用场景。',
    items: [threeDMapStudy, chinaMap3DStudy],
  },
];

/**
 * 平铺后的所有示例，用于查找与默认选中。
 */
export const examples = exampleGroups.flatMap((group) => group.items);

/**
 * 根据 ID 查找示例
 * 
 * 在示例数组中查找指定 ID 的示例对象。
 * 
 * @param {string} id - 要查找的示例 ID
 * @returns {Object|undefined} 找到的示例对象，如果未找到则返回 undefined
 * 
 * @example
 * const example = getExampleById('spinning-cube');
 * if (example) {
 *   console.log(example.title); // 输出：旋转立方体
 * }
 */
export const getExampleById = (id) => examples.find((item) => item.id === id);

