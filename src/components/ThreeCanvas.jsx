/**
 * Three.js 画布组件
 * 
 * 负责管理 Three.js 3D 场景的渲染容器，处理场景初始化、响应式调整和资源清理。
 * 使用 React Hooks 来管理 Three.js 的生命周期。
 */
import { useEffect, useRef } from 'react';

/**
 * ThreeCanvas 组件
 * 
 * @param {Object} props - 组件属性
 * @param {Function} props.setup - 3D 场景初始化函数
 *   @param {Object} params - setup 函数的参数对象
 *   @param {HTMLCanvasElement} params.canvas - Canvas DOM 元素，用于 WebGL 渲染
 *   @param {Function} params.getSize - 获取容器尺寸的函数
 *     @returns {{width: number, height: number}} 返回容器的宽度和高度（像素）
 *   @returns {Function|undefined} 返回清理函数，在组件卸载时调用以释放资源
 * @returns {JSX.Element} 返回包含 canvas 元素的容器 div
 */
function ThreeCanvas({ setup }) {
  // 使用 useRef 创建容器元素的引用
  // useRef 参数：初始值 null
  // 返回值：{current: HTMLElement|null} - 容器 div 的引用
  const containerRef = useRef(null);
  
  // 使用 useRef 创建 canvas 元素的引用
  // 返回值：{current: HTMLCanvasElement|null} - canvas 元素的引用
  const canvasRef = useRef(null);

  // 使用 useEffect 处理 Three.js 场景的初始化和清理
  // useEffect 参数：
  //   - 回调函数：在组件挂载或 setup 函数变化时执行
  //   - 依赖数组：[setup] - 当 setup 函数变化时重新执行
  useEffect(() => {
    // 类型检查：确保 setup 是一个函数
    if (typeof setup !== 'function') {
      return undefined; // 如果不是函数，不执行任何操作
    }

    // 获取当前 DOM 元素的引用
    const container = containerRef.current; // 容器 div 元素
    const canvas = canvasRef.current;       // canvas 元素

    // 安全检查：确保两个元素都存在
    if (!container || !canvas) {
      return undefined; // 如果元素不存在，不执行任何操作
    }

    /**
     * 获取容器尺寸的函数
     * 
     * 使用 getBoundingClientRect() 获取容器的实际渲染尺寸（包括 padding 和 border）
     * 
     * @returns {{width: number, height: number}} 返回容器的宽度和高度
     *   - width: 容器宽度（像素），最小值为 1（防止除零错误）
     *   - height: 容器高度（像素），最小值为 1（防止除零错误）
     */
    const getSize = () => {
      // getBoundingClientRect() 返回元素相对于视口的位置和尺寸信息
      const { width, height } = container.getBoundingClientRect();
      return {
        // Math.max 确保尺寸至少为 1，避免 Three.js 渲染器出现错误
        width: Math.max(width, 1),
        height: Math.max(height, 1),
      };
    };

    // 调用 setup 函数初始化 3D 场景
    // setup 函数接收 canvas 元素和 getSize 函数作为参数
    // 返回值可能是清理函数，用于在组件卸载时释放资源
    const cleanup = setup({ canvas, getSize });

    // useEffect 的清理函数：在组件卸载或 setup 变化时执行
    return () => {
      // 如果 setup 返回了清理函数，则调用它来释放资源
      // 这通常包括：取消动画帧、移除事件监听器、释放几何体和材质等
      if (typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [setup]); // 依赖项：当 setup 函数变化时重新执行

  return (
    // 容器 div：用于定位和样式控制
    <div ref={containerRef} className="three-canvas">
      {/* Canvas 元素：Three.js WebGL 渲染的目标 */}
      <canvas ref={canvasRef} />
    </div>
  );
}

export default ThreeCanvas;

