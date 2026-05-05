# 久未清洗提醒详情实现计划

> **致代理执行者：** 建议使用 `superpowers:subagent-driven-development` 或 `superpowers:executing-plans` 逐任务执行本计划。任务使用 `- [ ]` 勾选语法跟踪进度。

**目标：** 为首页“久未清洗”提醒新增可展开详情视图，展示每件衣物的穿搭次数、最后穿搭时间和上次清洗时间，作为小版本体验优化。

**架构：** 仅修改首页提醒区块，新增展开/收起状态与详情列表，复用现有 `Clothes` 数据字段与 `dateUtils` 格式函数，不引入新页面或公共组件，保持改动集中。

**技术栈：** React 19、TypeScript、现有 CSS 变量、`formatDate`。

---

## 文件变更

- 修改：`src/pages/Home/index.tsx`
- 修改：`src/pages/Home/index.css`
- 修改：`docs/PRD.md`
- 修改：`README.md`

---

## Task 1：实现久未清洗详情交互

**Files：**
- Modify: `src/pages/Home/index.tsx`
- Modify: `src/pages/Home/index.css`

- [ ] **Step 1：新增展开状态与格式化依赖**

在 `src/pages/Home/index.tsx:7-8` 处导入 `useState`（已导入）和 `formatDate`：

```typescript
import { formatDate } from '../../utils/dateUtils'
```

并在 `HomePage` 内部 `reminders` 之后新增展开状态：

```typescript
const [expandedUnwashed, setExpandedUnwashed] = useState(false)
```

- [ ] **Step 2：替换久未清洗列表 UI 为可折叠详情**

将 `src/pages/Home/index.tsx:113-126` 替换为以下结构：

```tsx
{reminders.unwashedClothes.length > 0 && (
  <div className={`home-alert home-alert--info home-alert--collapsible${expandedUnwashed ? ' is-expanded' : ''}`}>
    <button
      type="button"
      className="home-alert__header"
      aria-expanded={expandedUnwashed}
      onClick={() => setExpandedUnwashed((prev) => !prev)}
    >
      <span className="home-alert__title">久未清洗 ({reminders.unwashedClothes.length} 件)</span>
      <span className="home-alert__toggle">{expandedUnwashed ? '收起详情' : '查看详情'}</span>
    </button>

    {!expandedUnwashed && (
      <div className="home-alert__list">
        {reminders.unwashedClothes.slice(0, 3).map((c) => (
          <span key={c.id} className="home-alert__tag" onClick={() => navigate(`/clothes/${c.id}`)}>
            {c.name}
          </span>
        ))}
        {reminders.unwashedClothes.length > 3 && (
          <span className="home-alert__more">等 {reminders.unwashedClothes.length} 件</span>
        )}
      </div>
    )}

    {expandedUnwashed && (
      <div className="home-alert__details">
        {reminders.unwashedClothes.map((c) => (
          <div key={c.id} className="home-alert__detail-item" onClick={() => navigate(`/clothes/${c.id}`)}>
            <span className="home-alert__detail-name">{c.name}</span>
            <span className="home-alert__detail-meta">
              穿搭 {c.wearCount ?? 0} 次 · 最后穿搭 {c.lastWornDate ? formatDate(c.lastWornDate) : '未记录'} · 上次清洗 {c.lastWashDate ? formatDate(c.lastWashDate) : '未记录'}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
)}
```

- [ ] **Step 3：补齐详情区块样式**

在 `src/pages/Home/index.css` 末尾追加：

```css
.home-alert--collapsible {
  position: relative;
}

.home-alert__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  border: none;
  background: transparent;
  padding: 0;
  margin-bottom: 6px;
  cursor: pointer;
}

.home-alert__toggle {
  font-size: 12px;
  color: #5B8C5A;
}

.home-alert__details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.home-alert__detail-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  cursor: pointer;
}

.home-alert__detail-name {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.home-alert__detail-meta {
  font-size: 12px;
  color: #666;
}
```

- [ ] **Step 4：本地验证与提交**

```bash
npm run lint
npm run build
git add src/pages/Home/index.tsx src/pages/Home/index.css
git commit -m "feat(home): add unwashed reminder detail panel"
```

---

## Task 2：同步文档与版本

**Files：**
- Modify: `docs/PRD.md`
- Modify: `README.md`

- [ ] **Step 1：记录版本内容**

在 `docs/PRD.md` 适当位置新增版本条目：

```markdown
### v1.0.1（2026-05-05）
- 首页“久未清洗”提醒新增可展开详情：穿搭次数、最后穿搭时间、上次清洗时间
```

- [ ] **Step 2：更新版本说明**

在 `README.md` 版本或更新记录区域追加同内容描述。

- [ ] **Step 3：提交文档更新**

```bash
git add docs/PRD.md README.md
git commit -m "docs: record unwashed reminder detail improvement"
```
