# Supabase 使用文档

## 概述

本项目使用 [Supabase](https://supabase.com) 作为后端数据库，替代原有的 IndexedDB 浏览器本地存储。数据存储在 Supabase 托管的 PostgreSQL 数据库中，支持多设备共享。

---

## 1. 前置准备

### 1.1 注册与创建项目

1. 访问 [supabase.com](https://supabase.com)，注册账号（支持 GitHub/邮箱）
2. 点击 **New Project** 创建项目
3. 填写：
   - **Name**: 项目名称（如 `clothes-manager`）
   - **Database Password**: 设置数据库密码（妥善保管）
   - **Region**: 选择离你最近的区域（亚洲推荐 Tokyo 或 Singapore）
4. 等待 2-3 分钟，项目创建完毕

### 1.2 获取连接凭证

在项目 Dashboard，左侧菜单 **Settings → API**：

| 凭证 | 说明 |
|------|------|
| `Project URL` | 形如 `https://xxxxxxxxxxxx.supabase.co` |
| `anon public key` | 以 `eyJ...` 开头的长字符串 |

这两个值写入项目根目录的 `.env` 文件（已加入 `.gitignore`，不会被提交）：

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxx
```

---

## 2. 数据库结构

### 2.1 建表

在 Supabase Dashboard → **SQL Editor** 中执行以下 SQL：

```sql
CREATE TABLE clothes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  brand TEXT DEFAULT '',
  "purchaseDate" TEXT DEFAULT '',
  "purchasePrice" NUMERIC DEFAULT 0,
  "purchaseChannel" TEXT DEFAULT '',
  "purchaseSource" TEXT DEFAULT '',
  color TEXT DEFAULT '',
  size TEXT DEFAULT '',
  materials JSONB DEFAULT '[]'::jsonb,
  seasons JSONB DEFAULT '[]'::jsonb,
  thickness TEXT DEFAULT '',
  "storageLocation" TEXT DEFAULT '',
  "washRequirement" TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  "wearCount" INTEGER DEFAULT 0,
  "lastWornDate" TEXT DEFAULT '',
  "lastWashDate" TEXT DEFAULT '',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

CREATE TABLE "washBatches" (
  id TEXT PRIMARY KEY,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  "washDate" TEXT NOT NULL,
  "washMethod" TEXT NOT NULL,
  "waterTemperature" TEXT DEFAULT '',
  "usedFabricSoftener" BOOLEAN DEFAULT false,
  dried BOOLEAN DEFAULT false,
  duration INTEGER DEFAULT 0,
  notes TEXT DEFAULT '',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

CREATE TABLE dictionaries (
  id TEXT PRIMARY KEY,
  items JSONB DEFAULT '[]'::jsonb,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

ALTER TABLE clothes ENABLE ROW LEVEL SECURITY;
ALTER TABLE "washBatches" ENABLE ROW LEVEL SECURITY;
ALTER TABLE dictionaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_all_clothes" ON clothes FOR ALL USING (true);
CREATE POLICY "anon_all_washBatches" ON "washBatches" FOR ALL USING (true);
CREATE POLICY "anon_all_dictionaries" ON dictionaries FOR ALL USING (true);
```

### 2.1.2 穿搭模块建表（V1.2）

在 Supabase Dashboard → **SQL Editor** 中执行：

```sql
CREATE TABLE outfits (
  id TEXT PRIMARY KEY,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  date TEXT NOT NULL,
  weather JSONB DEFAULT NULL,
  scene TEXT DEFAULT '',
  image TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

CREATE TABLE "outfitSets" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  scene TEXT DEFAULT '',
  "seasonTags" JSONB DEFAULT '[]'::jsonb,
  "minTemp" NUMERIC,
  "maxTemp" NUMERIC,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE "outfitSets" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_all_outfits" ON outfits FOR ALL USING (true);
CREATE POLICY "anon_all_outfitSets" ON "outfitSets" FOR ALL USING (true);
```

### 2.1.3 生命周期模块字段（V1.3.1）

在 Supabase Dashboard → **SQL Editor** 中执行：

```sql
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "discardDate" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "discardReason" TEXT DEFAULT '';
ALTER TABLE clothes ADD COLUMN IF NOT EXISTS "resalePrice" NUMERIC DEFAULT 0;
```

### 2.2 表说明

#### clothes — 衣物表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `name` | TEXT NOT NULL | 衣物名称 |
| `images` | JSONB | 图片 URL 数组（Supabase Storage 公开链接），默认 `[]`，兼容旧版 base64 数据 |
| `category` | TEXT NOT NULL | 品类：上衣/裤子/裙子/外套/内衣/配饰/鞋/其他 |
| `brand` | TEXT | 品牌 |
| `purchaseDate` | TEXT | 购买日期 ISO 字符串 |
| `purchasePrice` | NUMERIC | 购买价格 |
| `purchaseChannel` | TEXT | 购买渠道 |
| `purchaseSource` | TEXT | 购买来源 |
| `color` | TEXT | 颜色 |
| `size` | TEXT | 尺码 |
| `materials` | JSONB | 材质数组，如 `["棉","涤纶"]` |
| `seasons` | JSONB | 季节数组，如 `["春","秋"]` |
| `thickness` | TEXT | 厚度：薄/适中/厚/加厚 |
| `storageLocation` | TEXT | 存放位置 |
| `washRequirement` | TEXT | 洗涤要求：水洗/干洗/手洗/不可水洗 |
| `notes` | TEXT | 备注 |
| `status` | TEXT | 状态：active/idle/discarded/donated |
| `wearCount` | INTEGER | 穿搭次数 |
| `lastWornDate` | TEXT | 最后穿搭日期 |
| `lastWashDate` | TEXT | 最后清洗日期 |
| `discardDate` | TEXT | 淘汰/转卖日期 |
| `discardReason` | TEXT | 淘汰原因：磨损/过时/不合身/不喜欢/其他 |
| `resalePrice` | NUMERIC | 转卖价格（0 表示未转卖） |
| `createdAt` | TEXT NOT NULL | 创建时间 ISO 字符串 |
| `updatedAt` | TEXT NOT NULL | 更新时间 ISO 字符串 |

#### dictionaries — 字典表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | 字典类型：categories/materials/colors/seasons/thicknessOptions/washRequirements/washMethods |
| `items` | JSONB | 字典值数组，如 `["上衣","裤子","裙子"]` |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

#### washBatches — 清洗批次表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `clothesIds` | JSONB | 本批次包含的衣物 ID 数组 |
| `washDate` | TEXT NOT NULL | 清洗日期 |
| `washMethod` | TEXT NOT NULL | 清洗方式：机洗/手洗/干洗 |
| `waterTemperature` | TEXT | 水温 |
| `usedFabricSoftener` | BOOLEAN | 是否使用柔顺剂 |
| `dried` | BOOLEAN | 是否烘干 |
| `duration` | INTEGER | 清洗时长（分钟） |
| `notes` | TEXT | 备注 |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

#### outfits — 穿搭记录表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `clothesIds` | JSONB | 本套穿搭包含的衣物 ID 数组 |
| `date` | TEXT NOT NULL | 穿搭日期 |
| `weather` | JSONB | 天气快照，如 `{"city":"北京","temperature":"15","weather":"小雨","wind":"东北风"}` |
| `scene` | TEXT | 场景：上班/休闲/运动/正式场合 |
| `image` | TEXT | 穿搭照片 URL（可选） |
| `notes` | TEXT | 备注 |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

#### outfitSets — 搭配套装表

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | TEXT PK | UUID 主键 |
| `name` | TEXT NOT NULL | 套装名称 |
| `clothesIds` | JSONB | 包含的衣物 ID 数组 |
| `scene` | TEXT | 适用场景 |
| `seasonTags` | JSONB | 适用季节标签数组 |
| `minTemp` | NUMERIC | 适用最低温度（°C） |
| `maxTemp` | NUMERIC | 适用最高温度（°C） |
| `createdAt` | TEXT NOT NULL | 创建时间 |
| `updatedAt` | TEXT NOT NULL | 更新时间 |

### 2.3 RLS 说明

当前使用 `FOR ALL USING (true)` 策略，允许匿名访问所有操作。仅供个人使用场景。如需多人协作或登录认证，后续可升级为 Supabase Auth + 用户级 RLS。

---

## 2.4 Supabase Storage（图片存储）

衣物图片从数据库 base64 存储迁移至 Supabase Storage 对象存储。

### Bucket 配置

在 Supabase Dashboard → **Storage** 中创建 Bucket：

| 配置项 | 值 |
|--------|-----|
| Bucket Name | `clothes-images` |
| Public | ✅ 启用（公开访问） |
| File Size Limit | 5MB |
| Allowed MIME Types | `image/jpeg, image/png, image/webp, image/gif` |

### Storage RLS 策略

在 SQL Editor 中执行以下 SQL，允许匿名用户上传和删除图片：

```sql
CREATE POLICY "anon_insert_clothes_images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'clothes-images');

CREATE POLICY "anon_delete_clothes_images"
ON storage.objects FOR DELETE
USING (bucket_id = 'clothes-images');
```

### 文件路径结构

```
clothes-images/
  ├── {clothesId}/
  │   ├── {timestamp}-1.webp
  │   ├── {timestamp}-2.webp
  │   └── ...
```

### 图片压缩策略

上传前自动压缩：
- 最大宽度：1200px（超过则等比缩小）
- 输出格式：WebP
- 质量：80%
- 单张压缩后约 50-150KB

### 向后兼容

`clothes.images` 列类型不变（`string[]`），内容从 base64 变为 Storage URL。显示层自动识别：
- `data:` 开头 → 旧版 base64，直接显示
- `http` 开头 → Storage URL，直接显示

### 容量估算

| 项目 | 数值 |
|------|------|
| Supabase Free Storage | 1GB |
| 单张压缩后 | ~100KB |
| 每件衣物最多 5 张 | ~500KB |
| 可存储衣物数 | ~2000 件 |

### 旧数据迁移

已有的 base64 图片可通过应用内迁移工具一键迁移：
1. 访问 `/migrate` 页面
2. 点击"开始迁移"
3. 系统自动扫描所有含 base64 图片的衣物，压缩后上传至 Storage，数据库中的旧数据替换为 Storage URL

迁移过程中旧 base64 图片和新 Storage URL 图片均可正常显示，不会影响使用。

---

## 3. 代码架构

### 3.1 文件对应

```
src/services/
├── supabase.ts          # Supabase 客户端初始化
├── db.ts                # 通用 CRUD 封装（getAll/getById/put/remove）
├── clothesService.ts    # 衣物业务逻辑
├── washService.ts       # 清洗批次业务逻辑
├── dictionaryService.ts # 字典数据 CRUD
└── imageService.ts      # 图片压缩 + Supabase Storage 上传/删除
```

### 3.2 客户端初始化

支持两种配置方式：环境变量（构建时）和运行时配置（App 内设置页）。

```ts
// src/services/supabase.ts
import { createClient } from '@supabase/supabase-js'

// 优先从 localStorage 读取（运行时配置），回退到环境变量
export function getSupabaseConfig(): { url: string; anonKey: string } {
  return {
    url: localStorage.getItem('supabase_url') || import.meta.env.VITE_SUPABASE_URL || '',
    anonKey: localStorage.getItem('supabase_anon_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  }
}

export function setSupabaseConfig(url: string, anonKey: string): void { ... }
export function clearSupabaseConfig(): void { ... }

const config = getSupabaseConfig()
export const supabase = createClient(config.url, config.anonKey)
```

**运行时配置**：在「我的 → Supabase 配置」页面可修改 URL 和 Key，保存后自动刷新生效。适用于 APK 打包后无法修改环境变量的场景。

### 3.3 通用 CRUD

```ts
// src/services/db.ts
import { supabase } from './supabase'

export async function getAll<T>(storeName: string): Promise<T[]> {
  const { data, error } = await supabase.from(storeName).select('*')
  if (error) throw error
  return (data as T[]) ?? []
}

export async function getById<T>(storeName: string, id: string): Promise<T | undefined> {
  const { data, error } = await supabase.from(storeName).select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as T | undefined
}

export async function put<T extends { id: string }>(storeName: string, item: T): Promise<void> {
  const { error } = await supabase.from(storeName).upsert(item)
  if (error) throw error
}

export async function remove(storeName: string, id: string): Promise<void> {
  const { error } = await supabase.from(storeName).delete().eq('id', id)
  if (error) throw error
}
```

### 3.4 数据流

```
用户操作 → Page 组件 → Custom Hook → Service 函数 → db.ts → Supabase Client → PostgreSQL
```

---

## 4. Supabase Dashboard 常用操作

### 4.1 查看数据

**Table Editor** 中可直观浏览、编辑、删除数据记录，支持筛选和排序。

### 4.2 执行 SQL

**SQL Editor** 中可直接执行任意 SQL 语句：

```sql
-- 查询所有衣物
SELECT * FROM clothes ORDER BY "createdAt" DESC;

-- 按品类统计
SELECT category, COUNT(*) as count FROM clothes GROUP BY category;

-- 查询某衣物近 3 次清洗记录
SELECT * FROM "washBatches"
WHERE "clothesIds" ?| array['衣物UUID']
ORDER BY "washDate" DESC LIMIT 3;
```

### 4.3 备份数据

Dashboard 左侧 **Database → Backups** 可创建手动备份，或启用自动备份（Pro 计划）。

### 4.4 监控用量

左侧 **Reports** 可查看数据库大小、API 请求次数、带宽使用等。

---

## 5. 费用说明

| 计划 | 价格 | 数据库 | API 请求 | 带宽 |
|------|------|--------|----------|------|
| Free | ¥0 | 500MB | 不限 | 5GB/月 |
| Pro | $25/月 | 8GB | 不限 | 250GB/月 |

个人衣物管理场景，**Free 计划完全够用**。500MB 数据库约可存储数千条衣物记录。

---

## 6. 常见问题

### Q: 换了设备/浏览器后能看到之前的数据吗？
可以。数据存储在 Supabase 云端，任何设备访问同一 Supabase 项目即可共享数据。

### Q: 数据安全吗？
当前使用匿名密钥（anon key），数据对所有知道 URL 的人可见。如需私有化，后续可接入 Supabase Auth 实现用户登录隔离。

### Q: 如何在新项目中使用同一 Supabase 实例？
复制 `.env` 中的两个环境变量到新项目的 `.env` 文件即可，无需重新建表。

### Q: 局域网手机访问 http://IP:3000 无法保存？
已在 `src/utils/id.ts` 中添加 UUID 生成兜底方案，兼容无 `crypto.randomUUID()` 的浏览器。

### Q: 如何从 IndexedDB 旧数据迁移？
可以写一个一次性脚本，从浏览器 IndexedDB 读取所有数据，通过 Supabase API 批量写入。或者手动重新录入。

### Q: HBuilderX 打包后如何配置 Supabase？
APK 打包后无法修改环境变量。打开 App → 我的 → Supabase 配置，输入 Project URL 和 Anon Key，保存后自动刷新即可。详见 [HBuilderX 打包指南](hbuilderx-package-guide.md)。
