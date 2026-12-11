import { Router } from "express";
import { router as AuthRouter } from "./auth.routes.js";
import { router as ProfileRouter } from "./profile.routes.js";
import { router as SubjectRouter } from "./subject.routes.js";
import { router as ExamRouter } from "./exam.routes.js";

const _Router = Router({
  strict: true,
  mergeParams: true,
  caseSensitive: true,
});

_Router.use(function (req, res, next) {
  res.setHeader("Api-Version", "v1");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  next();
});

/** Health-check*/
_Router.route("/v1/health-check").get(function (req, res) {
  return res.status(200).json({ healthy: true, version: "v1" });
});

// THIS ALL ROUTER FOR --ADMIN //
_Router.use("/auth", AuthRouter);
_Router.use("/profile", ProfileRouter);
_Router.use("/subject", SubjectRouter);
_Router.use("/exam", ExamRouter);
export const router = _Router;
