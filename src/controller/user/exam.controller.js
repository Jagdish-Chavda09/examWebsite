import mongoose from "mongoose";
import HTTP from "../../constants/httpStatusCode.js";
import Exam from "../../model/Exam.js";
import Subject from "../../model/Subject.js";
import ExamSubmission from "../../model/ExamSubmission.js";
import { jsonOne, throwHttpError } from "../../utils/genrelUtils.js";

//*** GET STUDENT DASHBOARD DATA ***//
const getStudentDashboard = async (req, res, next) => {
  try {
    const studentId = req.user;

    // 1. Get subjects student is enrolled in
    const enrolledSubjects = await Subject.find({
      students: studentId,
    }).select("name code description admin createdAt");

    const subjectIds = enrolledSubjects.map((s) => s._id);

    // 2. Get all LIVE exams for these subjects
    const liveExams = await Exam.find({
      subject: { $in: subjectIds },
      isLive: true,
    })
      .populate("subject", "name code")
      .select("title subject topic difficulty duration totalMarks passingPercentage isLive createdAt questions")
      .sort({ createdAt: -1 });

    // 3. Get existing submissions of this student
    const submissions = await ExamSubmission.find({
      student: studentId,
    })
      .populate("exam", "title topic difficulty duration totalMarks")
      .populate("subject", "name code")
      .sort({ submittedAt: -1 });

    const submittedExamIds = new Set(
      submissions.map((sub) => sub.exam?._id?.toString() || sub.exam?.toString())
    );

    // Annotate live exams with status: "COMPLETED" vs "AVAILABLE"
    const enrichedLiveExams = liveExams.map((ex) => {
      const isCompleted = submittedExamIds.has(ex._id.toString());
      const plain = ex.toObject();
      plain.isCompleted = isCompleted;
      plain.questionCount = plain.questions ? plain.questions.length : 0;
      delete plain.questions; // Keep dashboard light
      return plain;
    });

    return jsonOne(res, HTTP.SUCCESS, {
      enrolledSubjects,
      liveExams: enrichedLiveExams,
      recentSubmissions: submissions,
      stats: {
        enrolledCount: enrolledSubjects.length,
        availableExamsCount: enrichedLiveExams.filter((e) => !e.isCompleted).length,
        completedExamsCount: submissions.length,
        averagePercentage:
          submissions.length > 0
            ? Math.round(
                submissions.reduce((acc, curr) => acc + curr.percentage, 0) /
                  submissions.length
              )
            : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

//*** GET EXAM FOR TAKING (SAFE: STRIPS CORRECT ANSWERS) ***//
const getExamForTaking = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const studentId = req.user;

    if (!mongoose.Types.ObjectId.isValid(examId)) {
      return throwHttpError("bad_request", "Invalid Exam ID", HTTP.BAD_REQUEST);
    }

    const exam = await Exam.findById(examId).populate("subject", "name code students");

    if (!exam) {
      return throwHttpError("not_found", "Exam not found", HTTP.NOT_FOUND);
    }

    if (!exam.isLive) {
      return throwHttpError(
        "forbidden",
        "This exam is not currently active or live.",
        HTTP.FORBIDDEN
      );
    }

    // Verify enrollment
    const isEnrolled = exam.subject.students.some(
      (s) => s.toString() === studentId.toString()
    );

    if (!isEnrolled) {
      return throwHttpError(
        "forbidden",
        "You are not enrolled in the subject for this examination.",
        HTTP.FORBIDDEN
      );
    }

    // Check if student already submitted this exam
    const existingSubmission = await ExamSubmission.findOne({
      exam: examId,
      student: studentId,
    });

    if (existingSubmission) {
      return throwHttpError(
        "bad_request",
        "You have already completed and submitted this examination.",
        HTTP.BAD_REQUEST
      );
    }

    // MASK CORRECT ANSWERS & EXPLANATIONS SO STUDENTS CANNOT CHEAT VIA NETWORK TAB
    const safeQuestions = exam.questions.map((q, idx) => ({
      questionIndex: idx,
      questionText: q.questionText,
      options: q.options,
      marks: q.marks,
    }));

    return jsonOne(res, HTTP.SUCCESS, {
      _id: exam._id,
      title: exam.title,
      subject: {
        _id: exam.subject._id,
        name: exam.subject.name,
        code: exam.subject.code,
      },
      topic: exam.topic,
      difficulty: exam.difficulty,
      duration: exam.duration,
      totalMarks: exam.totalMarks,
      passingPercentage: exam.passingPercentage,
      questionCount: safeQuestions.length,
      questions: safeQuestions,
    });
  } catch (error) {
    next(error);
  }
};

//*** SUBMIT EXAM ANSWERS AND EVALUATE SCORE ***//
const submitExam = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { answers } = req.body; // Array of { questionIndex, selectedOptionIndex }
    const studentId = req.user;

    if (!mongoose.Types.ObjectId.isValid(examId)) {
      return throwHttpError("bad_request", "Invalid Exam ID", HTTP.BAD_REQUEST);
    }

    // Check for previous submission
    const alreadySubmitted = await ExamSubmission.findOne({
      exam: examId,
      student: studentId,
    });

    if (alreadySubmitted) {
      return throwHttpError(
        "bad_request",
        "You have already submitted this exam.",
        HTTP.BAD_REQUEST
      );
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return throwHttpError("not_found", "Exam not found", HTTP.NOT_FOUND);
    }

    const studentAnswersMap = {};
    if (Array.isArray(answers)) {
      answers.forEach((ans) => {
        studentAnswersMap[ans.questionIndex] = ans.selectedOptionIndex;
      });
    }

    let calculatedScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const evaluatedAnswers = exam.questions.map((q, idx) => {
      const selectedIndex = studentAnswersMap[idx];
      const isAnswered =
        selectedIndex !== undefined && selectedIndex !== null && selectedIndex !== -1;
      const isCorrect = isAnswered && Number(selectedIndex) === q.correctOptionIndex;
      const questionMarks = Number(q.marks) || 1;
      const awarded = isCorrect ? questionMarks : 0;

      if (isCorrect) {
        calculatedScore += awarded;
        correctCount += 1;
      } else if (isAnswered) {
        wrongCount += 1;
      } else {
        unansweredCount += 1;
      }

      return {
        questionIndex: idx,
        selectedOptionIndex: isAnswered ? Number(selectedIndex) : null,
        isCorrect,
        marksAwarded: awarded,
      };
    });

    const totalMarks = exam.totalMarks || (exam.questions.length * 1);
    const percentage =
      totalMarks > 0 ? Math.round((calculatedScore / totalMarks) * 100) : 0;
    const passed = percentage >= (exam.passingPercentage || 40);

    const submission = await ExamSubmission.create({
      exam: examId,
      student: studentId,
      subject: exam.subject,
      answers: evaluatedAnswers,
      score: calculatedScore,
      totalMarks,
      totalQuestions: exam.questions.length,
      correctCount,
      wrongCount,
      unansweredCount,
      percentage,
      passed,
      submittedAt: new Date(),
    });

    return jsonOne(
      res,
      HTTP.CREATED,
      {
        submissionId: submission._id,
        score: calculatedScore,
        totalMarks,
        percentage,
        passed,
        correctCount,
        wrongCount,
        unansweredCount,
      },
      "Exam submitted and evaluated successfully!"
    );
  } catch (error) {
    next(error);
  }
};

//*** GET SINGLE SUBMISSION RESULT WITH EXPLANATIONS ***//
const getSubmissionResult = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const studentId = req.user;

    const submission = await ExamSubmission.findById(submissionId)
      .populate("subject", "name code")
      .populate("exam", "title topic difficulty duration totalMarks passingPercentage questions");

    if (!submission) {
      return throwHttpError("not_found", "Submission not found", HTTP.NOT_FOUND);
    }

    // Verify student ownership
    if (submission.student.toString() !== studentId.toString()) {
      return throwHttpError("unauthorized", "Unauthorized access", HTTP.UNAUTHORIZED);
    }

    // Merge exam questions with student answers for detailed review
    const detailedReview = (submission.exam?.questions || []).map((q, idx) => {
      const studentAns = submission.answers.find((a) => a.questionIndex === idx);
      return {
        questionIndex: idx,
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        selectedOptionIndex: studentAns ? studentAns.selectedOptionIndex : null,
        isCorrect: studentAns ? studentAns.isCorrect : false,
        marksAwarded: studentAns ? studentAns.marksAwarded : 0,
        maxMarks: q.marks,
        explanation: q.explanation,
      };
    });

    return jsonOne(res, HTTP.SUCCESS, {
      submission: {
        _id: submission._id,
        score: submission.score,
        totalMarks: submission.totalMarks,
        percentage: submission.percentage,
        passed: submission.passed,
        correctCount: submission.correctCount,
        wrongCount: submission.wrongCount,
        unansweredCount: submission.unansweredCount,
        submittedAt: submission.submittedAt,
        exam: {
          _id: submission.exam?._id,
          title: submission.exam?.title,
          topic: submission.exam?.topic,
          difficulty: submission.exam?.difficulty,
          duration: submission.exam?.duration,
          passingPercentage: submission.exam?.passingPercentage,
        },
        subject: submission.subject,
      },
      questionsReview: detailedReview,
    });
  } catch (error) {
    next(error);
  }
};

//*** GET ALL MY SUBMISSIONS HISTORY ***//
const getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await ExamSubmission.find({ student: req.user })
      .populate("exam", "title topic difficulty duration totalMarks passingPercentage")
      .populate("subject", "name code")
      .sort({ submittedAt: -1 });

    return jsonOne(res, HTTP.SUCCESS, submissions);
  } catch (error) {
    next(error);
  }
};

export default {
  getStudentDashboard,
  getExamForTaking,
  submitExam,
  getSubmissionResult,
  getMySubmissions,
};
