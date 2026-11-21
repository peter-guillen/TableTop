import ROLE_PERMISSIONS from "../constants/permissions.js";

// Always runs after checkAuthenticated, which has already loaded the user's
// current role from the database into req.user.role. So a role change made in
// the admin page still applies on the user's next request, without a second
// database lookup here.
//
// Takes one permission name from shared/constants/permissions.js, for example
// checkAuthorization("content:edit").
const checkAuthorization = (permission) => {
  return (req, res, next) => {
    const allowed = ROLE_PERMISSIONS[req.user.role] ?? [];
    if (!allowed.includes(permission)) {
      return res
        .status(403)
        .json({ error: "Access Forbidden: Unauthorized Role" });
    }
    next();
  };
};

export default checkAuthorization;
