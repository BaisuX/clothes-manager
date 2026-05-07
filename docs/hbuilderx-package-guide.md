# HBuilderX 打包为 Android APK 指南

## 前提条件

- HBuilderX 标准版（下载：https://www.dcloud.io/hbuilderx.html）
- DCloud 开发者账号（注册：https://dev.dcloud.net.cn/）
- Node.js 已安装（用于构建前端项目）

---

## 第一步：构建前端项目

```bash
cd clothes-manager
npm run build
```

构建产物在 `dist/` 目录下。

---

## 第二步：创建 HBuilderX 5+App 项目

1. 打开 HBuilderX
2. 菜单 → 文件 → 新建 → 项目
3. 选择 **5+App**
4. 填写项目名称（如 `衣橱`），点击创建
5. 删除新项目根目录下的所有自动生成文件（index.html、css/、js/ 等）

---

## 第三步：复制构建产物

将 `clothes-manager/dist/` 目录下的 **所有文件** 复制到 HBuilderX 项目的根目录：

```
衣橱/
├── index.html          ← 从 dist/ 复制
├── registerSW.js       ← 从 dist/ 复制
├── assets/             ← 从 dist/ 复制
├── favicon.svg         ← 从 dist/ 复制
├── icons/              ← 从 dist/ 复制
├── manifest.json       ← 从 dist/ 复制
├── sw.js               ← 从 dist/ 复制
├── workbox-*.js        ← 从 dist/ 复制
└── manifest.json       ← HBuilderX 的 manifest，需单独配置（见下一步）
```

**注意**：不要用 `dist/` 里的 `manifest.json` 覆盖 HBuilderX 的 `manifest.json`。如果 HBuilderX 还没生成 manifest.json，先跳到第四步。

---

## 第四步：配置 manifest.json

在 HBuilderX 项目根目录，用 HBuilderX 可视化编辑器打开 `manifest.json`，或手动创建：

```json
{
  "name": "衣橱",
  "appid": "__UNI__XXXXXXX",
  "description": "个人衣物管理",
  "versionName": "1.4.0",
  "versionCode": "140",
  "launchPath": "index.html",
  "fullscreen": false,
  "statusbar": {
    "immersed": true
  },
  "plus": {
    "splashscreen": {
      "autoclose": true,
      "waiting": true
    },
    "popGesture": "close",
    "kernel": {
      "webview": "wksdk"
    },
    "distribute": {
      "android": {
        "targetSdkVersion": 30,
        "permissions": [
          "<uses-permission android:name=\"android.permission.INTERNET\"/>",
          "<uses-permission android:name=\"android.permission.ACCESS_NETWORK_STATE\"/>",
          "<uses-permission android:name=\"android.permission.ACCESS_WIFI_STATE\"/>"
        ]
      }
    }
  }
}
```

**获取 appid**：
1. 登录 https://dev.dcloud.net.cn/
2. 点击「创建应用」
3. 填写应用名称「衣橱」，选择「5+App」
4. 创建后获得 AppID（格式 `__UNI__XXXXXXX`）
5. 将上面的 `appid` 替换为实际值

---

## 第五步：云端打包

1. 在 HBuilderX 中打开项目
2. 菜单 → 发行 → 原生App-云打包
3. 配置：
   - **平台**：Android
   - **证书**：选择「使用公共测试证书」（仅测试用，无法上架应用市场）
   - **包名**：如 `com.baisu.clothesmanager`
   - 其他选项保持默认
4. 点击「打包」
5. 等待云端构建（约 1-3 分钟）
6. 打包完成后自动下载 APK

---

## 第六步：安装和首次配置

1. 将 APK 传输到 Android 手机
2. 安装时允许「未知来源」安装
3. 打开 App → 我的 → Supabase 配置
4. 输入你的 Supabase Project URL 和 Anon Key
5. 点击「保存并刷新」，页面自动重载后即可使用

**获取 Supabase 凭证**：
- 登录 https://supabase.com/dashboard
- 选择项目 → Settings → API
- 复制 Project URL 和 anon public key

---

## 常见问题

### 打包后白屏

检查 `index.html` 中的资源路径。Vite 默认使用绝对路径 `/`，HBuilderX WebView 可能需要相对路径。

**解决**：构建前修改 `vite.config.ts`，添加 `base: './'`：

```ts
export default defineConfig({
  base: './',
  // ... 其余配置
})
```

然后重新执行 `npm run build`，重新复制 `dist/` 文件到 HBuilderX 项目。

### 网络请求失败

确保 `manifest.json` 中已添加 `INTERNET` 权限（见第四步配置）。

### 修改 Supabase 配置后不生效

保存配置后 App 会自动刷新页面。如果没有，手动关闭 App 再重新打开。

### 上架应用市场

公共测试证书无法上架。需要：
1. 生成自己的 Android 签名证书（keytool）
2. 在云打包时选择「使用自有证书」
3. 参考 Google Play / 各应用市场的发布流程

---

## 更新 App

代码更新后，重新执行：
1. `npm run build`
2. 删除 HBuilderX 项目中旧的 assets/ 等文件
3. 重新复制 `dist/` 文件
4. 重新云打包
5. 分发新 APK
