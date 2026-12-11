import bcrypt from "bcrypt";
import HTTP from "../../constants/httpStatusCode.js";
import Admin from "../../model/admin.js";
import sendMail from "../../service/sendmail.js";
import { tokenBuilder } from "../../utils/authUtils.js";
import { accessTypes, otpType, RoleType } from "../../utils/enum/index.js";
import { jsonOne, throwHttpError } from "../../utils/genrelUtils.js";
import {
  createLink,
  createVerificationToken,
  verifyVerificationToken,
} from "../../utils/helper/index.js";

//*** USER SIGNUP ***//
const signup = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    console.log("dsgsjgjsdgjhgd")

    // CHECK IF ADMIN ALREADY EXISTS OR NOT
    if (await Admin.findOne({ email })) {
      return throwHttpError(
        "bad_request",
        "Admin already Exists with this email",
        HTTP.BAD_REQUEST,
      );
    }

    // CREATE NEW ADMIN
    await Admin.create({
      email,
      password,
      role: Object.values(RoleType)[0],
      name,
      accessType: Object.values(accessTypes)[0],
      status: false,
    });

    const token = await createVerificationToken(
      email,
      Object.values(otpType)[0],
      next,
    );

    // SEND OTP TO EMAIL
    sendMail(
      createLink(token, "emailverification" , "admin"),
      email,
      "signup",
      undefined,
      next,
    );

    return jsonOne(
      res,
      HTTP.CREATED,
      {},
      "Verification email sent successfully",
    );
  } catch (error) {
    next(error);
  }
};

//*** SIGNUP VERIFICATION ***//
const signupVerification = async (req, res, next) => {
  try {
    const { token } = req.body;

    const email = await verifyVerificationToken(token, next);

    // CHECK IF USER EXISTS OR NOT
    if (!(await Admin.findOne({ email }))) {
      return throwHttpError(
        "bad_Request",
        "Token is expired",
        HTTP.BAD_REQUEST,
      );
    }

    await Admin.findOneAndUpdate({ email }, { status: true });

    return jsonOne(res, HTTP.SUCCESS, {}, "Email verified successfully");
  } catch (error) {
    next(error);
  }
};

//*** USER LOGIN ***//
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email }).select("+password");

    // CHECK IF USER EXISTS OR NOT
    if (!admin) {
      return throwHttpError(
        "bad_request",
        "Email and password is incorrect",
        HTTP.BAD_REQUEST,
      );
    }

    if (admin.accessType === Object.values(accessTypes)[1]) {
      return throwHttpError(
        "bad_request",
        "your account is deactivate please connect to admin!",
        HTTP.BAD_REQUEST,
      );
    }

    // CHECK IF PASSWORD IS CORRECT OR NOT
    if (!(await bcrypt.compare(password, admin.password))) {
      return throwHttpError(
        "bad_request",
        "Email and password is incorrect",
        HTTP.BAD_REQUEST,
      );
    }

    // CHECK IF USER IS NOT VERIFIED THEN SEND OTP TO EMAIL FOR VERIFICATION
    if (!admin.status) {
      const token = await createVerificationToken(
        email,
        Object.values(otpType)[2],
        next,
      );

      // SEND OTP TO EMAIL
      sendMail(
        createLink(token, "emailverification" , "admin"),
        email,
        "emailverification",
        undefined,
        next,
      );

      return jsonOne(
        res,
        HTTP.FORBIDDEN,
        {},
        "Email is not verified, Verification mail sent to your email",
      );
    }

    // GENERATE JWT TOKEN
    const token = tokenBuilder(admin);

    await Admin.findOneAndUpdate(
      { email, _id: admin._id },
      { jwtToken: (await token).accessToken },
      { returnDocument: "after", runValidators: true },
    );

    return jsonOne(
      res,
      HTTP.SUCCESS,
      { token: (await token).accessToken },
      "Login Successfully!",
    );
  } catch (error) {
    next(error);
  }
};

//*** FORGET PASSWORD ***//
const forgetPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const admin = await Admin.findOne({
      email,
      status: true,
      accessType: Object.values(accessTypes)[0],
    });

    if (!admin) {
      return throwHttpError(
        "bad_request",
        "Email is not registered",
        HTTP.BAD_REQUEST,
      );
    }

    const token = await createVerificationToken(
      email,
      Object.values(otpType)[1],
      next,
    );

    // SEND OTP TO EMAIL
    sendMail(
      createLink(token, "newpassword", "admin"),
      email,
      "forgotpassword",
      undefined,
      next,
    );

    return jsonOne(
      res,
      HTTP.SUCCESS,
      {},
      "reset Password link sent to your email",
    );
  } catch (error) {
    next(error);
  }
};

//*** CHANGE PASSWORD ***//
const changePassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const email = await verifyVerificationToken(token, next);

    // CHECK IF USER EXISTS OR NOT IF NOT THEN THROW ERROR
    if (!(await Admin.findOne({ email }))) {
      return throwHttpError(
        "bad_Request",
        "Token is expired",
        HTTP.BAD_REQUEST,
      );
    }

    // HASH NEW PASSWORD AND UPDATE IN DATABASE
    const hashPassword = await bcrypt.hash(password, 12);

    await Admin.findOneAndUpdate({ email }, { password: hashPassword });

    return jsonOne(res, HTTP.SUCCESS, {}, "Password changed successfully");
  } catch (error) {
    next(error);
  }
};

export default {
  signup,
  login,
  changePassword,
  forgetPassword,
  signupVerification,
};
