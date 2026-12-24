---
description: "把网站、手机 App、桌面应用、设备或服务器接入 Users.au 项目：创建应用，复制配置和密钥，以及之后如何修改。"
---

# 接入应用

<Places on="admin" />

每个使用此登录的网站、App 或服务器都有自己的一条记录。你在这里创建，再把配置交给开发人员或编程助手。

## 应用列表 {#list}

<Where to="apps" />

![已接入应用的列表](/images/zh/apps.webp)

1. **创建。** 添加应用。
2. **查看。** 查看和修改某个应用的设置。
3. **要求用户确认 OAuth 应用请求的权限。** 自己的应用请保持关闭。有其他公司的应用使用此登录时再打开。

## 添加应用 {#create}

<Where to="new-app" again />

![新应用的表单](/images/zh/new-app.webp)

1. 选择应用的种类，见下表。
2. **内部名称。** 只有管理员能看到，例如「预约应用（测试）」。
3. **向用户展示的名称。** 填产品名称，用户登录时会看到。
4. **回调地址。** 用户登录后返回的地址。由开发人员或[接入指南](../integrations/index.md)提供，必须完全一致。
5. **创建。**

| 选择 | 适用于 |
| --- | --- |
| **网页** | 用户在浏览器里登录的网站 |
| **iOS App**、**Android App** | iPhone、iPad 或 Android 上的 App |
| **桌面 / CLI** | 电脑上的程序或命令行工具 |
| **浏览器扩展** | Chrome、Edge 或 Firefox 扩展 |
| **设备码** | 电视等不方便用浏览器的设备 |
| **服务端应用** | 自己的服务器，不需要有人登录就能[管理用户](server-user-management.md)。只有项目所有者能添加 |

## 复制配置 {#setup}

创建带密钥的应用后，这个页面只出现一次。保存好密钥之前，请不要关闭。

<Where to="new-app" again />

![配置页面，包括给编程助手的说明和客户端密钥](/images/zh/app-setup.webp)

1. **复制 AI 接入提示词。** 粘贴给编程助手，除密钥以外的内容都在里面。其他标签页有 Laravel、PHP、Node.js 和 OpenID Connect 的步骤。
2. **应用密钥（Client Secret）。** 直接填入服务器的私密配置。不要发到聊天里，也不要放进 App 或网页。
3. 两样都保存好后，勾选这里。
4. **已配置，完成向导。** 从这时起，密钥不再显示。

## 之后修改 {#change}

<Where to="app" again />

![单个应用的设置](/images/zh/app.webp)

1. **发行方网址。** 应用使用的登录地址，随[主域名](custom-domain.md)变化。
2. **应用 ID（Client ID）。** 不是秘密。
3. **添加回调地址。** 应用运行的每个地址各填一个，例如测试和正式环境。
4. **重设客户端密钥。** 密钥丢失或泄露时使用。旧密钥会立即失效，请先让开发人员准备好填入新密钥。
5. **撤销此 OAuth 集成。** 之后没有人能再登录该应用。
6. **更新。** 保存名称和地址。

再往下是给开发人员的设置：ID 令牌、[Token 有效期](api-reference.md#token-lifetimes)，以及[每次登录的品牌](oauth-oidc.md#pushed-authorization-and-application-context)。

## 登录不成功时 {#problems}

| 看到什么 | 检查什么 |
| --- | --- |
| 提示回调地址或重定向地址有误 | 应用里的地址和这里不一样。逐个字符核对，包括 `https` 和最后的 `/`。 |
| 应用提示客户端无效 | 应用里的 Client ID 或密钥是旧的。 |
| 反复回到登录页 | 应用仍在使用旧的登录地址：见[自定义登录域名](custom-domain.md#update-the-connected-website)。 |
