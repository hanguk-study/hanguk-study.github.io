# 韩语学习（手机 App 版）

从零基础到 TOPIK 6 的韩语课程与发音专项练习。这是一个 PWA，Android 和 iPhone 都可以从浏览器装到主屏幕，像 App 一样全屏打开，没有网络也能用。

## 装到手机

**Android（Chrome）**：打开网址 → 右上角 ⋮ → **添加到主屏幕** / **安装应用**。

**iPhone（Safari）**：用 Safari 打开网址 → 底部 **分享** 按钮 → **添加到主屏幕** → **添加**。

装好后建议在页面底部点一次 **下载发音供离线使用（约 17 MB）**，之后没网也能播放所有发音。

## 电脑桌面图标（Windows）

运行下面这条，会在桌面建立「韩语学习」图标，点开后用 Edge 的独立窗口打开（没有网址栏）：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\desktop-shortcut.ps1
```

图标文件在 `desktop/hanguk.ico`（`node scripts/make-ico.mjs` 可重新生成）。

## 进度和备份

- 学习进度、练习记录都只保存在这台手机上，不需要登录。
- 换手机或清除浏览器数据前，先在页面底部点 **导出备份**，在新手机上点 **导入备份**。
- iPhone 上，从主屏幕打开的 App 和 Safari 里打开的网页，进度是分开保存的。

## 开发

```powershell
npm install
npm run dev       # 本机开发
npm run build     # 打包到 dist/
npm run preview   # 预览打包结果（含离线功能）
npm run icons     # 重新生成主屏幕图标
npm run deploy    # 打包并发布到 GitHub Pages（gh-pages 分支）
```

网址：https://hanguk-study.github.io/

改完代码后：`git push` 保存源码，`npm run deploy` 更新手机上的 App。

## 结构

- `index.html` + `src/main-course.tsx`：课程主页（49 课、练习、进度）
- `pronunciation.html` + `src/main-pronunciation.tsx`：发音专项
- `src/sw.js`：Service Worker 模板（打包时写入版本号和缓存清单）
- `public/korean-audio/`：发音音频（Supertonic 2 合成）
