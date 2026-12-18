---
description: "设置 Users.au 托管登录页和账户页的品牌外观，以及登录和退出后的返回地址。"
---

# 外观与返回地址

设置项目品牌外观，并测试托管登录页和账户页。Discovery、Token 交换和 UserInfo 使用同一个项目源地址。更换域名时，检查已登记的全部回调地址和通行密钥注册。

使用[机密客户端 PAR](oauth-oidc.md#pushed-authorization-and-application-context)的应用可从后端提交品牌信息和返回链接。项目的默认登录返回地址应指向应用中**发起**登录的入口，例如接入方式提供的 `/auth/usersau/redirect`。OAuth 回调用于完成登录，需要授权码和对应的 state。

**退出登录后的返回地址** 应指向应用中结束应用会话并显示已退出的页面，例如 `/logout`。用户从托管账户页面退出后，或应用的[退出请求](oauth-oidc.md#sign-out)没有带符合要求的 `continue` 时，Users.au 会跳转到这里。
