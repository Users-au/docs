---
description: "Webhooks：用户被创建、修改、封禁、删除，或有人登录时，让 Users.au 主动通知你的服务器。"
---

# Webhooks

<Places on="admin" />

设置 webhook 后，用户信息有变化或有人登录时，Users.au 会立即通知你的服务器。你可以用它把新用户写进自己的数据库、同步修改后的邮箱，或在用户被删除时关闭对应的账户。webhook 会把个人资料发到你填写的地址，所以只有项目所有者可以管理。

## 添加 webhook {#add}

<Where to="new-webhook" />

![新建 webhook 的表单，包括地址、名称和事件](/images/zh/webhook-new.webp)

1. **地址。** 你服务器上接收事件的公开地址，以 `https://` 开头，端口为 443 或 8443。
2. **名称。** 给自己看的，方便区分多个 webhook。
3. **事件。** 只选服务器需要的。[全部事件](#events)见下文。
4. **添加 webhook。** 下一页会显示**签名密钥**。请立即复制到服务器的密钥存储中，它只显示一次。

## 查看发送记录 {#deliveries}

<Where to="webhook" again />

![一个 webhook 的发送记录和设置](/images/zh/webhook.webp)

1. **发送测试。** 发送一次 `webhook.test` 事件，看看你的服务器有没有响应。
2. **刷新。** 查看新的发送记录。
3. 点一个事件，可以看到发送的完整内容和服务器的响应。已经结束的可以在里面重新发送。
4. **响应。** 服务器返回的状态码，或无法连接的原因。
5. **启用。** 关闭期间不会发送任何内容，这段时间发生的事件之后也不会补发。

点页面顶部的 **⋯**，可以更换签名密钥或删除 webhook。发送记录保留 30 天。

## 事件 {#events}

| 事件 | 何时发送 |
| --- | --- |
| `user.created` | 新增了账户：用户自己注册、管理员创建或通过用户管理 API 创建。 |
| `user.updated` | 姓名、邮箱、邮箱验证状态或[角色](user-roles.md)有变化。`changed` 会列出 `name`、`email`、`email_verified` 或 `roles`。 |
| `user.blocked`、`user.unblocked` | 用户被封禁或恢复登录。 |
| `user.deleted` | 账户被删除。 |
| `sign_in.succeeded` | 有人登录成功。 |
| `sign_in.failed` | 登录被拒绝，例如密码错误。 |
| `mfa.enrolled`、`mfa.removed` | 用户添加或移除了验证器 App，或接收短信验证码的号码。 |

每条消息都是 JSON 格式的 `POST` 请求，结构相同：

```json
{
  "id": "evt_01kd9x3m5t8q2v7w4y6z0a1b2c",
  "type": "user.updated",
  "timestamp": "2026-12-25T01:37:05Z",
  "data": {
    "user": {
      "id": "42",
      "name": "Jamie Chen",
      "email": "jamie@example.com",
      "email_verified": true,
      "blocked_at": null,
      "created_at": "2026-11-22T19:37:05+00:00",
      "roles": ["member"]
    },
    "changed": ["name"]
  }
}
```

`data.user.id` 就是应用在用户登录时收到的 `sub`。以后可能会增加字段，请忽略不认识的字段。

登录事件还有 `data.sign_in`，包含 `id`、`occurred_at`、`status`（`success`、`failed` 或 `blocked`）、`method`、`oauth_provider`、`event`、`ip_address` 和 `user_agent`。这类事件的 `data.user` 只有 `id` 和 `email`；如果该邮箱没有对应账户，`id` 为 `null`。

## 验证签名 {#verify}

任何人都可以向你的地址发请求，所以只接受用你的密钥签名的消息。Users.au 按照 [Standard Webhooks](https://www.standardwebhooks.com) 标准签名，它为大多数语言提供了现成的库。以 Node.js 为例：

```sh
npm install standardwebhooks
```

```ts
import express from 'express'
import { Webhook } from 'standardwebhooks'

const app = express()
const webhook = new Webhook(process.env.USERSAU_WEBHOOK_SECRET!)

// 签名针对原始内容：请按文本读取请求正文，不要先解析成 JSON。
app.post('/webhooks/users', express.text({ type: 'application/json' }), async (req, res) => {
  let event
  try {
    event = webhook.verify(req.body, req.headers as Record<string, string>)
  } catch {
    return res.sendStatus(400)
  }
  await saveForLater(event) // 存入你自己的队列或数据表
  res.sendStatus(204)
})
```

如果自己验证，请使用这些请求头：

| 请求头 | 内容 |
| --- | --- |
| `webhook-id` | 事件的 `id`。重新发送同一事件时不变。 |
| `webhook-timestamp` | 发送时间，即 1970 年以来的秒数。请拒绝超过五分钟的消息。 |
| `webhook-signature` | 一个或多个签名，以空格分隔，每个都以 `v1,` 开头。有一个匹配即可接受。 |

签名是对 `{webhook-id}.{webhook-timestamp}.{请求正文}` 计算的 HMAC-SHA256，再用 Base64 编码。密钥是 `whsec_` 后面的部分，使用前先做 Base64 解码。请用固定时间的方式比较签名。

## 及时响应 {#answer}

- 请在 10 秒内返回 200 到 299 的状态码。先保存事件，再处理耗时的工作。Users.au 不会跟随重定向。
- 同一事件可能收到不止一次，先后顺序也可能不同。请记录已处理的 `webhook-id`，并用 `timestamp` 判断哪次变化更新。
- 服务器没有正常响应时，Users.au 会在 30 秒后重试，之后间隔越来越长，持续约两天。
- 如果连续五天都没有送达，webhook 会自动关闭，并发邮件通知项目所有者。返回 `410` 会立即关闭。

## 更换密钥 {#secret}

打开 webhook，点 **⋯**，再点**更换签名密钥**。之后 24 小时内，每条消息会同时用新旧两个密钥签名，方便你在服务器上更换，不会漏掉消息。
