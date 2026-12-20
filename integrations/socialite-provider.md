---
description: "Use Users.au as an OAuth provider in Laravel Socialite when your app owns its sign-in controllers and user model: install, configure, callback, account linking and sign-out."
---

# Laravel Socialite

![A Users.au account connected through Socialite](/images/integrations/socialite.svg)

Use `users-au/socialite-provider` when your Laravel app already owns its sign-in controllers and user model. The provider handles the OAuth redirect, the code exchange and the user's profile. Your app decides how to find or create the local account and what the person may do. If you would rather have ready-made routes and account syncing, use the [Laravel Client](laravel-client.md).

Version 2 needs PHP 8.5 and Laravel 12.

## Register the application

In **Connected applications (OAuth)**, create an application with a client secret. Add your callback URL exactly, for example `https://app.example.com/auth/usersau/callback`, and save your home page as a return address for sign-out.

## Install and configure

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

Register the provider when Socialite starts. In Laravel 11 and 12, add this to `AppServiceProvider::boot()`:

```php
use Illuminate\Support\Facades\Event;
use SocialiteProviders\Manager\SocialiteWasCalled;
use SocialiteProviders\Usersau\UsersauExtendSocialite;

Event::listen(SocialiteWasCalled::class, [UsersauExtendSocialite::class, 'handle']);
```

## Sign in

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

`user()` checks the state and fails with `InvalidStateException` if the callback does not belong to this browser session. Catch it and send the person back to sign in.

| Method | Returns |
| --- | --- |
| `getId()` | The user's `sub`, the stable ID. Store it, not the email, to link accounts. |
| `getName()`, `getNickname()`, `getEmail()` | Profile values, when the scopes allow them and the user has them. |
| `getAvatar()` | The `picture` claim. |
| `getRaw()` | All granted claims, including `email_verified`, the [optional profile fields](../guide/profiles-preferences.md) and preferences. |
| `token`, `refreshToken`, `expiresIn` | The OAuth tokens. Store them only if your app calls Users.au APIs for the user. |

The provider requests `openid profile email`. To read or change the user's language, time zone and theme, add the preference scopes: `Socialite::driver('usersau')->scopes(['preferences:read', 'preferences:write'])->redirect()`.

## Sign out

Sign the person out of Users.au as well as your app. Socialite does not do this, and without it the next sign-in returns with the same account. See [Sign out](../guide/oauth-oidc.md#sign-out).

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

`continue` must exactly match a return address saved in the project, or a registered redirect URI.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| `InvalidStateException` | The session cookie was lost between the redirect and the callback, or the callback was opened twice. Check the session domain and secure-cookie settings. |
| `Driver [usersau] not supported` | The `SocialiteWasCalled` listener is not registered. |
| `invalid_client` | The Client ID or secret is wrong, or the application has no client secret. |
| The callback fails because of `redirect_uri` | `USERSAU_REDIRECT_URI` differs from the registered callback. Match it exactly. |

[README](https://github.com/Users-au/socialite-provider) · [SocialiteProviders installation](https://socialiteproviders.com/usage/) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)
