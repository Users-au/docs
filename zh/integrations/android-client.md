---
description: "在 Kotlin Android 应用中通过 Custom Tab、S256 PKCE 和令牌刷新接入 Users.au 托管登录。"
---

# Android SDK

![Android 手机上的托管登录](/images/integrations/android.svg)

在 Android 6.0（API 23）或更高版本的 Kotlin 应用中接入 Users.au 托管登录。SDK 优先打开浏览器 Custom Tab，登录完成后回到应用。SDK 使用 S256 PKCE 交换授权码，并支持刷新令牌和读取类型化的用户资料。登录方式和验证步骤由 Users.au 项目设置决定。

## 运行 Starter Kit {#run-the-starter-kit}

用 `--recurse-submodules` 克隆 [Android Starter Kit](https://github.com/Users-au/android-starter-kit)，使用 JDK 17 和 Android SDK Platform 35 在 Android Studio 中打开项目。在装有浏览器的设备或模拟器上运行 **app** 配置。在 Users.au 的 **应用接入（OAuth）** 中新建 **Android** 应用，将应用 ID 设为 `au.users.starter.android`，并登记回调地址 `au.users.starter.android:/oauth/callback`。

在示例应用中输入应用详情里的发行方网址和客户端 ID，点击 **Sign in** 打开项目的托管登录页。登录后可以查看个人资料，在有刷新令牌时刷新会话，也可以退出登录。

## 登记应用

打开 Users.au 项目的**应用接入（OAuth）**，新建 **Android** 应用。填写 App 模块 Gradle 文件中的 `applicationId` 和完整回调地址。保存后，在应用详情复制发行方网址（Issuer URL）和客户端 ID。Users.au 会为该平台创建公开的授权码客户端。

如使用自定义 scheme，将 `appAuthRedirectScheme` 清单占位值设为反向域名 scheme，例如 `com.example.android`，然后在 Users.au 登记 `com.example.android:/oauth/callback`。也可以用经过验证的 Android App Link 接收 HTTPS 回调。[回调配置说明](https://github.com/Users-au/android-client#register-the-app)

## 安装并登录

有版本标签时，可从 [GitHub Releases](https://github.com/Users-au/android-client/releases) 下载 Maven ZIP。要从[源码](https://github.com/Users-au/android-client)试用当前版本，请使用 JDK 17 和 Android SDK Platform 35，并用 `./gradlew :sdk:publishReleasePublicationToMavenLocal` 将 SDK 安装到本地 Maven 缓存。按所选安装方式完成 [Gradle 配置](https://github.com/Users-au/android-client#install)。

将 Issuer、客户端 ID 和已登记的回调地址传入 `UsersAuConfiguration`，再创建 `UsersAuClient`。使用 Android Activity Result API 启动 `signInIntent()`，将回调结果交给 `completeSignIn()`，然后用返回的令牌调用 `userInfo()`。[Kotlin 示例](https://github.com/Users-au/android-client#sign-in)

## 刷新与退出登录

需要在应用重启后保留登录时，在应用私有存储中保存令牌，并用 Android Keystore 的密钥加密。令牌到期前调用 `refresh()`，用返回的新令牌替换原值。用 Issuer 和用户的 `sub` 共同标识账户。

退出时清除应用会话和本地令牌，再在登录时使用的浏览器中打开 SDK 提供的退出地址，结束 Users.au 托管会话。[SDK 源码和 API 示例](https://github.com/Users-au/android-client) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)
