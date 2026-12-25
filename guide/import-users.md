---
description: "Move your users from Auth0, Firebase, Amazon Cognito or a CSV file to Users.au and let them keep their passwords."
---

# Import users

<Places on="admin" />

Move the users of another service to your project. Whenever that service gives out its password hashes, people keep their password and notice nothing. Nobody gets an email.

## Import a file {#import}

<Where to="import" />

![The import page with a Firebase file, its hash parameters, the numbers and the first people](/images/en/import.webp)

1. **Choose files.** The export of the other service, as described below. You can choose several files at once; people with the same email address become one user.
2. **Firebase password hash parameters.** Only shown for a Firebase file.
3. Check the numbers. People without a password sign in with an email code, or set a password with **Forgot your password?**. Turn on one of the two under [Sign-in](sign-in-settings.md) first.
4. **Import.** Keep the page open until it is done. If it was interrupted, choose the same file again: whoever is already there is skipped.

At the end, **Download the result** gives you a CSV file with the old ID and the new Users.au user ID of everyone. Use it to update the IDs in your own data.

The import reads the email address, name, whether the email is verified, whether the person is blocked, when they joined, and the password hash. It doesn't take over photos, two-step verification or passkeys. [Webhooks](webhooks.md) are not told about imported people.

An email address that already has a user in your project is left unchanged. The file is read in your browser. Passwords in plain text are never sent and never imported.

## From Auth0 {#auth0}

1. In the Auth0 Dashboard, export your users as JSON, with the default fields. Unpack the file if it ends in `.gz`.
2. The export has no passwords. Ask Auth0 support for the password hashes; they send them as a separate, encrypted file. See [Export password hashes](https://auth0.com/docs/manage-users/user-migration/export-password-hashes-and-mfa-secrets).
3. In Users.au, choose both files together.

Without the password file, people are imported without a password.

## From Firebase {#firebase}

1. Run `firebase auth:export users.json --format=json` with the Firebase CLI.
2. In the Firebase console, open **Authentication**, then **Users**, then the menu above the list, and copy the password hash parameters.
3. In Users.au, choose the file and paste the parameters.

People who only signed in as a guest or with a phone number have no email address and are not imported.

## From Amazon Cognito {#cognito}

Run `aws cognito-idp list-users --user-pool-id YOUR_POOL > users.json` and choose the file. Cognito doesn't give out password hashes, so people are imported without a password.

## From somewhere else {#csv}

Use a CSV file whose first line names the columns. Only `email` is required.

| Column | Content |
| --- | --- |
| `email` | The email address. |
| `id` | The ID in your old system, for the result file. |
| `name` | The full name. |
| `email_verified` | `true` if the address was confirmed there. |
| `blocked` | `true` for people who may not sign in. |
| `created_at` | When they joined, such as `2024-05-01`. |
| `password_hash` | A bcrypt hash (`$2a$`, `$2b$` or `$2y$`), or a Django hash (`pbkdf2_sha256$…`). Other kinds are left out, and the person is imported without a password. |

## After the import {#after}

- **Password.** People sign in as before. If a new browser asks for an [email code](sign-in-settings.md#sign-in-and-access), they enter it once.
- **Google and other providers.** Set the provider up in Users.au. The first time, people sign in once more with their password or an email code, so that nobody else can take over their account. Then the two are connected.
- **The same address twice.** If the old service had two accounts for one address and only one of them was confirmed, the password is left out, because somebody else may have set it.
