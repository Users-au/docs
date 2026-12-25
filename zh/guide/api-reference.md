---
description: "Users.au HTTP 端点参考：Discovery、JWKS、授权、Token、UserInfo、偏好、PAR、上下文、退出登录和 User Management API。"
---

# API 参考

Users.au 项目公开 HTTP 端点的参考。登录流程的叙述说明见 [OAuth 2.0 与 OpenID Connect](oauth-oidc.md)，声明和 scope 见[资料与界面偏好](profiles-preferences.md)。

每个项目都有自己的来源地址，例如 `https://identity.example.com`。下文路径均相对于该地址。请读取项目的 [Discovery 文档](#discovery)，不要硬编码 URL。

| 端点 | 方法 | 认证 | 用途 |
| --- | --- | --- | --- |
| [`/.well-known/openid-configuration`](#discovery) | GET | 无 | OIDC Discovery 文档 |
| [`/.well-known/jwks.json`](#jwks) | GET | 无 | ID Token 签名公钥 |
| [`/oauth/authorize`](#authorize) | GET | 用户会话（浏览器） | 发起授权 |
| [`/oauth/device/code`](../integrations/device-code.md) | POST | 设备码应用的 Client ID | 请求设备码和验证地址 |
| [`/oauth/token`](#token) | POST | 客户端凭据 | 交换授权码、刷新令牌或签发服务端应用令牌 |
| [`/api/management/v1/users`](#user-management) 及其子路径 | GET、PATCH、POST、DELETE | 服务端应用的 Bearer 令牌 | 列出、编辑、封禁、邀请和删除用户，让用户下线，查看登录记录 |
| [`/api/user`](#userinfo) | GET | Bearer Access Token | UserInfo |
| [`/api/interface-preferences`](#preferences) | GET、PATCH | Bearer Access Token | 语言、时区和主题 |
| [`/oauth/par`](#par) | POST | 客户端凭据（Basic） | 推送授权请求 |
| [`/oauth/context`](#context) | POST | 客户端凭据（Basic） | 带品牌信息的账户管理或退出导航 |
| [`/logout`](#logout) | GET | 用户会话（浏览器） | 结束 Users.au 会话 |

## 通用约定

- 使用 HTTPS。调用 API 时发送 `Accept: application/json`。
- Bearer 端点要求 `Authorization: Bearer <access-token>`。
- `/api/user`、`/api/interface-preferences`、`/oauth/par` 和 `/oauth/context` 的响应带有 `Cache-Control: no-store`，请勿缓存。
- 偏好、PAR 和 context 端点的错误体使用 `error` 字段，例如 `{"error": "invalid_request"}`。`/oauth/token` 返回标准 OAuth 2.0 错误对象。
- 不要在日志中记录 Token、授权码、客户端密钥或 Refresh Token。

## Discovery {#discovery}

```http
GET /.well-known/openid-configuration
```

无需认证。返回提供该文档的项目的签发方和端点 URL：

```json
{
  "issuer": "https://identity.example.com",
  "authorization_endpoint": "https://identity.example.com/oauth/authorize",
  "pushed_authorization_request_endpoint": "https://identity.example.com/oauth/par",
  "device_authorization_endpoint": "https://identity.example.com/oauth/device/code",
  "token_endpoint": "https://identity.example.com/oauth/token",
  "userinfo_endpoint": "https://identity.example.com/api/user",
  "jwks_uri": "https://identity.example.com/.well-known/jwks.json",
  "scopes_supported": ["openid", "profile", "email", "phone", "address", "preferences:read", "preferences:write", "roles"],
  "id_token_signing_alg_values_supported": ["RS256"],
  "token_endpoint_auth_methods_supported": ["client_secret_basic", "client_secret_post"],
  "code_challenge_methods_supported": ["S256"],
  "subject_types_supported": ["public"]
}
```

实际文档还列出支持的 response type（`code`）、response mode（`query`）、grant type（`authorization_code`、`refresh_token`、`client_credentials`）和 claim。不支持 implicit、hybrid 和设备授权流程。`issuer` 的值就是与 ID Token 中 `iss` 比对的完整字符串。

## 签名公钥（JWKS）{#jwks}

```http
GET /.well-known/jwks.json
```

无需认证。返回 `{"keys": [ ... ]}`，其中是签署 ID Token（RS256）的 RSA 公钥。每个 ID Token 的头部带有 `kid`，请选择相同 `kid` 的密钥。可短时间缓存密钥集，遇到未知 `kid` 时重新获取。

## 授权 {#authorize}

```http
GET /oauth/authorize
```

将用户浏览器跳转到此处。用户按需登录并确认授权后，浏览器返回你的 `redirect_uri`。

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `response_type` | 是 | `code`。 |
| `client_id` | 是 | 应用的 Client ID。 |
| `redirect_uri` | 是 | 必须与已登记的回调地址完全一致。 |
| `scope` | 是 | 以空格分隔。登录用 `openid profile email`。未提供 `scope` 时默认为 `openid`。 |
| `state` | 是 | 每次新生成、不可预测并绑定用户会话。回调时验证并消费。 |
| `code_challenge` | 公开客户端必填，其他建议使用 | PKCE challenge。 |
| `code_challenge_method` | 与 `code_challenge` 同时 | `S256`。使用[当前令牌安全设置](#token-lifetimes)的应用，发送 `plain` 或不发送方法时返回 `400 invalid_request`。 |
| `nonce` | 可选 | 会原样出现在 ID Token 的 `nonce` 中。 |

成功时浏览器被重定向到 `redirect_uri?code=...&state=...`。用户拒绝或 scope 未知时，浏览器会被重定向到你的 `redirect_uri`，并带有 `error`（例如 `invalid_scope`）、`error_description` 和 `state`。Client ID 未知或 `redirect_uri` 未登记时不会重定向，端点直接返回 `401` 和 `{"error": "invalid_client"}`。使用[推送授权](#par)的机密客户端只发送 `client_id` 和 `request_uri`，不再发送其他参数。

## Token {#token}

```http
POST /oauth/token
Content-Type: application/x-www-form-urlencoded
```

无需用户会话。使用 HTTP Basic（`client_secret_basic`）或表单字段 `client_id`、`client_secret`（`client_secret_post`）验证客户端。公开客户端只发送 `client_id`，并附带 `code_verifier`。

### 授权码

| 字段 | 说明 |
| --- | --- |
| `grant_type` | `authorization_code` |
| `code` | 回调中的授权码，只能使用一次。 |
| `redirect_uri` | 与发给 `/oauth/authorize` 的值相同。 |
| `code_verifier` | 原来的 PKCE verifier。 |

### 刷新 Token

| 字段 | 说明 |
| --- | --- |
| `grant_type` | `refresh_token` |
| `refresh_token` | 上一次响应中的 Refresh Token。 |
| `scope` | 可选。可以缩小范围，不能增加。 |

每个 Refresh Token 只能使用一次。刷新成功会返回新的 Access Token 和新的 Refresh Token，并使旧的失效：请保存新的 Refresh Token，丢弃旧的。请求原授权中没有的 scope 会返回 `invalid_scope`。刷新无法增加权限。修改应用请求的 scope 后，需重新发起授权以获得带新 scope 的授权。

### 客户端凭据授权

服务端应用使用 `grant_type=client_credentials` 和明确的 `scope` 获取访问令牌。配置步骤和请求示例见[用户管理](#user-management)。

### 错误

失败的请求返回 OAuth 2.0 错误对象，含 `error` 和 `error_description`，通常还有 `hint`。

| 状态码 | `error` | 原因 |
| --- | --- | --- |
| 400 | `invalid_grant` | 授权码已使用、已过期或已撤销，PKCE `code_verifier` 不匹配，或 Refresh Token 无效、已撤销或已使用过。 |
| 400 | `invalid_request` | 参数缺失或无效，包括 `redirect_uri` 与授权时使用的不一致。 |
| 400 | `invalid_scope` | 原授权或服务端应用没有所请求的权限。 |
| 400 | `unsupported_grant_type` | `grant_type` 未知。 |
| 401 | `invalid_client` | Client ID 或密钥错误。 |

### 响应

```json
{
  "token_type": "Bearer",
  "expires_in": 3600,
  "access_token": "eyJ0eXAiOi...",
  "refresh_token": "def50200...",
  "id_token": "eyJhbGciOi..."
}
```

### Token 有效期 {#token-lifetimes}

`expires_in` 的单位是秒。有效期取决于应用在 **应用** 中的 **Token security（令牌安全）** 设置：

| 设置 | Access Token | Refresh Token | PKCE |
| --- | --- | --- | --- |
| 当前（2026 年 11 月起创建的应用默认使用） | 1 小时（`3600`） | 30 天 | 仅 `S256` |
| 旧版（更早创建的应用） | 365 天（`31536000`） | 365 天 | `S256` 或 `plain` |

旧版应用会保持原有效期，直到管理员开启当前令牌安全设置；切换后签发的 Token（包括下一次刷新）使用新有效期。请从响应中读取 `expires_in`，不要硬编码有效期；资源端点返回 `401` 时，刷新 Token 或重新登录。切换应用前，请确认它在请求返回 `401` 时会刷新 Access Token。

获准的 scope 包含 `openid`，并且授权请求带有 `nonce`，或在 **应用** 中为该应用启用了 ID Token 时，才会返回 `id_token`。如果既没有 `nonce` 也没有启用该设置，响应中就没有 `id_token`，因此每次 OIDC 登录都应发送 `nonce`。对已启用 ID Token 的应用，用 Refresh Token 换取新 Token 时也会再次返回 ID Token。

### ID Token

使用 RS256 签名的 JWT，有效期最长一小时（Access Token 的有效期更短时随之缩短）。先用 [JWKS](#jwks) 验证签名，再检查 `iss`（Discovery 的 `issuer`）、`aud`（你的 Client ID）、`exp`，以及发送过的 `nonce`。

| Claim | 说明 |
| --- | --- |
| `iss`、`aud`、`sub`、`iat`、`exp` | 标准声明。`sub` 是稳定的用户标识。 |
| `nonce` | 请求带有 nonce 时返回。 |
| 资料声明 | 带 `profile` 时返回，见[声明](profiles-preferences.md)。 |
| `email`、`email_verified` | 带 `email` 时返回。 |

本地账号请使用 `(iss, sub)` 关联。不要用邮箱或姓名作为标识。

## UserInfo {#userinfo}

```http
GET /api/user
Authorization: Bearer <access-token>
```

返回已登录用户的声明，按 Access Token 的 scope 过滤：

```json
{
  "id": 42,
  "sub": "42",
  "name": "Alex Example",
  "picture": "https://identity.example.com/storage/profile-photos/alex.jpg",
  "locale": "en-AU",
  "zoneinfo": "Australia/Sydney",
  "updated_at": 1790000000,
  "email": "alex@example.com",
  "email_verified": true
}
```

| Scope | 增加的内容 |
| --- | --- |
| *（任意）* | `id` 和 `sub`。 |
| `profile` | `name`、`picture`、`locale`、`zoneinfo`、`updated_at`，以及项目收集时的 `given_name`、`family_name`、`middle_name`、`nickname`、`preferred_username`、`profile`、`website`、`gender`、`birthdate`。 |
| `email` | `email`、`email_verified`。 |
| `phone` | 收集时的 `phone_number`、`phone_number_verified`。 |
| `address` | 收集时的 `address` 对象（`formatted`、`street_address`、`locality`、`region`、`postal_code`、`country`）。 |
| `preferences:read` | `urn:usersau:preferences`，即[偏好快照](#preferences)。 |
| `roles` | `roles` 和 `permissions`，即用户的[角色](user-roles.md)。 |

`locale` 和 `zoneinfo` 只有在用户设置后才会出现。没有值或项目未收集的声明会被省略，不会返回 `null`。请使用字符串 `sub` 作为标识，`id` 仅为兼容而保留。使用资料前，务必将 `sub` 与已验证的 ID Token 对照。

| 状态码 | 含义 |
| --- | --- |
| 200 | 返回声明。 |
| 401 | `{"message": "Unauthenticated."}`：Access Token 缺失、无效、过期或已撤销。 |
| 403 | 用户已被封禁。 |

## 界面偏好 {#preferences}

读取和写入账号的语言、时区和主题。读取需要 `preferences:read`，写入需要 `preferences:write`。

### 快照

```json
{
  "sub": "42",
  "locale": "en-AU",
  "timezone": "Australia/Sydney",
  "theme": "system",
  "version": 3
}
```

未设置时 `locale` 和 `timezone` 为 `null`。`theme` 为 `light`、`dark` 或 `system`。偏好变化时 `version` 随之变化。

### 读取

```http
GET /api/interface-preferences
Authorization: Bearer <access-token>
```

限速：每分钟 60 次请求。返回快照。Token 缺少 `preferences:read` 或用户被封禁时返回 403。

### 更新

```http
PATCH /api/interface-preferences
Authorization: Bearer <access-token>
Content-Type: application/json

{"expected_version": 3, "theme": "dark", "timezone": "Australia/Melbourne"}
```

| 字段 | 说明 |
| --- | --- |
| `expected_version` | 必填。最近一次快照中的 `version`。 |
| `locale` | 可选。BCP 47 标签，如 `en-AU` 或 `zh-CN`，最长 35 个字符。 |
| `timezone` | 可选。IANA 时区，如 `Australia/Sydney`。 |
| `theme` | 可选。`light`、`dark` 或 `system`。 |

只发送要修改的字段。返回新的快照。该请求不需要 CSRF token。

| 状态码 | 含义 |
| --- | --- |
| 200 | 已更新。 |
| 403 | 缺少 `preferences:write`，或用户被封禁。 |
| 409 | 版本已过期。响应体为 `{"error": "preferences_conflict", "preferences": { ...当前快照 }}`。请与当前快照合并后，用其 `version` 重试。 |
| 422 | 字段校验失败，或缺少 `expected_version`。响应体为 `{"message": "...", "errors": {"<字段>": ["..."]}}`。 |

## 推送授权请求（PAR）{#par}

机密客户端可以由可信后端提交授权请求，只把一个短时引用交给浏览器。适用于在 **应用** 中启用了 **Pushed Authorization Requests (PAR)** 开关的机密授权码客户端。

```http
POST /oauth/par
Authorization: Basic base64(client_id:client_secret)
Content-Type: application/x-www-form-urlencoded
```

| 字段 | 说明 |
| --- | --- |
| `client_id` | 必须与已认证的客户端一致。 |
| `response_type` | `code`。 |
| `scope` | 以空格分隔，取自支持的 scope。 |
| `redirect_uri` | HTTPS URL，最长 2048 个字符。仅 `localhost` 开发主机允许 HTTP。 |
| `state` | 20 到 512 个字符。 |
| `code_challenge` | S256 challenge，43 个 URL 安全的 base64 字符。 |
| `code_challenge_method` | `S256`。 |
| `context` | JSON 字符串，见 [context 对象](#context-object)。 |

请求中带有 `request_uri` 会被拒绝。成功时：

```http
HTTP/1.1 201 Created
```

```json
{
  "request_uri": "urn:ietf:params:oauth:request_uri:...",
  "expires_in": 300
}
```

在 300 秒内把浏览器跳转到 `/oauth/authorize?client_id=<client-id>&request_uri=<request_uri>`。该引用只能使用一次。服务端会用已推送的参数继续授权，并忽略浏览器地址中额外添加的参数。然后在 [`/oauth/token`](#token) 使用原来的 `redirect_uri` 和 PKCE verifier 交换授权码。

| 状态码 | 含义 |
| --- | --- |
| 201 | 已创建。 |
| 400 | `{"error": "invalid_request"}`：字段校验失败、scope 未知、URL 不被允许，或带了 `request_uri`。 |
| 401 | `{"error": "invalid_client"}`：缺少或错误的凭据、公开或已撤销的客户端、未启用 PAR 的客户端，或 `client_id` 与已认证的客户端不一致。 |
| 429 | 超过限速：默认每个 IP 地址每分钟 600 次请求。 |

### context 对象 {#context-object}

`context` 是只允许下列键的 JSON 文档，未知键会被拒绝。

```json
{
  "context_id": "workspace-42",
  "branding": {
    "name": "Workspace name",
    "logo_url": "https://cdn.example.com/logo.png",
    "logo_dark_url": "https://cdn.example.com/logo-dark.png",
    "favicon_url": "https://cdn.example.com/favicon.png",
    "theme_color": "#123456"
  },
  "links": {
    "home_url": "https://app.example.com/",
    "support_url": "https://app.example.com/help",
    "logout_url": "https://app.example.com/signed-out"
  }
}
```

| 字段 | 必填 | 规则 |
| --- | --- | --- |
| `context_id` | 是 | 你为站点、工作区或组织定义的稳定标识，最长 255 个字符。仅作标记，不授予任何权限。 |
| `branding.name` | 是 | 最长 255 个字符。 |
| `branding.logo_url`、`logo_dark_url`、`favicon_url` | 否 | HTTPS URL。Users.au 不会抓取这些地址。 |
| `branding.theme_color` | 否 | `#RRGGBB`。 |
| `links.home_url` | 是 | HTTPS URL。Logo 和账户页返回操作的目标地址。 |
| `links.logout_url` | 否 | 退出登录后使用的 HTTPS URL。 |
| `links.support_url` | 否 | HTTPS URL。 |

请在后端根据可信配置构造 context，不要让浏览器或终端用户决定其中的值。Users.au 只将它用于外观和导航，成员资格和权限仍由你的应用检查。

## 应用上下文 {#context}

用你的品牌信息打开托管的账户管理或退出登录页面，不会发起 OAuth 登录。

```http
POST /oauth/context
Authorization: Basic base64(client_id:client_secret)
Content-Type: application/x-www-form-urlencoded
```

| 字段 | 说明 |
| --- | --- |
| `client_id` | 必须与已认证的客户端一致。 |
| `purpose` | `account` 或 `logout`。 |
| `context` | JSON 字符串，与上面相同的 [context 对象](#context-object)。 |

认证方式、客户端策略、响应（`201`，含 `request_uri` 和 `expires_in: 300`）和错误（`purpose` 或 context 无效时 `400`，`invalid_client` 时 `401`）都与 [`/oauth/par`](#par) 相同。随后将浏览器跳转到：

- `purpose=account`：`/account?client_id=<client-id>&request_uri=<request_uri>`。
- `purpose=logout`：`/logout?client_id=<client-id>&request_uri=<request_uri>`。

该引用只能使用一次，并且只适用于对应的用途，不能用于 `/oauth/authorize`。访客会先被要求登录，再回到账户页面。每次打开账户管理或退出登录都应新建一个 context。带品牌信息的上下文保持一小时有效。

## 退出登录 {#logout}

```http
GET /logout?continue=<return-url>
```

结束该浏览器中的 Users.au 会话，然后跳转。应用先结束自己的会话，再以顶层页面跳转打开此地址。完整流程见[退出登录](oauth-oidc.md#sign-out)。

| 参数 | 说明 |
| --- | --- |
| `continue` | 可选，退出后返回的页面。只有与项目源地址上的路径、项目的返回地址之一，或未撤销 OAuth 客户端已登记的回调地址完全一致时才会跳转。 |
| `client_id`、`request_uri` | 用于通过 [`/oauth/context`](#context) 创建的带品牌信息的退出流程。 |

`continue` 不符合要求或未提供时，Users.au 跳转到项目的退出登录后返回地址；没有设置时显示登录页。Discovery 文档中不列出此端点。

## 用户管理 {#user-management}

通过服务端调用用户管理 API，维护同一个 Users.au 项目下的终端用户。项目所有者（Project Owner）可以打开 **应用**，创建 **服务端应用**，并在配置时复制客户端 ID 和密钥。然后打开该应用，在 **用户管理权限** 中逐项开启需要的权限。新建应用默认没有任何用户管理权限。请将密钥和访问令牌保存在服务器上。

向项目的 `/oauth/token` 发送表单编码的请求，在 `scope` 中用空格分隔所需权限。

```sh
curl --fail-with-body "$USERSAU_ORIGIN/oauth/token" \
  --user "$USERSAU_CLIENT_ID:$USERSAU_CLIENT_SECRET" \
  --data 'grant_type=client_credentials' \
  --data-urlencode 'scope=users:read users:invite'
```

响应包含 `access_token`、`token_type`（`Bearer`）和 `expires_in`（秒）。令牌过期后用同一授权方式申请新令牌。申请未获授权的权限会返回 `400 invalid_scope`。更改应用权限或重置密钥会撤销该应用已有的访问令牌。申请令牌和调用 API 时都使用同一个项目地址。

| 方法与路径 | 所需权限 | 成功响应 |
| --- | --- | --- |
| `GET /api/management/v1/users` | `users:read` | `200`，返回一页用户 |
| `GET /api/management/v1/users/{id}` | `users:read` | `200`，在 `data` 中返回单个用户 |
| `PATCH /api/management/v1/users/{id}` | `users:write` | `204` |
| `POST /api/management/v1/users/{id}/block` | `users:block` | `204` |
| `POST /api/management/v1/users/{id}/unblock` | `users:block` | `204` |
| `POST /api/management/v1/users` | `users:invite` | `201`，返回用户 ID 和邀请状态 |
| `POST /api/management/v1/users/{id}/invitations` | `users:invite` | `200`，返回邀请状态 |
| `GET /api/management/v1/users/{id}/sign-ins` | `users:read` | `200`，返回一页登录记录 |
| `DELETE /api/management/v1/users/{id}/sessions` | `users:block` | `204` |
| `DELETE /api/management/v1/users/{id}` | `users:delete` | `204` |
| `GET /api/management/v1/roles` | `users:read` | `200`，`data` 里是项目的角色 |
| `PUT /api/management/v1/users/{id}/roles` | `users:roles` | `204` |

### SDK 和 Starter Kit {#management-sdks}

用 `npm install @users-au/client` 安装 Node.js SDK（2.3 或更高版本），或用 `composer require users-au/laravel-client` 安装 Laravel SDK（3.3 或更高版本）。角色相关的方法需要 2.4 和 3.4。

Node.js 可以从 `@users-au/client/server` 导入 `UserManagementClient`，Laravel 可以从服务容器解析同名客户端。两种客户端都按操作申请并复用所需权限的令牌。按 starter 指南设置私有的管理应用凭据，并在调用 API 前检查操作人员在你的应用中的权限。

| Node.js | Laravel | API 调用 |
| --- | --- | --- |
| `listUsers(options)` | `listUsers($options)` | `GET /api/management/v1/users` |
| `getUser(id)` | `getUser($id)` | `GET /api/management/v1/users/{id}` |
| `listSignIns(id, options)` | `listSignIns($id, $options)` | `GET /api/management/v1/users/{id}/sign-ins` |
| `updateUser(id, changes)` | `updateUser($id, $changes)` | `PATCH /api/management/v1/users/{id}` |
| `blockUser(id)`、`unblockUser(id)` | `blockUser($id)`、`unblockUser($id)` | `POST /api/management/v1/users/{id}/block`、`/unblock` |
| `signOutUser(id)` | `signOutUser($id)` | `DELETE /api/management/v1/users/{id}/sessions` |
| `inviteUser(input)` | `inviteUser($input)` | `POST /api/management/v1/users` |
| `resendInvitation(id)` | `resendInvitation($id)` | `POST /api/management/v1/users/{id}/invitations` |
| `deleteUser(id)` | `deleteUser($id)` | `DELETE /api/management/v1/users/{id}` |
| `listRoles()` | `listRoles()` | `GET /api/management/v1/roles` |
| `setUserRoles(id, roles)` | `setUserRoles($id, $roles)` | `PUT /api/management/v1/users/{id}/roles` |

每个方法所需的权限与上表中对应 API 调用的权限相同。调用失败时抛出 `UserManagementError`（Node.js）或 `UserManagementException`（Laravel），包含 HTTP 状态码，以及可用时的错误码、`Retry-After` 和邀请状态。

- [Node.js SDK](https://github.com/Users-au/frontend-client#user-management-api-on-nodejs)和 [Next.js starter](https://github.com/Users-au/nextjs-starter-kit#manage-usersau-users-from-your-server)。
- [Laravel SDK](https://github.com/Users-au/laravel-client#user-management-api)和 [Laravel starter](https://github.com/Users-au/laravel-starter-kit#manage-usersau-users-from-laravel)。

### 列出和编辑用户

```sh
curl --fail-with-body "$USERSAU_ORIGIN/api/management/v1/users?limit=50&status=active" \
  --header "Authorization: Bearer $USERSAU_ACCESS_TOKEN" \
  --header 'Accept: application/json'
```

列表响应包含 `data` 和 `next_cursor`。要取下一页，请在保持筛选条件一致的情况下，将返回的游标作为 `cursor` 参数发送。最后一页的 `next_cursor` 为 `null`。列表按用户 ID 升序排列。

| 查询参数 | 用法 |
| --- | --- |
| `limit` | 每页 1 到 100 条，默认为 50。 |
| `search` | 按姓名或邮箱搜索，或传入完整的用户 ID。 |
| `status` | `active`（未封禁）、`blocked`（已封禁）、`verified`（邮箱已验证）或 `unverified`（邮箱未验证）。省略时包含所有状态。 |
| `role` | [角色](user-roles.md)的标识，只列出拥有它的用户。 |
| `cursor` | 原样传入上一页响应中的 `next_cursor`。 |

例如，`GET /api/management/v1/users/42` 返回：

```json
{
  "data": {
    "id": "42",
    "name": "Sam Lee",
    "email": "sam@example.com",
    "email_verified": true,
    "blocked_at": null,
    "created_at": "2026-12-18T00:00:00+00:00",
    "roles": ["member"]
  }
}
```

字符串 `id` 与该用户在同一项目中的 OIDC `sub` 一致。编辑时提交 JSON，只传需要更改的字段。可以修改 `name` 和 `email`，更改邮箱会清除邮箱验证状态。要编辑可选资料，请将[资料与界面偏好](profiles-preferences.md)中的字段名放入 `profile` 对象。每个提交的字段都需要在项目设置里允许管理员编辑。

封禁会阻止该用户登录整个项目，并撤销其 Users.au 会话和令牌。客户应用自己保存的会话需要由该应用处理。解封后，用户可以重新登录。

### 角色

`GET /api/management/v1/roles` 列出项目的[角色](user-roles.md)，每个角色有 `key`、`name`、`description` 和 `permissions`。角色由管理员在项目后台添加和修改。

修改用户的角色时，把用户应有的全部角色发送到 `PUT /api/management/v1/users/{id}/roles`。空列表表示移除所有角色。

```json
{"roles": ["instructor", "member"]}
```

标识不存在时返回 `422`，不做任何修改。之后签发的令牌会带上新的角色。

### 创建并邀请用户

向 `POST /api/management/v1/users` 提交包含 `name` 和 `email` 的 JSON。Users.au 会创建邮箱未验证的账号，并按项目登录设置发送首次登录邀请。如果项目要求密码，且邀请流程无法让用户自己设置密码，请提交 `password` 和 `password_confirmation`，或在邀请前调整项目登录设置。

```json
{"id":"42","invitation_status":"invitation_sent"}
```

`201` 表示账号已创建。请查看 `invitation_status` 确认发送结果。发送失败时，保留返回的 ID，通过 `POST /api/management/v1/users/{id}/invitations` 重发。用同一邮箱再次创建账号会返回 `422`。邀请发送有频率限制。

| 状态 | 含义 |
| --- | --- |
| `invitation_sent` | 邮件服务已接收邀请。 |
| `invitation_blocked` | 账号已封禁。重发返回 `409`。 |
| `invitation_throttled` | 近期已尝试发送邀请。重发返回 `429`。 |
| `invitation_failed` | Users.au 未能发送邀请。重发返回 `502`。 |

### 让用户下线或删除用户

`DELETE /api/management/v1/users/{id}/sessions` 让用户在所有浏览器和应用中下线：结束其 Users.au 会话，并撤销其访问令牌、刷新令牌和授权码。账户保持可用，用户可以马上重新登录。适合在 Users.au 之外改了密码或邮箱、或设备丢失后使用。如果要阻止用户再次登录，请改用封禁。

`DELETE /api/management/v1/users/{id}` 永久删除账户。Users.au 会先让用户在所有地方下线，再删除账户及其通行密钥、关联的社交账户和记住的设备。此操作无法撤销。删除用户不会减少当月活跃用户数，其登录记录会保留到一年后自动删除。之后同一邮箱可以用来创建新账户。两个接口成功时返回 `204`，用户不存在时返回 `404`。你自己应用保存的会话不受影响。

### 登录记录

```sh
curl --fail-with-body "$USERSAU_ORIGIN/api/management/v1/users/42/sign-ins?limit=20" \
  --header "Authorization: Bearer $USERSAU_ACCESS_TOKEN" \
  --header 'Accept: application/json'
```

返回该用户成功的登录和失败的登录尝试，最新的在前，与管理员在 **登录记录** 中看到的事件相同。分页方式与用户列表一致：`limit` 为 1 到 100（默认 50），`cursor` 填上一页返回的 `next_cursor`。记录保留一年。

```json
{
  "data": [
    {
      "id": "1840",
      "occurred_at": "2026-12-19T01:12:09+00:00",
      "status": "success",
      "method": "passkey",
      "oauth_provider": null,
      "event": "passkey_login_success",
      "ip_address": "203.0.113.9",
      "user_agent": "Mozilla/5.0 ...",
      "city": "Sydney",
      "country": "Australia",
      "suspicious": false
    }
  ],
  "next_cursor": null
}
```

| 字段 | 含义 |
| --- | --- |
| `status` | `success`、`failed` 或 `blocked`。 |
| `method` | `password`、`passwordless`（邮箱验证码）、`oauth`（社交登录，见 `oauth_provider`）、`passkey`、`2fa` 或 `impersonation`（管理员以该用户身份登录）。 |
| `event` | 记录的步骤，例如 `login_success`、`login_failed`、`code_failed`、`2fa_failed` 或 `rate_limited`。 |
| `city`、`country` | 根据 IP 地址估算的位置，未知时为 `null`。 |
| `suspicious` | Users.au 标记为可疑时为 `true`。 |

### 操作日志 {#management-activity}

Users.au 会记录每一次用户管理 API 调用：调用的应用、操作、涉及的用户和调用方 IP。管理员可以在 **登录记录** 页面的 **用户管理 API** 部分看到这些调用。记录中保留用户的邮箱，删除用户后仍能辨认。记录保留一年后删除。

### 管理 API 错误

缺少令牌、令牌过期或被撤销、令牌属于其他应用类型时返回 `401`。令牌缺少该端点所需权限时返回 `403 insufficient_scope`。用户 ID 在当前项目中不存在时返回 `404`。字段验证失败时返回 `422`，`errors` 包含字段错误。超出接口频率限制时返回 `429`。管理 API 的响应带有 `Cache-Control: no-store`。

## 常见错误

| 现象 | 可能原因 |
| --- | --- |
| `/oauth/token` 或 `/oauth/par` 返回 `invalid_client` | Client ID 或密钥错误，或客户端类型不能使用该端点。 |
| `/oauth/token` 返回 `invalid_grant` | 授权码已使用或过期、`code_verifier` 不匹配，或 Refresh Token 已使用过。 |
| `/oauth/authorize` 返回 `400 invalid_request` | 应用使用当前令牌安全设置，而请求发送了 `plain` PKCE 或没有 `code_challenge_method`。请使用 `S256`。 |
| `/oauth/token` 返回 `invalid_request` | `redirect_uri` 与授权时使用的不一致，或缺少参数。 |
| `invalid_scope` | 请求了 Users.au 不支持的 scope，或刷新时增加了 scope。 |
| 响应中没有 `id_token` | 没有发送 `nonce`，且该应用未启用 ID Token。 |
| `/api/user` 返回 401 | Access Token 缺失、过期或已撤销。请刷新 Token 或重新登录。 |
| 偏好接口返回 403 | 缺少 `preferences:read` 或 `preferences:write`，需重新发起授权。 |
| 偏好接口返回 409 | 其他客户端先修改了偏好，请用返回的 `version` 重试。 |

## 兼容性

现有集成保持原有行为：端点路径、默认 scope、Token 和 UserInfo 的结构保持稳定。2026 年 11 月之前创建的应用会保留 365 天 Token 和 plain PKCE，直到管理员切换到当前令牌安全设置。破坏性变更会作为新的版本化端点，或需要已登记应用主动启用，不会悄悄修改这些端点。
