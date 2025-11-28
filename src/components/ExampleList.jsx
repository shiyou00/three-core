import { useEffect, useMemo, useState } from 'react';

/**
 * 示例列表组件
 * 
 * 用于在侧边栏中显示所有可用的 three.js 示例，支持按分组折叠/展开。
 * 
 * @param {Object} props - 组件属性
 * @param {Array<Object>} props.groups - 示例分组数组，每组包含：
 *   - id: 分组唯一标识
 *   - title: 分组标题
 *   - description: 分组描述（可选）
 *   - items: 示例对象数组
 * @param {Array<Object>} props.items - 示例对象数组，每个对象包含：
 *   - id: 示例的唯一标识符（字符串）
 *   - title: 示例标题（字符串）
 *   - description: 示例描述（字符串）
 *   - tags: 示例标签数组（字符串数组，可选）
 * @param {string} props.activeId - 当前激活示例的 ID，用于高亮显示
 * @param {Function} props.onSelect - 选择示例时的回调函数
 *   @param {string} id - 被选中的示例 ID
 *   @returns {void}
 * @returns {JSX.Element} 返回示例列表的 JSX 结构
 */
function ExampleList({ groups = [], items = [], activeId, onSelect = () => {} }) {
  // 归一化分组：若未提供分组，则创建一个默认分组以兼容旧数据结构
  const normalizedGroups = useMemo(() => {
    if (groups?.length) {
      return groups.map((group, index) => ({
        id: group.id ?? `group-${index}`,
        title: group.title,
        description: group.description,
        items: group.items ?? [],
      }));
    }
    return [
      {
        id: 'default-group',
        title: '全部示例',
        description: '',
        items: items ?? [],
      },
    ];
  }, [groups, items]);

  // 折叠状态：用对象存储每个分组的展开/收起状态
  const [collapsedMap, setCollapsedMap] = useState(() => ({}));

  // 当分组变化时，同步折叠状态：
  // - 默认折叠所有分组
  // - 如果当前激活项在某个分组中，则该分组展开
  useEffect(() => {
    setCollapsedMap((prev) => {
      const next = {};
      normalizedGroups.forEach((group) => {
        const containsActive = group.items?.some((item) => item.id === activeId);
        next[group.id] = prev[group.id] ?? !containsActive;
      });
      return next;
    });
  }, [normalizedGroups, activeId]);

  const handleToggleGroup = (groupId) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const hasAnyExample = normalizedGroups.some((group) => group.items?.length);

  if (!hasAnyExample) {
    return <p className="sidebar-empty">暂无示例，先添加一个吧。</p>;
  }

  return (
    <div className="example-groups">
      {normalizedGroups.map((group) => {
        const isCollapsed = collapsedMap[group.id];

        return (
          <section key={group.id} className="example-group">
            {group.title ? (
              <button
                type="button"
                className="group-header"
                onClick={() => handleToggleGroup(group.id)}
                aria-expanded={!isCollapsed}
                aria-controls={`group-${group.id}`}
              >
                <div>
                  <p className="group-eyebrow">示例集合</p>
                  <h3>{group.title}</h3>
                  {group.description ? (
                    <p className="group-description">{group.description}</p>
                  ) : null}
                </div>
                <span
                  className={`group-chevron ${isCollapsed ? 'is-collapsed' : ''}`}
                  aria-hidden="true"
                >
                  ▾
                </span>
              </button>
            ) : null}

            <ul
              id={`group-${group.id}`}
              className={`example-list ${isCollapsed ? 'is-collapsed' : ''}`}
            >
              {group.items?.length ? (
                group.items.map((example) => {
                  const isActive = example.id === activeId;
                  
                  return (
                    <li key={example.id}>
                      <button
                        type="button"
                        className={`example-item ${isActive ? 'is-active' : ''}`}
                        onClick={() => onSelect(example.id)}
                      >
                        <span className="example-title">{example.title}</span>
                        <span className="example-description">{example.description}</span>
                        {example.tags?.length ? (
                          <span className="example-tags">
                            {example.tags.map((tag) => (
                              <span key={tag} className="example-tag">
                                {tag}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="example-list-empty">此分组暂未收录示例</li>
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default ExampleList;

