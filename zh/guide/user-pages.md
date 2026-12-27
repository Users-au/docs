---
description: "Users.au 项目的用户看到的登录、注册、验证码和账户页面，以及每个部分由哪项设置决定。"
---

# 用户看到的页面

<Places on="pages" />

这些页面显示你的徽标和颜色。不需要自己开发，手机和电脑都能用。

## 登录 {#sign-in}

<Where to="sign-in" />

![登录页，包括徽标、邮箱输入框和其他登录方式](/images/zh/sign-in.webp)

1. **你的徽标。** 颜色和背景图片也由你设置：见[外观](appearance.md)。
2. 先输入邮箱，下一页由你的[登录设置](sign-in-settings.md)决定。
3. **使用通行密钥继续。** 用指纹、面容或设备 PIN，适用于添加过通行密钥的用户。
4. **使用 Google 继续。** 你打开的每个[第三方登录](sign-in-settings.md#providers)都会显示。
5. **其他登录方式。** 给不想用默认方式的用户。
6. **注册。** 只有[允许新用户注册](sign-in-settings.md#sign-in-and-access)时才显示。

## 密码、邮箱验证码和注册 {#steps}

<Where to="sign-in" again />

<div class="phones">

![输入密码的页面](/images/zh/sign-in-password.webp)

![输入邮箱验证码的页面](/images/zh/sign-in-code.webp)

![注册页面](/images/zh/register.webp)

</div>

1. 用户输入密码。勾选 **记住我**，会在这台设备上保持登录。
2. **忘记密码？** 用邮件发送设置新密码的链接。
3. **改用邮箱验证码。** 打开邮箱验证码后显示。
4. 在新浏览器上，还要输入邮件里的 6 位验证码。之后 30 天内记住这个浏览器。
5. **重新发送验证码。** 没有收到时，请先看看垃圾邮件。
6. 新用户填写姓名、邮箱和密码。出现在[已知数据泄露](sign-in-settings.md#password-protection)中的密码不能使用。输入发到该邮箱的验证码后，才会创建账户。
7. 同意你的服务条款和隐私政策。

## 用户自己的账户 {#account}

每个人管理自己的账户，不需要你帮忙改密码。图中是 **经典** 主题；换成[其他主题](appearance.md#account-themes)后，内容相同，位置不同。

<Where to="account" />

![账户的个人资料页，包括照片、邮箱和姓名](/images/zh/account-profile.webp)

1. **管理账户。** 个人资料、语言和主题、密码、认证、设备，以及使用的应用。
2. **选择新照片。** 应用也可以显示这张照片。
3. **保存。** [你要收集的资料](profile-fields.md)显示在 **更多个人资料** 里。

### 两步验证、通行密钥和设备 {#security}

<Where to="account" />

![认证页面，包括两步验证和通行密钥](/images/zh/account-security.webp)

1. **两步验证** 下的 **启用**。添加验证器 App，之后登录还要输入其中的动态验证码。
2. **短信验证码** 下的 **启用**。添加手机号码，之后登录还要输入短信里的验证码。你[打开这项设置](sign-in-settings.md#text-codes)后才显示。
3. **添加通行密钥。** 之后可以用指纹、面容或设备 PIN 登录。
4. **已登录的设备。** 查看在哪些设备上登录，并退出其他设备。

### 短信里的验证码 {#text-codes}

<Where to="sign-in" again />

<div class="phones">

![输入短信验证码的页面](/images/zh/sign-in-text.webp)

</div>

1. 输入密码后，再输入短信里的 6 位验证码，10 分钟内有效。手机会提示自动填入。
2. **重新发送。** 30 秒后可以再发一次，之前的验证码随即失效。
3. **使用恢复码。** 给手机不在身边的人。添加号码时会得到八个，每个只能用一次。如果用完了，请让你[重置第二步验证](users.md#one-person)。
