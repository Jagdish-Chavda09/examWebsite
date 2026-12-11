import mongoose, { Schema, model } from "mongoose";

const QuestionSchema = new Schema({
  questionText: {
    type: String,
    required: [true, "Question text is required"],
    trim: true,
  },
  options: {
    type: [String],
    validate: {
      validator: function (v) {
        return Array.isArray(v) && v.length >= 2;
      },
      message: "At least 2 options are required",
    },
    required: true,
  },
  correctOptionIndex: {
    type: Number,
    required: [true, "Correct option index is required"],
    min: 0,
  },
  marks: {
    type: Number,
    default: 1,
    min: 1,
  },
  explanation: {
    type: String,
    default: "",
    trim: true,
  },
});

const ExamSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Exam title is required"],
      trim: true,
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject reference is required"],
    },
    topic: {
      type: String,
      default: "",
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    duration: {
      type: Number, // in minutes
      required: [true, "Duration in minutes is required"],
      default: 30,
      min: 1,
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    passingPercentage: {
      type: Number,
      default: 40,
      min: 1,
      max: 100,
    },
    isLive: {
      type: Boolean,
      default: false,
    },
    questions: [QuestionSchema],
    admin: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to calculate total marks
ExamSchema.pre("save", function () {
  if (this.questions && this.questions.length > 0) {
    this.totalMarks = this.questions.reduce(
      (sum, q) => sum + (Number(q.marks) || 1),
      0
    );
  }
});

const Exam = mongoose.models.Exam || model("Exam", ExamSchema);

export default Exam;
