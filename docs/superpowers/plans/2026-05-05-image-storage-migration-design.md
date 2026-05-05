# 图片迁移到 Supabase Storage — 设计文档

## 1. 背景与目标

当前所有衣物图片以 base64 data URL 字符串存储在 PostgreSQL 的 `clothes.images` JSONB 列中。

**问题：**
- base64 编码后体积增大约 33%，一张 1MB 照片约占用 1.33MB 数据库存储
- Supabase Free 计划数据库容量上限 500MB，多张图片会快速消耗配额
- 每次查询衣物列表时会拉取所有图片的 base64 字符串，浪费带宽
- PostgreSQL 不适合存储大二进制数据

**目标：**
- 将图片存储迁移至 Supabase Storage（对象存储）
- 数据库 `clothes.images` 列改为存储图片 URL 路径数组（而非 base64 字符串）
- 上传时自动压缩图片，控制单张图片大小
- 兼容已有数据：未迁移的 base64 图片仍可正常显示
- 零额外依赖，使用已有的 `@supabase/supabase-js` SDK（Storage API 已内置）

## 2. 当前图片流程分析

### 上传流程
```
<input type="file"> → handleImageUpload()
  → FileReader.readAsDataURL(file)
    → base64 data URL 字符串
      → form.images[]（最多 5 张）
```

### 存储流程
```
ClothesForm.handleSubmit()
  → clothesService.saveClothes(formData)
    → { ...formData, images: base64字符串数组 }
      → supabase.from('clothes').upsert(item)
        → PostgreSQL JSONB 列存储 base64 数组
```

### 显示流程
```
数据库读取 images: string[]（base64）
  → <img src={base64字符串}>
  → ClothesDetail: images[0] 主图 + images[1..] 缩略图
  → ClothCard: images[0] 列表缩略图
  → Home: images[0] 最近添加缩略图
```

### 涉及文件清单

| 文件 | 角色 | 关键行 |
|------|------|--------|
| `src/pages/ClothesForm/index.tsx` | 图片上传入口 | L83-99（handleImageUpload）、L101-103（removeImage）、L111（handleSubmit） |
| `src/pages/ClothesDetail/index.tsx` | 图片展示 | L52-65（主图+缩略图） |
| `src/components/ClothCard/index.tsx` | 列表缩略图 | L17-21 |
| `src/pages/Home/index.tsx` | 最近添加缩略图 | L111-115 |
| `src/services/clothesService.ts` | 保存逻辑 | L16-30（saveClothes） |
| `src/types/index.ts` | 类型定义 | L4（images: string[]） |

## 3. 技术方案

### 3.1 Supabase Storage 概述

Supabase Storage 是 S3 兼容的对象存储服务，SDK 已包含在 `@supabase/supabase-js` 中，无需额外安装依赖。

- Free 计划提供 1GB 存储空间
- 支持公开访问（Public Bucket）或签名 URL（Private Bucket）
- 支持文件夹路径组织（如 `clothes/{clothesId}/1.jpg`）

### 3.2 Storage Bucket 设计

创建一个 Public Bucket：`clothes-images`

**路径结构：**
```
clothes-images/
  ├── {clothesId}/
  │   ├── {timestamp}-1.jpg
  │   ├── {timestamp}-2.jpg
  │   └── ...
  └── temp/
      └── {timestamp}-{filename}     # 上传预览阶段的临时文件
```

使用 Public Bucket 是因为：个人衣物管理场景无需鉴权，公开 URL 可直接用于 `<img src>`，简化前端逻辑。

### 3.3 图片压缩策略

上传前在前端压缩图片，控制体积：
- **最大宽度**：1200px（超过则等比缩小）
- **输出格式**：WebP（优先）或 JPEG（兼容性兜底）
- **质量**：0.8（80%）
- **预期体积**：单张压缩后约 50-150KB（原始 1-3MB 的照片）

使用 Canvas API + `toBlob()` 实现，零外部依赖。

### 3.4 数据模型变更

**变更前：**
```ts
// clothes.images 存储 base64 data URL 数组
images: string[]  // ["data:image/jpeg;base64,/9j/4AAQ...", ...]
```

**变更后：**
```ts
// clothes.images 存储 Supabase Storage 公开 URL 数组
images: string[]  // ["https://xxx.supabase.co/storage/v1/object/public/clothes-images/xxx/1.jpg", ...]
```

字段类型不变（仍为 `string[]`），但内容从 base64 变为 URL。数据库 Schema 无需修改。

### 3.5 向后兼容策略

在显示层判断图片字符串类型：
- 以 `data:` 开头 → base64，直接用于 `<img src>`
- 以 `http` 开头 → Supabase Storage URL，直接用于 `<img src>`
- 其他 → 无效，显示占位图

这样已有的 base64 图片数据无需迁移即可正常显示。

### 3.6 图片删除策略

- 编辑衣物时删除图片 → 同时从 Storage 中删除对应文件
- 删除衣物时 → 清理该衣物在 Storage 中的所有图片
- 删除失败不影响主流程（Storage 文件可通过 Dashboard 手动清理）

## 4. 详细流程设计

### 4.1 新上传流程

```
用户选择图片文件
  → handleImageUpload()
    → 对每个文件调用 compressImage(file) 压缩
      → Canvas 缩放 + toBlob('image/webp', 0.8)
      → 返回压缩后的 Blob
    → 上传到 Supabase Storage
      → supabase.storage.from('clothes-images').upload(path, blob)
      → 获取公开 URL
      → supabase.storage.from('clothes-images').getPublicUrl(path)
    → 将公开 URL 加入 form.images[]
    → 显示预览（URL 直接用于 <img src>）
```

### 4.2 保存流程（基本不变）

```
ClothesForm.handleSubmit()
  → clothesService.saveClothes(formData)
    → { ...formData, images: url字符串数组 }
      → supabase.from('clothes').upsert(item)
```

images 字段仍然存入数据库，只是内容从 base64 变成了 URL。

### 4.3 编辑时删除图片

```
用户点击图片上的 ✕
  → removeImage(index)
    → 如果图片 URL 是 Storage URL：
      → 从 URL 中解析文件路径
      → supabase.storage.from('clothes-images').remove([path])
    → 从 form.images 中移除该条目
```

### 4.4 删除衣物时清理

```
deleteClothes(id)
  → 先获取衣物详情（拿到 images 数组）
  → 遍历 images，对每个 Storage URL 执行 remove
  → 再删除数据库记录
```

### 4.5 显示流程（不变）

```tsx
<img src={imageUrl} />
```

base64 和 URL 都可以直接用于 `<img src>`，前端代码无需区分。

## 5. 新增/修改文件清单

| 操作 | 文件 | 职责 |
|------|------|------|
| 新增 | `src/services/imageService.ts` | 图片压缩 + Storage 上传/删除 |
| 修改 | `src/pages/ClothesForm/index.tsx` | handleImageUpload 改为压缩+上传；removeImage 改为删 Storage |
| 修改 | `src/services/clothesService.ts` | deleteClothes 前清理 Storage 文件 |

无需修改的文件：
- `types/index.ts` — `images: string[]` 类型不变
- `ClothCard/index.tsx` — `<img src={url}>` 不变，URL 和 base64 都能直接用
- `ClothesDetail/index.tsx` — 同上
- `Home/index.tsx` — 同上
- `db.ts` — 不变，images 仍是字符串数组入库
- 数据库 Schema — 不变，`images` JSONB 列内容变了但结构不变

## 6. Supabase 配置步骤

### 6.1 创建 Storage Bucket

在 Supabase Dashboard → Storage 中创建 Bucket：
- Bucket Name: `clothes-images`
- Public: ✅ 启用（公开访问）
- File Size Limit: 5MB
- Allowed MIME Types: `image/jpeg, image/png, image/webp, image/gif`

### 6.2 Storage RLS 策略

Public Bucket 默认允许匿名读取。需要为匿名用户添加写入/删除权限：

```sql
CREATE POLICY "anon_insert_clothes_images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'clothes-images');

CREATE POLICY "anon_delete_clothes_images"
ON storage.objects FOR DELETE
USING (bucket_id = 'clothes-images');
```

## 7. 边界情况处理

| 场景 | 处理方式 |
|------|----------|
| 压缩失败（Canvas 不支持） | 降级使用原始文件直接上传，控制文件大小 5MB 上限 |
| Storage 上传失败 | 显示错误提示，不阻塞表单其他字段，用户可重试 |
| Storage 删除失败 | 打印 console.error，不影响数据库删除操作 |
| 旧 base64 图片 | 显示层自动识别 `data:` 前缀，正常显示无需迁移 |
| 图片 URL 失效（被手动删除） | 显示占位图（品类 emoji 兜底） |
| 多设备同时编辑 | Storage 文件按 clothesId 隔离，不会冲突 |
| 免费计划存储满 | Dashboard 提示，用户可手动清理不需要的图片 |

## 8. 存储容量估算

| 项目 | 数值 |
|------|------|
| Supabase Free Storage | 1GB |
| 单张压缩后 | ~100KB |
| 每件衣物最多 5 张 | ~500KB |
| 可存储衣物数 | ~2000 件（各 5 张图片） |

对于个人衣物管理场景，1GB 完全够用。

## 9. 实施依赖

无外部依赖。使用：
- `@supabase/supabase-js` 内置的 Storage API
- 浏览器原生 Canvas API + FileReader API

## 10. Supabase SQL（存储桶 + RLS 策略）

```sql
-- Storage Bucket 通过 Dashboard UI 创建，无需 SQL
-- 以下为 RLS 策略（在 SQL Editor 中执行）

CREATE POLICY "anon_insert_clothes_images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'clothes-images');

CREATE POLICY "anon_delete_clothes_images"
ON storage.objects FOR DELETE
USING (bucket_id = 'clothes-images');
```

---

> **请确认此设计文档后，我将开始实现。**
