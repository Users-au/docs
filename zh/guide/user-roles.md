---
description: "在 Users.au 里给用户分配角色和权限，用户登录后你的网站或应用就能读到。"
---

# 用户角色

<Places on="admin" />

角色说明用户在你的网站或应用里可以做什么，例如编辑可以写文章，会员可以预约课程。角色保存在 Users.au，用户登录时你的网站或应用就会收到，并由它决定每个角色开放哪些功能。

这里说的是你的用户的角色。哪些同事可以打开项目后台，请在[团队](team.md)里设置。

## 添加角色 {#add}

<Where to="roles" />

![添加角色的表单，包括名称、标识、说明和权限](/images/zh/new-role.webp)

1. **名称。** 给你和团队看的。
2. **标识。** 代码里检查的就是它。根据名称自动生成，也可以自己写。以后不能修改。
3. **说明。** 可选。
4. **权限。** 可选。代码按具体操作检查时使用，例如 `classes:edit`，多个角色可以拥有同一种权限。其他角色用过的权限会列在输入框下方。
5. **添加角色。**

在列表里点一个角色，可以修改它、查看哪些用户拥有它，或用 **⋯** 删除。删除后，所有拥有它的用户都会失去这个角色。

## 给用户分配角色 {#give}

<Where to="users" />

![用户详情页，显示角色和修改角色按钮](/images/zh/user-roles.webp)

1. 打开用户。**角色**里显示他们现有的角色。
2. 点击**修改角色**，勾选后保存。一个用户可以有多个角色。

用户下次登录，或你的应用更新令牌时，新角色就会生效。用户列表可以按角色筛选。

## 在应用里读取角色 {#read}

在应用请求的 scope 里加上 `roles`。之后 ID Token、Access Token 和 [UserInfo](api-reference.md#userinfo) 的返回里会有两个列表：

```json
{
  "sub": "42",
  "roles": ["instructor", "member"],
  "permissions": ["classes:book", "classes:edit"]
}
```

`permissions` 是用户所有角色的权限合在一起。两个列表始终存在，没有时为空。没有请求 `roles` 的应用不会收到它们。

- 请在服务器上检查角色，不要只在用户看到的页面上检查。
- 令牌里的角色是签发时的角色。如果收回角色要立刻生效，请查询 [UserInfo](api-reference.md#userinfo)，或[让用户在所有地方退出](server-user-management.md)。
- 使用 Laravel Socialite 时：`Socialite::driver('usersau')->scopes(['roles'])`，两个列表在 `$user->user` 里。

## 从自己的服务器操作 {#server}

[服务器应用](server-user-management.md)可以列出角色，也可以修改用户的角色，例如有人购买会员之后。用户的角色有变化时，[Webhook](webhooks.md) 会通知你的服务器。
