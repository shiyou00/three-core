/**
 * 示例查看器组件
 * 
 * 用于显示当前选中示例的详细信息，包括标题、描述、3D 场景渲染和学习要点。
 * 
 * @param {Object} props - 组件属性
 * @param {Object|null} props.example - 当前要显示的示例对象，包含以下属性：
 *   - id: 示例的唯一标识符（字符串）
 *   - title: 示例标题（字符串）
 *   - description: 示例描述（字符串）
 *   - docs: 相关文档链接（字符串，可选）
 *   - setup: 3D 场景初始化函数（函数）
 *     @param {Object} params - setup 函数的参数对象
 *     @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素
 *     @param {Function} params.getSize - 获取容器尺寸的函数
 *       @returns {{width: number, height: number}} 返回容器的宽度和高度
 *     @returns {Function|undefined} 返回清理函数，用于组件卸载时清理资源
 *   - notes: 学习要点数组（字符串数组，可选）
 * @returns {JSX.Element} 返回示例查看器的 JSX 结构
 */
import ThreeCanvas from './ThreeCanvas';

function ExampleViewer({ example }) {
  // 如果未提供示例对象，显示提示信息
  if (!example) {
    return (
      <div className="example-viewer empty">
        <p>请选择左侧的示例来开始学习 three.js。</p>
      </div>
    );
  }

  return (
    <section className="example-viewer">
      {/* 示例头部信息区域 */}
      <header className="viewer-header">
        <div>
          {/* 示例分类标签 */}
          <p className="viewer-eyebrow">当前示例</p>
          {/* 示例标题 */}
          <h2>{example.title}</h2>
          {/* 示例描述 */}
          <p className="viewer-description">{example.description}</p>
        </div>
        {/* 条件渲染：如果示例有文档链接，显示文档链接按钮 */}
        {/* example.docs: 文档链接 URL（字符串） */}
        {example.docs ? (
          <a 
            className="viewer-docs" 
            href={example.docs} 
            target="_blank" 
            rel="noreferrer"
          >
            文档
          </a>
        ) : null}
      </header>
      {/* Three.js 画布组件
          key: 使用 example.id 作为 key，确保切换示例时重新初始化组件
          setup: 传入示例的 setup 函数，用于初始化 3D 场景
      */}
      <ThreeCanvas key={example.id} setup={example.setup} />
      {/* 条件渲染：如果示例有学习要点，显示要点列表 */}
      {/* example.notes?.length: 使用可选链检查 notes 是否存在且有内容 */}
      {example.notes?.length ? (
        <section className="viewer-notes">
          <h3>要点</h3>
          <ul>
            {/* 遍历要点数组，为每个要点创建一个列表项 */}
            {example.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </section>
  );
}

export default ExampleViewer;

