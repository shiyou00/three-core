/**
 * 主应用组件
 * 
 * 这是整个 three.js 示例应用的主入口组件，负责管理示例列表和当前选中的示例。
 * 采用左右分栏布局：左侧显示示例列表，右侧显示选中的示例详情和 3D 场景。
 */
import { useMemo, useState } from 'react';
import ExampleList from './components/ExampleList';
import ExampleViewer from './components/ExampleViewer';
import { examples, exampleGroups } from './examples';
import './App.css';

/**
 * App 组件
 * 
 * @returns {JSX.Element} 返回应用的主界面结构
 */
function App() {
  // 使用 useState 管理当前激活的示例 ID
  // useState 参数：初始值，从示例数组的第一个示例获取其 id（如果存在）
  // 返回值：[activeId, setActiveId]
  //   - activeId: 当前激活示例的 ID（字符串）
  //   - setActiveId: 用于更新 activeId 的函数
  const [activeId, setActiveId] = useState(examples[0]?.id);

  // 使用 useMemo 缓存当前激活的示例对象，避免不必要的重新计算
  // useMemo 参数：
  //   - 回调函数：从 examples 数组中查找 id 匹配 activeId 的示例
  //   - 依赖数组：[activeId] - 只有当 activeId 变化时才重新计算
  // 返回值：找到的示例对象，如果未找到则返回 undefined
  const activeExample = useMemo(
    () => examples.find((example) => example.id === activeId),
    [activeId]
  );

  return (
    <div className="app-shell">
      {/* 左侧边栏：显示示例列表 */}
      <aside className="app-sidebar">
        <header className="sidebar-header">
        </header>
        {/* ExampleList 组件属性：
            - groups: 预分组的示例集合
            - items: 兼容旧结构的平铺示例数组
            - activeId: 当前激活示例 ID（用于高亮）
            - onSelect: 选择示例时的回调函数
        */}
        <ExampleList
          groups={exampleGroups}
          items={examples}
          activeId={activeId}
          onSelect={setActiveId}
        />
      </aside>
      {/* 主内容区：显示当前选中的示例详情和 3D 场景 */}
      <main className="app-main">
        {/* ExampleViewer 组件属性：
            - example: 当前激活的示例对象，包含 title、description、setup 等信息
        */}
        <ExampleViewer example={activeExample} />
      </main>
    </div>
  );
}

export default App;
