const otpType = {
  SIGNUP: "signup",
  FORGOTPASSWORD: "forgotpassword",
  EMAILVERIFICATION: "emailverification",
};

const otpStatus = {
  VALIDATE: "validate",
  DELETED: "deleted",
};

const tokenStatus = {
  VALIDATE: "validate",
  DELETED: "deleted",
};

const userSchema = {
  googleUser: "GoogleUser",
  user: "User",
};

const RoleType = {
  ADMIN: "admin",
  SUBADMIN: "subAdmin",
  USER: "user",
  GOOGLEUSER: "googleUser",
};

const accessTypes = {
  ACTIVE: "active",
  BLOCKED: "blocked",
};

const monthNames = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];

export {
  otpStatus,
  otpType,
  userSchema,
  monthNames,
  RoleType,
  accessTypes,
  tokenStatus,
};
