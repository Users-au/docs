---
description: "Brand the hosted Users.au sign-in and account pages, and set where people return after signing in and signing out."
---

# Appearance and return addresses

<Places on="admin" />

## Your logo and colours {#appearance}

<Where to="appearance" />

![Appearance with its sections on the left and a live preview on the right](/images/en/appearance.webp)

1. **Sign-in pages.** The theme these pages start from. Press **Change theme** to [see them all](#themes).
2. **Account pages.** The theme of the pages where people manage their account. It has [themes of its own](#account-themes).
3. **Background.** The scene that comes with your sign-in theme, an image or a video. [More about backgrounds](#background).
4. **Logo.** Shown above the sign-in form and on the account pages. Add a second one for dark mode if yours is hard to see on black.
5. **Theme Colors.** The colour of buttons and links.
6. **Live preview.** Follows what you are editing. Switch between computer, tablet and phone, light and dark.
7. **Test sign-in flow.** Opens your real sign-in page in a new tab, with the saved settings. You stay signed in to the project admin; a user signed in to this project in the same browser is signed out.

Press a section to open it, and save each section. Until then only the preview changes.

## Themes for the sign-in pages {#themes}

A theme decides where the form stands, what is around it, and the fonts, corners and colours to start from. You can still change the fonts and colours afterwards.

<Where to="themes" />

![The theme gallery with drawings of the sign-in page in each theme](/images/en/themes.webp)

1. **Filter.** For example only professional, illustrated or dark themes, or those made for your image.
2. **In use.** The theme your pages have now.
3. **Try it on my page.** Shows your own sign-in page in that theme, on a computer, tablet and phone. Your users see nothing yet.

<Where to="themes" again />

![Trying a theme on the project's own sign-in page](/images/en/theme-preview.webp)

1. **Previous and next theme.** Compare them without going back.
2. **Computer, tablet or phone, light or dark.**
3. **Use this theme.** Your users see it as soon as you confirm.

Your logo, main colour and texts stay when you change the theme. Background, card and field colours, fonts and shadows you changed go back to those of the new theme.

Many themes have a scene of their own, drawn in your main colour. Your image stays saved, but such a theme starts with its scene. You can show the image again under **Background**.

A few themes, such as **Cinema**, are always dark. They use your colours and logo for dark mode, so add a logo that can be seen on black.

## Themes for the account pages {#account-themes}

People manage their profile, password, sign-in methods, devices and apps on the [account pages](user-pages.md#account). A theme decides where the menu and the person's name stand, and how the page is laid out.

<Where to="account-themes" again />

![The theme gallery with drawings of the account pages in each theme](/images/en/account-themes.webp)

1. **Account pages.** Next to it are the themes for the sign-in pages. The two are chosen separately.
2. **In use.** The theme your account pages have now. It is **Classic** until you choose another.
3. **Try it on my page.** Shows an account page with your logo and colours. Your users see nothing yet.

<Where to="account-themes" again />

![Trying a theme on the account pages with the project's own logo and colours](/images/en/account-theme-preview.webp)

1. **Previous and next theme.** Compare them without going back.
2. **Computer, tablet or phone, light or dark.**
3. **Use this theme.** Your users see it as soon as you confirm.

Your logo, colours and fonts stay as they are, and so do your sign-in pages. On a phone the menu folds away or moves to the bottom of the screen.

## An image or a video as background {#background}

New projects start without a background image. Every theme can show its own scene, your image or your video. In **Appearance**, open **Background**.

<Where to="appearance" again />

![The section Background with Video chosen, and the preview on the right](/images/en/background.webp)

1. **From the theme**, **Image** or **Video.** With **Image** or **Video**, the image itself is chosen in **Background Image** just below.
2. **Web address of the video.** The address of an MP4 or WebM file, starting with `https`. Put the file on your own website or storage. The address of a YouTube or Vimeo page does not work.

The video plays without sound, again and again, and has a button to stop it. Keep it short and under about 10 MB.

Choose an image as well. People see it until the video starts, on phones that save power, when their device asks for less motion, and when the video cannot be played.

Themes with the form beside the scene show only the form on a phone. The video is not loaded there.

## Words and a drawing beside the form {#beside-the-form}

Themes where the form stands on one side, such as **Colour panel**, **Mosaic**, **Magazine** and **Postcard**, have room for a message. In **Appearance**, open **Beside the form**.

<Where to="appearance" again />

![The section Beside the form with the words on the left and the preview on the right](/images/en/beside-the-form.webp)

1. **Language.** Write the words once for each language you need. For a language you leave empty, people see the words in your default language.
2. **Heading** and **Text.** Plain text. In the theme **Colour panel** your project name stands there until you write a heading.
3. **Drawing.** Only in the theme **Colour panel**: rings, waves or orbits that move slowly, or rings that stand still. They also stand still for people who asked their device for less motion.

For an animation of your own, choose **Image** under **Background** and enter the web address of an animated SVG in **Background Image**. It plays as a picture: scripts inside it do not run, so animate it with CSS or SMIL.

On a phone the words are hidden, except in the theme **Postcard**.

## Return addresses {#return-addresses}

Where people go when they press your logo, after signing in, and after signing out.

<Where to="addresses" />

![Website and return addresses with the website, the address after sign-in and the address after sign-out](/images/en/addresses.webp)

1. **Default website address.** Opens when someone presses your logo.
2. **Return address after direct sign-in.** For people who opened the sign-in page themselves, for example from a bookmark. Open **Default return addresses** to see it.
3. **Return address after sign-out.** A page of your app that signs them out there too.
4. **Save.**

## For developers {#developers}

Test the hosted sign-in and account pages after a change. Use the same project origin for discovery, token exchange and UserInfo. Confirm all registered callbacks and passkey enrolment when changing domains.

Applications that use [confidential PAR](oauth-oidc.md#pushed-authorization-and-application-context) can supply their own branding and return links from the backend. Set the project's default sign-in return URL to an application entry point that **starts** sign-in, such as `/auth/usersau/redirect` when the integration provides it. The OAuth callback completes sign-in and expects a code and matching state.

Set the **Return address after sign-out** to an application page that ends the application session and shows that the person is signed out, such as `/logout`. Users.au sends people there after they sign out from the hosted account page, and when an application's [sign-out](oauth-oidc.md#sign-out) request has no allowed `continue` address.
