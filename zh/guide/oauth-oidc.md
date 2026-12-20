---
description: "通过 OAuth 2.0 和 OpenID Connect 接入 Users.au 登录：Discovery、带 PKCE 的授权码、ID Token、UserInfo、PAR 和退出登录。"
---

# OAuth 2.0 与 OpenID Connect

从项目登录源地址读取 Discovery 文档，例如 `https://identity.example.com/.well-known/openid-configuration`。在整个流程中使用同一项目的签发方和端点。

| 用途 | 项目端点 |
| --- | --- |
| Discovery | `GET /.well-known/openid-configuration` |
| 签名公钥（JWKS） | `GET /.well-known/jwks.json` |
| 用户授权 | `GET /oauth/authorize` |
| 交换授权码、刷新 Token 或签发[服务端应用](server-user-management.md) Token | `POST /oauth/token` |
| UserInfo | `GET /api/user` |
| 推送授权请求（PAR） | `POST /oauth/par` |
| 发起带品牌信息的账户管理或退出流程 | `POST /oauth/context` |
| [退出](#sign-out) Users.au 登录 | `GET /logout` |

CLI、电视或其他不便打开浏览器的设备可使用[设备码登录](../integrations/device-code.md)。

各端点的请求和响应详情见 [API 参考](api-reference.md)。

## 授权码登录

1. 将浏览器跳转到授权端点，携带 `response_type=code`、Client ID、已登记的 `redirect_uri` 和所需的 scope，例如 `openid profile email`。每次生成绑定到会话的 `state` 和 S256 PKCE challenge。OIDC 客户端使用 `nonce` 时也应每次重新生成。
2. 回调时先验证并消费 `state`，再交换授权码。使用相同的回调地址和原来的 PKCE verifier。机密客户端在后端验证客户端凭据。
3. 授权码包含 `openid` scope，并且请求带有 `nonce` 或应用启用了 ID Token 时，Users.au 签发 RS256 签名的 ID Token。通过 OIDC 库使用签发方的 JWKS 验证签名，并检查签发方、受众、有效期以及发送过的 nonce。
4. 使用 Access Token 调用 UserInfo，请求头为 `Authorization: Bearer <access-token>`。使用资料前，将返回的 `sub` 与已验证的 ID Token 对照。通过 `(iss, sub)` 关联本地用户。

只请求应用使用的[声明和 scope](profiles-preferences.md)。日志中避免记录 Token、回调授权码和密钥。纯浏览器应用使用公开客户端、S256 PKCE 和获准的应用来源。由服务端接入时，可将 OAuth 凭据保存在后端，并单独为浏览器建立应用会话。

如果应用通过系统浏览器登录并接收本机回调，请参阅[桌面与 CLI 登录](../integrations/desktop-client.md)。

## 登记回调地址

在 **应用** 中打开 OAuth 应用，添加应用会用到的每个回调地址。网页、移动和桌面应用最多可登记 10 个不同的回调地址，例如分别为生产环境和预览环境登记一个。发起授权时将当前环境的回调地址作为 `redirect_uri`，交换授权码时继续使用同一个值。

授权时，回调地址须与某个已登记的地址完全一致。使用 `127.0.0.1` 或 `[::1]` 的 HTTP 回环地址时，端口可以变化。逐一登记所需路径，并保留应用实际发送的末尾斜杠。

## 推送授权与应用上下文 {#pushed-authorization-and-application-context}

启用 PAR 的机密授权码客户端可以由可信后端向 `/oauth/par` 提交请求，再使用返回的短时 `request_uri` 和 Client ID 将浏览器跳转到授权端点。继续检查一次性 state、使用 S256，并通过原回调地址交换授权码。使用 PAR 前，检查已有 OAuth 客户端的 PAR 开关。

支持此功能的接入方式可以提交应用名称、品牌素材以及首页、支持或退出返回地址。这些值应来自已验证的后端配置。每次打开托管账户管理或退出登录时，生成一个对应操作的新 `/oauth/context` 请求。上下文用于外观和导航，应用后端仍需检查成员资格和权限。

## 退出登录 {#sign-out}

Users.au 在浏览器里为项目保留自己的登录会话，与应用的会话相互独立。如果应用退出时只结束了自己的会话，下次点 **登录** 时 Users.au 的会话仍然有效，会直接带着同一个账户跳回应用，用户无法换账户登录。所有接入都需要同时结束这两个会话。

用户在应用里退出时：

1. 退出操作只接受带 CSRF 保护的 POST 请求。
2. 结束应用会话：注销用户、作废会话、重新生成 CSRF Token，并丢弃已保存的 Token。
3. 将浏览器跳转到项目的 `/logout`，并带上退出后要返回的页面：

   ```text
   https://identity.example.com/logout?continue=https%3A%2F%2Fapp.example.com%2F
   ```

   使用顶层页面跳转，例如重定向，不要用 `fetch` 或 iframe，因为请求需要带上浏览器里的 Users.au 会话。Users.au 结束会话后跳转到 `continue`。

`continue` 必须与以下地址之一完全一致（包括末尾的斜杠），Users.au 才会跳转过去：

- Users.au 源地址上的路径，例如 `/login`；
- 项目的默认网站地址、直接登录后的返回地址或退出登录后的返回地址；
- 项目中未撤销的 OAuth 客户端已登记的回调地址。

否则 Users.au 会跳转到项目的退出登录后返回地址；没有设置时显示登录页。Discovery 文档中没有 `end_session_endpoint`，请用签发方地址拼出退出地址。启用 PAR 的机密客户端可以用 `purpose=logout` 的 [`/oauth/context`](api-reference.md#context) 请求打开带品牌信息的退出流程，返回地址由其中的 `links.logout_url` 决定。

退出也可能从 Users.au 发起。用户在托管账户页面退出后，Users.au 会跳转到项目的 **退出登录后的返回地址**，默认是网站地址加 `/logout`。这个地址也要结束应用会话并显示已退出页面，但不能再把浏览器送回 Users.au 的 `/logout`，否则两边会来回跳转。

Laravel Client、Laravel Starter Kit、Frontend Client 和 Next.js Starter Kit 已经会退出 Users.au。使用 [Laravel Socialite](../integrations/socialite-provider.md) 或其他 OIDC 客户端时，需要自己加上这些步骤。

验证方法：登录、退出，再点 **登录**。Users.au 应显示登录页，而不是直接带着上一个账户返回。再用另一个账户登录，确认应用显示的是新账户。


## 服务端应用 {#server-applications}

管理用户而不是让用户登录的后端，使用 **服务端应用** 和 client credentials 授权。它的 Token 代表应用本身而不是某个人，用于 User Management API。详见[从服务器管理用户](server-user-management.md)。

## 排查流程

- **登录前**：检查项目域名、Client ID、允许的 scope 和完整回调地址。
- **回调时**：检查浏览器是否保留了原会话、state 和 PKCE 是否匹配、授权码是否只使用了一次。
- **验证 ID Token 时**：检查是否请求了 `openid`，以及签名公钥、受众和 nonce。
- **调用 UserInfo 时**：使用同一项目签发的 Access Token，并检查实际获准的 scope。
- **退出后**：如果点 **登录** 立刻带着上一个账户返回，说明应用只结束了自己的会话。请按[退出登录](#sign-out)将浏览器跳转到 `/logout`。
