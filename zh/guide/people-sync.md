---
description: "人员同步（SCIM 2.0）：企业的目录（例如 Microsoft Entra ID 或 Okta）自动在你的 Users.au 项目里创建员工账号，并封禁离职的人。"
---

# 人员同步（SCIM）

<Places on="admin" />

开启人员同步后，企业的目录会告诉你的项目：谁入职了，谁改了姓名或邮箱，谁离职了。员工第一次登录之前账号就已经准备好，离职的人会自动失去访问权限，你这边不用做任何事。支持 Microsoft Entra ID、Okta 以及其他使用 SCIM 2.0 的服务。

它属于一家[已添加的企业](company-sign-in.md#add)。只有项目所有者可以开启。

## 开启 {#turn-on}

滚动到 **5. 同步人员（SCIM）**，点**生成令牌**。

<Where to="company" />

![企业页面的同步部分，包括地址和新生成的令牌](/images/zh/company-sync.webp)

1. **地址。** 填到企业那边，见[下面的步骤](#services)。
2. **令牌。** 同样填到企业那边。它只显示一次，请现在复制。
3. **更换令牌。** 例如知道令牌的人离开时使用。旧的令牌会立即失效。
4. **关闭同步。** 企业不能再改变这里的任何内容，所有账号保持原样。

这里还会显示企业发来了多少人、最近一次联系的时间和最近的问题。

## 账号会怎样变化 {#accounts}

| 企业那边 | 你的项目里 |
| --- | --- |
| 给某人分配了你的应用 | 创建账号。没有密码，也不发邮件。如果这个邮箱已有账号，就使用原来的账号。 |
| 姓名或邮箱变了 | 账号同时更新。在这里改过的姓名会保留，直到企业那边再次修改。 |
| 某人被停用或失去访问权限 | 账号被封禁，并在所有设备下线。 |
| 这个人回来了 | 同一个账号解除封禁。 |
| 某人被删除 | 账号被封禁，不会删除。你可以自己[删除](users.md)。 |

- 企业只能添加和修改使用自己域名邮箱的人。
- 你自己封禁的人，企业不能解封。
- 企业设置里的**自动创建账号**只和第一次登录有关。开启人员同步后可以把它关掉，这样只有企业发来的人才能进来。

目录做过的事会显示在**登录记录**页面，你的 [webhook](webhooks.md) 也会像其他变化一样收到通知。

## 在企业那边设置 {#services}

### Microsoft Entra ID

1. 打开用来登录的企业应用程序，进入 **Provisioning**，选择 **Automatic**。
2. 把地址填到 **Tenant URL**，令牌填到 **Secret Token**，然后点 **Test Connection**。
3. 关闭群组的预配。这里只同步人员。
4. 分配人员，把 **Provisioning Status** 设为 **On**。Entra 大约每 40 分钟发送一次变化。

### Okta

1. 在应用集成里打开 **General**，预配方式选择 **SCIM**。
2. 在 **Provisioning** 标签页，把地址填到 **SCIM connector base URL**，**Unique identifier field for users** 填 `userName`，勾选 **Push New Users** 和 **Push Profile Updates**。
3. **Authentication Mode** 选择 **HTTP Header**，填入令牌。
4. 在 **To App** 里开启 **Create Users**、**Update User Attributes** 和 **Deactivate Users**，然后分配人员。

## 不正常时 {#problems}

| 看到的内容 | 怎么办 |
| --- | --- |
| 邮箱不属于这家企业的域名。 | 在这里给企业添加这个域名，或让企业发送公司的邮箱。 |
| 企业没有发来这个人的邮箱。 | 让企业发送邮箱，或用邮箱作为 `userName`。 |
| 另一个账号已经在用这个邮箱。 | 两个账号不能用同一个邮箱。修改或删除另一个账号。 |
| 企业那边显示 `401`。 | 令牌已更换，或同步已关闭。生成新的令牌并填到企业那边。 |

## 技术细节 {#details}

- SCIM 2.0（RFC 7643 和 7644），使用 Bearer 令牌。`/Users` 支持查询、创建、替换、修改和删除。
- 使用的属性：`userName`、`externalId`、`displayName`、`name`、`emails` 和 `active`。其他属性会接受，但不使用。
- 筛选：`id`、`userName`、`externalId` 和 `emails.value` 的 `eq`。
- 不支持群组、批量请求和排序。[角色](user-roles.md)可以在这里分配，或通过[用户管理 API](server-user-management.md) 分配。
- `id` 是用户在你项目里的 ID，和令牌里的 `sub` 相同。
