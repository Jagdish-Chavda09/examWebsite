import dotenv from "dotenv";
import { info } from "../library/Logging.js";

dotenv.config({
  path: ".env",
});
info(`Running on ENV = ${process.env.NODE_ENV}`);

//*** LOCAL CONFIGURATION ***//
const PORT = Number(process.env.PORT);
const JWT_KEY = process.env.JWT_KEY;
const NODE_ENV = process.env.NODE_ENV;

//*** ADMIN CONFIGURATION ***//
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

//*** DATABASE CONFIGURATION ***//
const MONGO_URL = process.env.MONGO_URL;

//*** SMTP CONFIGURATION ***//
const SMTP_MAIL = process.env.SMTP_MAIL;
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;

//*** ORIGIN CONFIGURATION ***//
const CLIENT_URL = process.env.CLIENT_URL;
const FORNTEND_URL = process.env.FORNTEND_URL;

//*** AI CONFIGURATION ***//
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = process.env.MODEL_NAME;

const EMAILJS_PRIVATE_KEY = process.env.EMAILJS_PRIVATE_KEY;
const EMAILJS_PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY;
const EMAILJS_SERVICE_ID = process.env.EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID;

export {
  PORT,
  JWT_KEY,
  NODE_ENV,
  GEMINI_API_KEY,
  MODEL_NAME,
  MONGO_URL,
  SMTP_MAIL,
  FORNTEND_URL,
  SMTP_PASSWORD,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  CLIENT_URL,
  EMAILJS_PRIVATE_KEY,
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
};
