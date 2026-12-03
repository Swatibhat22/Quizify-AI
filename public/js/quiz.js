
import {
    saveGeneratedQuiz,
    getQuizById,
    saveQuizAttempt
} from "./supabase-data.js";

const container = document.getElementById("quizContainer");
const submitBtn = document.getElementById("submitQuiz");
const status = document.getElementById("quizStatus");

let questions = [];
let submitted = false;
let currentQuizId = null;

const params = new URLSearchParams(window.location.search);
const savedQuizId = params.get("id");

// Load questions
async function loadQuiz() {
    try {
        if (savedQuizId) {
            // Load an existing quiz
            const savedQuiz = await getQuizById(savedQuizId);

            questions = savedQuiz.questions;
            currentQuizId = savedQuiz.id;

        } else {
            // Load newly generated questions
            questions = JSON.parse(
                sessionStorage.getItem("quizData") || "[]"
            );

            if (questions.length === 0) {
                container.textContent =
                    "No quiz found. Please generate a quiz first.";
                submitBtn.disabled = true;
                return;
            }

            // Display quiz immediately
            displayQuiz();

            // Save quiz separately (does not block display)
            try {
                const uploadedFileName =
                    sessionStorage.getItem("uploadedFileName") || "";

                const savedQuiz = await saveGeneratedQuiz(
                    "My Generated Quiz",
                    questions,
                    uploadedFileName
                );

                currentQuizId = savedQuiz.id;

                localStorage.setItem(
                    "currentQuizId",
                    currentQuizId
                );

                console.log("Quiz saved successfully!");

            } catch (saveError) {
                console.error("Quiz saving error:", saveError);
                status.textContent =
                    "Quiz loaded, but could not save it to your history.";
            }

            return;
        }

        localStorage.setItem("currentQuizId", currentQuizId);
        displayQuiz();

    } catch (error) {
        console.error("Quiz loading error:", error);

        container.textContent =
            "Could not load the quiz. Please try again.";

        submitBtn.disabled = true;
    }
}

// Display questions

// Display questions
function displayQuiz() {
    container.innerHTML = "";

    questions.forEach((q, index) => {
        const card = document.createElement("div");

        card.style.cssText = `
            background: #141414;
            color: #f5f5f5;
            padding: 25px;
            margin: 20px 0;
            border-radius: 14px;
            border: 1px solid #292929;
            box-shadow: 0 4px 15px rgba(0,0,0,0.25);
        `;

        const heading = document.createElement("h3");
        heading.textContent = `${index + 1}. ${q.question}`;
        heading.style.cssText = `
            color: #ffffff;
            font-size: 19px;
            margin-bottom: 18px;
            line-height: 1.5;
        `;

        card.appendChild(heading);

        q.options.forEach((option, optionIndex) => {
            const label = document.createElement("label");

            label.style.cssText = `
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 13px 15px;
                margin: 9px 0;
                cursor: pointer;
                color: #e5e5e5;
                background: #1c1c1c;
                border: 1px solid #333;
                border-radius: 9px;
                transition: background 0.2s ease;
            `;

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = `question-${index}`;
            radio.value = optionIndex;
            radio.style.accentColor = "#c6ff00";

            label.appendChild(radio);
            label.appendChild(
                document.createTextNode(option)
            );

            card.appendChild(label);
        });

        const explanation = document.createElement("p");
        explanation.id = `explanation-${index}`;
        explanation.style.cssText = `
            margin-top: 15px;
            color: #c6ff00;
            line-height: 1.6;
        `;

        card.appendChild(explanation);
        container.appendChild(card);
    });
}


// Submit quiz
submitBtn.addEventListener("click", async () => {
    if (submitted || questions.length === 0) return;

    let score = 0;
    const userAnswers = [];

    questions.forEach((q, index) => {
        const selected = document.querySelector(
            `input[name="question-${index}"]:checked`
        );

        const explanation = document.getElementById(
            `explanation-${index}`
        );

        const radios = document.querySelectorAll(
            `input[name="question-${index}"]`
        );

        radios.forEach(radio => {
            radio.disabled = true;
        });

        const selectedAnswer = selected
            ? Number(selected.value)
            : null;

        userAnswers.push({
            question: q.question,
            selectedAnswer,
            correctAnswer: q.correctAnswer
        });

        if (selectedAnswer === q.correctAnswer) {
            score++;

            explanation.textContent =
                "Correct! " + q.explanation;

            explanation.style.color = "green";
        } else {
            explanation.textContent =
                "Incorrect. Correct answer: " +
                q.options[q.correctAnswer] +
                ". " + q.explanation;

            explanation.style.color = "red";
        }
    });

    submitted = true;
    submitBtn.disabled = true;

    sessionStorage.setItem("quizScore", score);
    sessionStorage.setItem("totalQuestions", questions.length);

    status.textContent =
        `Your score: ${score} / ${questions.length}`;

    // Save quiz attempt
    try {
        await saveQuizAttempt(
            currentQuizId,
            score,
            questions.length,
            userAnswers
        );

        status.textContent += " | Score saved successfully!";

    } catch (error) {
    console.error("Score saving error:", error);

    status.textContent +=
        " | Error: " + error.message;
    }
});

loadQuiz();


