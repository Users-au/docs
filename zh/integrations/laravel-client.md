---
description: "用 users-au/laravel-client 为已有 Laravel 应用接入 Users.au 托管登录：安装、配置、路由、本地账户、事件和常见问题。"
---

# Laravel Client

`users-au/laravel-client` 为已有 Laravel 应用接入 Users.au 托管登录。它注册登录、回调、注册、账户和退出路由，每次登录时创建或更新本地用户，并用 Laravel 的会话守卫让用户登录。新应用建议从 [Laravel Starter Kit](laravel-starter-kit.md) 开始；如果应用已经有自己的登录控制器，请改用 [Laravel Socialite](socialite-provider.md)。

3.3 版需要 PHP 8.5 和 Laravel 12。

## 登记应用

1. 在 **应用接入（OAuth）** 中创建一个带 Client Secret 的应用。
2. 填写回调地址 `https://app.example.com/auth/usersau/callback`，开发时再加 `http://localhost:8000/auth/usersau/callback`。
3. 把应用首页保存为返回地址，退出登录后才能回到这里。
4. 复制 Client ID 和 Client Secret。

## 安装

```sh
composer config repositories.usersau-laravel vcs https://github.com/Users-au/laravel-client
composer require users-au/laravel-client:^3.3
php artisan vendor:publish --provider="Usersau\UsersauLaravelClient\UsersauLaravelClientServiceProvider"
php artisan migrate
```

Packagist 可能落后于 GitHub 上的版本，所以要像上面这样添加仓库。迁移会在 `users` 表中加入 `usersau_id`、`usersau_access_token` 和 `usersau_refresh_token`。

## 配置

在 `config/services.php` 中加入 Users.au：

```php
'usersau' => [
    'client_id' => env('USERSAU_CLIENT_ID'),
    'client_secret' => env('USERSAU_CLIENT_SECRET'),
    'redirect' => env('USERSAU_REDIRECT_URI'),
    'host' => env('USERSAU_HOST'),
],
```

```env
USERSAU_HOST=https://identity.example.com
USERSAU_CLIENT_ID=your-client-id
USERSAU_CLIENT_SECRET=your-client-secret
USERSAU_REDIRECT_URI=https://app.example.com/auth/usersau/callback
```

让新字段可以批量赋值，并且不要在 JSON 响应中输出 Token：

```php
// app/Models/User.php
protected $fillable = ['name', 'email', 'usersau_id', 'usersau_access_token', 'usersau_refresh_token'];
protected $hidden = ['usersau_access_token', 'usersau_refresh_token', 'remember_token'];
```

`config/usersau.php` 中的选项：

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `after_login_url` | `/` | 登录后跳转的地址。 |
| `after_register_url` | `/` | 注册后跳转的地址。 |
| `after_logout_url` | `/` | 退出登录后 Users.au 返回的地址。 |
| `scopes` | `openid profile email preferences:read preferences:write` | 只申请应用会用到的权限范围。 |
| `user_model` | `App\Models\User` | 本地用户模型。 |
| `profile_photo_column` | `null` | 填写列名后会保存用户头像地址。 |
| `middleware` | `['web']` | 包内路由使用的中间件。 |
| `routes_enabled` | `true` | 应用有自己的控制器、只使用包内服务时设为 `false`。 |
| `par_enabled` | `true` | 使用[推送授权](../guide/oauth-oidc.md#pushed-authorization-and-application-context)。需要在 Users.au 中为应用开启 PAR，否则设为 `false`。 |
| `context` | | Users.au 页面上显示的此应用名称、Logo 和主题色。 |

## 登录和退出

| 路由名称 | 路径 | 作用 |
| --- | --- | --- |
| `usersau.login` | `GET /auth/usersau/redirect` | 发起登录。 |
| | `GET /auth/usersau/callback` | 完成登录并让用户登录应用。 |
| `usersau.register` | `GET /auth/usersau/register` | 发起注册。 |
| `usersau.account` | `GET /auth/usersau/account` | 打开用户的 Users.au 账户页。 |
| `usersau.logout` | `GET /auth/usersau/logout` | 先结束 Laravel 会话，再结束 Users.au 会话。 |

```blade
@guest
    <a href="{{ route('usersau.login') }}">Sign in</a>
    <a href="{{ route('usersau.register') }}">Create account</a>
@else
    <a href="{{ route('usersau.account') }}">Account</a>
    <a href="{{ route('usersau.logout') }}">Sign out</a>
@endguest
```

用 Laravel 的 `auth` 中间件保护页面：

```php
Route::middleware('auth')->get('/dashboard', DashboardController::class);
```

## 本地账户

每次登录时，包会按 `usersau_id`（即用户在 Users.au 的 `sub`）查找本地用户，并用姓名、邮箱和 Token 创建或更新它。如果 `users` 表里已经有账户，请在切换到 Users.au 之前先为这些账户填好 `usersau_id`，否则首次登录会尝试用同一个邮箱再创建一个账户。

如果要在登录后执行自己的逻辑，例如同步角色或完整资料，可以监听包提供的事件：

```php
use Usersau\UsersauLaravelClient\Events\UserProfileSynchronized;

Event::listen(function (UserProfileSynchronized $event) {
    // $event->user (local model), $event->profile (granted claims), $event->issuer
});
```

这个包只负责登录，不决定用户在应用中能做什么，请使用自己的角色和权限。

## 常见问题

| 问题 | 原因和处理 |
| --- | --- |
| 回到登录页并提示 “Unable to login at this time” | state 不匹配，通常是返回途中丢了会话 Cookie。检查 `SESSION_DOMAIN`、`SESSION_SECURE_COOKIE`，并确认回调与登录链接使用同一个域名。 |
| 一开始就失败，提示 “Users.au rejected the pushed authorization request” | `par_enabled` 已开启但 Users.au 中该应用没有开启 PAR，或 Client ID、Client Secret 有误。为应用开启 PAR，或把 `par_enabled` 设为 `false`。 |
| `invalid_scope` | 从 `usersau.scopes` 中去掉项目不支持的权限范围。 |
| 首次登录报邮箱重复 | 已有本地账户使用了同一个邮箱，但没有 `usersau_id`。按上文先关联。 |
| 下次登录不询问就直接用同一个账户 | 用 `usersau.logout` 退出，它会同时结束 Users.au 会话。 |

如果要在没有人登录的情况下从 Laravel 管理用户，请使用 SDK 的 `UserManagementClient`，见[从服务器管理用户](../guide/server-user-management.md)。

[README（全部选项）](https://github.com/Users-au/laravel-client) · [资料与偏好设置约定](https://github.com/Users-au/laravel-client/blob/main/docs/identity-preferences.md) · [OAuth 与 OpenID Connect](../guide/oauth-oidc.md)
