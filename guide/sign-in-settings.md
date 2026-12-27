---
description: "Choose how people create accounts and sign in to your Users.au project, how strong sign-in must be, CAPTCHA and the automatic sign-out time."
---

# Sign-in settings

<Places on="admin" />

Sign-in settings apply to the whole Users.au project. Test each enabled path with a regular account in a separate browser session before requiring it for everyone.

## How people sign in {#sign-in-and-access}

<Where to="flow" />

![The Sign-in page: sign-in steps, main way to sign in, other ways, the extra check and new people](/images/en/flow.webp)

1. **See the pages.** Shows what people will see, before you save.
2. **How people mainly sign in.** Everyone starts with this.
3. **Other ways people can use.** Email code, passkey, Google and other providers.
4. **Let people reset a forgotten password by email.** Leave it on unless you reset passwords for them.
5. **After the password, is another check needed?** An email code or an authenticator app protects people whose password was stolen.
6. **Codes by text message.** Lets people get the code of the second step [by text message](#text-codes).
7. **Let new people create an account.** Turn it off when only invited people may come in.
8. **Block disposable email signups.** Turn this on under **New people** to use the built-in list immediately after saving. No setup is needed.
9. **Manage email domains.** Open the list to search it or make exceptions for this project.

The page is arranged by the pages people see when they sign in. **Sign-in steps** at the top stays in view and updates as you change settings. Select a step, or **See the pages**, to open a drawing of each page, for a new browser, a usual browser or a new person. Nothing changes for users until you save; the save step tells you whether any active account would be locked out or must set something up first.

| Section | What to configure |
| --- | --- |
| Sign-in page | How people mainly sign in: **Email, then password** (recommended), **Email and password together**, or **Email, then an email code**. |
| Other ways people can use | Turn the email code or password, passkeys and each third-party provider on or off. Every row says where people find it. Turning a provider off keeps its app details, so you can turn it back on later. Before you offer a provider, register its callback on your Users.au project domain. A switch that can't change under the current settings says why. For passkeys, also choose whether to suggest adding one after sign-in. |
| After the password, is another check needed? | **No**: the password is enough. **New browsers need an email code** (recommended, the default): the browser is then remembered for 30 days and asked again after a password change. **An email code every time**. **An authenticator app or passkey every time**, or passkey only: email-code sign-in is turned off, and people who have neither set one up at their next sign-in. The page shows how many active accounts still have to. |
| New people | Whether new people can create an account. A new account is created only after the code sent to its email address is entered. |

### Manage email domains {#signup-domains}

Users.au checks two public lists daily and keeps a separate list of reported domains. If an update fails, the last good list stays in use. Registration protection is off by default. When enabled, it checks the domain locally for password, email code and social signups. List providers never receive signup addresses. Existing users can still sign in.

<Where to="flow-domains" again />

![Search the built-in list and manage project rules](/images/en/flow-domains.webp)

1. **Search domains.** Check whether a domain appears in the built-in list. A new disposable domain may be missing.
2. **Remove.** Allow this domain for this project. Updates keep the exception. Select **Restore** to undo it.
3. **Add domain.** Enter a domain such as `example.com`, choose **Block** or **Allow**, then select **Add**.
4. **Project rules.** Review your changes or select **Delete** to return a domain to the default rules. You can add up to 100 domains to each list. Rules include subdomains. Allow rules take priority.
5. **Done.** Return to the settings page, then save and confirm your sign-in rules. **Cancel** discards changes made in the dialog.

### See the pages before you save {#see-the-pages}

<Where to="flow-pages" again />

![The drawing of the sign-in page beside the settings](/images/en/flow-pages.webp)

1. Choose who is signing in: someone on a **New browser**, on their **Usual browser**, or a **New person**.
2. Press a step to see its page.
3. **Check a specific account.** Shows the steps for an example account, such as one with an authenticator app. Nothing is sent and no setting changes.

### How the ways work together {#how-ways-work-together}

When several ways are on, everyone starts with the main one you chose. The password page has a **Use an email code instead** button, and the email code page has **Use a password instead**. Passkey and third-party buttons are on the sign-in page. The sign-in page doesn't switch by account, because that would reveal who has an account and how they sign in.

The email code also follows Facebook and Microsoft sign-in, because they don't confirm email addresses. Accounts with an authenticator app, or a number for [codes by text message](#text-codes), use that instead of the email code. An email code is not a second factor: two codes to the same mailbox still depend on that mailbox. Only **An authenticator app or passkey every time** counts as multi-factor authentication.

When you turn on **An authenticator app or passkey every time**, everyone who is signed in has to sign in again. Someone who has neither enters their password and a code sent to their email, then sets one up before they get in. With **Passkey only**, or after a third-party sign-in, they add a passkey. Someone who can't receive that email can't sign in until you help them, so check that your users' email addresses work first. You can't save a change that would leave an account with no way to sign in.

The password reset page gives the same confirmation whether or not an account exists, so it can't be used to find out who has an account.

### Codes by text message {#text-codes}

Some people don't want to install an authenticator app. Turn on **Codes by text message** under **After the password, is another check needed?**, and they can add their mobile number instead. After their password they then type a code that is sent to their phone.

- **Who uses it.** Everyone chooses for themselves on their [account page](user-pages.md#security). With **An authenticator app or passkey every time**, a code by text message counts as well, and people can add their number while they sign in. With **Passkey only** it does not count.
- **Which numbers.** Australian mobile numbers, which start with +61 or 04.
- **How many texts.** Your plan includes a number of texts for each calendar month; this section shows how many were used. A long text counts as more than one. You get an email before they run out. The last fifth is kept for people who already use text messages, so new numbers can't be added then.
- **When no texts are left.** Nobody gets a code by email instead, because that would weaken the second step. People sign in with a recovery code, a passkey or their authenticator app, or you [reset their second step](users.md#one-person).
- **When you turn it off.** People who used it sign in without this step. If everyone needs a second step, they add another one at their next sign-in.

An authenticator app or a passkey is safer: a phone number can be taken over by someone who tricks the phone company. A phone number can't replace the email address on the sign-in page.

### Google and other providers {#providers}

People can sign in with an account they already have. You register your project with the provider once, and copy two values.

<Where to="provider" again />

![The Google settings with the redirect address, Client ID and Client Secret](/images/en/provider.webp)

1. **Authorized redirect URIs.** Copy this address into the provider's console. It changes when you change your [primary domain](custom-domain.md).
2. **Client ID.** Copy it from the provider.
3. **Client Secret.** Copy it from the provider. It is hidden after saving.
4. **Save.** Then turn the provider on in the list, and try it in a separate browser window.

The page has the steps for each provider, with links to its console.

## Leaked passwords and password guessing {#password-protection}

Always on. There is nothing to set up.

- **Leaked passwords.** When someone chooses a password that appears in a known data leak, they are asked for a different one. This applies to registration, password changes, password resets and accounts you create. Passwords already in use are not checked. The password never leaves Users.au: only five characters of its fingerprint are compared with the public list of [Have I Been Pwned](https://haveibeenpwned.com/Passwords).
- **Password guessing.** After many wrong passwords for one account, or from one IP address, signing in with a password pauses for up to 15 minutes. The page says how long to wait. A browser remembered after an email code can go on, and so can a place the person signed in from recently. If one IP address tries many accounts, only remembered browsers can go on there. Resetting the password ends the pause for that account.

A pause appears as **Blocked** in [Sign-in activity](users.md#activity).

## Bot protection {#bot-protection}

Asks for a short check that a real person is there. It covers signing in with an email code, registration and forgotten passwords.

<Where to="captcha" />

![Bot protection with the switch, the verification service and its two keys](/images/en/captcha.webp)

1. **Enable CAPTCHA verification.** Turns the check on.
2. **Verification service.** Cloudflare Turnstile, or Google reCAPTCHA.
3. **Site identifier (Site Key).** From your account with the service. Needed when you use your own domain; the built-in keys work only on the project's Users.au address.
4. **Server secret (Secret Key).** From the same place.
5. **Save.** Then test registration on your sign-in address before you announce it.

## Automatic sign-out {#sessions}

People who do nothing for this long have to sign in again.

<Where to="session" />

![Automatic sign-out with the allowed minutes without activity](/images/en/session.webp)

1. **Allowed inactivity (minutes).** The line under it says how long that is, for example 24 hours.
2. **Save.**

It controls the hosted Users.au session. The connected application's session has its own settings. OAuth token lifetimes are set per application under **Token security** in **Applications**; see [token lifetimes](api-reference.md#token-lifetimes). Test what happens when the hosted session expires while an application session is still open.
