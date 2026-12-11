import mongoose from "mongoose";
import HTTP from "../../constants/httpStatusCode.js";
import Subject from "../../model/Subject.js";
import User from "../../model/User.js";
import Exam from "../../model/Exam.js";
import { RoleType } from "../../utils/enum/index.js";
import { jsonOne, throwHttpError } from "../../utils/genrelUtils.js";

//*** CREATE NEW SUBJECT ***//
const createSubject = async (req, res, next) => {
  try {
    const { name, code, description } = req.body;

    if (!name || !code) {
      return throwHttpError(
        "bad_request",
        "Subject name and code are required",
        HTTP.BAD_REQUEST
      );
    }

    const cleanCode = code.trim().toUpperCase();

    // Check if subject code already exists
    const existing = await Subject.findOne({ code: cleanCode });
    if (existing) {
      return throwHttpError(
        "bad_request",
        `Subject with code "${cleanCode}" already exists`,
        HTTP.BAD_REQUEST
      );
    }

    const newSubject = await Subject.create({
      name: name.trim(),
      code: cleanCode,
      description: (description || "").trim(),
      admin: req.user,
      students: [],
    });

    return jsonOne(
      res,
      HTTP.CREATED,
      newSubject,
      "Subject created successfully"
    );
  } catch (error) {
    next(error);
  }
};

//*** GET ALL SUBJECTS FOR ADMIN ***//
const getAdminSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ admin: req.user })
      .populate("students", "name email status")
      .sort({ createdAt: -1 });

    // Also get exam counts per subject
    const subjectIds = subjects.map((s) => s._id);
    const examCounts = await Exam.aggregate([
      { $match: { subject: { $in: subjectIds } } },
      { $group: { _id: "$subject", count: { $sum: 1 } } },
    ]);

    const examCountMap = {};
    examCounts.forEach((ec) => {
      examCountMap[ec._id.toString()] = ec.count;
    });

    const enriched = subjects.map((sub) => {
      const plain = sub.toObject();
      plain.examCount = examCountMap[sub._id.toString()] || 0;
      plain.studentCount = plain.students ? plain.students.length : 0;
      return plain;
    });

    return jsonOne(res, HTTP.SUCCESS, enriched);
  } catch (error) {
    next(error);
  }
};

//*** GET SINGLE SUBJECT DETAILS ***//
const getSubjectById = async (req, res, next) => {
  try {
    const { subjectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return throwHttpError("bad_request", "Invalid subject ID", HTTP.BAD_REQUEST);
    }

    const subject = await Subject.findById(subjectId)
      .populate("students", "name email status createdAt")
      .populate("admin", "name email");

    if (!subject) {
      return throwHttpError("not_found", "Subject not found", HTTP.NOT_FOUND);
    }

    // Get exams under this subject
    const exams = await Exam.find({ subject: subjectId }).sort({ createdAt: -1 });

    return jsonOne(res, HTTP.SUCCESS, {
      subject,
      exams,
    });
  } catch (error) {
    next(error);
  }
};

//*** GET ALL STUDENTS LIST TO ENROLL ***//
const getAllStudents = async (req, res, next) => {
  try {
    // Return all students
    const students = await User.find({
      role: RoleType.USER,
    })
      .select("name email status createdAt")
      .sort({ name: 1 });

    return jsonOne(res, HTTP.SUCCESS, students);
  } catch (error) {
    next(error);
  }
};

//*** ENROLL STUDENTS TO SUBJECT ***//
const addStudentsToSubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { studentIds } = req.body;

    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return throwHttpError(
        "bad_request",
        "Please provide student IDs array",
        HTTP.BAD_REQUEST
      );
    }

    const validIds = studentIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    const updated = await Subject.findByIdAndUpdate(
      subjectId,
      { $addToSet: { students: { $each: validIds } } },
      { new: true }
    ).populate("students", "name email status");

    if (!updated) {
      return throwHttpError("not_found", "Subject not found", HTTP.NOT_FOUND);
    }

    return jsonOne(
      res,
      HTTP.SUCCESS,
      updated,
      "Students enrolled into subject successfully"
    );
  } catch (error) {
    next(error);
  }
};

//*** REMOVE A STUDENT FROM SUBJECT ***//
const removeStudentFromSubject = async (req, res, next) => {
  try {
    const { subjectId, studentId } = req.params;

    const updated = await Subject.findByIdAndUpdate(
      subjectId,
      { $pull: { students: studentId } },
      { new: true }
    ).populate("students", "name email status");

    if (!updated) {
      return throwHttpError("not_found", "Subject not found", HTTP.NOT_FOUND);
    }

    return jsonOne(
      res,
      HTTP.SUCCESS,
      updated,
      "Student removed from subject successfully"
    );
  } catch (error) {
    next(error);
  }
};

//*** DELETE SUBJECT ***//
const deleteSubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;

    await Exam.deleteMany({ subject: subjectId });
    await Subject.findByIdAndDelete(subjectId);

    return jsonOne(res, HTTP.SUCCESS, {}, "Subject deleted successfully");
  } catch (error) {
    next(error);
  }
};

export default {
  createSubject,
  getAdminSubjects,
  getSubjectById,
  getAllStudents,
  addStudentsToSubject,
  removeStudentFromSubject,
  deleteSubject,
};
