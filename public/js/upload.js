
const pdfFile = document.getElementById("pdfFile");
const uploadBtn = document.getElementById("uploadBtn");
const notes = document.getElementById("notes");
const status = document.getElementById("status");

const quizBtn = document.getElementById("quizBtn");
const flashBtn = document.getElementById("flashBtn");


// PDF UPLOAD AND EXTRACTION
uploadBtn.addEventListener("click", async () => {
    const file = pdfFile.files[0];

    if (!file) {
        status.textContent = "Please select a PDF file.";
        return;
    }

    sessionStorage.setItem("uploadedFileName", file.name);

    const formData = new FormData();
    formData.append("file", file);

    status.textContent = "Extracting PDF text...";
    uploadBtn.disabled = true;

    try {
        const response = await fetch("/api/upload/pdf", {
            method: "POST",
            body: formData
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch (error) {
            console.error("Server response:", responseText);

            throw new Error(
                `Server returned an unexpected response. Status: ${response.status}. Check Vercel logs.`
            );
        }

        if (!response.ok) {
            throw new Error(data.error || "PDF upload failed.");
        }

        notes.value = data.extractedText;

        status.textContent =
            `Successfully extracted ${data.totalPages} pages!`;

    } catch (error) {
        status.textContent = error.message;
    } finally {
        uploadBtn.disabled = false;
    }
});


// GENERATE QUIZ
quizBtn.addEventListener("click", async () => {
    const noteText = notes.value.trim();

    if (noteText.length < 30) {
        status.textContent = "Please upload or enter sufficient notes.";
        return;
    }

    const difficulty = document.getElementById("difficulty").value;
    const count = Number(document.getElementById("count").value);

    quizBtn.disabled = true;
    status.textContent = "Generating your quiz...";

    try {
        const response = await fetch("/api/generate/quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                notes: noteText,
                difficulty,
                count
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        sessionStorage.setItem(
            "quizData",
            JSON.stringify(data.questions)
        );

        window.location.href = "quiz.html";

    } catch (error) {
        status.textContent = error.message;
    } finally {
        quizBtn.disabled = false;
    }
});





