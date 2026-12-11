import express from "express";
import examController from "../../controller/admin/exam.controller.js";
import auth from "../../middleware/authMiddleware.js";

const _Router = express.Router({
  strict: true,
  mergeParams: true,
  caseSensitive: true,
});

_Router.use(auth);

// AI Question Generation (Preview)
_Router.route("/generate-ai").post(examController.generateQuestions);

// Exam CRUD
_Router
  .route("/")
  .post(examController.createExam)
  .get(examController.getAdminExams);

_Router
  .route("/:examId")
  .get(examController.getExamById)
  .delete(examController.deleteExam);

// Toggle live test
_Router.route("/:examId/toggle-live").patch(examController.toggleExamLive);

// Submissions for this exam
_Router.route("/:examId/submissions").get(examController.getExamSubmissions);

export const router = _Router;
