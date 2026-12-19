---
description: "在 Swift iOS 应用中通过系统登录弹窗、S256 PKCE 和令牌刷新接入 Users.au 托管登录。"
---

# iOS SDK

在 iOS 15 或更高版本的 Swift 应用中接入 Users.au 托管登录。SDK 打开系统登录弹窗，使用 S256 PKCE 交换授权码，完成后回到应用。SDK 也支持刷新令牌和读取类型化的用户资料。登录方式和验证步骤由 Users.au 项目设置决定。

## 登记应用

将项目的主 HTTPS 地址用作签发者地址（Issuer）。请 Users.au 管理员为 iOS 应用创建公开的 OAuth 授权码客户端，并登记完整的回调地址。每个平台使用各自的客户端 ID。

如使用自定义 scheme，在 Xcode 的 **Target → Info → URL Types** 中添加反向域名 scheme，例如 `com.example.ios`，然后在 Users.au 登记 `com.example.ios:/oauth/callback`。iOS 17.4 和以上版本也可使用 HTTPS 回调，需要 `webcredentials` Associated Domains 权限和 `apple-app-site-association` 文件。[回调配置说明](https://github.com/Users-au/ios-client#register-the-app)

## 安装并登录

在 Xcode 中选择 **File → Add Package Dependencies**，输入 [iOS SDK 仓库地址](https://github.com/Users-au/ios-client)，然后添加 **UsersAu** 产品。有版本标签时可按版本安装，也可以选择 `main` 分支试用当前代码。

将 Issuer、客户端 ID 和已登记的回调地址传入 `UsersAuConfiguration`，再创建 `UsersAuClient`。在主执行器上，把当前的视图控制器传给 `signIn(from:)`，然后用返回的令牌调用 `userInfo(using:)`。[Swift 示例](https://github.com/Users-au/ios-client#sign-in)

## 刷新与退出登录

需要在应用重启后保留登录时，将令牌存入 Keychain。令牌到期前调用 `refresh(_:)`，用返回的新令牌替换原值。用 Issuer 和用户的 `sub` 共同标识账户。

退出时清除应用会话和本地令牌，再打开 SDK 提供的浏览器退出地址，结束 Users.au 托管会话。[SDK 源码和 API 示例](https://github.com/Users-au/ios-client) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)

## 从后端管理用户

用户管理 API 需要服务端应用的密钥。不要把这个密钥放进 App：任何人都能从安装包里提取出来，并用它操作项目里的所有用户。如果要让员工在 App 里封禁、强制下线或删除用户，把请求发到你自己的后端，先检查当前登录的人有没有这个权限，再由后端用 [Node.js 或 Laravel SDK](../guide/api-reference.md#management-sdks) 调用 Users.au。参见[从服务器管理用户](../guide/server-user-management.md)。
