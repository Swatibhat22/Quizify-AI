import "dotenv/config";
import express from "express";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Function to generate AI content
async function generateAI(prompt) {
    const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            temperature: 0.4
        }
    });

    if (!response.text) {
        throw new Error("AI returned an empty response");
    }

    return JSON.parse(response.text);
}

// Generate quiz
router.post("/quiz", async (req, res) => {
    try {
        const { notes, difficulty, count } = req.body;

        if (typeof notes !== "string" || notes.trim().length < 30) {
            return res.status(400).json({
                error: "Please provide at least 30 characters of notes."
            });
        }

        if (notes.length > 100000) {
            return res.status(400).json({
                error: "Notes are too long. Maximum is 30,000 characters."
            });
        }

        const questionCount = Number(count);

        if (!Number.isInteger(questionCount) ||
            questionCount < 1 || questionCount > 20) {
            return res.status(400).json({
                error: "Question count must be between 1 and 20."
            });
        }

        const level = ["Easy", "Medium", "Hard"].includes(difficulty)
            ? difficulty
            : "Medium";

        const prompt = `
You are an educational quiz generator.

Generate exactly ${questionCount} multiple-choice questions
using ONLY the lecture notes provided below.

Difficulty: ${level}

Rules:
1. Each question must have four options.
2. Only one option must be correct.
3. Give the correct answer as a zero-based index (0, 1, 2 or 3).
4. Provide a short explanation.
5. Do not create questions from outside the notes.
6. Avoid repeating questions.

Return JSON in this exact structure:

{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 1,
      "explanation": "Explanation"
    }
  ]
}

LECTURE NOTES:
${notes}
`;

        const result = await generateAI(prompt);

        if (!Array.isArray(result.questions) ||
            result.questions.length !== questionCount) {
            throw new Error("Invalid quiz format returned by AI");
        }

        for (const q of result.questions) {
            if (
                typeof q.question !== "string" ||
                !Array.isArray(q.options) ||
                q.options.length !== 4 ||
                !q.options.every(option => typeof option === "string") ||
                !Number.isInteger(q.correctAnswer) ||
                q.correctAnswer < 0 ||
                q.correctAnswer > 3 ||
                typeof q.explanation !== "string"
            ) {
                throw new Error("AI returned an invalid question");
            }
        }

        res.json(result);

    } catch (error) {
        console.error("Quiz generation error:", error);

        res.status(500).json({
            error: "Unable to generate quiz. Please try again."
        });
    }
});

// Generate flashcards
router.post("/flashcards", async (req, res) => {
    try {
        const { notes, count } = req.body;

        if (typeof notes !== "string" || notes.trim().length < 30) {
            return res.status(400).json({
                error: "Please provide at least 30 characters of notes."
            });
        }

        if (notes.length > 100000) {
            return res.status(400).json({
                error: "Notes are too long. Maximum is 30,000 characters."
            });
        }

        const cardCount = Number(count);

        if (!Number.isInteger(cardCount) ||
            cardCount < 1 || cardCount > 20) {
            return res.status(400).json({
                error: "Flashcard count must be between 1 and 20."
            });
        }

        const prompt = `
You are an educational flashcard generator.

Create exactly ${cardCount} flashcards
using ONLY the lecture notes below.

Rules:
1. Each card must have a short question.
2. Each card must have a clear and concise answer.
3. Cover important concepts.
4. Do not use information outside the notes.

Return JSON in this exact structure:

{
  "flashcards": [
    {
      "front": "Question",
      "back": "Answer"
    }
  ]
}

LECTURE NOTES:
${notes}
`;

        const result = await generateAI(prompt);

        if (
            !Array.isArray(result.flashcards) ||
            result.flashcards.length !== cardCount ||
            !result.flashcards.every(card =>
                typeof card.front === "string" &&
                typeof card.back === "string"
            )
        ) {
            throw new Error("Invalid flashcard format returned by AI");
        }

        res.json(result);

    } catch (error) {
        console.error("Flashcard generation error:", error);

        res.status(500).json({
            error: "Unable to generate flashcards. Please try again."
        });
    }
});

export default router;
