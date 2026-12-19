---
description: "Add Users.au hosted sign-in to an existing Laravel application with users-au/laravel-client: install, configure, routes, local accounts, events and troubleshooting."
---

# Laravel Client

`users-au/laravel-client` adds hosted Users.au sign-in to an existing Laravel application. It registers the sign-in, callback, registration, account and sign-out routes, creates or updates the local user on each sign-in, and signs the user in with Laravel's session guard. For a new application, start from the [Laravel Starter Kit](laravel-starter-kit.md). If your app already has its own sign-in controllers, use [Laravel Socialite](socialite-provider.md) instead.

Version 3.3 needs PHP 8.5 and Laravel 12.

## Register the application

1. In **Connected applications (OAuth)**, create an application with a client secret.
2. Add the callback URL `https://app.example.com/auth/usersau/callback`, plus `http://localhost:8000/auth/usersau/callback` for development.
3. Save the app's home page as a return address, so sign-out can come back to it.
4. Copy the Client ID and secret.

## Install

```sh
composer config repositories.usersau-laravel vcs https://github.com/Users-au/laravel-client
composer require users-au/laravel-client:^3.3
php artisan vendor:publish --provider="Usersau\UsersauLaravelClient\UsersauLaravelClientServiceProvider"
php artisan migrate
```

Packagist can lag behind the GitHub releases, so add the repository as shown. The migration adds `usersau_id`, `usersau_access_token` and `usersau_refresh_token` to the `users` table.

## Configure

Add the Users.au entry to `config/services.php`:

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

Make the new columns fillable and keep the tokens out of JSON responses:

```php
// app/Models/User.php
protected $fillable = ['name', 'email', 'usersau_id', 'usersau_access_token', 'usersau_refresh_token'];
protected $hidden = ['usersau_access_token', 'usersau_refresh_token', 'remember_token'];
```

`config/usersau.php` holds the package options:

| Option | Default | Notes |
| --- | --- | --- |
| `after_login_url` | `/` | Where the app goes after sign-in. |
| `after_register_url` | `/` | Where the app goes after registration. |
| `after_logout_url` | `/` | Where Users.au returns after sign-out. |
| `scopes` | `openid profile email preferences:read preferences:write` | Request only the scopes your app uses. |
| `user_model` | `App\Models\User` | The local user model. |
| `profile_photo_column` | `null` | Set a column name to store the user's picture URL. |
| `middleware` | `['web']` | Middleware for the package routes. |
| `routes_enabled` | `true` | Set to `false` if your app has its own controllers and only uses the package's services. |
| `par_enabled` | `true` | Uses [pushed authorization](../guide/oauth-oidc.md#pushed-authorization-and-application-context). Turn on PAR for the application in Users.au, or set this to `false`. |
| `context` | | The name, logos and theme colour shown on Users.au pages for this app. |

## Sign in and sign out

| Route name | Path | Does |
| --- | --- | --- |
| `usersau.login` | `GET /auth/usersau/redirect` | Starts sign-in. |
| | `GET /auth/usersau/callback` | Finishes sign-in and signs the user in. |
| `usersau.register` | `GET /auth/usersau/register` | Starts registration. |
| `usersau.account` | `GET /auth/usersau/account` | Opens the user's Users.au account page. |
| `usersau.logout` | `GET /auth/usersau/logout` | Ends the Laravel session, then the Users.au session. |

```blade
@guest
    <a href="{{ route('usersau.login') }}">Sign in</a>
    <a href="{{ route('usersau.register') }}">Create account</a>
@else
    <a href="{{ route('usersau.account') }}">Account</a>
    <a href="{{ route('usersau.logout') }}">Sign out</a>
@endguest
```

Protect pages with Laravel's `auth` middleware:

```php
Route::middleware('auth')->get('/dashboard', DashboardController::class);
```

## Local accounts

On each sign-in, the package finds the local user by `usersau_id`, which is the user's Users.au `sub`, and creates or updates it with the name, email and tokens. If your `users` table already has accounts, set `usersau_id` on them before you switch to Users.au. Otherwise the first sign-in tries to create a second account with the same email.

To run your own code after sign-in, for example to sync roles or the full profile, listen for the package's event:

```php
use Usersau\UsersauLaravelClient\Events\UserProfileSynchronized;

Event::listen(function (UserProfileSynchronized $event) {
    // $event->user (local model), $event->profile (granted claims), $event->issuer
});
```

The package signs people in. It does not decide what they can do in your app: apply your own roles and permissions.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| You return to the sign-in page with "Unable to login at this time" | The state did not match, often because the session cookie was lost on the way back. Check `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE` and that the callback uses the same domain as the sign-in link. |
| Sign-in fails at once with "Users.au rejected the pushed authorization request" | `par_enabled` is on but PAR is off for the application in Users.au, or the Client ID or secret is wrong. Turn PAR on for the application, or set `par_enabled` to `false`. |
| `invalid_scope` | Remove scopes the project does not support from `usersau.scopes`. |
| A duplicate email error on first sign-in | An existing local account has the same email but no `usersau_id`. Link it first, as described above. |
| The next sign-in reuses the same account without asking | Sign out with `usersau.logout`, which also ends the Users.au session. |

To manage users from Laravel without anyone signing in, use the SDK's `UserManagementClient`. See [Manage users from your server](../guide/server-user-management.md).

[README with every option](https://github.com/Users-au/laravel-client) · [Profile and preferences contract](https://github.com/Users-au/laravel-client/blob/main/docs/identity-preferences.md) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)
