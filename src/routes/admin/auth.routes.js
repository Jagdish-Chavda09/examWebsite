import exprees from "express";
import { authController } from "../../controller/admin/index.js";
import validate from "../../middleware/validationMiddleware.js";
import {
  allString,
  emailAddress,
  password
} from "../../validator/auth.validators.js";

const _Router = exprees.Router({
  strict: true,
  mergeParams: true,
  caseSensitive: true,
});

/*** SIGNUP ROUTE ***/
_Router
  .route("/signup")
  .post(
    validate([emailAddress(), password("password"), allString("name")]),
    authController.signup,
  );

/*** LOGIN ROUTE ***/
_Router
  .route("/login")
  .post(validate([emailAddress(), password("password")]), authController.login);

/*** FORGET PASSWORD ROUTE ***/
_Router
  .route("/forgot-password")
  .post(validate([emailAddress()]), authController.forgetPassword);

_Router
  .route("/signup-verification")
  .post(validate([allString("token")]), authController.signupVerification);

/*** CHANGE PASSWORD ROUTE ***/
_Router
  .route("/change-password")
  .patch(
    validate([allString("token"), password("password")]),
    authController.changePassword,
  );

export const router = _Router;
