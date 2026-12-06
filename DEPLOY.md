# 发布为在线网页（Cloudflare Pages + GitHub）

这是一个纯静态网页项目，不需要数据库、登录后端、Workers Functions、常驻服务器或 Railway 服务。

## 1. 连接 Cloudflare Pages

1. 登录 Cloudflare Dashboard，进入 **Workers & Pages**。
2. 选择 **Create application → Pages → Connect to Git**。
3. 连接 GitHub，并选择 `Paino47/tavern-theme-canvas`。
4. Framework preset 选择 **None**。
5. Build command 填写 `npm run build`。
6. Build output directory 填写 `dist`。
7. Production branch 选择 `main`。
8. 保存并部署。

构建时会先执行 `npm test`。检查器会读取 HTML、CSS 和拆分后的七个 JavaScript 文件，验证语法、17 个组件配置、CSS 生成与主题 JSON / 工程 JSON 分离；检查失败时不会发布构建产物。

部署完成后会获得 `https://项目名.pages.dev` 网址。访问者直接打开网址，不需要下载网页或登录。

## 2. 日常更新

- 本地修改源码后运行 `npm test` 或 `npm run build`。
- 推送到 `main` 会触发正式部署。
- 推送到其他分支会生成预览部署（请在 Cloudflare 项目设置中保留相应分支预览）。
- 检查预览网址后，再将修改合并到 `main`。

## 3. 账号与权限

Cloudflare Pages 的 Git 集成需要使用者自行登录 Cloudflare 并授权 GitHub。不要把 Cloudflare API Token、GitHub Personal Access Token 或账户密码写进源码或发送到聊天中。

## 4. 项目边界与计费

- Pages 只托管 `dist/` 下的静态资源。
- 图片只保留外部 URL，不向 Cloudflare 上传图片文件。
- 用户访问网页、拖动元素、粘贴 URL 和在本地生成酒馆 JSON，不会触发新的网站构建。
- 只有源码提交触发的部署构建才会消耗 Pages 构建额度；具体免费额度与限制以 Cloudflare 当期官方方案页面为准。

## 第一次部署的重要选择

第一次创建项目时，直接选择 **Connect to Git**，不要先用 Direct Upload 创建 Pages 项目。Direct Upload 与 Git 集成创建的项目类型不能直接互相切换。
