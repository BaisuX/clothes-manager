# 个人衣物管理 - 产品需求文档 (PRD)

## 1. 产品概述

### 1.1 产品定位
一款移动端优先的个人衣物管理工具，基于 React 19 + TypeScript 6 构建，使用 Supabase PostgreSQL 实现多设备数据共享，帮助用户系统化管理衣物资产、追踪清洗记录，实现衣物的全生命周期管理。

### 1.2 目标用户
- 希望系统管理个人衣物的人群
- 注重衣物护理与使用寿命的用户
- 有搭配需求、希望减少无效购物的用户

### 1.3 核心价值
- **资产可视化**：清楚知道自己有哪些衣物，避免重复购买
- **护理可追溯**：记录每次清洗，了解衣物消耗程度
- **决策有依据**：通过数据分析优化穿衣和购买决策

---

## 2. 功能需求

### 2.1 衣物信息管理（核心）

#### 2.1.1 衣物信息录入
| 字段 | 类型 | 必填 | 说明 | 交互方式 |
|------|------|------|------|----------|
| 衣物名称 | 文本 | 是 | 自定义名称，如"优衣库白色T恤" | 文本输入框，失焦不校验，提交时校验 |
| 衣物图片 | 图片 | 否 | 支持拍照/相册上传，最多 5 张，自动压缩后存入 Supabase Storage | File input multiple，上传前压缩为 WebP，存入 Storage 后返回 URL，每张可单独删除 |
| 品类 | 枚举 | 是 | 上衣/裤子/裙子/外套/内衣/配饰/鞋/其他 | Chip 组单选，默认"上衣" |
| 品牌 | 文本 | 否 | 品牌名称 | 文本输入框 |
| 购买日期 | 日期 | 否 | 购买时间，不可超过当天 | date input，默认无值 |
| 购买价格 | 数字 | 否 | 金额（元），精确到 0.01 | number input，保存时转为 Number |
| 购买渠道 | 文本 | 否 | 线上/线下，可自定义店铺名 | 文本输入框 |
| 颜色 | 文本 | 否 | 预设颜色 8 种 + 自定义输入 | Chip 组点选（可取消）+ 下方自由输入框 |
| 尺码 | 文本 | 否 | 如 M、L、170/88A | 文本输入框 |
| 材质/面料 | 多选标签 | 是 | 12 种预设 + 暂不支持下自定义 | Chip 组多选（点选切换），提交时校验至少选 1 |
| 季节 | 多选 | 否 | 春/夏/秋/冬 | Chip 组多选（点选切换） |
| 厚度 | 枚举 | 否 | 薄/适中/厚/加厚 | Chip 组单选（可取消选择） |
| 存放位置 | 文本 | 否 | 如"主卧衣柜左侧" | 文本输入框 |
| 洗涤要求 | 枚举 | 否 | 水洗/干洗/手洗/不可水洗 | Select 下拉，默认"不限" |
| 状态 | 枚举 | 否 | 使用中/闲置/已淘汰 | Chip 组单选，默认"使用中" |
| 备注 | 长文本 | 否 | 其他补充信息 | Textarea 3 行 |

提交逻辑：
- 前端校验：名称必填、品类必填、材质至少选 1、价格大于 0
- 校验通过后调 `saveClothes()`，支持新增和编辑复用同一组件（通过 URL 参数 `:id` 区分）
- 保存成功自动跳转到衣物列表页
- 保存失败显示错误消息（网络错误/Supabase 异常），不跳转
- 编辑模式下支持删除操作，需二次确认（点击"删除"→出现"确认/取消"按钮）

#### 2.1.2 衣物列表与筛选
- 按品类（8 种）、季节（4 种）、状态（3 种）三个 Select 筛选
- 关键词模糊搜索（匹配名称 + 品牌），带输入清除按钮
- 筛选条件修改后即时过滤列表（前端 `useMemo` 计算），无额外网络请求
- 按创建时间倒序排列
- 卡片视图展示：图片（首张）/ 品类图标兜底、名称、品类、品牌、价格
- 点击卡片跳转详情页
- 列表底部展示总数
- 空数据/空筛选结果展示 EmptyState 占位

#### 2.1.3 衣物详情
- 展示全部录入信息，分卡片区域展示：
  - 图片区域：首张大图 + 剩余图片缩略图列表
  - 购买信息：价格（暖珊瑚红高亮）、购买日期、品牌、购买渠道
  - 衣物属性：颜色、尺码、季节、厚度、材质
  - 存放与护理：存放位置、洗涤要求、累计清洗次数
  - 备注
- 顶栏有返回按钮和编辑按钮
- 底部展示该衣物的清洗历史时间线（日期相对时间 + 清洗方式 + 备注）
- 清洗历史为空时显示"暂无清洗记录"

### 2.2 清洗管理（核心）

#### 2.2.1 创建洗衣批次
- **清洗日期**：date input，默认当天，不可超过当天
- **清洗方式**：Chip 组单选：机洗/手洗/干洗，默认"机洗"
- **洗涤参数**：水温（不限/冷水/温水/热水）+ 柔顺剂 Checkbox + 烘干 Checkbox
- **选择衣物**：搜索框 + 全选/取消全选按钮 + 多选列表（显示名称，已选标 ✅）
  - 仅展示状态为"使用中"或"闲置"的衣物
- **备注**：textarea 2 行
- 提交条件：至少选择 1 件衣物
- 提交后自动跳转清洗记录列表

#### 2.2.2 清洗记录列表
- 按清洗日期倒序展示所有洗衣批次
- 每个批次卡片展示：日期、清洗方式、衣物数量、包含的衣物名称列表
- 列表底部展示总记录数
- 空数据展示 EmptyState 占位

#### 2.2.3 清洗提醒（V1.3.0 已完成）
- 用户可设置单件衣物的"清洗间隔提醒"（如穿着 N 次后提醒清洗）
- 首页展示"待清洗"衣物列表

---

### 2.3 数据统计看板（V1.1 已完成）

#### 2.3.1 资产概览
- 衣物总数、总价值
- 品类分布饼图
- 季节分布、颜色分布

#### 2.3.2 使用分析
- 每件衣物的穿着频次排行
- 每件衣物的"单次穿着成本"排行
- 清洗频次趋势（按周/月）

#### 2.3.3 消费分析
- 各渠道/品牌消费金额分布
- 月度/年度购衣支出趋势

---

### 2.4 穿着记录与天气联动（V1.2 已完成）

#### 2.4.1 每日穿搭记录
- 记录每天穿了哪些衣物（支持组合搭配，从衣物列表多选）
- 支持拍照记录当日穿搭（单张）
- 自动关联当日天气（温度、天气现象、风力）存入快照
- 支持场景标签：上班/休闲/运动/正式场合

#### 2.4.2 搭配套装管理
- 用户可创建"搭配套装"（如"通勤套装 A = 白衬衫 + 黑西裤 + 皮鞋"）
- 套装可设置适用温度范围、季节标签、适用场景
- 搭配可快捷用于穿着记录（一键采纳）

#### 2.4.3 天气联动推荐
- 首页顶部显示今日实时天气（城市 + 温度 + 天气图标）
- 基于天气自动推荐搭配套装：按温度范围 + 场景 + 季节筛选
- 无匹配套装时按品类规则兜底（<10°C 推外套、>25°C 推短袖等）
- 推荐结果可一键记录为当日穿搭

#### 2.4.4 穿着日历
- 日历视图展示每日穿搭概览
- 点击日期查看当日穿搭详情（衣物 + 天气快照 + 照片）
- 可快速查看某件衣物在哪些日期被穿过

> 详细技术方案见 §8.1 天气联动穿搭 — 详细设计

---

### 2.5 衣物生命周期管理（V1.3.1 已完成）

#### 2.5.1 衣物状态标记
- 状态：正常使用中 / 闲置 / 已淘汰/丢弃 / 已捐赠/转卖
- 闲置提醒：连续 N 天未穿着的衣物，提醒用户"断舍离"

#### 2.5.2 清洗寿命追踪
- 系统根据材质设定建议清洗次数上限（如棉质 T 恤建议机洗 50 次后考虑更换）
- 当接近上限（≥80%）时橙色警告，达到上限时红色提示
- 统计看板展示清洗寿命提醒 TOP 10

#### 2.5.3 淘汰/转卖记录
- 记录淘汰原因（磨损/过时/不合身/不喜欢/其他）、转卖价格
- 统计"实际使用成本" = (购买价格 - 转卖价格) / 总穿着次数

---

### 2.6 数据备份与导出（✅ 已完成）

- 支持导出 JSON / CSV / ZIP（含图片）备份
- 支持导入恢复数据（预览 + 策略选择：合并/追加/覆盖）
- 支持运行时修改 Supabase 连接配置

---

## 3. 非功能需求

### 3.1 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript 6 |
| 构建 | Vite 8 |
| 路由 | react-router-dom v7 |
| 存储 | Supabase PostgreSQL（云端） |
| 样式 | 纯 CSS + CSS Variables |
| 代码规范 | ESLint + typescript-eslint |
| 状态管理 | React Context（字典管理） |

### 3.2 用户体验
- 移动端优先设计，适配 320px - 430px 宽度，居中布局，最大宽度 430px
- 底部五 Tab 导航：首页 / 衣物 / 穿搭 / 清洗 / 我的，使用 NavLink 自动高亮
- 操作路径不超过 3 步完成核心操作（录入衣物、记录清洗）
- 删除操作需二次确认（两步确认：点击删除 → 确认/取消）
- 表单保存失败时显示错误消息，不丢失已填写数据
- 图片上传前自动压缩（Canvas API → WebP，最大宽度 1200px），存入 Supabase Storage，最多 5 张
- 支持深色模式（待实现）

### 3.3 设计风格
- 简洁清新的视觉风格，以卡片式布局为主
- 主色调 `#5B8C5A`（鼠尾草绿），辅助色 `#e07a5f`（暖珊瑚红，用于价格/删除/危险操作）
- 圆角体系：8px / 12px / 16px
- 字体颜色层级：`#333` 正文 / `#666` 次要 / `#999` 置灰

### 3.4 数据库 Schema

#### clothes 表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `name` | TEXT NOT NULL | 衣物名称 |
| `images` | JSONB | 图片 URL 数组（Supabase Storage），默认 `[]`，兼容旧版 base64 |
| `category` | TEXT NOT NULL | 品类枚举 |
| `brand` | TEXT | 品牌 |
| `purchaseDate` | TEXT | 购买日期 ISO 字符串 |
| `purchasePrice` | NUMERIC | 购买价格 |
| `purchaseChannel` | TEXT | 购买渠道 |
| `color` | TEXT | 颜色 |
| `size` | TEXT | 尺码 |
| `materials` | JSONB | 材质数组 |
| `seasons` | JSONB | 季节数组 |
| `thickness` | TEXT | 厚度枚举 |
| `storageLocation` | TEXT | 存放位置 |
| `washRequirement` | TEXT | 洗涤要求枚举 |
| `notes` | TEXT | 备注 |
| `status` | TEXT | 状态：active / idle / discarded / donated，默认 active |
| `wearCount` | INTEGER | 穿搭次数，默认 0 |
| `lastWornDate` | TEXT | 最后穿搭日期 |
| `lastWashDate` | TEXT | 最后清洗日期 |
| `discardDate` | TEXT | 淘汰/转卖日期 |
| `discardReason` | TEXT | 淘汰原因：磨损/过时/不合身/不喜欢/其他 |
| `resalePrice` | NUMERIC | 转卖价格（0 表示未转卖），默认 0 |
| `createdAt` | TEXT NOT NULL | 创建时间 ISO 字符串 |
| `updatedAt` | TEXT NOT NULL | 更新时间 ISO 字符串 |

#### washBatches 表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `clothesIds` | JSONB | 本批次包含的衣物 ID 数组 |
| `washDate` | TEXT NOT NULL | 清洗日期 |
| `washMethod` | TEXT NOT NULL | 清洗方式：机洗/手洗/干洗 |
| `waterTemperature` | TEXT | 水温 |
| `usedFabricSoftener` | BOOLEAN | 是否使用柔顺剂，默认 false |
| `dried` | BOOLEAN | 是否烘干，默认 false |
| `notes` | TEXT | 备注 |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

安全策略：当前使用 RLS 匿名全访问策略 `FOR ALL USING (true)`，适合个人使用场景。后续可升级为 Supabase Auth + 用户级 RLS。

#### dictionaries 表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | 字典类型：categories / materials / colors / seasons / thicknessOptions / washRequirements / washMethods |
| `items` | JSONB | 字典值数组，如 `["上衣","裤子","裙子"]` |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

### 3.5 路由表

| 路径 | 页面组件 | 说明 |
|------|----------|------|
| `/` | HomePage | 首页概览，天气卡片 + 统计 + 提醒 + 快捷操作 + 最近记录 |
| `/clothes` | ClothesListPage | 衣物列表，筛选 + 搜索 |
| `/clothes/new` | ClothesFormPage | 添加衣物表单 |
| `/clothes/:id` | ClothesDetailPage | 衣物详情 + 生命周期进度条 + 清洗时间线 |
| `/clothes/:id/edit` | ClothesFormPage | 编辑衣物（复用表单组件） |
| `/wash` | WashListPage | 清洗记录列表 |
| `/wash/new` | WashFormPage | 创建洗衣批次表单 |
| `/outfits` | OutfitsPage | 穿搭主页（天气/推荐/今日穿搭/历史记录） |
| `/outfits/new` | OutfitFormPage | 记录穿搭 |
| `/outfits/:id/edit` | OutfitFormPage | 编辑穿搭 |
| `/outfit-sets` | OutfitSetsPage | 搭配套装列表 |
| `/outfit-sets/new` | OutfitSetFormPage | 新建套装 |
| `/outfit-calendar` | OutfitCalendarPage | 穿搭日历 |
| `/stats` | StatsPage | 数据统计看板（含清洗寿命提醒） |
| `/settings` | SettingsPage | 字典管理（品类/材质/颜色等动态配置） |
| `/reminders` | RemindersPage | 提醒阈值配置 |
| `/supabase-config` | SupabaseConfigPage | Supabase 连接配置（运行时修改） |
| `/mine` | MinePage | 我的（入口页） |
| `/migrate` | MigratePage | 图片迁移工具 |

所有页面包裹在 Layout 组件下，Layout 提供底部五 Tab 导航栏（首页 / 衣物 / 穿搭 / 清洗 / 我的）和 `<Outlet />` 内容区。

### 3.6 数据流架构

```
用户操作 → Page 组件 → Custom Hook → Service 函数 → db.ts 通用 CRUD → Supabase Client → PostgreSQL
                                          ↓
                                    刷新 state → 重新渲染
```

字典数据流：
```
DictionaryProvider（main.tsx 全局挂载）
  → 应用启动时 fetchAllDictionaries() 加载字典数据
  → DictionaryContext 注入 dictionaries / loading / refresh
  → 各页面 useDictionary() 读取品类/材质/颜色等选项
  → SettingsPage 修改后 saveDictionary() → refresh() 全局生效
```

分层职责：
- **Page**：路由级组件，组合 Hook + 子组件，管理页面级状态（筛选条件、搜索词）
- **Hook**：封装数据获取/保存/删除逻辑，管理 loading/saving 状态，提供 reload 方法
- **Context**：全局共享状态（字典数据），应用启动时一次加载，修改后实时刷新
- **Service**：业务逻辑层，数据转换（如 formData → entity）、调用 db.ts
- **db.ts**：通用数据访问层，封装 Supabase SDK 的 select/upsert/delete 操作
- **supabase.ts**：Supabase 客户端初始化，读取环境变量

### 3.7 环境变量

| 变量名 | 说明 | 来源 |
|--------|------|------|
| `VITE_SUPABASE_URL` | Supabase 项目 URL | Supabase Dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | 匿名公钥 | Supabase Dashboard → Settings → API |

---

## 4. 信息架构

```
首页 (/)
├── 概览卡片
│   ├── 使用中衣物数（点击跳转衣物列表）
│   └── 衣物总价值
├── 快捷操作
│   ├── + 添加衣物 → /clothes/new
│   ├── + 记录洗衣 → /wash/new
│   └── ⚙ 字典管理 → /settings
└── 最近清洗记录（最近 3 条，点击查看全部 → /wash）

衣物管理 Tab (/clothes)
├── 搜索框 + 品类/季节/状态/存放位置筛选（品类/季节选项从字典动态读取）
├── 衣物卡片列表
├── 添加按钮 → /clothes/new
└── 衣物详情页 (/clothes/:id)
    ├── 图片展示
    ├── 属性信息（购买信息 / 衣物属性 / 存放护理）
    ├── 生命周期进度条（清洗寿命追踪）
    ├── 淘汰/转卖信息
    ├── 清洗历史时间线
    └── 编辑按钮 → /clothes/:id/edit

穿搭 Tab (/outfits)
├── 天气卡片（实时天气 + 基于天气推荐套装）
├── 今日穿搭
├── 穿搭记录列表
├── 搭配套装列表 (/outfit-sets)
└── 穿搭日历 (/outfit-calendar)

清洗记录 Tab (/wash)
├── 洗衣批次时间线
└── 添加按钮 → /wash/new
    ├── 日期 / 方式（从字典动态读取） / 水温 / 柔顺剂 / 烘干
    ├── 衣物多选器（搜索 + 全选）
    └── 备注

统计 Tab (/stats)
├── 资产概览（总数/使用中/闲置/已淘汰/已捐赠/转卖/总价值）
├── 品类分布（CSS 条形图）
├── 季节分布（CSS 条形图）
├── 颜色分布（Top 10 条形图）
├── 近 6 个月清洗频次（柱状图）
├── 品类消费排行（条形图）
├── 状态价值分布（条形图）
└── 清洗寿命提醒 TOP 10

我的 (/mine)
├── 同步状态栏（最后同步时间/网络状态/手动刷新）
├── 统计摘要
├── 字典管理 → /settings
├── 统计看板 → /stats
├── 提醒设置 → /reminders
├── 图片迁移 → /migrate
├── Supabase 配置 → /supabase-config
├── 导出数据（JSON/CSV/ZIP 弹窗）
└── 导入数据（多步向导）

字典管理 (/settings)
├── 品类字典（增删改排序）
├── 材质字典
├── 颜色字典
├── 季节字典
├── 厚度字典
├── 洗涤要求字典
├── 清洗方式字典
├── 存放位置字典
└── 购买来源字典
```

---

## 5. 项目文件结构

```
clothes-manager/
├── AGENTS.md                       # AI 辅助开发指引
├── docs/
│   ├── PRD.md                      # 产品需求文档
│   └── supabase.md                 # Supabase 配置与建表说明
├── public/
│   └── favicon.svg                 # 站点图标
├── src/
│   ├── main.tsx                    # 应用入口
│   ├── App.tsx                     # 路由配置（9 条路由）
│   ├── vite-env.d.ts               # Vite 类型声明
│   ├── types/
│   │   └── index.ts                # 所有 TypeScript 类型定义
│   ├── services/
│   │   ├── supabase.ts             # Supabase 客户端初始化（读取 env）
│   │   ├── db.ts                   # 通用 CRUD 封装（getAll / getById / put / remove）
│   │   ├── clothesService.ts       # 衣物业务逻辑
│   │   ├── washService.ts          # 清洗批次业务逻辑
│   │   ├── dictionaryService.ts    # 字典数据 CRUD
│   │   ├── outfitService.ts       # 穿搭记录/套装 CRUD 操作
│   │   ├── weatherService.ts      # 天气数据获取（wttr.in + IP 定位）
│   │   ├── exportService.ts       # 数据导入导出
│   │   └── imageService.ts         # 图片压缩 + Supabase Storage 上传/删除
│   ├── hooks/
│   │   ├── useClothes.ts           # 衣物数据 hooks（列表/详情/保存/删除）
│   │   ├── useWash.ts              # 清洗数据 hooks（列表/保存）
│   │   ├── useOutfit.ts            # 穿搭记录 hooks
│   │   └── useOutfitSet.ts         # 搭配套装 hooks
│   ├── contexts/
│   │   ├── DictionaryContext.tsx    # 字典全局上下文（含提醒设置）
│   │   └── WeatherContext.tsx       # 天气全局上下文
│   ├── components/
│   │   ├── Layout/                 # 底部 5 Tab 导航布局（index.tsx + index.css）
│   │   ├── ClothCard/              # 衣物卡片组件
│   │   ├── FilterBar/              # 搜索 + 品类/季节/状态/存放位置筛选
│   │   ├── WashBatchCard/          # 清洗批次卡片
│   │   ├── ImageCrop/              # 图片裁剪组件（Canvas 矩形框选）
│   │   └── EmptyState/             # 空状态占位（图标 + 标题 + 描述）
│   ├── pages/
│   │   ├── Home/                   # 首页（天气卡片/统计/快捷操作/提醒/最近记录）
│   │   ├── ClothesList/            # 衣物列表（筛选/搜索/卡片展示）
│   │   ├── ClothesDetail/          # 衣物详情（生命周期进度条/淘汰信息/清洗时间线）
│   │   ├── ClothesForm/            # 衣物添加/编辑表单（含淘汰信息/删除确认）
│   │   ├── Outfits/                # 穿搭主页（天气/推荐/今日穿搭/历史记录）
│   │   ├── OutfitForm/             # 穿搭记录/编辑表单
│   │   ├── OutfitSets/             # 搭配套装列表
│   │   ├── OutfitSetForm/          # 搭配套装表单
│   │   ├── OutfitCalendar/         # 穿搭日历
│   │   ├── WashList/               # 清洗记录列表
│   │   ├── WashForm/               # 创建洗衣批次（衣物多选器）
│   │   ├── Stats/                  # 数据统计看板（含清洗寿命提醒）
│   │   ├── Settings/               # 字典管理
│   │   ├── Reminders/              # 提醒设置
│   │   ├── Mine/                   # 我的（入口页）
│   │   └── Migrate/                # 图片迁移工具
│   ├── utils/
│   │   ├── constants.ts            # 默认枚举常量 + WASH_LIFE_LIMITS + DISCARD_REASONS
│   │   ├── dateUtils.ts            # 日期格式化（formatDate / formatCurrency / formatDateRelative / todayStr）
│   │   ├── id.ts                   # UUID 生成（含 crypto.randomUUID 兜底）
│   │   ├── validators.ts           # 表单校验（validateClothesForm / ValidationErrors）
│   │   └── recommendations.ts      # 穿搭推荐算法
│   └── styles/
│       ├── variables.css           # CSS 变量（主题色/圆角/字体颜色）
│       └── global.css              # 全局样式重置 + 通用样式
├── .env                            # Supabase 凭证（已 gitignore）
├── .env.example                    # 环境变量模板
├── .gitignore
├── index.html                      # HTML 入口
├── package.json
├── vite.config.ts                  # Vite 配置（host 0.0.0.0:3000）
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── eslint.config.js
```

---

## 6. 版本规划

| 版本 | 范围 | 内容 | 状态 |
|------|------|------|------|
| V1.0 | 核心功能 | 衣物信息 CRUD、洗衣批次管理、首页概览 | ✅ 已完成 |
| V1.0.1 | 存储升级 | 从 IndexedDB 迁移至 Supabase PostgreSQL，RLS 匿名访问 | ✅ 已完成 |
| V1.1 | 增强体验 | 数据统计看板、字典管理、图片迁移至 Supabase Storage | ✅ 已完成 |
| V1.2 | 天气联动穿搭 | 穿搭记录、天气卡片、搭配套装、穿搭日历、天气联动推荐 | ✅ 已完成 |
| V1.2.1 | 体验优化 | "我的"入口页、首页快捷入口优化、最近添加图片固定尺寸 | ✅ 已完成 |
| V1.2.2 | 存放位置字典化 | 存放位置纳入字典管理、chip 快捷选择、列表筛选 | ✅ 已完成 |
| V1.2.3 | 体验优化 | 首页"久未清洗"提醒新增可展开详情：穿搭次数、最后穿搭时间、上次清洗时间 | ✅ 已完成 |
| V1.2.4 | 图片裁剪 | 图片裁剪上传（自由矩形框选 + 使用原图 + 逐张裁剪） | ✅ 已完成 |
| V1.3.0 | 智能提醒 | 提醒阈值可配置、穿搭次数清洗提醒、提醒设置页 | ✅ 已完成 |
| V1.3.1 | 生命周期 | 衣物状态扩展、淘汰/转卖记录、清洗寿命追踪、实际使用成本 | ✅ 已完成 |
| V1.3.2 | 穿搭编辑 | 穿搭记录可编辑回填、编辑入口、穿着次数修正、日期预填 | ✅ 已完成 |
| V1.4 | 数据管理 | 导入导出、多设备同步、PWA | ✅ 已完成 |
| V1.5.1 | 清洗记录优化 | 本次已完成：首页最近清洗三行内联省略标签、最近添加三列区块内懒加载；清洗记录支持列表/首页先进详情、再进入编辑回填与保存，后续继续追加同小版本优化项 | 🔄 进行中 |
---

## 7. 风险与注意事项

- **数据安全**：数据存储在 Supabase PostgreSQL，依赖云服务可用性。当前使用匿名密钥，数据对知道 URL 和 anon key 的人可见。如需私有化，后续可接入 Supabase Auth + 用户级 RLS
- **图片体积**：已迁移至 Supabase Storage 对象存储，上传前自动压缩为 WebP（最大宽度 1200px，质量 80%），单张约 50-150KB。Free 计划 1GB Storage 可存储约 2000 件衣物各 5 张图片
- **Supabase 依赖**：应用强依赖 Supabase 服务可用性。V1.4 已添加 PWA App Shell 缓存（Service Worker），离线时可打开应用但数据查询仍需网络
- **数据备份**：Supabase Dashboard 提供手动/自动备份功能，Free 计划需手动操作
- **浏览器兼容**：部分旧浏览器不支持 `crypto.randomUUID()`，已通过 `src/utils/id.ts` 实现 UUID 生成兜底

---

## 8. 未来扩展方向

### 🟢 短期高价值（V1.1-V1.2 优先落地）

| 功能 | 说明 | 实现基础 |
|------|------|----------|
| 数据统计看板 | 品类分布饼图、季节/颜色分布、清洗频次趋势（周/月） | HomePage 已有 `total / totalValue` 计算，直接扩展图表组件 |
| 天气联动穿搭 | **见下方详细设计**，关联天气数据辅助穿搭决策 | 免费天气 API + 现有衣物列表数据 |
| ~~图片迁移至 Supabase Storage~~ | ~~替换 base64 存储为对象存储~~ | ✅ 已完成，imageService.ts 实现压缩上传 + 兼容旧数据 |
| 图片管理优化 | 多图片排序、图片裁剪/压缩、拍照上传 | 现有 ImageUploader 逻辑可直接增强 |

### 🟡 中期差异化（V1.3 ✅ 已完成）

| 功能 | 价值 | 说明 | 完成版本 |
|------|------|------|----------|
| 闲置衣物"断舍离"报告 | 提升用户粘性 | 基于穿着频次 + 清洗次数，自动生成闲置提醒（"你 X 个月没穿这件了"） | V1.3.0 |
| 清洗寿命预测 | 衣物护理价值延伸 | 已有清洗次数统计，结合材质/洗涤方式做寿命预估，接近上限时提醒 | V1.3.1 |

### 🔵 长期有想象空间

| 方向 | 说明 |
|------|------|
| 照片 AI 自动归类 | 拍照上传时用图像识别自动填充品类/颜色/材质，大幅降低录入门槛 |
| 胶囊衣橱（Capsule Wardrobe） | 按月份/旅行场景自动推荐 10-15 件衣物的精简衣橱方案 |
| 衣物购买决策辅助 | 基于已有衣物的颜色/品类分布，提示"你的衣橱里缺一件蓝色外套" |
| 社区穿搭分享 | 用户可分享搭配套装给好友，取用他人搭配灵感 |

---

### 8.1 天气联动穿搭 — 详细设计

#### 8.1.1 功能概述
在穿搭记录的基础上，自动获取用户所在城市的天气数据，辅助用户做出当天的穿衣决策。核心场景：

> 早上打开 App → 首页卡片显示"今日天气：15°C 小雨" → 系统推荐适合的衣物 → 一键记录今日穿搭

#### 8.1.2 技术方案

##### 天气数据获取

| 选项 | API | 免费额度 | 推荐度 |
|------|-----|----------|--------|
| 高德天气 API | `restapi.amap.com/v3/weather/weatherInfo` | 每日 30 万次 | ⭐⭐⭐（推荐） |
| OpenWeatherMap | `api.openweathermap.org/data/2.5/weather` | 每分钟 60 次 | ⭐⭐ |
| wttr.in | `wttr.in/{city}?format=j1` | 无限制 | ⭐⭐（非商业友好） |

推荐**高德天气 API** 方案：
- 免费额度充裕（30 万次/天），个人使用远用不完
- 返回实时天气 + 未来 4 天预报
- 需要用户授权获取位置（浏览器 Geolocation API）

```ts
// 示例：高德天气 API 调用
const AMAP_KEY = 'your_key'
const city = await getCityByGeo() // 通过经纬度反查城市
const res = await fetch(
  `https://restapi.amap.com/v3/weather/weatherInfo?city=${city}&key=${AMAP_KEY}&extensions=all`
)
const weather = {
  temperature: res.data.forecasts[0].casts[0].daytemp,  // "15"
  weather: res.data.forecasts[0].casts[0].dayweather,    // "小雨"
  wind: res.data.forecasts[0].casts[0].daywind,          // "东北风"
}
```

##### 数据模型扩展

在现有 `WashBatch` / `Clothes` 基础上，新增 `Outfit` 表：

```sql
CREATE TABLE outfits (
  id TEXT PRIMARY KEY,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,        -- 本套穿搭包含的衣物 ID 列表
  date TEXT NOT NULL,                              -- 穿搭日期
  weather JSONB DEFAULT '{}'::jsonb,               -- 当日天气快照：{"temp":"15","weather":"小雨","wind":"东北风"}
  scene TEXT DEFAULT '',                           -- 场景：上班/休闲/运动/正式
  image TEXT DEFAULT '',                           -- 穿搭拍照（可选）
  notes TEXT DEFAULT '',                           -- 备注
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
```

`weather` 字段设计为 JSONB 快照而非关联查询，原因：
- 天气是时间敏感数据，回溯历史时 API 已无法查到当日值
- 写入时一次性存好，读时不依赖外部 API

##### 搭配套装表（用于"一键穿搭"）

```sql
CREATE TABLE outfitSets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,                              -- 套装名称，如"通勤套装 A"
  "clothesIds" JSONB DEFAULT '[]'::jsonb,          -- 包含的衣物 ID 列表
  scene TEXT DEFAULT '',                           -- 适用场景
  "seasonTags" JSONB DEFAULT '[]'::jsonb,          -- 适用季节标签
  "minTemp" NUMERIC,                               -- 适用最低温度
  "maxTemp" NUMERIC,                               -- 适用最高温度
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);
```

#### 8.1.3 核心交互流程

```
用户打开 App
  │
  ├─ 首次使用：弹出位置授权 → 获取城市 → 显示当日天气
  │
  ├─ 首页天气卡片
  │   ├── 今日天气：图标 + 温度 + 天气现象
  │   ├── 今日穿搭快捷入口
  │   └── "今天穿什么？" 推荐按钮
  │
  ├─ 穿搭推荐逻辑
  │   ├── 根据温度筛选：minTemp ≤ 今日温度 ≤ maxTemp 的 outfitSet
  │   ├── 根据场景筛选：匹配当日场景的 outfitSet
  │   ├── 根据季节标签筛选：匹配当前季节的衣物
  │   └── 无匹配时：按品类规则兜底（<10°C 推荐外套、>25°C 推荐短袖等）
  │
  └─ 穿搭记录
      ├── 手动选择衣物 + 自动填入天气快照
      ├── 从推荐结果一键采纳
      └── 查看穿搭日历（日历视图 + 每日穿搭缩略）
```

#### 8.1.4 UI 设计要点

| 模块 | 位置 | 内容 |
|------|------|------|
| 天气卡片 | 首页顶部（统计卡片上方） | 城市 + 天气图标 + 温度 + 天气现象 + 更新时间 |
| 推荐按钮 | 天气卡片底部 | "基于天气推荐穿搭" → 跳转推荐结果页 |
| 推荐结果 | 新页面或弹窗 | 推荐列表 + 手动调整 + 一键记录 |
| 穿搭日历 | 底部新增 Tab 或首页入口 | 月度日历 + 每日小点标记有穿搭记录 |
| 穿搭详情 | 点击日历日期 | 当日穿搭衣物列表 + 天气快照 + 场景 + 照片 |

#### 8.1.5 数据流

```
用户授权位置
  → navigator.geolocation.getCurrentPosition()
  → 逆地理编码（高德 API）获取城市
  → 查询天气 API 获取实时+预报数据
  → 写入 Outfit 记录时：weather 字段直接存储天气快照
  → 推荐时：根据实时天气 + outfitSets 表做筛选
```

#### 8.1.6 边界情况处理

| 场景 | 处理方式 |
|------|----------|
| 用户拒绝位置授权 | 降级为手动选择城市（搜索框 + 常用城市列表），或使用 IP 定位 |
| 天气 API 不可用 | 天气卡片显示"天气获取失败"，穿搭记录不阻塞，天气字段留空 |
| 无推荐结果 | 显示"暂无匹配套装"，提供手动挑选入口 + 按品类规则兜底推荐 |
| 跨日穿搭记录 | 穿搭按日期绑定，不自动跟随天气变化；用户可手动修改日期 |
| 多设备同步 | Outfit 表存储在 Supabase，与衣物数据共享同一项目 |

#### 8.1.7 依赖与成本

| 依赖 | 成本 | 说明 |
|------|------|------|
| 高德地图 JS API（Web 端 Key） | 免费 | 地理编码/逆地理编码 |
| 高德天气 API | 免费（30 万次/天）| 个人使用绰绰有余 |
| 用户位置授权 | 无成本 | 浏览器 Geolocation API |
| 新增 Supabase 表 | 无额外成本 | 数据量极小（每日 1 条记录约 200B）|

---

### 📊 优先级矩阵

```
                    高价值
                      │
   天气联动穿搭 ─────┤────── 清洗寿命预测
   数据统计看板       │      断舍离报告
   图片迁移Storage    │
                      │
   ──────────────── 实施难度 ──────────────▶
                      │
   图片管理优化 ─────┤────── AI 自动归类
                      │      胶囊衣橱
                      │
                    低价值   (单个用户难以验证)
```

**推荐路径**：
1. ~~**V1.1**：数据统计看板 → 数据基础就绪~~ ✅ 已完成
2. ~~**V1.2**：天气联动穿搭（核心差异化）→ 天气卡片 + 穿搭推荐 + 穿搭日历~~ ✅ 已完成
3. ~~**V1.3**：断舍离报告 + 清洗寿命预测 → 智能提醒~~ ✅ 已完成
4. ~~**V1.4**：数据导入导出 + PWA → 数据管理~~ ✅ 已完成
5. **V2.0**：AI 归类的初步尝试 → 照片上传时做品类自动识别
