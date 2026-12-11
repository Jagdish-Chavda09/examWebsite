import express from "express";
import subjectController from "../../controller/admin/subject.controller.js";
import auth from "../../middleware/authMiddleware.js";

const _Router = express.Router({
  strict: true,
  mergeParams: true,
  caseSensitive: true,
});

_Router.use(auth);

// All Students list (for adding to subjects)
_Router.route("/students").get(subjectController.getAllStudents);

// Main Subject CRUD
_Router
  .route("/")
  .post(subjectController.createSubject)
  .get(subjectController.getAdminSubjects);

_Router
  .route("/:subjectId")
  .get(subjectController.getSubjectById)
  .delete(subjectController.deleteSubject);

// Enroll/remove students
_Router
  .route("/:subjectId/students")
  .post(subjectController.addStudentsToSubject);

_Router
  .route("/:subjectId/students/:studentId")
  .delete(subjectController.removeStudentFromSubject);

export const router = _Router;
