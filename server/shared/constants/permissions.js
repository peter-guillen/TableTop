// What each role is allowed to do. This is the only place that maps roles to
// permissions: routes check a permission with checkAuthorization, and the
// client reads the current user's list from GET /api/auth/me.
//
// - content:edit     create and update library content (powers, items, ...)
// - content:delete   delete library content, and open the admin page
// - activity:view    read the activity log
// - characters:play  create, edit and delete your own characters
// - users:manage     list users, change roles, delete accounts
const ROLE_PERMISSIONS = {
  admin: [
    "content:edit",
    "content:delete",
    "activity:view",
    "characters:play",
    "users:manage",
  ],
  moderator: [
    "content:edit",
    "content:delete",
    "activity:view",
    "characters:play",
  ],
  editor: ["content:edit", "characters:play"],
  user: ["characters:play"],
  guest: [],
};

export default ROLE_PERMISSIONS;
