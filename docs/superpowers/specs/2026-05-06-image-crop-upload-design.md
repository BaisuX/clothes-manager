# 图片裁剪上传功能设计

## 概述

在衣物表单上传图片时，先进入裁剪界面，用户可自由矩形框选图片区域，确认后裁剪压缩上传。支持逐张裁剪、移动选区、调整选区大小、使用原图。

## 用户流程

```
选图 → 图片进入裁剪界面 → 框选/调整区域 → 确认裁剪 → 压缩上传
                                                 ↘ 使用原图 → 压缩上传
                                                 ↘ 取消 → 停止处理
```

- 每次处理一张图片，裁剪完自动处理下一张（如多选）
- 可随时取消，已裁剪上传的不受影响

## 组件设计

### ImageCrop 组件

**位置**：`src/components/ImageCrop/index.tsx` + `index.css`

**Props**：

| Prop | 类型 | 说明 |
|------|------|------|
| `imageSrc` | `string` | 图片的 ObjectURL |
| `onConfirm` | `(croppedBlob: Blob) => void` | 裁剪完成回调 |
| `onUseOriginal` | `() => void` | 使用原图 |
| `onCancel` | `() => void` | 取消 |

**Canvas 绘制**：

1. 图片等比缩放适配容器（max-width 430px）
2. 选区外绘制半透明黑色遮罩（rgba(0,0,0,0.5)）
3. 选区内显示原始图片（镂空效果）
4. 选区边框为白色虚线 + 四角拖拽手柄（白色小圆点 8×8px）

**交互**：

| 操作 | 行为 |
|------|------|
| 空白处拖拽 | 创建新选区 |
| 选区内拖拽 | 移动选区 |
| 拖拽角手柄 | 调整选区大小 |
| 最小选区 | 30×30px，防止误操作 |

- 全部使用 Pointer Events，同时兼容 mouse 和 touch
- 选区不超出图片边界

**坐标映射**：

Canvas 显示坐标与图片原始像素坐标通过缩放比换算：
- `scaleX = naturalWidth / displayWidth`
- `scaleY = naturalHeight / displayHeight`
- 裁剪时将显示坐标 × 缩放比得到原始坐标

### 底部操作栏

- 「确认裁剪」按钮（主色绿 #5B8C5A，需有选区才可点）
- 「使用原图」按钮（灰色文字链接）
- 顶部「✕ 取消」按钮

### 裁剪逻辑

确认裁剪时：
1. 根据缩放比将选区坐标映射到原图像素
2. 创建新 canvas，尺寸为选区的原始像素大小
3. `drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh)` 绘制裁剪区域
4. `canvas.toBlob()` 输出 Blob
5. 传给 `onConfirm` 回调

## imageService 变更

新增 `cropImage` 函数：

```ts
export async function cropImage(
  imageSrc: string,
  crop: { x: number; y: number; width: number; height: number },
  displayScale: { x: number; y: number }
): Promise<Blob>
```

- 接收图片 ObjectURL 和选区信息
- 映射到原图坐标后裁剪
- 输出 WebP Blob（复用 QUALITY = 0.8）

现有的 `compressImage` 保持不变，`uploadImage` 改为接收 Blob 而非 File：

```ts
export async function uploadBlob(blob: Blob, clothesId: string): Promise<string>
```

## ClothesForm 集成

修改 `handleImageUpload`：

1. 选取文件后，将第一个文件转为 ObjectURL
2. 设置 `cropState`：`{ file, objectUrl, remaining: [...restFiles] }`
3. 渲染 `<ImageCrop>` 弹窗
4. `onConfirm(blob)` → `uploadBlob(blob, clothesId)` → URL 加入 form.images → 处理下一张
5. `onUseOriginal()` → `compressImage(file)` → `uploadBlob` → 处理下一张
6. `onCancel()` → 清空 cropState，停止处理

新增状态：

```ts
const [cropState, setCropState] = useState<{
  file: File
  objectUrl: string
  remaining: File[]
} | null>(null)
```

条件渲染：

```tsx
{cropState && (
  <ImageCrop
    imageSrc={cropState.objectUrl}
    onConfirm={handleCropConfirm}
    onUseOriginal={handleCropUseOriginal}
    onCancel={handleCropCancel}
  />
)}
```

## 样式设计

- 全屏覆盖（position: fixed, z-index: 1000）
- 顶部取消栏 + 中间 canvas + 底部操作栏
- Canvas 居中，背景黑色
- 底部操作栏固定，与表单页按钮风格一致
- 遮罩区域半透明黑，选区镂空

## 文件变更清单

| 文件 | 变更 |
|------|------|
| `src/components/ImageCrop/index.tsx` | 新建 - 裁剪组件 |
| `src/components/ImageCrop/index.css` | 新建 - 裁剪样式 |
| `src/services/imageService.ts` | 新增 `cropImage`、`uploadBlob` |
| `src/pages/ClothesForm/index.tsx` | 集成裁剪流程 |
| `src/pages/ClothesForm/index.css` | 裁剪弹窗相关样式（如需） |

## 边界情况

- 图片极小（< 30px）：禁止裁剪，提示使用原图
- 选区拖到边界外：clamp 到图片范围内
- 连续快速点击确认：禁用按钮防重复提交
- 上传失败：保留裁剪状态，可重试
