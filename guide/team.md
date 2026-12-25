---
description: "Invite colleagues to the admin of a Users.au project, remove them again, and transfer the project to another owner."
---

# Team

<Places on="admin" />

The team are the people who can open the project admin. They are not the users of your website: those are under [Users](users.md).

What a person can do there depends on their [role](#roles).

## Your team {#members}

<Where to="team" />

![The Team page with the owner, the members and the roles](/images/en/team.webp)

1. **Add.** Invites a person.
2. **⋯** Change the role of a member, or remove them. Removing takes their access away at once.
3. **Create role.** For when none of the ready-made roles fits.

The **⋯** of the owner has **Transfer ownership**: it makes another member the owner.

## Invite someone {#invite}

<Where to="invite" again />

![The Add team member window](/images/en/invite.webp)

1. The person's email address.
2. **Select a role.** Below it you read what the role can do. You can change it later.
3. **Add.** They get an email with a link to join.

Until they accept, they are in the list with **Invited**. If you used the wrong address, press **⋯**, then **Cancel invitation**.

An invitation is valid for **7 days**. After that it says **Expired** and can no longer be accepted. To send it once more, press **⋯**, then **Send again**: the 7 days start again.

### How many people {#seats}

Your plan sets how many people can be on the team. At the top of the list you see how many seats are used: the owner, everyone who joined, and invitations that can still be accepted. An expired invitation takes no seat, so it can only be sent again when one is free.

After a change to a smaller plan everyone who joined keeps their access. You can invite again when a seat is free.

## Ready-made roles {#roles}

<div class="levels">

| | Administrator | Support | Developer | Viewer |
| --- | --- | --- | --- | --- |
| Users | Manage | Manage | — | View |
| Applications and domains | Manage | — | Manage | View |
| Sign-in, appearance and other settings | Manage | View | View | View |
| Activity | View | View | — | View |
| Delete users | ✓ | — | — | — |
| Delete applications and domains | ✓ | — | — | — |

</div>

The **Project Owner** can do everything. Only the owner manages the team, the subscription and [server applications](server-user-management.md), and can delete the project.

## Make your own role {#own-role}

<Where to="role" again />

![A new role called Help desk, with a level for each part of the project](/images/en/role.webp)

1. **Start from.** Choose the ready-made role that comes closest. Then you only change what is different.
2. **A level for each part.** **Hidden**: they do not see it. **View**: they can look, not change. **Manage**: they can work with it.
3. **Take care with these.** Deleting is switched on separately. It only works for parts set to **Manage**.

Only people who may manage applications see their secrets.

A change to a role applies to all its members at once. To change or delete a role you made, press **⋯** beside it. Before you delete a role, give its members and open invitations another one. The ready-made roles cannot be changed: make your own and start from one of them.
