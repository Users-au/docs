---
description: "已有登录控制器和用户模型的 Laravel 应用，可在 Socialite 中把 Users.au 作为 OAuth 提供方：安装、配置、回调、账户关联和退出登录。"
---

# Laravel Socialite

![通过 Socialite 关联 Users.au 账户](/images/integrations/socialite.svg)

如果 Laravel 应用已经有自己的登录控制器和用户模型，请使用 `users-au/socialite-provider`。它负责 OAuth 跳转、授权码交换和读取用户资料；如何查找或创建本地账户、用户能做什么，由你的应用决定。如果更想要现成的路由和账户同步，请使用 [Laravel Client](laravel-client.md)。

第 2 版需要 PHP 8.5 和 Laravel 12。

## 登记应用

在 **应用接入（OAuth）** 中创建一个带 Client Secret 的应用。完整填写回调地址，例如 `https://app.example.com/auth/usersau/callback`，并把首页保存为退出登录后的返回地址。

## 安装和配置

```sh
composer require users-au/socialite-provider
```

```php
// config/services.php
'usersau' => [
    'client_id' => env('USERSAU_CLIENT_ID'),
    'client_secret' => env('USERSAU_CLIENT_SECRET'),
    'redirect' => env('USERSAU_REDIRECT_URI'),
    'host' => env('USERSAU_HOST'), // the Users.au project origin
],
```

在 Socialite 启动时注册提供方。Laravel 11 和 12 中，把下面的代码加到 `AppServiceProvider::boot()`：

```php
use Illuminate\Support\Facades\Event;
use SocialiteProviders\Manager\SocialiteWasCalled;
use SocialiteProviders\Usersau\UsersauExtendSocialite;

Event::listen(SocialiteWasCalled::class, [UsersauExtendSocialite::class, 'handle']);
```

## 登录

```php
use Laravel\Socialite\Facades\Socialite;

Route::get('/auth/usersau/redirect', fn () => Socialite::driver('usersau')->redirect())->name('login');

Route::get('/auth/usersau/callback', function () {
    $profile = Socialite::driver('usersau')->user();

    $user = User::updateOrCreate(
        ['usersau_id' => $profile->getId()],
        ['name' => $profile->getName(), 'email' => $profile->getEmail()],
    );

    Auth::login($user);
    request()->session()->regenerate();

    return redirect()->intended('/dashboard');
});
```

`user()` 会检查 state；如果回调不属于当前浏览器会话，会抛出 `InvalidStateException`。捕获后让用户重新登录。

| 方法 | 返回 |
| --- | --- |
| `getId()` | 用户的 `sub`，即稳定 ID。关联账户时保存它，不要用邮箱。 |
| `getName()`、`getNickname()`、`getEmail()` | 资料字段，在权限范围允许且用户填写过时返回。 |
| `getAvatar()` | `picture` 声明。 |
| `getRaw()` | 全部已授权的声明，包括 `email_verified`、[可选资料字段](../guide/profiles-preferences.md)和偏好设置。 |
| `token`、`refreshToken`、`expiresIn` | OAuth Token。只有应用需要代表用户调用 Users.au API 时才保存。 |

提供方默认申请 `openid profile email`。如果要读取或修改用户的语言、时区和主题，加上偏好设置权限范围：`Socialite::driver('usersau')->scopes(['preferences:read', 'preferences:write'])->redirect()`。

## 退出登录

退出时同时退出应用和 Users.au。Socialite 不处理这一步；缺少它时，下次登录会直接带着同一个账户返回。见[退出登录](../guide/oauth-oidc.md#sign-out)。

```php
Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect()->away(config('services.usersau.host').'/logout?'.http_build_query([
        'continue' => url('/'),
    ]));
})->name('logout');
```

`continue` 必须与项目中保存的某个返回地址或已登记的回调地址完全一致。

## 常见问题

| 问题 | 原因和处理 |
| --- | --- |
| `InvalidStateException` | 跳转和回调之间丢了会话 Cookie，或回调被打开了两次。检查会话域名和安全 Cookie 设置。 |
| `Driver [usersau] not supported` | 没有注册 `SocialiteWasCalled` 监听器。 |
| `invalid_client` | Client ID 或 Client Secret 错误，或应用没有 Client Secret。 |
| 回调因为 `redirect_uri` 失败 | `USERSAU_REDIRECT_URI` 与登记的回调地址不一致，需完全一致。 |

[README](https://github.com/Users-au/socialite-provider) · [SocialiteProviders 安装说明](https://socialiteproviders.com/usage/) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)
