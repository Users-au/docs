---
description: "用 OAuth 2.0 设备授权让用户在 CLI、电视及其他不便打开浏览器的设备上登录。"
---

# 使用设备码登录

![电视显示设备码，手机显示输入设备码的页面](/images/integrations/tv-device-code.svg)

应用不方便打开浏览器时，可以使用设备码。设备显示短码，用户用手机或电脑打开你的 Users.au 项目，登录并确认请求。随后设备使用设备码交换令牌。

[Android TV 示例](https://github.com/Users-au/tv-starter-kit/blob/main/README.zh-CN.md) 会在电视上显示短码和二维码。[CLI 示例](https://github.com/Users-au/cli-starter-kit/blob/main/README.zh-CN.md) 也支持设备码登录。

## 登记应用

在项目的 **应用** 设置中创建 **设备码** 应用。填写内部名称和授权页显示名称。可以填写应用网站，让用户在确认页上核对域名。从应用详情复制签发方（Issuer）和 Client ID。设备使用公开的 Client ID。

| 用途 | 签发方端点 |
| --- | --- |
| 查询端点和支持的授权方式 | `GET /.well-known/openid-configuration` |
| 请求设备码和用户短码 | `POST /oauth/device/code` |
| 在浏览器中打开验证页 | 使用返回的 `verification_uri`，路径为 `GET /device` |
| 轮询令牌 | `POST /oauth/token` |
| 读取用户资料 | 携带 Access Token 调用 `GET /api/user` |

Discovery 文档提供 `device_authorization_endpoint` 和 `token_endpoint`，并在 `grant_types_supported` 中列出 `urn:ietf:params:oauth:grant-type:device_code`。

## 请求短码

发送表单编码的请求，传入 Client ID。用空格隔开应用需要的权限。

```bash
ISSUER='https://identity.example.com'
CLIENT_ID='your-client-id'

curl -sS "$ISSUER/oauth/device/code" \
  --data-urlencode "client_id=$CLIENT_ID" \
  --data-urlencode 'scope=openid profile email'
```

在设备上显示响应中的 `verification_uri` 和 `user_code`。短码由八个字母组成，中间有连字符，输入时不区分大小写。也可以用 `verification_uri_complete` 生成二维码。保留可读的短码，让用户与确认页上的代码核对。提醒用户只确认自己设备上显示的代码。

将 `device_code` 保留在设备上。代码 10 分钟后过期。避免把代码或令牌写入日志、分析服务或自行生成的 URL。

## 轮询令牌

第一次请求前和每次轮询之间，都至少等待响应所给的 `interval`（5 秒）。使用同一个 Client ID，并传入响应中的 `device_code`。

```bash
read -rs DEVICE_CODE
curl -sS "$ISSUER/oauth/token" \
  --data-urlencode "client_id=$CLIENT_ID" \
  --data-urlencode 'grant_type=urn:ietf:params:oauth:grant-type:device_code' \
  --data-urlencode "device_code=$DEVICE_CODE"
unset DEVICE_CODE
```

| 错误 | 应用如何处理 |
| --- | --- |
| `authorization_pending` | 用户尚未完成授权，按当前间隔继续轮询。 |
| `slow_down` | 本次等待及之后的所有等待都增加 5 秒。 |
| `access_denied` | 停止轮询，并告诉用户授权已被拒绝。 |
| `expired_token` | 停止轮询，提供重新获取代码的入口。 |
| `invalid_grant` | 停止轮询，设备码可能无效或已兑换。 |
| `unauthorized_client` | 停止轮询，确认 Client ID 属于设备码应用。 |
| `too_many_requests` 或 HTTP 429 | 至少等待 `Retry-After` 指定的时间再重试。 |

连接超时时，延长等待时间再轮询。`expires_in` 到期或收到不可继续的错误后停止轮询。用户可随时在设备上取消。

成功后，用 `access_token` 调用 API，并安全保存 `refresh_token` 用于续期。以返回的 `expires_in` 为准。需要 `id_token` 时，在应用设置中启用 ID Token，并请求 `openid` 权限。用签发方的 JWKS 验证签名，并检查签发方、受众和有效期。使用验证后的签发方和用户标识关联本地账户。

协议详见 [RFC 8628](https://www.rfc-editor.org/rfc/rfc8628)。
