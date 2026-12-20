---
description: "使用授权码和 S256 PKCE，让 Chrome、Edge 或 Firefox 浏览器扩展接入 Users.au。"
---

# 从浏览器扩展登录

![浏览器扩展打开 Users.au 登录窗口](/images/integrations/browser-extension.svg)

Chrome、Edge 或 Firefox 扩展可以通过浏览器的 identity API 打开 Users.au 登录页面。浏览器将授权码交还给扩展，扩展再用 S256 PKCE 交换令牌。

[浏览器扩展示例](https://github.com/Users-au/browser-extension-starter-kit/blob/main/README.zh-CN.md) 可构建 Chrome、Edge 和 Firefox 版本。

## 登记扩展

1. 在项目的 **应用** 设置中，在 **用户登录** 组选择 **浏览器扩展**。
2. 填写内部名称和授权页显示名称。登记浏览器 identity API 返回的完整回调地址。Chrome 或 Edge 使用 `chrome.identity.getRedirectURL('oauth/callback')`，Firefox 使用 `browser.identity.getRedirectURL('oauth/callback')`。
3. 从应用详情复制签发方（Issuer）和公开的 Client ID。

| 浏览器 | 回调地址示例 |
| --- | --- |
| Chrome 或 Edge | `https://abcdefghijklmnopabcdefghijklmnop.chromiumapp.org/oauth/callback` |
| Firefox | `https://0123456789abcdef0123456789abcdef01234567.extensions.allizom.org/oauth/callback` |

Chrome 和 Edge 的域名以 32 个字母组成的扩展 ID 开头。Firefox 根据扩展 ID 生成域名前缀。回调可使用根路径 `/`。登记完整的协议、域名和路径，省略通配符、显式端口、用户名密码、查询参数和片段。

本地加载版和上架版的扩展 ID 可能不同，可以在同一个客户端登记两个回调地址。Chrome 扩展也可[在 manifest 中使用商店的公开 key](https://developer.chrome.com/docs/extensions/reference/manifest/key)，让开发版的 ID 保持一致。Firefox 本地测试时可设置固定的[扩展 ID](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)。

## 打开登录页并交换授权码

在 Chrome 或 Edge 的 Manifest V3 扩展中，把 `identity` 加到 `permissions`，把 Users.au 项目来源加到 `host_permissions`，例如 `https://identity.example.com/*`。在用户主动登录时由扩展发起流程，传入从应用详情复制的签发方和 Client ID。

<<< ../../examples/browser-extension.js

Firefox 使用相应的 `browser.identity` 方法，并使用已登记的 Firefox 回调地址。收到回调后核对原来的 `state`，再用同一个 `redirect_uri` 和原来的 verifier 交换令牌。每次登录都生成新的 verifier 和 state。扩展使用公开的 Client ID。

将 Access Token 和 Refresh Token 保留在扩展的可信环境中。用 Bearer Access Token 调用 [UserInfo](../guide/api-reference.md#userinfo)。需要 ID Token 时，请求 `openid` 并在应用设置中启用 ID Token，也可以发送 OIDC `nonce` 并在响应中核对。使用 OIDC 库通过签发方的 JWKS 验证 ID Token，并检查签发方、受众和有效期。

另见 [Chrome Identity API](https://developer.chrome.com/docs/extensions/reference/api/identity) 和 [Firefox identity API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/identity)。
