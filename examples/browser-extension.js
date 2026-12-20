function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

// Call this from an extension action initiated by the user.
async function signIn(issuer, clientId) {
  const redirectUri = chrome.identity.getRedirectURL('oauth/callback');
  const state = crypto.randomUUID();
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64url(new Uint8Array(digest));

  const authorization = new URL('/oauth/authorize', issuer);
  authorization.search = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'openid profile email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });

  const returnUrl = await chrome.identity.launchWebAuthFlow({
    url: authorization.href,
    interactive: true,
  });
  if (!returnUrl) {
    throw new Error('Sign-in was closed.');
  }

  const callback = new URL(returnUrl);
  const expected = new URL(redirectUri);
  if (callback.origin !== expected.origin || callback.pathname !== expected.pathname
    || callback.searchParams.get('state') !== state || callback.hash) {
    throw new Error('Unexpected sign-in response.');
  }

  const code = callback.searchParams.get('code');
  if (callback.searchParams.has('error') || !code) {
    throw new Error('Sign-in did not return an authorization code.');
  }

  const response = await fetch(new URL('/oauth/token', issuer), {
    method: 'POST',
    credentials: 'omit',
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      redirect_uri: redirectUri,
      code,
      code_verifier: verifier,
    }),
  });
  if (!response.ok) {
    throw new Error('Could not exchange the authorization code.');
  }

  return response.json();
}
