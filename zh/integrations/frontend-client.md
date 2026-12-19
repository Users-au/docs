---
description: "用 @users-au/client 为 JavaScript、TypeScript、Vue 3、React 或 Next.js 浏览器应用接入 Users.au 登录：安装、配置、方法和常见问题。"
---

# Frontend Client

`@users-au/client` 为原生 JavaScript 或 TypeScript、Vue 3、React 和 Next.js（客户端组件）的浏览器应用接入 Users.au 登录。它使用带 PKCE 的授权码流程，浏览器里不需要 Client Secret。

如果需要服务端会话、Client Secret 或[推送授权](../guide/oauth-oidc.md#pushed-authorization-and-application-context)，请使用后端或 [Next.js Starter Kit](nextjs-starter-kit.md)。如果要在 Node.js 中管理用户，见[从服务器管理用户](../guide/server-user-management.md)。

## 登记应用

1. 在 **应用接入（OAuth）** 中创建一个公开应用（没有 Client Secret）。
2. 填写完整的回调地址，例如 `https://app.example.com/auth/callback`；开发时再加一个本地地址，例如 `http://localhost:5173/auth/callback`。
3. 复制 Client ID。项目地址（例如 `https://identity.example.com`）就是下面的 `host`。

## 安装

从 GitHub 标签安装当前版本（2.3）：

```sh
npm install https://codeload.github.com/Users-au/frontend-client/tar.gz/refs/tags/v2.3.0
```

`npm install @users-au/client` 会从 npm 安装 1.0.0，这个版本没有资料声明、偏好设置、服务端路由和服务端入口。Vue 和 React 是 peer 依赖：如果项目里还没有，请安装 `vue`，或 `react` 和 `react-dom`。

## 配置

| 选项 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `host` | 是 | | Users.au 项目地址。 |
| `clientId` | 是 | | 公开应用的 Client ID。 |
| `redirectUri` | 是 | | 必须与登记的回调地址完全一致。 |
| `afterLoginUrl` | | `/` | 回调页完成登录后跳转的地址。 |
| `afterLogoutUrl` | | `/` | 退出登录后 Users.au 返回的地址，需要在项目中保存为返回地址。 |
| `afterRegisterUrl` | | `/` | 注册后跳转的地址。 |
| `scopes` | | `openid profile email preferences:read preferences:write` | 只申请应用会用到的权限范围。 |
| `storage` | | `localStorage` | `localStorage`、`sessionStorage` 或 `memory`。 |
| `serverRoutes` | | | 后端持有 Client Secret 时，填写同源的 `login`、`register`、`account` 和 `logout` 后端路由。 |

同一标签页内跳转登录时建议用 `sessionStorage`：它能在跳转往返中保留 state 和 PKCE verifier，关闭标签页后自动清除。`memory` 在跳转后会丢失，只适合从不离开当前页面的应用。

## 原生 JavaScript 或 TypeScript

```ts
import { UsersauClient } from '@users-au/client'

export const usersau = new UsersauClient({
  host: 'https://identity.example.com',
  clientId: 'your-client-id',
  redirectUri: 'https://app.example.com/auth/callback',
  afterLoginUrl: '/dashboard',
  scopes: ['openid', 'profile', 'email'],
  storage: 'sessionStorage',
})

// Sign-in and sign-out buttons
document.querySelector('#sign-in')?.addEventListener('click', () => usersau.login())
document.querySelector('#sign-out')?.addEventListener('click', () => usersau.logout())

// React to changes
usersau.subscribe(({ isAuthenticated }) => {
  document.body.dataset.signedIn = String(isAuthenticated)
})
```

在回调页用相同配置创建客户端，然后调用：

```ts
await usersau.handleCallback()
```

`handleCallback()` 会检查 state、交换授权码、读取用户信息，再跳转到 `afterLoginUrl`。请在发起登录的同一个标签页中执行。

## Vue 3

```ts
// main.ts
import { createApp } from 'vue'
import { UsersauPlugin } from '@users-au/client/vue'
import App from './App.vue'

createApp(App).use(UsersauPlugin, {
  host: 'https://identity.example.com',
  clientId: 'your-client-id',
  redirectUri: 'https://app.example.com/auth/callback',
  afterLoginUrl: '/dashboard',
  storage: 'sessionStorage',
}).mount('#app')
```

```vue
<script setup lang="ts">
import { useUsersau } from '@users-au/client/vue'

const { user, isAuthenticated, isLoading, login, logout, account } = useUsersau()
</script>

<template>
  <p v-if="isLoading">Loading…</p>
  <template v-else-if="isAuthenticated">
    <span>{{ user?.name }}</span>
    <button @click="account">Account</button>
    <button @click="logout">Sign out</button>
  </template>
  <button v-else @click="login">Sign in</button>
</template>
```

在回调路由的 `onMounted` 中调用 `useUsersau()` 返回的 `handleCallback()`，失败时显示 `error`。

## React 和 Next.js

用 `UsersauProvider` 包住应用，再用 `useUsersau()` 读取登录状态。在 Next.js 中从 `@users-au/client/nextjs` 导入，并且只在客户端组件（`'use client'`）中使用。

```tsx
import { UsersauProvider, useUsersau } from '@users-au/client/react'

export function App() {
  return (
    <UsersauProvider config={{
      host: 'https://identity.example.com',
      clientId: 'your-client-id',
      redirectUri: 'https://app.example.com/auth/callback',
      afterLoginUrl: '/dashboard',
      storage: 'sessionStorage',
    }}>
      <Navbar />
    </UsersauProvider>
  )
}

function Navbar() {
  const { user, isAuthenticated, login, logout } = useUsersau()
  return isAuthenticated
    ? <button onClick={logout}>Sign out {user?.name}</button>
    : <button onClick={login}>Sign in</button>
}
```

```tsx
// Callback page, rendered inside UsersauProvider
import { useEffect, useRef } from 'react'
import { useUsersau } from '@users-au/client/react'

export default function Callback() {
  const { handleCallback, error } = useUsersau()
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return // Development mode runs effects twice
    started.current = true
    void handleCallback().catch(() => {})
  }, [handleCallback])
  return <p>{error ? 'Sign-in failed. Try again.' : 'Signing in…'}</p>
}
```

Next.js 入口不会创建服务端会话。如果要在 Next.js 中保护服务端数据，请使用 [Next.js Starter Kit](nextjs-starter-kit.md)。

## 方法和状态

| 方法 | 说明 |
| --- | --- |
| `login()` | 跳转到 Users.au 登录页。 |
| `register()` | 跳转到 Users.au 注册页。 |
| `handleCallback()` | 在回调页完成登录。 |
| `logout()` | 清除 Token 并结束 Users.au 会话，然后返回 `afterLogoutUrl`。 |
| `account()` | 打开用户的 Users.au 账户页。 |
| `refreshToken()` | 获取新的访问令牌。SDK 不会定时刷新：你的 API 返回 `401` 时调用。 |
| `syncUser()` | 重新读取用户的声明。 |
| `getPreferences()`、`updatePreferences(changes, version)` | 读取和修改语言、时区和主题，需要 `preferences:read` 和 `preferences:write`。 |
| `subscribe(listener)` | 监听状态变化，返回一个取消监听的函数。 |

状态包含 `user`、`isAuthenticated`、`isLoading`、`error` 和 `accessToken`。`user.sub` 是稳定的用户 ID，请和签发方一起保存。`name`、`email`、`picture` 等[资料声明](../guide/profiles-preferences.md)只在权限范围允许且用户填写过时才会出现。

## 常见问题

| 问题 | 原因和处理 |
| --- | --- |
| `OAuth state mismatch` 或 `No PKCE verifier found` | 回调在另一个标签页或浏览器中打开、存储被清除，或 `storage` 设成了 `memory`。改用 `sessionStorage` 或 `localStorage` 后重新登录。 |
| Users.au 页面显示 `invalid_scope` | 申请了项目不支持的权限范围。把 `scopes` 改成实际需要的。 |
| 回调因为 `redirect_uri` 失败 | `redirectUri` 与登记的回调地址不一致。协议、端口和末尾斜杠都要完全一致。 |
| 下次登录不询问就直接用同一个账户 | 调用 `logout()`，不要只执行自己的退出代码，这样 Users.au 会话也会结束。 |
| Next.js 出现 hydration 警告 | 在客户端组件中、hydration 完成后再渲染身份相关的界面。 |

[README（全部选项）](https://github.com/Users-au/frontend-client) · [资料与偏好设置约定](https://github.com/Users-au/frontend-client/blob/main/docs/identity-preferences.md) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)
