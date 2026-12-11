import mongoose from "mongoose";
import HTTP from "../../constants/httpStatusCode.js";
import Exam from "../../model/Exam.js";
import Subject from "../../model/Subject.js";
import ExamSubmission from "../../model/ExamSubmission.js";
import { generateQuestionsAI as callGeminiAI } from "../../service/aiExamService.js";
import { jsonOne, throwHttpError } from "../../utils/genrelUtils.js";

//*** GENERATE QUESTIONS USING GEMINI AI (PREVIEW) ***//
const generateQuestions = async (req, res, next) => {
  try {
    const { subjectId, topic, difficulty, numberOfQuestions } = req.body;

    if (!subjectId) {
      return throwHttpError(
        "bad_request",
        "Subject is required for generating questions",
        HTTP.BAD_REQUEST
      );
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return throwHttpError("not_found", "Subject not found", HTTP.NOT_FOUND);
    }

    const questions = await callGeminiAI({
      subjectName: subject.name,
      topic: topic || "Core Concepts and Fundamentals",
      difficulty: difficulty || "medium",
      numberOfQuestions: numberOfQuestions || 5,
    });

    return jsonOne(
      res,
      HTTP.SUCCESS,
      {
        subject: { _id: subject._id, name: subject.name, code: subject.code },
        topic: topic || "Core Concepts",
        difficulty: difficulty || "medium",
        questions,
      },
      "Questions generated successfully with Gemini AI"
    );
  } catch (error) {
    next(error);
  }
};

//*** SAVE AND CREATE EXAM ***//
const createExam = async (req, res, next) => {
  try {
    const {
      title,
      subjectId,
      topic,
      difficulty,
      duration,
      passingPercentage,
      questions,
      isLive,
    } = req.body;

    if (!title || !subjectId) {
      return throwHttpError(
        "bad_request",
        "Exam title and subject are required",
        HTTP.BAD_REQUEST
      );
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return throwHttpError(
        "bad_request",
        "Exam must have at least one question",
        HTTP.BAD_REQUEST
      );
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return throwHttpError("not_found", "Subject not found", HTTP.NOT_FOUND);
    }

    // Calculate total marks
    const totalMarks = questions.reduce(
      (sum, q) => sum + (Number(q.marks) || 1),
      0
    );

    const newExam = await Exam.create({
      title: title.trim(),
      subject: subjectId,
      topic: (topic || "").trim(),
      difficulty: difficulty || "medium",
      duration: Math.max(Number(duration) || 30, 5),
      totalMarks,
      passingPercentage: Math.min(
        Math.max(Number(passingPercentage) || 40, 10),
        100
      ),
      isLive: Boolean(isLive),
      questions,
      admin: req.user,
    });

    return jsonOne(
      res,
      HTTP.CREATED,
      newExam,
      "Exam created and saved successfully"
    );
  } catch (error) {
    next(error);
  }
};

//*** GET ALL ADMIN EXAMS ***//
const getAdminExams = async (req, res, next) => {
  try {
    const { subjectId } = req.query;
    const filter = { admin: req.user };

    if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
      filter.subject = subjectId;
    }

    const exams = await Exam.find(filter)
      .populate("subject", "name code")
      .sort({ createdAt: -1 });

    // Aggregate submissions count per exam
    const examIds = exams.map((e) => e._id);
    const submissionCounts = await ExamSubmission.aggregate([
      { $match: { exam: { $in: examIds } } },
      { $group: { _id: "$exam", count: { $sum: 1 }, avgScore: { $avg: "$score" } } },
    ]);

    const submissionMap = {};
    submissionCounts.forEach((sc) => {
      submissionMap[sc._id.toString()] = {
        count: sc.count,
        avgScore: Math.round(sc.avgScore || 0),
      };
    });

    const enriched = exams.map((ex) => {
      const plain = ex.toObject();
      plain.submissionCount = submissionMap[ex._id.toString()]?.count || 0;
      plain.averageScore = submissionMap[ex._id.toString()]?.avgScore || 0;
      plain.questionCount = plain.questions ? plain.questions.length : 0;
      return plain;
    });

    return jsonOne(res, HTTP.SUCCESS, enriched);
  } catch (error) {
    next(error);
  }
};

//*** GET SINGLE EXAM DETAILS ***//
const getExamById = async (req, res, next) => {
  try {
    const { examId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(examId)) {
      return throwHttpError("bad_request", "Invalid Exam ID", HTTP.BAD_REQUEST);
    }

    const exam = await Exam.findById(examId).populate(
      "subject",
      "name code description students"
    );

    if (!exam) {
      return throwHttpError("not_found", "Exam not found", HTTP.NOT_FOUND);
    }

    return jsonOne(res, HTTP.SUCCESS, exam);
  } catch (error) {
    next(error);
  }
};

//*** TOGGLE EXAM LIVE STATUS ***//
const toggleExamLive = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return throwHttpError("not_found", "Exam not found", HTTP.NOT_FOUND);
    }

    exam.isLive = !exam.isLive;
    await exam.save();

    const statusMsg = exam.isLive
      ? "Exam is now LIVE! Students can now take this test."
      : "Exam has been set to DRAFT (Offline).";

    return jsonOne(res, HTTP.SUCCESS, exam, statusMsg);
  } catch (error) {
    next(error);
  }
};

//*** GET SUBMISSIONS / LEADERBOARD FOR AN EXAM ***//
const getExamSubmissions = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId).populate("subject", "name code");
    if (!exam) {
      return throwHttpError("not_found", "Exam not found", HTTP.NOT_FOUND);
    }

    const submissions = await ExamSubmission.find({ exam: examId })
      .populate("student", "name email")
      .sort({ score: -1, submittedAt: 1 });

    return jsonOne(res, HTTP.SUCCESS, {
      exam,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

//*** DELETE EXAM ***//
const deleteExam = async (req, res, next) => {
  try {
    const { examId } = req.params;

    await ExamSubmission.deleteMany({ exam: examId });
    await Exam.findByIdAndDelete(examId);

    return jsonOne(res, HTTP.SUCCESS, {}, "Exam deleted successfully");
  } catch (error) {
    next(error);
  }
};

export default {
  generateQuestions,
  createExam,
  getAdminExams,
  getExamById,
  toggleExamLive,
  getExamSubmissions,
  deleteExam,
};
