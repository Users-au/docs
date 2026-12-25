---
description: "Give your users roles and permissions in Users.au, and read them in your website or app when they sign in."
---

# User roles

<Places on="admin" />

A role says what a user may do in your website or app: an editor writes articles, a member books classes. You keep the roles in Users.au, and your website or app gets them when the person signs in. It decides what each role opens.

These are roles of your users. Who of your colleagues can open the project admin is set under [Team](team.md).

## Add a role {#add}

<Where to="roles" />

![The Add role form with a name, key, description and permissions](/images/en/new-role.webp)

1. **Name.** For you and your team.
2. **Key.** What your code checks. It is made from the name, and you can write another one. It cannot be changed later.
3. **Description.** Optional.
4. **Permissions.** Optional. Useful when your code checks single actions, such as `classes:edit`, and several roles may do the same. Permissions of your other roles are offered below the field.
5. **Add role.**

Press a role in the list to change it, see who has it, or delete it with **⋯**. Deleting a role takes it away from everybody who had it.

## Give roles to a user {#give}

<Where to="users" />

![The page of a user with their roles and the button Change roles](/images/en/user-roles.webp)

1. Open the user. **Roles** shows what they have.
2. Press **Change roles**, tick the roles and save. A user can have several.

The person gets a new role the next time they sign in, or when your app renews its token. The list of users can be filtered by role.

## Read the roles in your app {#read}

Add `roles` to the scopes your app asks for. The ID token, the access token and the [UserInfo](api-reference.md#userinfo) answer then contain two lists:

```json
{
  "sub": "42",
  "roles": ["instructor", "member"],
  "permissions": ["classes:book", "classes:edit"]
}
```

`permissions` has those of all the user's roles together. Both lists are always there and are empty when the user has none. An app that does not ask for `roles` gets neither.

- Check the role on your server, not only in the page people see.
- A token keeps the roles of the moment it was issued. When a role was taken away and that has to count at once, ask [UserInfo](api-reference.md#userinfo), or [sign the user out everywhere](server-user-management.md).
- With Laravel Socialite: `Socialite::driver('usersau')->scopes(['roles'])`. The lists are in `$user->user`.

## From your own server {#server}

A [server application](server-user-management.md) can list the roles and change those of a user, for example after somebody bought a membership. A [webhook](webhooks.md) tells your server when the roles of a user changed.
