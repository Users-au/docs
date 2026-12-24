---
description: "Brand the hosted Users.au sign-in and account pages, and set where people return after signing in and signing out."
---

# Appearance and return addresses

<Places on="admin" />

## Your logo and colours {#appearance}

<Where to="appearance" />

![Appearance with its sections on the left and a live preview on the right](/images/en/appearance.webp)

1. **Logo.** Shown above the sign-in form. Add a second one for dark mode if yours is hard to see on black.
2. **Theme Colors.** The colour of buttons and links.
3. **Sign-in form layout.** Where the form stands: in the middle, or beside the image.
4. **Background Image.** Upload a wide picture that also looks good cropped.
5. **Live preview.** Follows what you are editing. Switch between computer, tablet and phone, light and dark.
6. **Preview saved pages.** Opens the real pages.

Press a section to open it, and save each section. Until then only the preview changes.

## Return addresses {#return-addresses}

Where people go when they press your logo, after signing in, and after signing out.

<Where to="addresses" />

![Website and return addresses with the website, the address after sign-in and the address after sign-out](/images/en/addresses.webp)

1. **Default website address.** Opens when someone presses your logo.
2. **Return address after direct sign-in.** For people who opened the sign-in page themselves, for example from a bookmark. Open **Default return addresses** to see it.
3. **Return address after sign-out.** A page of your app that signs them out there too.
4. **Save integration settings.**

## For developers {#developers}

Test the hosted sign-in and account pages after a change. Use the same project origin for discovery, token exchange and UserInfo. Confirm all registered callbacks and passkey enrolment when changing domains.

Applications that use [confidential PAR](oauth-oidc.md#pushed-authorization-and-application-context) can supply their own branding and return links from the backend. Set the project's default sign-in return URL to an application entry point that **starts** sign-in, such as `/auth/usersau/redirect` when the integration provides it. The OAuth callback completes sign-in and expects a code and matching state.

Set the **Return address after sign-out** to an application page that ends the application session and shows that the person is signed out, such as `/logout`. Users.au sends people there after they sign out from the hosted account page, and when an application's [sign-out](oauth-oidc.md#sign-out) request has no allowed `continue` address.
