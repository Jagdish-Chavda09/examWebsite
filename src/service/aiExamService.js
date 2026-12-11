import { GoogleGenAI } from "@google/genai";
import { GEMINI_API_KEY, MODEL_NAME } from "../config/config.js";
import { error, info } from "../library/Logging.js";

/**
 * Generate Multiple Choice Exam Questions using Google Gemini AI
 * @param {Object} params
 * @param {string} params.subjectName - Name of the subject
 * @param {string} params.topic - Specific topic or chapter
 * @param {string} params.difficulty - easy | medium | hard
 * @param {number} params.numberOfQuestions - Count of questions (e.g. 5, 10)
 * @returns {Promise<Array>} Array of Question objects
 */
export const generateQuestionsAI = async ({
  subjectName,
  topic = "General Subject Concepts",
  difficulty = "medium",
  numberOfQuestions = 5,
}) => {
  if (!GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not configured in the server environment."
    );
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  const model = MODEL_NAME || "gemini-3.1-flash-lite";

  const count = Math.min(Math.max(Number(numberOfQuestions) || 5, 1), 30);

  const prompt = `You are an expert academic examiner and professor in ${subjectName}.
Generate ${count} high-quality, non-repetitive multiple-choice examination questions on the topic "${topic}" with ${difficulty} difficulty level.

CRITICAL INSTRUCTIONS:
1. Each question MUST have exactly 4 plausible, distinct options.
2. Only one option must be unambiguously correct.
3. correctOptionIndex must be an integer from 0 to 3 indicating the index of the correct answer in the options array.
4. marks should be 1 for easy, 2 for medium, 3 for hard questions.
5. Provide a clear, educational explanation explaining why the correct option is right.
6. Return ONLY valid raw JSON array of objects. Do not add conversational text.

JSON Schema format:
[
  {
    "questionText": "Clear, precise academic question string",
    "options": ["First option", "Second option", "Third option", "Fourth option"],
    "correctOptionIndex": 0,
    "marks": 1,
    "explanation": "Brief explanation of why this answer is correct."
  }
]`;

  try {
    info(
      `Requesting Gemini (${model}) to generate ${count} questions for subject: ${subjectName}, topic: ${topic}`
    );

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    let rawText = response.text || "";

    // Cleanup code block markdown if present
    if (rawText.includes("```")) {
      rawText = rawText.replace(/```(?:json)?/gi, "").replace(/```/g, "");
    }
    rawText = rawText.trim();

    const parsedQuestions = JSON.parse(rawText);

    if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
      throw new Error("AI did not return a valid list of questions");
    }

    // Sanitize and validate questions
    const sanitized = parsedQuestions.map((q, idx) => {
      const options =
        Array.isArray(q.options) && q.options.length >= 2
          ? q.options.map((opt) => String(opt).trim())
          : ["Option A", "Option B", "Option C", "Option D"];

      let correctIndex = Number(q.correctOptionIndex);
      if (
        isNaN(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= options.length
      ) {
        correctIndex = 0;
      }

      return {
        questionText:
          String(q.questionText || "").trim() ||
          `Question ${idx + 1} on ${topic}`,
        options: options,
        correctOptionIndex: correctIndex,
        marks: Number(q.marks) || (difficulty === "hard" ? 3 : difficulty === "medium" ? 2 : 1),
        explanation: String(q.explanation || "").trim(),
      };
    });

    info(`Successfully generated and sanitized ${sanitized.length} questions`);
    return sanitized;
  } catch (err) {
    error("AI Question Generation Error:", err);
    throw new Error(
      `Failed to generate questions with AI: ${err.message || "Unknown error"}`
    );
  }
};
