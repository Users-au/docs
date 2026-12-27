---
description: "The sign-in, registration, email code and account pages that the users of a Users.au project see, and which setting changes each part."
---

# What your users see

<Places on="pages" />

These pages carry your logo and colours. You don't build them, and they work on every phone and computer.

## Signing in {#sign-in}

<Where to="sign-in" />

![The sign-in page with logo, email field and other ways to sign in](/images/en/sign-in.webp)

1. **Your logo.** With your colours and background image: see [Appearance](appearance.md).
2. The email address comes first. The next page depends on your [sign-in settings](sign-in-settings.md).
3. **Continue with Passkey.** Fingerprint, face or device PIN, for people who added one.
4. **Continue with Google.** Shows for each [provider](sign-in-settings.md#providers) you turned on.
5. **Other sign-in methods.** For someone who wants another way than the usual one.
6. **Sign up.** Shows only when [new people can create an account](sign-in-settings.md#sign-in-and-access).

## Password, email code and registration {#steps}

<Where to="sign-in" again />

<div class="phones">

![The password page](/images/en/sign-in-password.webp)

![The page for the code from the email](/images/en/sign-in-code.webp)

![The registration page](/images/en/register.webp)

</div>

1. The person types their password. **Remember me** keeps them signed in on this device.
2. **Forgot your password?** Emails a link to set a new one.
3. **Use an email code instead.** Shows when the email code is on.
4. On a new browser, they also type the 6-digit code from their email. The browser is then remembered for 30 days.
5. **Resend code.** If nothing arrives, they should look in the spam folder first.
6. A new person enters their name, email address and a password. A password known from a [data leak](sign-in-settings.md#password-protection) is refused. The account is created after they type the code sent to that address.
7. They agree to your terms and privacy policy.

## Their account {#account}

Each person manages their own account. You don't have to change a password for anyone. The pictures show the theme **Classic**; with [another theme](appearance.md#account-themes) the same things stand in other places.

<Where to="account" />

![The profile page of the account with photo, email and name](/images/en/account-profile.webp)

1. **Manage Account.** Profile, language and theme, password, authentication, devices, and the apps they use.
2. **Select a new photo.** Apps can show it too.
3. **Save.** [Fields you ask for](profile-fields.md) appear under **More about you**.

### Two-step verification, passkeys and devices {#security}

<Where to="account" />

![The authentication page with two-step verification and passkeys](/images/en/account-security.webp)

1. **Enable** under **Two Factor Authentication.** Adds an authenticator app: from then on, they also type a code from it.
2. **Enable** under **Codes by text message.** Adds their mobile number: from then on, they also type a code from a text. Shows when you [turned it on](sign-in-settings.md#text-codes).
3. **Add a passkey.** They can then sign in with a fingerprint, face or device PIN.
4. **Devices signed in.** Shows where they are signed in, and signs other devices out.

### The code from the text message {#text-codes}

<Where to="sign-in" again />

<div class="phones">

![The page for the code from the text message](/images/en/sign-in-text.webp)

</div>

1. After the password, they type the 6-digit code from the text. It works for 10 minutes. Phones offer to fill it in.
2. **Send a new code.** Possible after 30 seconds. The code before it stops working.
3. **Use a recovery code.** For someone without their phone. They got eight of these when they added the number, and each works once. Someone who has none left asks you to [reset their second step](users.md#one-person).
