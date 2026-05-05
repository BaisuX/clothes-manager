# 衣物管理 V2.0 — 全面重构设计文档

## 1. 背景与目标

V1.x 系列已实现衣物 CRUD、清洗管理、穿搭记录、数据统计、字典管理等核心功能，数据库含 5 张表（clothes / washBatches / outfits / outfitSets / dictionaries），前端 16 条路由、5 个底部 Tab。

**V2.0 目标：**
- 数据库层：增加生命周期追踪字段（穿着次数、最后穿着日期、最后清洗日期）、数据导入导出支持
- 界面层：重构首页为智能仪表盘、优化详情页展示、增加生命周期卡片
- 新增 V1.3 智能提醒（闲置提醒、清洗提醒、生命周期追踪）
- 新增 V1.4 数据管理（JSON/CSV 导入导出）
- PWA 基础支持（离线缓存、安装到桌面）

---

## 2. 当前架构分析

### 2.1 数据库表结构

| 表 | 字段数 | 说明 |
|---|---|---|
| clothes | 19 | id, name, images[], category, brand, purchaseDate, purchasePrice, purchaseChannel, color, size, materials[], seasons[], thickness, storageLocation, washRequirement, notes, status, createdAt, updatedAt |
| washBatches | 10 | id, clothesIds[], washDate, washMethod, waterTemperature, usedFabricSoftener, dried, notes, createdAt, updatedAt |
| outfits | 9 | id, clothesIds[], date, weather{}, scene, image, notes, createdAt, updatedAt |
| outfitSets | 9 | id, name, clothesIds[], scene, seasonTags[], minTemp, maxTemp, createdAt, updatedAt |
| dictionaries | 4 | id, items[], createdAt, updatedAt |

### 2.2 前端架构

```
数据流：Page → Hook → Service → db.ts → supabase.ts → PostgreSQL
状态管理：React hooks（局部） + 2 个 Context（Dictionary / Weather）
存储：Supabase PostgreSQL（主）+ Supabase Storage（图片）
路由：16 条，5 底部 Tab（首页/衣物/穿搭/清洗/我的）
```

### 2.3 已知问题

1. **clothes 表缺少生命周期字段**：无穿着次数、最后穿着/清洗日期，无法做闲置提醒和寿命追踪
2. **无数据导入导出**：用户无法备份或迁移数据
3. **首页为静态仪表盘**：无智能推荐、无提醒卡片
4. **washBatches 无法编辑/删除**：创建后不可修改
5. **outfits 无法编辑**：创建后只能删除
6. **无离线支持**：完全依赖网络
7. **统计数据需每次全量加载**：无缓存

---

## 3. V2.0 数据库变更

### 3.1 clothes 表新增字段

```sql
ALTER TABLE clothes ADD COLUMN "wearCount" INTEGER DEFAULT 0;
ALTER TABLE clothes ADD COLUMN "lastWornDate" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN "lastWashDate" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN "purchaseSource" TEXT DEFAULT '';
```

| 新字段 | 类型 | 说明 |
|--------|------|------|
| `wearCount` | INTEGER DEFAULT 0 | 累计穿着次数（记录穿搭时自动 +1） |
| `lastWornDate` | TEXT DEFAULT '' | 最后穿着日期（记录穿搭时自动更新） |
| `lastWashDate` | TEXT DEFAULT '' | 最后清洗日期（记录清洗时自动更新） |
| `purchaseSource` | TEXT DEFAULT '' | 购买来源（线上/线下/二手，字典管理） |

### 3.2 washBatches 表新增字段

```sql
ALTER TABLE "washBatches" ADD COLUMN "duration" INTEGER DEFAULT 0;
```

| 新字段 | 类型 | 说明 |
|--------|------|------|
| `duration` | INTEGER DEFAULT 0 | 清洗时长（分钟，可选） |

### 3.3 新增 settings 表（用户设置）

```sql
CREATE TABLE settings (
  id TEXT PRIMARY KEY,
  value JSONB DEFAULT '{}'::jsonb,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_all_settings" ON settings FOR ALL USING (true);
```

存储用户级配置：城市、提醒设置、主题偏好等。

### 3.4 数据导入导出

不新增表。导出时从 5 张表读取全部数据，打包为 JSON 文件；导入时反向写入。

---

## 4. V2.0 类型定义变更

### 4.1 Clothes 接口扩展

```ts
export interface Clothes {
  // ... 现有字段 ...
  wearCount: number       // 新增：累计穿着次数
  lastWornDate: string    // 新增：最后穿着日期
  lastWashDate: string    // 新增：最后清洗日期
  purchaseSource: string  // 新增：购买来源
}

export interface ClothesFormData {
  // ... 现有字段 ...
  purchaseSource: string  // 新增
}
```

### 4.2 WashBatch 扩展

```ts
export interface WashBatch {
  // ... 现有字段 ...
  duration: number        // 新增：清洗时长（分钟）
}

export interface WashBatchFormData {
  // ... 现有字段 ...
  duration: string        // 新增（表单用字符串）
}
```

### 4.3 新增设置类型

```ts
export interface UserSettings {
  city: string
  idleDaysThreshold: number    // 闲置天数阈值（默认 90 天）
  washReminderDays: number     // 清洗提醒天数（默认 7 天）
  theme: 'light' | 'auto'
}
```

### 4.4 新增导入导出类型

```ts
export interface ExportData {
  version: string
  exportedAt: string
  clothes: Clothes[]
  washBatches: WashBatch[]
  outfits: Outfit[]
  outfitSets: OutfitSet[]
  dictionaries: DictionaryItem[]
}
```

### 4.5 DictionaryType 扩展

```ts
export type DictionaryType = 
  | 'categories' | 'materials' | 'colors' | 'seasons' 
  | 'thicknessOptions' | 'washRequirements' | 'washMethods' 
  | 'storageLocations' | 'purchaseSources'  // 新增
```

---

## 5. V2.0 界面变更

### 5.1 首页重构（HomePage）

**当前：** 统计卡片 + 快捷操作 + 最近清洗 + 最近添加

**V2.0：** 智能仪表盘

```
┌─────────────────────────────────┐
│ 天气卡片（保留现有）              │
├─────────────────────────────────┤
│ 统计卡片（保留现有）              │
├─────────────────────────────────┤
│ ⚠ 提醒区域（新增）               │
│  · 闲置超过 90 天的衣物列表       │
│  · 超过 7 天未清洗的衣物列表      │
│  · 点击跳转详情                  │
├─────────────────────────────────┤
│ 快捷操作（保留，新增记录穿搭）     │
├─────────────────────────────────┤
│ 最近清洗（保留）                  │
├─────────────────────────────────┤
│ 最近添加（保留，已优化为固定尺寸） │
└─────────────────────────────────┘
```

### 5.2 衣物详情页增强（ClothesDetail）

**新增区域：**
- 生命周期卡片：穿着次数、最后穿着日期、最后清洗日期、购买至今天数
- 单次穿着成本：purchasePrice / wearCount（有穿着记录时显示）
- 存放位置显示

### 5.3 清洗记录增强（WashList + WashForm）

- WashBatchCard 新增编辑/删除操作
- WashForm 新增 duration 字段
- 记录清洗时自动更新关联衣物的 `lastWashDate`

### 5.4 穿搭记录增强（OutfitForm）

- 记录穿搭时自动更新关联衣物的 `wearCount += 1` 和 `lastWornDate`
- 支持编辑已有穿搭记录

### 5.5 我的页面增强（Mine）

新增菜单项：
- 数据导出（JSON）
- 数据导入（JSON）
- 提醒设置（闲置天数阈值、清洗提醒天数）

### 5.6 统计看板增强（Stats）

- 新增：穿着频次排行 TOP 10
- 新增：单次穿着成本排行 TOP 10
- 新增：闲置衣物占比

---

## 6. V2.0 数据流变更

### 6.1 穿着计数自动化

```
用户记录穿搭 → OutfitForm.handleSubmit()
  → 保存 Outfit 记录
  → 遍历 clothesIds，对每件衣物：
    → clothesService.incrementWearCount(clothId, outfitDate)
      → UPDATE clothes SET "wearCount" = "wearCount" + 1, "lastWornDate" = $date WHERE id = $id
```

### 6.2 清洗日期自动更新

```
用户记录清洗 → WashForm.handleSubmit()
  → 保存 WashBatch 记录
  → 遍历 clothesIds，对每件衣物：
    → clothesService.updateLastWashDate(clothId, washDate)
      → UPDATE clothes SET "lastWashDate" = $date WHERE id = $id
```

### 6.3 数据导出流程

```
用户点击导出 → exportService.exportAll()
  → 并行查询 clothes / washBatches / outfits / outfitSets / dictionaries
  → 组装 ExportData 对象
  → 创建 Blob → 触发浏览器下载 .json 文件
```

### 6.4 数据导入流程

```
用户选择 .json 文件 → exportService.importAll(file)
  → 解析 JSON → 校验 version 字段
  → 逐表 upsert（使用 Supabase upsert 去重）
  → 刷新全局状态
```

---

## 7. 文件变更清单

### 7.1 新增文件

| 文件 | 职责 |
|------|------|
| `src/services/settingsService.ts` | 用户设置 CRUD |
| `src/services/exportService.ts` | 数据导入导出 |
| `src/hooks/useSettings.ts` | 设置 hooks |
| `src/pages/Settings/SettingsForm.tsx` | 提醒设置子组件 |

### 7.2 修改文件

| 文件 | 变更内容 |
|------|----------|
| `src/types/index.ts` | Clothes/WashBatch 新增字段、新增 UserSettings/ExportData 类型、DictionaryType 扩展 |
| `src/services/clothesService.ts` | 新增 incrementWearCount、updateLastWashDate、getStats 函数 |
| `src/services/washService.ts` | saveWashBatch 新增 duration 字段、新增 updateWashBatch、deleteWashBatch |
| `src/hooks/useClothes.ts` | 适配新字段 |
| `src/hooks/useWash.ts` | 新增 useDeleteWashBatch |
| `src/contexts/DictionaryContext.tsx` | 新增 purchaseSources 默认值 |
| `src/pages/Home/index.tsx` + `index.css` | 新增提醒区域 |
| `src/pages/ClothesDetail/index.tsx` + `index.css` | 新增生命周期卡片 |
| `src/pages/ClothesForm/index.tsx` | 新增 purchaseSource chip 选择 |
| `src/pages/WashForm/index.tsx` | 新增 duration 字段 |
| `src/pages/WashList/index.tsx` | WashBatchCard 支持编辑/删除 |
| `src/pages/OutfitForm/index.tsx` | 记录时自动更新 wearCount/lastWornDate |
| `src/pages/Stats/index.tsx` | 新增穿着频次/单次成本排行 |
| `src/pages/Mine/index.tsx` + `index.css` | 新增导入导出/提醒设置入口 |
| `src/pages/Settings/index.tsx` | 新增 purchaseSources 字典组 |
| `src/components/FilterBar/index.tsx` | 新增购买来源筛选（可选） |
| `docs/supabase.md` | 更新建表 SQL、新增字段说明 |
| `docs/PRD.md` | 更新版本记录 |

---

## 8. 实施计划（建议顺序）

| 阶段 | 内容 | 改动范围 |
|------|------|----------|
| V2.0-1 | 数据库字段扩展 + 类型更新 + clothesService 新增函数 | types, services, hooks |
| V2.0-2 | 穿着计数自动化（OutfitForm + WashForm 自动更新） | pages |
| V2.0-3 | 首页提醒区域（闲置衣物 + 久未清洗） | pages/Home |
| V2.0-4 | 衣物详情页生命周期卡片 | pages/ClothesDetail |
| V2.0-5 | 数据导入导出 + 我的页面新入口 | services, pages |
| V2.0-6 | 统计看板新增排行 | pages/Stats |
| V2.0-7 | 清洗记录编辑删除 + WashForm duration | pages/WashList, pages/WashForm |
| V2.0-8 | 文档更新 + lint/build 验证 | docs |

---

## 9. Supabase SQL（V2.0 全量变更）

```sql
-- clothes 表新增字段
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "wearCount" INTEGER DEFAULT 0;
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "lastWornDate" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "lastWashDate" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "purchaseSource" TEXT DEFAULT '';

-- washBatches 表新增字段
ALTER TABLE "washBatches" ADD COLUMN IF NOT EXISTS "duration" INTEGER DEFAULT 0;

-- settings 表
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  value JSONB DEFAULT '{}'::jsonb,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_all_settings" ON settings FOR ALL USING (true);
```

---

## 10. 向后兼容

- 所有新增字段均有默认值，已有数据无需迁移
- `wearCount` 默认 0，`lastWornDate`/`lastWashDate` 默认空字符串
- 前端对新字段做空值保护（`wearCount || 0`、`lastWornDate || ''`）
- 导入功能支持 V1.x 格式数据（缺少新字段时自动填充默认值）
- 导出文件包含 `version` 字段用于版本兼容判断
