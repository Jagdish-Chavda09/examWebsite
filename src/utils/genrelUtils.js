import HttpError from "../interface/httpError.js";

const jsonOne = async function (res, statusCode, data, message = "") {
  return res.status(statusCode).json({
    data,
    message: message,
    status: true,
  });
};

const throwHttpError = (title, message, code) => {
  throw new HttpError({ title, message, code });
};

const throwHttpErrorWithHeader = (title, message, code, res) => {
  res.setHeader("X-Error-Message", message); // Add the error message to the headers
  throw new HttpError({ title, message, code });
};

export {
  throwHttpError,
  jsonOne,
  throwHttpErrorWithHeader,
};
