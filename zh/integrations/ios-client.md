---
description: "在 Swift iOS 应用中通过系统登录弹窗、S256 PKCE 和令牌刷新接入 Users.au 托管登录。"
---

# iOS SDK

![iPhone 上的托管登录](/images/integrations/ios.svg)

在 iOS 15 或更高版本的 Swift 应用中接入 Users.au 托管登录，也可用于通过 Mac Catalyst 构建的 Mac 版。SDK 打开系统登录弹窗，使用 S256 PKCE 交换授权码，完成后回到应用。SDK 也支持刷新令牌和读取类型化的用户资料。登录方式和验证步骤由 Users.au 项目设置决定。

## 运行 Starter Kit {#run-the-starter-kit}

克隆 [iOS Starter Kit](https://github.com/Users-au/ios-starter-kit)，用 Xcode 16 或更高版本打开 `UsersAuStarter.xcodeproj`，在 iPhone 模拟器上运行 **UsersAuStarter** scheme。在 Users.au 的 **应用接入（OAuth）** 中新建 **iOS** 应用，将 Bundle ID 设为 `au.users.starter.ios`，并登记回调地址 `au.users.starter.ios:/oauth/callback`。

在示例应用中输入应用详情里的发行方网址和客户端 ID。点击 **Sign in** 后，项目的托管登录页会在 [iOS 系统登录弹窗](https://developer.apple.com/documentation/authenticationservices/aswebauthenticationsession)中打开。登录完成后，弹窗关闭并回到应用，可查看个人资料、刷新会话或退出登录。

## 登记应用

打开 Users.au 项目的**应用接入（OAuth）**，新建 **iOS** 应用。填写 Xcode target 的 Bundle ID 和完整回调地址。保存后，在应用详情复制发行方网址（Issuer URL）和客户端 ID。Users.au 会为该平台创建公开的授权码客户端。

如使用自定义 scheme，在 Xcode 的 **Target → Info → URL Types** 中添加反向域名 scheme，例如 `com.example.ios`，然后在 Users.au 登记 `com.example.ios:/oauth/callback`。使用 HTTPS 回调时，用 Xcode 15.3 或更高版本构建，在 iOS 17.4 或更高版本运行，并配置 `webcredentials` Associated Domains 权限和 `apple-app-site-association` 文件。[回调配置说明](https://github.com/Users-au/ios-client#register-the-app)

## 安装并登录

在 Xcode 中选择 **File → Add Package Dependencies**，输入 [iOS SDK 仓库地址](https://github.com/Users-au/ios-client)，然后添加 **UsersAu** 产品。有版本标签时可按版本安装，也可以选择 `main` 分支试用当前代码。

将 Issuer、客户端 ID 和已登记的回调地址传入 `UsersAuConfiguration`，再创建 `UsersAuClient`。在主执行器上，把当前的视图控制器传给 `signIn(from:)`，然后用返回的令牌调用 `userInfo(using:)`。[Swift 示例](https://github.com/Users-au/ios-client#sign-in)

## 刷新与退出登录

需要在应用重启后保留登录时，将令牌存入 Keychain。令牌到期前调用 `refresh(_:)`，用返回的新令牌替换原值。用 Issuer 和用户的 `sub` 共同标识账户。

退出时清除应用会话和本地令牌，再打开 SDK 提供的浏览器退出地址，结束 Users.au 托管会话。[SDK 源码和 API 示例](https://github.com/Users-au/ios-client) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)
