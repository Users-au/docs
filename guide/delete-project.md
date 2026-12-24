---
description: "Delete a Users.au project, what happens during the 30 days it can be restored, and how the owner restores it."
---

# Delete or restore a project

<Places on="admin console" />

## Delete it {#delete}

Only the project owner can do this.

<Where to="delete" />

![The danger zone with the button to delete the project](/images/en/delete-project.webp)

1. **Delete this project.** Opens the confirmation.

Type the project name and the code emailed to the owner to confirm.

The project goes offline at once: its sign-in pages, hosted account pages and OAuth endpoints stop working, and its addresses show a page saying it has been deleted and when it will be deleted for good. Connected applications can't sign anyone in until the project is restored. For 30 days Users.au keeps the project's data, its Users.au address and its custom domains. The subscription doesn't renew and ends with the current billing period.

## Restore it {#console}

<Where to="projects" />

Within those 30 days the owner can select **Restore** in the project list on my.users.au. Everything works again with the same users, applications, keys and addresses. If the subscription has ended in the meantime, choose a plan when restoring. After the owner restores a project, they can't restore it again for 30 days; contact support if you need to. After 30 days the project, its users and its data are deleted for good. The owner receives an email when the project is deleted, 7 days before it is deleted for good, and when that happens.
