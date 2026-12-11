import express from "express";
import examController from "../../controller/user/exam.controller.js";
import auth from "../../middleware/authMiddleware.js";

const _Router = express.Router({
  strict: true,
  mergeParams: true,
  caseSensitive: true,
});

_Router.use(auth);

// Student Dashboard (Enrolled subjects + Live exams + Submissions)
_Router.route("/dashboard").get(examController.getStudentDashboard);

// Take Exam (questions with masked answers)
_Router.route("/take/:examId").get(examController.getExamForTaking);

// Submit Exam
_Router.route("/submit/:examId").post(examController.submitExam);

// Submission Result Breakdown
_Router.route("/result/:submissionId").get(examController.getSubmissionResult);

// Student Submissions History
_Router.route("/submissions").get(examController.getMySubmissions);

export const router = _Router;
