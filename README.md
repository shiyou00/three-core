# three-core

一个专门用于学习 three.js 的 React 项目。左侧是示例列表，右侧是渲染视图与要点，方便快速切换、复制和扩展练习。

## 目录结构

```
src/
├─ components/         # 可复用的 UI 组件（列表、画布、查看器等）
├─ examples/
│  └─ basic/           # 示例按照主题/章节分组
├─ App.js              # 页面框架与布局
└─ index.js            # CRA 入口
```

## 启动

```bash
yarn install   # 首次运行或依赖更新后需要
yarn start     # 运行开发服务器 http://localhost:3000
yarn test      # 运行单元测试
yarn build     # 生成生产包
```

## 如何新增示例

1. 在 `src/examples/` 里挑选一个分组（或创建新的子文件夹），新增一个文件并导出一个对象：

```js
// src/examples/basic/myNewExample.js
import * as THREE from 'three';

export const myNewExample = {
  id: 'my-new-example',
  title: '我的示例',
  description: '一句话描述用途',
  tags: ['基础'],
  notes: ['可选：记录要点'],
  setup: ({ canvas, getSize }) => {
    const renderer = new THREE.WebGLRenderer({ canvas });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);

    const resize = () => {
      const { width, height } = getSize();
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    let frameId = null;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    };
  },
};
```

2. 在 `src/examples/index.js` 中引入并加入 `examples` 数组。左侧列表会自动展示，右侧画布也会加载该示例。

> 约定：`setup` 函数返回一个清理函数，负责移除事件监听、取消动画帧并释放几何/材质/渲染器，避免在切换示例时出现内存泄漏。

## 约定 & 小贴士

- `ThreeCanvas` 会把父容器尺寸作为渲染尺寸，并把 `getSize` 函数注入进 `setup`，封装了响应式逻辑。
- 示例对象可以提供 `docs`（官方文档链接）和 `notes`（要点列表），界面会自动显示。
- 所有样式集中在 `src/index.css` 与 `src/App.css` 中，必要时可继续拆分。
- 推荐把更复杂的示例拆分成多个文件夹（例如 `materials/`、`post-processing/`）以便按主题管理。
