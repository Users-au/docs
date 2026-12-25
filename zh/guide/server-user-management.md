---
description: "通过服务端应用和 client credentials 授权，从自己的后端创建、查找、更新、封禁、强制下线和删除 Users.au 用户。"
---

# 从服务器管理用户

![服务端应用读取用户目录](/images/integrations/server.svg)

后端可以在没有人登录的情况下管理 Users.au 项目里的用户，例如员工入职时发送邀请、让姓名和邮箱与自己的系统保持一致、员工离职时封禁或删除账户。这需要一个 **服务端应用** 和 [User Management API](api-reference.md#user-management)。

[服务端示例](https://github.com/Users-au/server-starter-kit/blob/main/README.zh-CN.md) 演示如何在 Node.js 中仅用 `users:read` 权限读取用户目录。

## 创建服务端应用 {#server-applications}

1. 以项目所有者身份打开 **应用**，新建一个类型为 **服务端应用** 的应用。
2. 在页面显示时复制 Client ID 和密钥，把密钥存到后端的密钥存储中。
3. 打开这个应用，在 **用户管理权限** 中只开启它需要的权限。新建的服务端应用没有任何权限。

| 权限 | 允许的操作 |
| --- | --- |
| `users:read` | 列出、搜索和查看用户。 |
| `users:write` | 修改用户的姓名、邮箱以及管理员可编辑的资料字段。 |
| `users:block` | 封禁和恢复用户，让用户在所有设备下线。 |
| `users:invite` | 创建用户并发送首次登录邀请。 |
| `users:delete` | 永久删除用户。 |
| `users:roles` | 修改用户的[角色](user-roles.md)。 |

## 获取 Access Token

用 client credentials 授权向项目的 `/oauth/token` 请求 Token，带上需要的权限：

```sh
curl --fail-with-body "$USERSAU_ORIGIN/oauth/token" \
  --user "$USERSAU_CLIENT_ID:$USERSAU_CLIENT_SECRET" \
  --data 'grant_type=client_credentials' \
  --data-urlencode 'scope=users:read users:invite'
```

这个 Token 代表应用本身而不是某个人，没有 Refresh Token 和 ID Token：`expires_in` 到期后用同样的方式重新请求。修改应用权限或重置密钥会撤销它已签发的 Token。密钥和 Token 只保存在服务器上，Token 请求和 API 调用使用同一个项目源地址。

## 使用 SDK

Node.js SDK（从 `@users-au/client/server` 导入 `UserManagementClient`）和 Laravel SDK（从服务容器解析 `UserManagementClient`）会按权限逐个申请并缓存 Token。下面每个 API 调用都有对应的方法，例如 `deleteUser(id)` 或 `listSignIns(id)`。安装方法和完整的方法列表见 [SDK 和 Starter Kit](api-reference.md#management-sdks)。

```ts
import { UserManagementClient } from '@users-au/client/server'

const users = new UserManagementClient({
  host: process.env.USERSAU_HOST!,
  clientId: process.env.USERSAU_MANAGEMENT_CLIENT_ID!,
  clientSecret: process.env.USERSAU_MANAGEMENT_CLIENT_SECRET!,
})

const { data } = await users.listUsers({ search: 'sam@example.com' })
await users.signOutUser(data[0].id)
```

## 常见操作

| 操作 | 请求 |
| --- | --- |
| 按邮箱查找用户 | `GET /api/management/v1/users?search=sam@example.com` |
| 遍历所有用户 | `GET /api/management/v1/users`，再按 `next_cursor` 翻页 |
| 邀请新用户 | `POST /api/management/v1/users`，带上 `name` 和 `email` |
| 重新发送邀请 | `POST /api/management/v1/users/{id}/invitations` |
| 修改姓名或邮箱 | `PATCH /api/management/v1/users/{id}` |
| 修改用户可以做什么 | `PUT /api/management/v1/users/{id}/roles`，附上 `roles` |
| 收回访问权限 | `POST /api/management/v1/users/{id}/block` |
| 让用户在所有设备下线 | `DELETE /api/management/v1/users/{id}/sessions` |
| 查看最近的登录 | `GET /api/management/v1/users/{id}/sign-ins` |
| 删除账户 | `DELETE /api/management/v1/users/{id}` |

用户的 `id` 与应用登录时拿到的 OIDC `sub` 相同，可以直接和已存的账户对应。邀请按项目的登录设置发送，见[用户与邀请](users.md#invite-users)。封禁、强制下线和删除都会撤销此人的 Users.au 会话和 Token，但不会结束你自己应用的会话，这一步要由应用自己处理。删除无法撤销。

每次调用都会显示在项目 **登录记录** 页面的 **用户管理 API** 部分，供管理员查看，见[操作日志](api-reference.md#management-activity)。

请求和响应字段、状态码和错误见 [User Management API 参考](api-reference.md#user-management)。
