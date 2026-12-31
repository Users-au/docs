---
description: "Write the emails your users get from Users.au yourself: subject and text in each language, with a preview and a test."
---

# Emails to your users

<Places on="admin" />

Users.au sends your users an email when they need a code or a link, and when something about the security of their account changes. The emails carry your name, logo and colour. You can also write the subject and text yourself.

## Write an email {#write}

<Where to="email" />

![The password email with subject, text and preview](/images/en/email.webp)

1. **Language.** Each language has its own text. An email you wrote in English only goes out with the standard text in the other languages. You see this list when your sign-in pages have several languages.
2. **Subject** and **Text.** Write normally and leave an empty line between paragraphs.
3. **Insert.** Puts a name, code or link where the cursor is. It appears in double braces, such as `{{first_name}}`, and is filled in for each person.
4. **Preview.** Shows the email with an example person while you write.
5. **Send me a test.** Sends the text as it is on the page to your own address, before you save it.
6. **Save.** The next email of this kind uses your text.

To go back, press **⋯** and **Use the standard text**.

## The emails {#emails}

| Email | When it is sent | Must contain |
| --- | --- | --- |
| Sign-in code | Somebody signs in or signs up with an email code | `{{code}}` |
| Confirm email address | A user has to confirm their address | `{{link}}` |
| Reset password | A user has forgotten their password | `{{link}}` |
| Invitation to set a password | You [invite](users.md) a user who has no password yet | `{{link}}` |
| Invitation | You invite a user who signs in without a password | `{{link}}` |
| New sign-in | A user signs in from a new device or place | |
| Password changed | The password was changed | |
| Passkey added, passkey removed | A user changed their passkeys | |
| Two-factor authentication on, off | A user turned it on or off | |

## Turn an email off {#switch}

**New sign-in** has a switch in the list of emails. Turn it off if your users should not get an email for each new device or place. The sign-in still shows under **Sign-in activity**.

All other emails always go out. Your users need the codes and links to get in, and the emails about passwords, passkeys and two-factor authentication tell them when somebody else changed their account.

## Format {#format}

| Write | To get |
| --- | --- |
| `**important**` | Bold text |
| `# Welcome` | A heading |
| `- first` | A list |
| `[Reset password]({{link}})` on a line of its own | A button |
| `{{code}}` on a line of its own | The code, large |
| `[Ask us](mailto:help@example.com)` | A link to your mailbox |

- Links can lead to your sign-in page or an email address. Links to a website, your own included, are not accepted: these emails come from Users.au. The logo leads to your sign-in page.
- HTML is not used; it would appear as text.
- When a value is not known, such as the place of a sign-in or a first name, its whole line is left out. **Greeting** always fits: “Hi Alex,” or “Hi there,”. The standard text has no greeting when the first name is not known.

## Which language is used {#language}

An email uses the language of the page your user is looking at. An email without a page, such as an invitation or a new sign-in, uses the language the user chose for their account, or else the language of your project. If your sign-in pages have only one language, all emails use it.
