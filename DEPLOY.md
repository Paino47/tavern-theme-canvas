# 发布到现有 Cloudflare Worker

本项目使用 Cloudflare Workers Static Assets。它是一个纯静态前端网页，不需要 API Worker 代码、数据库、图床或常驻服务器。

## 1. 使用已创建的 Worker

Cloudflare 控制台中已存在名为 `tavern-theme-canvas` 的 Worker。不要再新建一个同名 Pages 项目。

1. 打开 Workers & Pages。
2. 选择现有的 `tavern-theme-canvas` Worker。
3. 进入 **Settings → Builds**。
4. 选择 **Connect**，连接 GitHub。
5. 选择仓库 `Paino47/tavern-theme-canvas`。
6. Production branch 选择 `main`。
7. Root directory 保持仓库根目录（`/` 或留空）。
8. Build command：`npm run build`。
9. Deploy command：`npx wrangler@latest deploy`。
10. 保存并开始构建。

## 2. Wrangler 配置

仓库根目录的 `wrangler.jsonc` 已设置：
- Worker name：`tavern-theme-canvas`（必须与 Cloudflare 控制台中的 Worker 名称一致）。
- Static assets directory：`./dist`。
- SPA fallback：`single-page-application`。

构建过程先运行 `npm test`，再生成 `dist/`；Deploy command 使用 Wrangler 将静态文件发布到 Worker。

## 3. 部署完成后

Cloudflare 会提供 `workers.dev` 地址。打开该地址即可直接使用画布，不需要访客下载网页或登录。

后续推送到 `main` 会触发自动构建和部署。可以在 Worker Settings → Builds 中配置 Preview branches，让非生产分支生成预览版本。

## 4. 安全与费用边界

- 本项目不添加 API、数据库或图片存储。
- 外部图片只以 URL 形式引用。
- 用户访问、拖动素材、保存工程和生成酒馆 JSON 均在浏览器内完成。
- 不需要添加任何环境变量或 Secret。
- Workers Static Assets 负责缓存和分发静态网页。具体免费请求、资源和构建额度以 Cloudflare 当前计划为准。

## 5. 如果当前 Worker 已经有其他代码

确认该 Worker 就是本项目专用的 `tavern-theme-canvas`，再连接此仓库。部署会使用仓库的 Wrangler 配置与 `dist/` 静态资源更新这个 Worker。如果它原本承担其他业务，请不要覆盖，应该另外新建一个独立 Worker。
