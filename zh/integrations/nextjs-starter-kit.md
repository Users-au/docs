---
description: "通过 NextAuth 在服务端接入 Users.au 登录的 Next.js 模板，含访问控制和 Vercel 部署示例。"
---

# Next.js Starter Kit

![受登录保护的 Next.js 账户页面](/images/integrations/nextjs.svg)

使用 Next.js Starter Kit 与 NextAuth v4 在服务端完成登录。模板包含登录后控制台、仅允许选定 Users.au 账户访问的选项，以及 Vercel 部署示例。

## 试用在线演示

打开 [Starter 登录演示](https://usersau-nextjs-starter.vercel.app/auth/login?callbackUrl=%2Fdashboard)。选择 **Redirect sign-in**，在 Users.au 托管页面登录后进入控制台。体验 **Modal sign-in** 时，先编辑示例便笺，再打开弹层。在弹层内完成授权后，就能继续编辑原来的草稿。

弹层使用一个已经 Users.au 批准、允许从登记来源嵌入登录的 OAuth 应用。浏览器需要支持跨站框架的分区 Cookie。若你的直连 OAuth 客户端已获批准，在 Starter 的部署环境设置 `USERSAU_PAR_ENABLED=false` 和 `USERSAU_EMBEDDED_LOGIN_ENABLED=true`。两种方式都使用已登记的回调地址和 S256 PKCE，由服务端交换授权码。

### Safari 登录弹窗白屏

打开 Safari 的 Web Inspector，进入 **网络（Network）** 面板，然后重新打开弹窗。找到 iframe 发往 Users.au `/oauth/authorize` 的首次请求。如果返回 `403`，检查请求头 `Referer` 是否携带已登记的应用源地址，包括协议和非默认端口。Users.au 用这个请求头核对嵌入式登录是从哪个应用打开的。

如果缺少 `Referer`，先把 iframe 的 `referrerpolicy` 设为 `strict-origin`，并将 `src` 设为授权网址，再把 iframe 插入页面。如果父页面使用 `same-origin` 来源策略，而应用在插入 iframe 之后才修改 `src`，Safari 可能会省略这个请求头。重新打开弹窗，确认请求携带应用源地址，且登录表单正常显示。如果请求头已携带正确的源地址但仍返回 `403`，请核对已批准的应用源地址、OAuth 客户端和完整的回调地址。排查期间可以通过 **Redirect sign-in** 继续登录。 [iframe 来源策略](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/iframe#referrerpolicy)

## 配置 Starter Kit

```sh
git clone https://github.com/Users-au/nextjs-starter-kit.git
cd nextjs-starter-kit
nvm install
nvm use
npm ci
npm run setup
```

配置生成的 `.env.local`。将 `NEXTAUTH_URL` 设为**应用**的源地址，将 `USERSAU_HOST` 设为 **Users.au 项目**的源地址。在服务端环境中配置 OAuth Client ID 与 Client Secret。开发环境登记 `http://localhost:3000/auth/usersau/callback`。生产环境使用部署后应用的 HTTPS 源地址与相同的回调路径。

运行 `npm run dev` 并打开 `http://localhost:3000`。按预期访问规则测试获准和被拒绝的用户。检查模板对 OAuth 客户端 PAR 的要求。在生产环境启用偏好同步时，按模板说明配置共享 Redis REST 授权存储。存储 Token、OAuth Secret 和 NextAuth Secret 均应保存在服务端。

[配置和访问策略](https://github.com/Users-au/nextjs-starter-kit) · [Vercel 部署](https://github.com/Users-au/nextjs-starter-kit/blob/main/VERCEL_DEPLOYMENT.md) · [偏好同步](https://github.com/Users-au/nextjs-starter-kit/blob/main/docs/identity-preferences.md)
