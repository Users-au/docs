---
description: "Add Users.au sign-in to a browser app with @users-au/client for JavaScript, TypeScript, Vue 3, React or Next.js: setup, configuration, methods and troubleshooting."
---

# Frontend Client

`@users-au/client` adds Users.au sign-in to browser applications written in plain JavaScript or TypeScript, Vue 3, React or Next.js (client components). It uses the authorization code flow with PKCE, so the browser never holds a client secret.

For server-owned sessions, a client secret or [pushed authorization](../guide/oauth-oidc.md#pushed-authorization-and-application-context), use a backend or the [Next.js Starter Kit](nextjs-starter-kit.md). To manage users from Node.js, see [Manage users from your server](../guide/server-user-management.md).

## Register the application

1. In **Connected applications (OAuth)**, create a public application (no client secret).
2. Add the exact callback URL, for example `https://app.example.com/auth/callback`, plus a local one such as `http://localhost:5173/auth/callback` for development.
3. Copy the Client ID. The project origin, for example `https://identity.example.com`, is the `host` below.

## Install

Install the current release (2.3) from its GitHub tag:

```sh
npm install https://codeload.github.com/Users-au/frontend-client/tar.gz/refs/tags/v2.3.0
```

`npm install @users-au/client` installs 1.0.0 from the npm registry. That version has no profile claims, preferences, server routes or server entry point. Vue and React are peer dependencies: install `vue`, or `react` and `react-dom`, if your app does not have them yet.

## Configure

| Option | Required | Default | Notes |
| --- | --- | --- | --- |
| `host` | Yes | | The Users.au project origin. |
| `clientId` | Yes | | The public application's Client ID. |
| `redirectUri` | Yes | | Must match a registered callback URL exactly. |
| `afterLoginUrl` | | `/` | Where the callback page goes after sign-in. |
| `afterLogoutUrl` | | `/` | Where Users.au returns after sign-out. Save it as a return address in the project. |
| `afterRegisterUrl` | | `/` | Where the app goes after registration. |
| `scopes` | | `openid profile email preferences:read preferences:write` | Request only the scopes your application uses. |
| `storage` | | `localStorage` | `localStorage`, `sessionStorage` or `memory`. |
| `serverRoutes` | | | Same-origin `login`, `register`, `account` and `logout` routes on your backend, for apps whose backend holds a client secret. |

Use `sessionStorage` for a same-tab redirect: it keeps the state and PKCE verifier through the round trip and clears them when the tab closes. `memory` does not survive the redirect, so it only suits apps that never navigate away.

## Plain JavaScript or TypeScript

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

On the callback page, create the client with the same configuration and call:

```ts
await usersau.handleCallback()
```

`handleCallback()` checks the state, exchanges the code, loads the user and goes to `afterLoginUrl`. Run it in the tab that started sign-in.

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

On the callback route, call `handleCallback()` from `useUsersau()` in `onMounted`, and show `error` if it fails.

## React and Next.js

Wrap the app in `UsersauProvider` and read the state with `useUsersau()`. In Next.js, import from `@users-au/client/nextjs` and use both only in client components (`'use client'`).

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

The Next.js entry point does not create a server session. To protect server data in Next.js, use the [Next.js Starter Kit](nextjs-starter-kit.md).

## Methods and state

| Method | Description |
| --- | --- |
| `login()` | Go to the Users.au sign-in page. |
| `register()` | Go to the Users.au registration page. |
| `handleCallback()` | Finish sign-in on the callback page. |
| `logout()` | Clear the tokens and end the Users.au session, then return to `afterLogoutUrl`. |
| `account()` | Open the user's Users.au account page. |
| `refreshToken()` | Get a new access token. Refresh is never scheduled: call it when your API returns `401`. |
| `syncUser()` | Load the user's claims again. |
| `getPreferences()`, `updatePreferences(changes, version)` | Read and change language, time zone and theme. Needs the `preferences:read` and `preferences:write` scopes. |
| `subscribe(listener)` | Listen for state changes. Returns a function that stops listening. |

The state has `user`, `isAuthenticated`, `isLoading`, `error` and `accessToken`. `user.sub` is the stable user ID: store it together with the issuer. `name`, `email`, `picture` and other [profile claims](../guide/profiles-preferences.md) appear only when the scopes allow them and the user has a value.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `OAuth state mismatch` or `No PKCE verifier found` | The callback opened in another tab or browser, storage was cleared, or `storage` is `memory`. Use `sessionStorage` or `localStorage` and start again. |
| `invalid_scope` on the Users.au page | The application requested a scope the project does not support. Set `scopes` to the ones you need. |
| The callback fails because of `redirect_uri` | `redirectUri` differs from the registered callback. Match it exactly, including the scheme, port and trailing slash. |
| The next sign-in reuses the same account without asking | Call `logout()`, not only your own sign-out code, so the Users.au session ends too. |
| Hydration warnings in Next.js | Render identity UI in client components, after hydration. |

[README with every option](https://github.com/Users-au/frontend-client) · [Profile and preferences contract](https://github.com/Users-au/frontend-client/blob/main/docs/identity-preferences.md) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)
