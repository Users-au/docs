---
description: "为桌面应用或命令行工具接入 Users.au 登录，使用系统浏览器、本机回调和带 S256 PKCE 的授权码流程。"
---

# 桌面与 CLI 登录

![从终端打开系统浏览器登录](/images/integrations/desktop-cli.svg)

桌面应用或命令行工具通过用户的默认浏览器打开 Users.au 登录页。登录后，应用通过本机回调接收授权码，再使用 S256 PKCE 换取令牌。

[CLI 示例](https://github.com/Users-au/cli-starter-kit/blob/main/README.zh-CN.md) 会打开系统浏览器，并在本机端口接收回调。

## 注册应用

1. 在**应用接入（OAuth）**中选择**创建**，然后在**用户登录**下选择**桌面 / CLI**。
2. 填写**内部名称**、用户登录或授权时**向用户展示的名称**，以及**回调地址**。
3. 选择**创建**，从详情页复制**发行方网址**和**应用 ID（Client ID）**。将 OAuth 或 OIDC 库配置为公开客户端，令牌端点认证方式设为 **none**。此类型没有客户端密钥。

## 注册回调地址

| 回调方式 | 示例 | 如何接收回调 |
| --- | --- | --- |
| IPv4 本机回调 | `http://127.0.0.1/oauth/callback` | 在 `127.0.0.1` 上启动临时监听。 |
| IPv6 本机回调 | `http://[::1]/oauth/callback` | 在 `::1` 上启动临时监听。 |
| 自定义 URL scheme | `com.example.myapp:/oauth/callback` | 在操作系统中注册反向域名格式的 scheme，由应用处理收到的 URL。 |

注册应用需要的回调地址，最多可以添加 10 个不同的地址。使用本机 HTTP 回调时，IP 地址和路径必须与注册值完全一致。授权请求中的端口填写监听器实际使用的端口。例如，注册 `http://127.0.0.1/oauth/callback` 后，可以在运行时发送 `http://127.0.0.1:49152/oauth/callback`。请在 URL 中直接填写 IP 地址，省略账号密码、查询参数和片段。使用自定义 URL 时，整个地址必须与注册值完全一致。

## 打开浏览器并换取令牌

1. 从发行方网址下的 `/.well-known/openid-configuration` 读取端点。先启动本机监听，再打开浏览器。向操作系统申请一个可用端口，仅绑定已注册的本机回环地址。使用自定义 URL scheme 时，先准备好操作系统的回调处理程序。
2. 每次登录生成新的随机 `state` 和 PKCE verifier，并用 OAuth 库生成 S256 challenge。使用 OpenID Connect 时，也生成新的 `nonce`，并请求 `openid` 和业务需要的权限范围，例如 `profile`。
3. 用默认浏览器打开 Discovery 中的 `authorization_endpoint`，并发送 `response_type=code`、`client_id`、运行时的 `redirect_uri`、`scope`、`state`、`code_challenge`、`code_challenge_method=S256`，以及使用 OIDC 时的 `nonce`。
4. 收到回调后，验证并消耗 `state`，然后读取授权码或处理授权错误。使用本机回调时，提示用户返回应用，并关闭监听器。登录超时或取消时也要关闭监听器。
5. 向 `token_endpoint` POST 表单数据，包含 `grant_type=authorization_code`、`client_id`、`code`、`code_verifier` 以及第 3 步发送的完整 `redirect_uri`，包含运行时端口。省略 `client_secret`。

使用 OIDC 库验证 ID Token 的签名、发行方、受众、有效期和 nonce。用发行方和 `sub` 关联本地账号。如需保留会话，将令牌存放在操作系统的安全凭据存储中，每次刷新成功后用新刷新令牌替换旧值。避免在日志中记录令牌或授权码。[OAuth 与 OpenID Connect](../guide/oauth-oidc.md) · [原生应用 OAuth（RFC 8252）](https://www.rfc-editor.org/rfc/rfc8252.html)

## 排查登录问题

- **回调被拒绝**　检查 scheme、本机 IP 和路径是否与注册值一致。IPv4 回调请用 `127.0.0.1` 代替 `localhost`。
- **浏览器打不开回调地址**　确认监听器已在与浏览器同一台设备上启动，并使用授权请求中的地址和端口。
- **换取令牌失败**　确认提交了原始 verifier 和完整的运行时回调地址。授权码已过期或已使用时，重新发起登录。
