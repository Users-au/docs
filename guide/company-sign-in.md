---
description: "Company sign-in with SAML 2.0: let the people of a company sign in to your Users.au project with Microsoft Entra ID, Okta, Google Workspace or another service."
---

# Company sign-in (SAML)

<Places on="admin" />

A business customer often wants its people to use the account they already have at work. Connect the company once: whoever enters an address of its email domains is sent there to sign in and comes back signed in to your app. Your app needs no change. Works with Microsoft Entra ID, Okta, Google Workspace and every other SAML 2.0 service.

Only the project owner can connect companies. You can set up and try a connection before you turn it on.

## Add a company {#add}

<Where to="new-company" />

![The form for a new company with its name and email domains](/images/en/company-new.webp)

1. **Company.** The name your users see when something goes wrong.
2. **Email domains.** What comes after the @ in the addresses of its people. Press **Add** after each one. Domains anyone can get an address of, such as gmail.com, are not possible, and a domain belongs to one company only.
3. **Add company.** The next page leads you through the connection.

## Connect it {#connect}

<Where to="company" again />

![The page of a company with the addresses to enter there and its metadata address](/images/en/company-connect.webp)

1. **Reply URL.** Create a SAML 2.0 application at the company and enter this address there. Services call it by different names, see [below](#services).
2. **Entity ID.** Enter this one there too. It is also the address of our metadata file.
3. **How to connect.** A **metadata address** is best: it is read again every day, so a new certificate at the company is picked up automatically. Otherwise use the metadata file, or enter sign-in address, entity ID and certificate by hand.
4. **Metadata address.** You find it in the application you created at the company.
5. **Connect.**

Give people access to the new application at the company as well. Otherwise the company refuses them.

## Try it and turn it on {#turn-on}

<Where to="company" again />

![Trying the sign-in, what the company sent, and the settings of the connection](/images/en/company-turn-on.webp)

1. The result of the last try and what the company sent. If it did not work, the reason is shown here.
2. **Try sign-in.** Sign in at the company once with your own account there. Nobody is signed in to your project.
3. **Sign in with the company account.** Turns the connection on.
4. **Only with the company account.** Closes every other way for people with these domains: passwords, email codes, passkeys, social accounts and password reset. Whoever leaves the company can no longer sign in. The try has to work first.
5. **Create accounts automatically.** People get an account at their first sign-in, also while registration is closed. When it is off, only people who already have an account can come in.
6. **The company checks the second step.** Leave it on when the company asks for a second step itself. When it is off, the extra check from your [sign-in settings](sign-in-settings.md) is asked as well.

Further down you can change the name and domains. **Attribute names** are only needed when email or name are missing after a try. The **sign-in link** takes people straight to their company, for example from its intranet.

To create accounts before the first sign-in and block whoever leaves, turn on [people sync](people-sync.md).

## What people see {#people}

- Whoever enters an address of the company's domains goes to the company, and back to your app after signing in there. Somebody who is already signed in at the company often sees nothing of it.
- On a sign-in page that shows several ways, they can also press **Use your company account**.
- The first sign-in with an address that already has an account here connects that account. Nobody gets a second one.
- Opening your app from the company's own list of applications works too.

In [Sign-in activity](users.md#activity), these sign-ins show the name of the company.

## Names in common services {#services}

| Service | Reply URL | Entity ID | Metadata |
| --- | --- | --- | --- |
| Microsoft Entra ID | Reply URL (Assertion Consumer Service URL) | Identifier (Entity ID) | App Federation Metadata Url |
| Okta | Single sign-on URL | Audience URI (SP Entity ID) | Metadata URL |
| Google Workspace | ACS URL | Entity ID | Download the metadata file |

At Okta and Google, choose the email address as **Name ID**. Microsoft Entra ID sends it without further settings.

## When it does not work {#problems}

The page of the company shows why the last sign-in failed.

| Message | What to do |
| --- | --- |
| The company refused the sign-in. | Give the person access to the application at the company. |
| The company sent no email address. | Send the email address as **Name ID** or as an attribute. If the attribute has an unusual name, enter it under **Attribute names**. |
| The email address does not belong to the domains of this company. | Add the domain, or have the person use the address of the company. |
| The signature does not match the certificate. | The company has a new certificate. Connect again with its current metadata. |
| The answer is signed with an old method. | Choose RSA with SHA-256 at the company. |
| The answer is encrypted. | Turn off assertion encryption at the company. The connection itself is always encrypted. |

## Technical details {#details}

- SAML 2.0 Web Browser SSO: requests with HTTP-Redirect, answers with HTTP-POST.
- The answer or the assertion must be signed with RSA and SHA-256 or stronger. Users.au does not sign its requests.
- Signing out of your app does not sign people out at the company.
- For your app nothing changes: it gets the same [OAuth and OpenID Connect](oauth-oidc.md) tokens, and `sub` stays the same for a person.
