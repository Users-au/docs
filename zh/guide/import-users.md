---
description: "把用户从 Auth0、Firebase、Amazon Cognito 或 CSV 文件搬到 Users.au，并保留他们原来的密码。"
---

# 导入用户

<Places on="admin" />

把其他服务里的用户搬到你的项目。只要对方提供密码哈希，用户就能继续用原来的密码，不需要做任何事。不会给任何人发邮件。

## 导入文件 {#import}

<Where to="import" />

![导入页面：Firebase 文件、哈希参数、人数和前几位用户](/images/zh/import.webp)

1. **选择文件。** 其他服务的导出文件，取得方法见下文。可以一次选多个文件，邮箱相同的人会合并成一个用户。
2. **Firebase 密码哈希参数。** 只有 Firebase 的文件才会显示。
3. 核对人数。没有密码的人用邮箱验证码登录，或通过 **忘记密码？** 设置密码。请先在[登录方式](sign-in-settings.md)中开启其中一种。
4. **导入。** 完成之前不要关闭页面。如果中断了，再选同一个文件即可，已经导入的人会跳过。

完成后点 **下载结果**，得到一个 CSV 文件，里面有每个人的旧 ID 和新的 Users.au 用户 ID，用来更新你自己数据里的 ID。

导入的内容包括邮箱、姓名、邮箱是否已验证、是否被封禁、注册时间和密码哈希。不包括头像、两步验证和 Passkey。导入的用户不会触发 [Webhooks](webhooks.md)。

项目里已经存在的邮箱不会被改动。文件在你的浏览器里读取，明文密码不会发送，也不会导入。

## 从 Auth0 导入 {#auth0}

1. 在 Auth0 Dashboard 里把用户导出为 JSON，包含默认字段。如果文件以 `.gz` 结尾，请先解压。
2. 导出文件里没有密码。请联系 Auth0 客服索取密码哈希，对方会另外提供一个加密文件。见 [Export password hashes](https://auth0.com/docs/manage-users/user-migration/export-password-hashes-and-mfa-secrets)。
3. 在 Users.au 同时选择这两个文件。

没有密码文件时，导入的用户没有密码。

## 从 Firebase 导入 {#firebase}

1. 用 Firebase CLI 运行 `firebase auth:export users.json --format=json`。
2. 在 Firebase 控制台依次打开 **Authentication**、**Users**，点列表上方的菜单，复制密码哈希参数。
3. 在 Users.au 选择文件，并粘贴参数。

只以访客身份或手机号登录过的人没有邮箱，不会被导入。

## 从 Amazon Cognito 导入 {#cognito}

运行 `aws cognito-idp list-users --user-pool-id YOUR_POOL > users.json`，然后选择这个文件。Cognito 不提供密码哈希，所以导入的用户没有密码。

## 从其他地方导入 {#csv}

使用 CSV 文件，第一行写列名。只有 `email` 是必需的。

| 列 | 内容 |
| --- | --- |
| `email` | 邮箱地址。 |
| `id` | 旧系统里的 ID，会写进结果文件。 |
| `name` | 姓名。 |
| `email_verified` | 邮箱在旧系统里已验证时写 `true`。 |
| `blocked` | 不允许登录的人写 `true`。 |
| `created_at` | 注册时间，例如 `2024-05-01`。 |
| `password_hash` | bcrypt 哈希（`$2a$`、`$2b$` 或 `$2y$`）或 Django 哈希（`pbkdf2_sha256$…`）。其他类型会被忽略，该用户导入后没有密码。 |

## 导入之后 {#after}

- **密码。** 用户照常登录。如果新浏览器需要[邮箱验证码](sign-in-settings.md#sign-in-and-access)，输入一次即可。
- **Google 等第三方登录。** 先在 Users.au 设置好该服务。第一次使用时，用户还要用密码或邮箱验证码登录一次，防止别人接管账户，之后两者就连接好了。
- **同一个邮箱有两个账户。** 如果旧服务里同一个邮箱有两个账户，而只有一个验证过，密码不会导入，因为它可能是别人设置的。
