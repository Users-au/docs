---
description: "已有登录控制器和用户模型的 Laravel 应用，可在 Socialite 中把 Users.au 作为 OAuth 提供方。"
---

# Laravel Socialite

已有 Laravel 登录控制器和用户模型的应用，可以使用 `users-au/socialite-provider`。

```sh
composer require users-au/socialite-provider
```

1. 在 `config/services.php` 增加 `usersau`，配置 `client_id`、`client_secret`、`redirect` 和 `host`。其中 `host` 是 Users.au 项目的源地址，`redirect` 是已登记的完整应用回调地址。
2. 按当前 Laravel 版本的说明登记 `SocialiteWasCalled` 事件监听器。
3. 通过 `Socialite::driver('usersau')->redirect()` 发起登录。在回调中调用 `Socialite::driver('usersau')->user()`，验证 state 并获取资料。
4. 通过签发方和用户主体标识关联本地账户。建立会话前，检查应用的成员资格与权限。
5. 退出时同时退出应用和 Users.au。Socialite 不处理这一步；缺少它时，下次登录会直接带着同一个账户返回。见[退出登录](../guide/oauth-oidc.md#sign-out)。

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

Provider 2 将标准 `sub` 用作 Socialite ID，将 `picture` 映射为头像，并通过 `getRaw()` 提供已授权的声明。可选声明可能缺失。Client Secret 应保存在后端。

[Provider 配置和用户字段](https://github.com/Users-au/socialite-provider) · [SocialiteProviders 安装说明](https://socialiteproviders.com/usage/)
