
const pdfFile = document.getElementById("pdfFile");
const uploadBtn = document.getElementById("uploadBtn");
const notes = document.getElementById("notes");
const status = document.getElementById("status");
const flashBtn = document.getElementById("flashBtn");

// UPLOAD PDF AND EXTRACT TEXT
uploadBtn.addEventListener("click", async () => {
    const file = pdfFile.files[0];

    if (!file) {
        status.textContent = "Please select a PDF file.";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    status.textContent = "Extracting PDF text...";
    uploadBtn.disabled = true;

    try {
        const response = await fetch("/api/upload/pdf", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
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

// GENERATE FLASHCARDS
flashBtn.addEventListener("click", async () => {
    const noteText = notes.value.trim();

    if (noteText.length < 30) {
        status.textContent = "Please upload or enter sufficient notes.";
        return;
    }

    const count = Number(document.getElementById("count").value);

    flashBtn.disabled = true;
    status.textContent = "Generating your flashcards...";

    try {
        const response = await fetch("/api/generate/flashcards", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                notes: noteText,
                count
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        sessionStorage.setItem(
            "flashcardData",
            JSON.stringify(data.flashcards)
        );

        window.location.href = "flashcards.html";

    } catch (error) {
        status.textContent = error.message;
    } finally {
        flashBtn.disabled = false;
    }
});
