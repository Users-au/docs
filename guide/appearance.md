---
description: "Brand the hosted Users.au sign-in and account pages, and set where people return after signing in and signing out."
---

# Appearance and return addresses

Set project branding and test the hosted sign-in and account pages. Use the same project origin for discovery, token exchange and UserInfo. Confirm all registered callbacks and passkey enrolment when changing domains.

Applications that use [confidential PAR](oauth-oidc.md#pushed-authorization-and-application-context) can supply their own branding and return links from the backend. Set the project's default sign-in return URL to an application entry point that **starts** sign-in, such as `/auth/usersau/redirect` when the integration provides it. The OAuth callback completes sign-in and expects a code and matching state.

Set the **Return address after sign-out** to an application page that ends the application session and shows that the person is signed out, such as `/logout`. Users.au sends people there after they sign out from the hosted account page, and when an application's [sign-out](oauth-oidc.md#sign-out) request has no allowed `continue` address.
