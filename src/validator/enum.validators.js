import { body } from "express-validator";
import { expenseType } from "../utils/enum/index.js";

const reguler = (field) => {
  return body(field)
    .trim()
    .escape()
    .exists()
    .notEmpty()
    .withMessage(`${field} is required`)
    .bail();
};

const reguler2 = (field) => {
  return body(field).notEmpty().withMessage(`${field} is required`);
};

// *** ALL ENUM VALIDATORS ***//
const enums = (field, eum) => {
  return body(field)
    .trim()
    .escape()
    .exists()
    .notEmpty()
    .withMessage(`${field} is required`)
    .bail()
    .isIn(Object.values(eum))
    .withMessage(`${field} must be ${Object.values(eum)}`);
};

export { enums, reguler , reguler2};
