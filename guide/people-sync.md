---
description: "People sync with SCIM 2.0: the directory of a company, such as Microsoft Entra ID or Okta, creates the accounts of its people in your Users.au project and blocks whoever leaves."
---

# People sync (SCIM)

<Places on="admin" />

With people sync, the directory of a company tells your project who joins, who changes name or address, and who leaves. Accounts are ready before the first sign-in, and whoever leaves loses access without anybody here doing anything. Works with Microsoft Entra ID, Okta and other services that speak SCIM 2.0.

It belongs to a company that you [added for company sign-in](company-sign-in.md#add). Only the project owner can turn it on.

## Turn it on {#turn-on}

Scroll to **5. Sync people (SCIM)** and press **Create token**.

<Where to="company" />

![The sync section of a company with its address and a new token](/images/en/company-sync.webp)

1. **Address.** Enter it at the company, see [below](#services).
2. **Token.** Enter it there too. It is shown only once, so copy it now.
3. **New token.** Replaces the token, for example when somebody who knew it leaves. The old one stops working at once.
4. **Turn off sync.** The company can no longer change anything here. All accounts stay as they are.

The section also shows how many people the company has sent, when it was last in contact, and the last problem.

## What happens to accounts {#accounts}

| At the company | In your project |
| --- | --- |
| Somebody is given access to your app | An account is created. It has no password and no email is sent. If the address already has an account, that one is used. |
| The name or email address changes | The account changes too. A name that was changed here stays until the company changes it. |
| Somebody is deactivated or loses access | The account is blocked, and the person is signed out everywhere. |
| The person comes back | The same account is unblocked. |
| Somebody is deleted | The account is blocked, not deleted. You can [delete it](users.md) yourself. |

- A company can only add and change people with an address of its own domains.
- A company cannot unblock somebody whom you blocked yourself.
- **Create accounts automatically** in the settings of the company is about the first sign-in only. With people sync you can turn it off: then only people whom the company has sent can come in.

What the directory did is listed under **Sign-in activity**, and your [webhooks](webhooks.md) report it like every other change.

## Set it up at the company {#services}

### Microsoft Entra ID

1. Open the enterprise application that you use for the sign-in, then **Provisioning**, and choose **Automatic**.
2. Enter the address as **Tenant URL** and the token as **Secret Token**, and press **Test Connection**.
3. Turn provisioning of groups off. Only people are synced.
4. Assign the people and set **Provisioning Status** to **On**. Entra sends changes about every 40 minutes.

### Okta

1. In the app integration, open **General** and choose **SCIM** for provisioning.
2. On the **Provisioning** tab, enter the address as **SCIM connector base URL**, `userName` as **Unique identifier field for users**, and tick **Push New Users** and **Push Profile Updates**.
3. Choose **HTTP Header** as **Authentication Mode** and enter the token.
4. Under **To App**, turn on **Create Users**, **Update User Attributes** and **Deactivate Users**, then assign the people.

## When it does not work {#problems}

| What you see | What to do |
| --- | --- |
| The email address does not belong to the domains of this company. | Add the domain to the company here, or send the address of the company as email. |
| No email address was sent for this person. | Send the email address, or use it as `userName`. |
| Another account already has this email address. | Two accounts would get the same address. Change or delete the other one. |
| The company reports `401`. | The token was replaced or the sync is off. Create a new token and enter it there. |

## Technical details {#details}

- SCIM 2.0 (RFC 7643 and 7644) with a bearer token. `/Users` can be read, created, replaced, changed and deleted.
- Used attributes: `userName`, `externalId`, `displayName`, `name`, `emails` and `active`. Others are accepted and ignored.
- Filters: `eq` on `id`, `userName`, `externalId` and `emails.value`.
- Groups, bulk requests and sorting are not supported. Give [roles](user-roles.md) here or through the [User Management API](server-user-management.md).
- `id` is the ID of the user in your project, the same as `sub` in the tokens.
