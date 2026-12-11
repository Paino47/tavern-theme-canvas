# 酒馆美化画布 v0.3

一个纯前端的 SillyTavern UI Theme 可视化编辑器。网页负责视觉编辑；最终主题导出为 SillyTavern 原生 UI Theme JSON。可继续编辑的画布工程使用独立的 `.taverncanvas.json` 格式。

## 当前功能

- 桌面端 / 手机端酒馆模拟预览。
- 原生 AI 生成设置：Kobold 与 Chat Completion 预设、回复/上下文长度、Temperature、Top K、Top P、Min P、重复惩罚及对应数值输入；可分别选中调整。
- 原生 API 连接预览：AI Horde、KoboldAI、NovelAI 与 Chat Completion 的服务商选择、API Key/地址、模型选择和连接按钮。 各服务商表单以静态样例并列展示，不会连接外部 API 或保存密钥。
- 原生 Advanced Formatting 抽屉：Context Template、Story String、Instruct Mode、序列设置、System Prompt 与停止字符串等编辑区域。
- 原生 Backgrounds 管理器：背景适配、自动选择、文件夹、搜索/排序、批量操作、缩略图缩放、Global/Chat 列表与上传控件。
- 原生 User Settings 面板：主题预设、头像/聊天/媒体显示方式、十类主题颜色、聊天宽度、字体缩放和模糊强度设置。
- 原生 Extensions 面板：扩展管理/安装、32 个扩展设置容器，以及 Extras API 状态、自动连接、地址、密钥和连接控件。
- 原生角色创建/编辑与群聊管理浮层：角色头像、名称、描述、首条消息、标签、作者备注，以及群聊设置和成员管理。
- SillyTavern 原生 Persona 管理抽屉：Persona 创建、搜索、排序、头像列表、当前 Persona 编辑、描述注入位置、连接锁定与全局设置；主要区域可独立选中调整。
- 原生放大头像、用户 Persona 头像项、群组头像拼贴与行内头像模板预览；可选中并调整对应模板容器。
- 聊天消息内的原生图片、画廊切换、视频、音频播放器与文件附件预览；示例附件为静态演示，不加载真实媒体或执行播放、删除操作。
- 角色与用户消息正文均包含原生引用、无序/有序列表、代码块、行内代码、链接、表格与分隔线示例，可分别选中并调整样式；代码和链接仅作排版预览，不执行内容。
- 按真实 SillyTavern DOM 注册可编辑组件，覆盖顶部与侧栏入口、聊天区域、角色 / 用户消息、正文富文本、头像、媒体附件、输入栏和原生浮层。
- 组件可拖动、缩放、旋转，调整偏移、宽高、背景、文字、边框、圆角、透明度和层级。
- 每个组件对应独立酒馆 CSS 选择器；可在高级属性中调整选择器。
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

- 中间界面是可视化模拟预览，不会连接或读取用户正在运行的酒馆。
- DOM 选择器按常见 SillyTavern 前端结构设置；不同版本、主题与扩展可能改变 DOM 结构，用户可修改高级选择器。
- 最终 JSON 仍需在目标 SillyTavern 版本中实测视觉效果。
- 图片 URL 的访问稳定性和防盗链策略由原图床决定。
- 图片能在网页中显示，不代表一定能被浏览器 Canvas 截图导出；当前版本不提供无 CORS 限制的 PNG 合成导出。


## 发布状态

当前源码版本：v0.3.1（2026-12-06）。已配置 Cloudflare Workers Builds：连接本仓库的 `main` 分支后，新的提交会触发构建与静态资源部署。
