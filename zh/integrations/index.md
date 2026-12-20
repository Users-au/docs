---
description: "为网页、iOS、Android、桌面、CLI、浏览器扩展、Android TV 或服务端应用选择 Users.au OAuth 接入方式，查看 SDK、接入指南与示例项目。"
---

# 选择 Users.au 接入方式

应用可以打开浏览器时，使用带 PKCE 的授权码流程。电视或无法打开浏览器的 CLI 可以显示设备码，由用户在另一台设备上登录确认。后端可以用客户端凭据管理 Users.au 项目中的用户。

| 应用 | 指南 | 提供的功能 |
| --- | --- | --- |
| 原生 JavaScript 或 TypeScript、Vue 3、React、浏览器端 Next.js | [Frontend Client](frontend-client.md) | 浏览器端授权码登录和 PKCE。 |
| Chrome、Edge 或 Firefox 浏览器扩展 | [浏览器扩展登录](browser-extension.md) | 通过浏览器 identity API 和 S256 PKCE 登录。 |
| 原生 iOS 应用 | [iOS SDK](ios-client.md) | 在 Swift 应用中通过系统弹窗完成托管登录。 |
| 原生 Android 应用 | [Android SDK](android-client.md) | 在 Kotlin 应用中通过浏览器 Custom Tab 完成托管登录。 |
| 桌面应用或命令行工具 | [桌面与 CLI 登录](desktop-client.md) | 通过系统浏览器登录，利用本机回环地址或自定义 URL 接收回调。 |
| CLI、电视或不方便使用浏览器的设备 | [设备码登录](device-code.md) | 在另一台手机或电脑上确认登录。 |
| 试用 iOS 示例 | [iOS Starter Kit](ios-client.md#run-the-starter-kit) | SwiftUI 示例，包含项目配置、登录和会话管理。 |
| 试用 Android 示例 | [Android Starter Kit](android-client.md#run-the-starter-kit) | Jetpack Compose 示例，包含项目配置、登录和会话管理。 |
| 已有 Laravel 应用 | [Laravel Client](laravel-client.md) | 路由、配置、数据库迁移与本地账户接入。 |
| 已有 Laravel 应用，自己维护身份验证控制器 | [Laravel Socialite](socialite-provider.md) | 为 Socialite 提供 Users.au OAuth 驱动。 |
| 新建 Laravel 应用 | [Laravel Starter Kit](laravel-starter-kit.md) | 带登录页和登录后控制台的示例应用。 |
| 新建 Next.js 应用，需要服务端登录 | [Next.js Starter Kit](nextjs-starter-kit.md) | NextAuth、服务端凭据和应用访问控制。 |
| 后端读取或管理用户 | [服务端应用](../guide/server-user-management.md) | 通过客户端凭据和项目授权的权限访问用户目录。 |
| Synology DSM | [Synology DSM](synology-dsm.md) | 通过 OpenID Connect 单点登录到已有 DSM 账户。 |
| 其他框架或 OIDC 客户端 | [OAuth 与 OpenID Connect](../guide/oauth-oidc.md) | Discovery 与授权码流程。 |

SDK 和 Starter Kit 由 [Users-au GitHub 组织](https://github.com/Users-au)维护。运行环境和版本要求以各仓库为准。
