# 酒馆美化画布 v0.3

一个纯前端的 SillyTavern UI Theme 可视化编辑器。网页负责视觉编辑；最终主题导出为 SillyTavern 原生 UI Theme JSON。可继续编辑的画布工程使用独立的 `.taverncanvas.json` 格式。

## 当前功能

- 桌面端 / 手机端预览：基于官方 DOM 骨架和官方 CSS，不再使用手工绘制的聊天假界面。
- 23 个可编辑目标：真实顶部抽屉入口、角色 / 用户消息、头像、消息正文，以及底部输入选项、继续生成、代写和发送图标等。
- 组件可拖动、缩放、旋转，调整偏移、宽高、背景、文字、边框、圆角、透明度和层级。
- 每个组件对应 SillyTavern 实际 DOM 选择器；可在高级属性中调整选择器。
- URL 图片素材库：单张添加、批量添加、预览、复制 URL、重命名、删除。
- 支持在画布上点选位置放置图片；图片装饰可调整位置、尺寸、透明度、旋转、显隐和删除。
- 全局背景 URL、原生主题设置、撤销 / 重做、本地自动保存。
- 保存 / 打开独立画布工程，导入 SillyTavern UI Theme JSON，保留未知主题字段和原有 `custom_css`。
- 导出 SillyTavern 原生 UI Theme JSON，不混入画布工程元数据。

## 本地开发

需要 Node.js 20 或更新版本。项目没有第三方运行时依赖。

```bash
npm test
npm run build
```

`npm run build` 会先执行结构和 JavaScript 检查，再把静态网页输出到 `dist/`。

## 在线部署

推荐连接 Cloudflare Workers Builds（本项目已准备 `wrangler.jsonc`）：

- 选择现有 Worker：`tavern-theme-canvas`
- Settings → Builds → Connect，连接本仓库
- Build command：`npm run build`
- Deploy command：`npx wrangler@latest deploy`
- Production branch：`main`
- 静态资源目录由 `wrangler.jsonc` 指向 `dist/`

推送到主分支会触发正式部署；其他分支可以生成预览部署。详细步骤见 [DEPLOY.md](./DEPLOY.md)。

## 数据与隐私

- 不设置登录、不收集账户信息。
- 图片只保留外部 URL，不上传到本项目，也不由本项目托管。
- 素材、图层和工程数据默认保存在当前浏览器的 localStorage 中；跨设备请使用工程导出 / 导入。
- 酒馆主题 JSON 由用户在本地浏览器生成。
- 导入的 `custom_css` 仅作为文本保留，不会在编辑器网页内执行。

## 已知边界

- 中间界面是静态样例预览：使用 SillyTavern 1.19.1 官方 `public/index.html` 中的真实 DOM 结构，以及同一提交的官方样式文件；不会连接或读取用户正在运行的酒馆，也不执行酒馆后端脚本。
- 预览源码固定到 SillyTavern `release` 分支提交 `82b64a45c34facbc98ff4b9f33c067d3ccab6a17`（1.19.1）；目标酒馆版本、主题与扩展可能存在差异。
- 官方样式通过固定提交的 GitHub Raw 文件加载；访问官方样式需要浏览器能够访问 `raw.githubusercontent.com`。最终 JSON 仍需在目标 SillyTavern 版本中实测视觉效果。
- 图片 URL 的访问稳定性和防盗链策略由原图床决定。
- 图片能在网页中显示，不代表一定能被浏览器 Canvas 截图导出；当前版本不提供无 CORS 限制的 PNG 合成导出。


## 发布状态

当前源码版本：v0.3.1（2026-12-06）。已配置 Cloudflare Workers Builds：连接本仓库的 `main` 分支后，新的提交会触发构建与静态资源部署。


## 预览源码与许可

预览结构和样式参考 [SillyTavern](https://github.com/SillyTavern/SillyTavern) 官方仓库的 `release` 分支 1.19.1（提交 `82b64a45c34facbc98ff4b9f33c067d3ccab6a17`）。相关来源与 AGPL-3.0 许可见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。编辑器自身与静态预览夹具不包含 SillyTavern 的服务端或运行时逻辑。
